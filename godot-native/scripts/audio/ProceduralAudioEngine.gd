class_name ProceduralAudioEngine
extends Node

## 零素材实时程序化多声部电影声景合成器（Godot 4.3 AudioStreamGenerator）
## 自动适应无头模式（headless 下安全静默）。
## 分层实时混音：
##   1. 双极低通/带通扫频呼啸山谷风雪（随 storm_intensity 动态开合与立体声微偏移）
##   2. 温暖低频炉火共鸣 + 随机高通木柴微爆裂脉冲（随 warmth_intensity 变化）
##   3. 5 套剧本专属音阶与音色纹理（陶埙五声 / 冷钢脉冲 / 黄铜发条+编钟 / 苦修木钵 / 利底亚晶振）
##   4. 第 5 代 sky_lookup 0.6s 暴雪骤停真空静默 -> 宽泛音银河弦乐长音；dual/wipe 冷暖立体声交叉淡化
##   5. 8 类多包络/泛音/噪声瞬态质感拟音

const SAMPLE_RATE: float = 32000.0
const SKY_SILENCE_SEC: float = 0.60
const SKY_FADEIN_SEC: float = 2.40
const MAX_FRAMES_PER_TICK: int = 1024

var muted: bool = false
var storm_intensity: float = 0.55 # 0..1
var warmth_intensity: float = 0.50 # 0..1
var speculum_phase: String = "play" # "title" | "play" | "sky_lookup" | "dual" | "wipe"
var wipe_ratio: float = 0.50
var scenario_id: String = "no_glass"

var _enabled: bool = false
var _player: AudioStreamPlayer
var _playback: AudioStreamGeneratorPlayback
var _rng := RandomNumberGenerator.new()

# 时间与相态平滑状态
var _t: float = 0.0
var _last_phase: String = "play"
var _sky_lookup_elapsed: float = 0.0
var _ambience_env: float = 1.0
var _smoothed_storm: float = 0.55
var _smoothed_warmth: float = 0.50
var _smoothed_wipe: float = 0.50
var _star_pad_gain: float = 0.0
var _earth_hum_gain: float = 0.0

# 双声道双极低通 / 带通扫频滤波器状态（零分配）
var _lp1_l: float = 0.0
var _lp2_l: float = 0.0
var _lp1_r: float = 0.0
var _lp2_r: float = 0.0
var _bp_low_l: float = 0.0
var _bp_band_l: float = 0.0
var _bp_low_r: float = 0.0
var _bp_band_r: float = 0.0

# 炉火噼啪高通微爆裂状态
var _prev_raw_n: float = 0.0
var _crackle_env: float = 0.0
var _crackle_decay: float = 0.992
var _crackle_pan: float = 0.0

# 剧本音景音序与音色参数（由 set_scenario 数据驱动）
var _sc_scale: Array[float] = [196.0, 220.0, 261.63, 293.66, 329.63, 392.0]
var _sc_timbre: int = 0 # 0: 陶埙, 1: 冷钢脉冲, 2: 黄铜发条+编钟, 3: 苦修木钵, 4: 利底亚晶振
var _sc_root_hz: float = 65.41
var _sc_note_interval: float = 2.9
var _note_timer: float = 0.4
var _note_freq: float = 261.63
var _note_prev_freq: float = 196.0
var _note_env_age: float = 99.0
var _note_step: int = 0
var _tick_timer: float = 0.0
var _tick_env: float = 0.0
var _tick_parity: bool = false

# 瞬态拟音状态
var _sfx_kind: String = ""
var _sfx_time_left: float = 0.0
var _sfx_dur: float = 0.1
var _sfx_elapsed: float = 0.0
var _sfx_lp: float = 0.0
var _sfx_lp2: float = 0.0
var _sfx_prev_n: float = 0.0

# 5 剧本数据驱动配置表（零硬编码分支）
const SCENARIO_PROFILES: Dictionary = {
	"no_glass": {
		"scale": [196.0, 220.0, 261.63, 293.66, 329.63, 392.0],
		"timbre": 0, # 陶埙五声
		"root_hz": 65.41,
		"interval": 3.1,
	},
	"no_rubber": {
		"scale": [146.83, 174.61, 196.0, 220.0, 261.63, 293.66],
		"timbre": 1, # 冷钢脉冲
		"root_hz": 73.42,
		"interval": 1.85,
	},
	"no_gunpowder": {
		"scale": [220.0, 246.94, 293.66, 329.63, 392.0, 440.0],
		"timbre": 2, # 黄铜发条滴答+编钟
		"root_hz": 82.41,
		"interval": 2.4,
	},
	"no_medicine": {
		"scale": [164.81, 174.61, 220.0, 246.94, 261.63, 329.63],
		"timbre": 3, # 苦修低吟木钵
		"root_hz": 55.0,
		"interval": 3.7,
	},
	"supercond_e2": {
		"scale": [261.63, 293.66, 329.63, 369.99, 392.0, 493.88],
		"timbre": 4, # 利底亚晶振泛音
		"root_hz": 98.0,
		"interval": 2.6,
	},
}


func _ready() -> void:
	_rng.seed = 20261229
	set_scenario(scenario_id)
	if DisplayServer.get_name() == "headless":
		_enabled = false
		return
	_player = AudioStreamPlayer.new()
	var gen := AudioStreamGenerator.new()
	gen.mix_rate = SAMPLE_RATE
	gen.buffer_length = 0.14
	_player.stream = gen
	_player.volume_db = -12.5
	add_child(_player)
	_player.play()
	_playback = _player.get_stream_playback() as AudioStreamGeneratorPlayback
	_enabled = (_playback != null)


func set_muted(m: bool) -> void:
	muted = m
	if _player != null:
		_player.stream_paused = m


func set_scenario(new_scenario_id: String) -> void:
	var key: String = new_scenario_id.strip_edges().to_lower()
	if not SCENARIO_PROFILES.has(key):
		key = "no_glass"
	scenario_id = key
	var prof: Dictionary = SCENARIO_PROFILES[key]
	var raw_scale: Array = prof.get("scale", [196.0, 220.0, 261.63, 293.66, 329.63, 392.0])
	_sc_scale.clear()
	for f: Variant in raw_scale:
		_sc_scale.append(float(f))
	_sc_timbre = int(prof.get("timbre", 0))
	_sc_root_hz = float(prof.get("root_hz", 65.41))
	_sc_note_interval = float(prof.get("interval", 2.9))
	_note_freq = _sc_scale[0]
	_note_prev_freq = _sc_scale[0]
	_note_timer = 0.35
	_note_step = 0
	_note_env_age = 99.0


func play_sfx(kind: String) -> void:
	_sfx_kind = kind
	_sfx_elapsed = 0.0
	_sfx_lp = 0.0
	_sfx_lp2 = 0.0
	match kind:
		"build":
			_sfx_dur = 0.24
		"ancient_demolish":
			_sfx_dur = 0.62
		"kiln_out":
			_sfx_dur = 0.78
		"decree":
			_sfx_dur = 0.68
		"mutation_d":
			_sfx_dur = 1.15
		"curtain_drop":
			_sfx_dur = 1.38
		"achievement":
			_sfx_dur = 0.78
		"frost_death":
			_sfx_dur = 1.28
		_:
			_sfx_dur = 0.16
	_sfx_time_left = _sfx_dur


func _process(_delta: float) -> void:
	if speculum_phase != _last_phase:
		if speculum_phase == "sky_lookup":
			_sky_lookup_elapsed = 0.0
		_last_phase = speculum_phase

	if not _enabled or muted or _playback == null:
		return

	var frames: int = _playback.get_frames_available()
	if frames <= 0:
		return

	var dt: float = 1.0 / SAMPLE_RATE
	var count: int = mini(frames, MAX_FRAMES_PER_TICK)
	var target_storm: float = clampf(storm_intensity, 0.0, 1.0)
	var target_warmth: float = clampf(warmth_intensity, 0.0, 1.0)
	var target_wipe: float = 0.50 if speculum_phase == "dual" else clampf(wipe_ratio, 0.0, 1.0)

	for _i: int in range(count):
		_t += dt
		_smoothed_storm += (target_storm - _smoothed_storm) * 0.0006
		_smoothed_warmth += (target_warmth - _smoothed_warmth) * 0.0006
		_smoothed_wipe += (target_wipe - _smoothed_wipe) * 0.0012

		# 第 5 代相态包络：sky_lookup 先 0.6s 暴雪骤停真空静默，再渐入银河弦乐
		var target_amb: float = 1.0
		var target_star: float = 0.0
		var target_earth: float = 0.0
		if speculum_phase == "sky_lookup":
			_sky_lookup_elapsed += dt
			target_amb = 0.012
			if _sky_lookup_elapsed > SKY_SILENCE_SEC:
				var fade_t: float = clampf((_sky_lookup_elapsed - SKY_SILENCE_SEC) / SKY_FADEIN_SEC, 0.0, 1.0)
				target_star = fade_t * fade_t * (3.0 - 2.0 * fade_t)
		elif speculum_phase == "dual" or speculum_phase == "wipe":
			target_amb = 0.08
			var angle: float = _smoothed_wipe * (PI * 0.5)
			target_earth = sin(angle)
			target_star = cos(angle)

		var amb_rate: float = 0.0028 if speculum_phase == "sky_lookup" else 0.0008
		_ambience_env += (target_amb - _ambience_env) * amb_rate
		_star_pad_gain += (target_star - _star_pad_gain) * 0.0012
		_earth_hum_gain += (target_earth - _earth_hum_gain) * 0.0012

		var raw_l: float = _rng.randf_range(-1.0, 1.0)
		var raw_r: float = _rng.randf_range(-1.0, 1.0)
		var out_l: float = 0.0
		var out_r: float = 0.0

		# === 层 1：双极低通 + 带通扫频呼啸山谷风雪 ===
		if _ambience_env > 0.005:
			var gust_l: float = 0.5 + 0.5 * sin(_t * 0.27 + sin(_t * 0.11) * 1.4)
			var gust_r: float = 0.5 + 0.5 * sin(_t * 0.29 + 0.9 + sin(_t * 0.09) * 1.2)
			var cut_l: float = clampf(0.014 + _smoothed_storm * 0.058 + gust_l * (0.018 + _smoothed_storm * 0.032), 0.01, 0.18)
			var cut_r: float = clampf(0.013 + _smoothed_storm * 0.056 + gust_r * (0.019 + _smoothed_storm * 0.030), 0.01, 0.18)

			_lp1_l += (raw_l - _lp1_l) * cut_l
			_lp2_l += (_lp1_l - _lp2_l) * (cut_l * 0.85)
			_lp1_r += (raw_r - _lp1_r) * cut_r
			_lp2_r += (_lp1_r - _lp2_r) * (cut_r * 0.85)

			# 带通呼啸山谷风（SVF 近似，截止随阵风缓慢扫频）
			var f_l: float = clampf(0.032 + (_smoothed_storm * 0.055 + gust_l * 0.045), 0.02, 0.22)
			var f_r: float = clampf(0.036 + (_smoothed_storm * 0.052 + gust_r * 0.042), 0.02, 0.22)
			var q: float = lerpf(0.24, 0.11, _smoothed_storm) # 暴雪更啸叫
			var hp_l: float = raw_l - _bp_low_l - q * _bp_band_l
			_bp_band_l += f_l * hp_l
			_bp_low_l += f_l * _bp_band_l
			var hp_r: float = raw_r - _bp_low_r - q * _bp_band_r
			_bp_band_r += f_r * hp_r
			_bp_low_r += f_r * _bp_band_r

			var wind_amp: float = 0.09 + _smoothed_storm * 0.24
			var whistle_amp: float = _smoothed_storm * 0.068
			var w_l: float = _lp2_l * wind_amp + _bp_band_l * whistle_amp * (0.65 + 0.35 * gust_l)
			var w_r: float = _lp2_r * wind_amp + _bp_band_r * whistle_amp * (0.65 + 0.35 * gust_r)

			# === 层 2：温暖低频炉火共鸣 + 随机高通木柴微爆裂脉冲 ===
			var rumble_mod: float = 0.84 + 0.16 * sin(_t * 2.3 + sin(_t * 0.7) * 0.8)
			var hearth_base: float = (
				sin(_t * TAU * _sc_root_hz) * 0.072
				+ sin(_t * TAU * (_sc_root_hz * 1.5)) * 0.032
				+ sin(_t * TAU * (_sc_root_hz * 2.0)) * 0.014
			) * rumble_mod * _smoothed_warmth

			var hp_noise: float = raw_l - _prev_raw_n
			_prev_raw_n = raw_l
			if _crackle_env < 0.005 and _smoothed_warmth > 0.08:
				var crack_prob: float = (0.00018 + 0.00055 * _smoothed_warmth)
				if _rng.randf() < crack_prob:
					_crackle_env = _rng.randf_range(0.18, 0.55) * _smoothed_warmth
					_crackle_decay = _rng.randf_range(0.968, 0.991)
					_crackle_pan = _rng.randf_range(-0.65, 0.65)
			else:
				_crackle_env *= _crackle_decay
			var crack_sig: float = hp_noise * _crackle_env * 0.28

			# === 层 3：5 剧本音阶与音色纹理 ===
			var motif_s: Vector2 = _step_scenario_motif(dt)
			out_l += (w_l + hearth_base + crack_sig * (1.0 - maxf(0.0, _crackle_pan)) + motif_s.x) * _ambience_env
			out_r += (w_r + hearth_base * 0.96 + crack_sig * (1.0 + minf(0.0, _crackle_pan)) + motif_s.y) * _ambience_env

		# === 层 4：第 5 代银河弦乐长音 + 0 号冷白电网低频嗡鸣 ===
		if _star_pad_gain > 0.003:
			var pad_breath: float = 0.86 + 0.14 * sin(_t * 0.42)
			var pad_l: float = (
				sin(_t * TAU * 130.81) * 0.095
				+ sin(_t * TAU * 196.00 + 0.3) * 0.075
				+ sin(_t * TAU * 293.30) * 0.052
				+ sin(_t * TAU * 329.63) * 0.044
				+ sin(_t * TAU * 493.25) * 0.028
				+ sin(_t * TAU * 587.33) * 0.014
			) * pad_breath
			var pad_r: float = (
				sin(_t * TAU * 131.05 + 0.4) * 0.095
				+ sin(_t * TAU * 195.72) * 0.075
				+ sin(_t * TAU * 293.98 + 0.7) * 0.052
				+ sin(_t * TAU * 329.95 + 0.2) * 0.044
				+ sin(_t * TAU * 494.40) * 0.028
				+ sin(_t * TAU * 586.60 + 0.5) * 0.014
			) * pad_breath
			# 银河和声在 dual/wipe 中略偏右声道
			var pan_star_l: float = 0.96 if speculum_phase == "sky_lookup" else 0.72
			var pan_star_r: float = 0.96 if speculum_phase == "sky_lookup" else 1.06
			out_l += pad_l * _star_pad_gain * pan_star_l
			out_r += pad_r * _star_pad_gain * pan_star_r

		if _earth_hum_gain > 0.003:
			var grid_pulse: float = 0.90 + 0.10 * sin(_t * TAU * 0.5)
			var buzz_base: float = sin(_t * TAU * 50.0) * 0.13 + sin(_t * TAU * 100.0) * 0.065 + sin(_t * TAU * 150.2) * 0.028
			var neon_hiss: float = _lp1_l * 0.06
			var hum_l: float = (buzz_base + neon_hiss + sin(_t * TAU * 220.4) * 0.016) * grid_pulse
			var hum_r: float = (buzz_base * 0.92 + sin(_t * TAU * 100.4) * 0.055) * grid_pulse
			# 0 号现实都市嗡鸣略偏左声道
			out_l += hum_l * _earth_hum_gain * 1.06
			out_r += hum_r * _earth_hum_gain * 0.68

		# === 层 5：8 类多包络/泛音/噪声瞬态拟音 ===
		if _sfx_time_left > 0.0:
			var sfx_pair: Vector2 = _step_sfx(dt, raw_l)
			out_l += sfx_pair.x
			out_r += sfx_pair.y

		_playback.push_frame(Vector2(clampf(out_l, -0.85, 0.85), clampf(out_r, -0.85, 0.85)))


func _step_scenario_motif(dt: float) -> Vector2:
	_note_timer -= dt
	if _note_timer <= 0.0:
		_note_prev_freq = _note_freq
		var idx: int = (_note_step * 2 + (_note_step % 3)) % _sc_scale.size()
		_note_freq = _sc_scale[idx]
		_note_step += 1
		_note_env_age = 0.0
		_note_timer = _sc_note_interval * (0.86 + 0.28 * float((_note_step * 37) % 10) / 10.0)

	_note_env_age += dt
	var ml: float = 0.0
	var mr: float = 0.0

	match _sc_timbre:
		0:
			# no_glass: 陶埙五声（温润气息 + 柔和下滑过渡 + 奇次谐波）
			var glide: float = clampf(_note_env_age / 0.14, 0.0, 1.0)
			var f: float = lerpf(_note_prev_freq, _note_freq, glide)
			var env: float = clampf(_note_env_age / 0.28, 0.0, 1.0) * exp(-_note_env_age * 0.92)
			var vibr: float = 1.0 + 0.0055 * sin(_t * 4.8)
			var body: float = (
				sin(_t * TAU * f * vibr) * 0.055
				+ sin(_t * TAU * f * 2.0 * vibr) * 0.012
				+ sin(_t * TAU * f * 3.0 * vibr) * 0.008
			) * env
			var breath: float = _bp_band_l * 0.032 * env
			ml = body + breath
			mr = body * 0.94 - breath * 0.5
		1:
			# no_rubber: 冷钢脉冲（短促规整金属基波 + 偏冷二次/三次谐波）
			var env1: float = clampf(_note_env_age / 0.008, 0.0, 1.0) * exp(-_note_env_age * 4.4)
			var s1: float = sin(_t * TAU * _note_freq)
			var s2: float = sin(_t * TAU * _note_freq * 2.0) * 0.45 + sin(_t * TAU * _note_freq * 3.0) * 0.22
			var cold: float = (s1 * 0.6 + s2 * 0.4) * env1 * 0.052
			var echo: float = sin(_t * TAU * _note_freq * 1.5) * exp(-maxf(0.0, _note_env_age - 0.18) * 6.0) * (0.018 if _note_env_age > 0.18 else 0.0)
			ml = cold + echo * 0.5
			mr = cold * 0.85 + echo
		2:
			# no_gunpowder: 黄铜发条擒纵滴答 + 柔和编钟
			_tick_timer -= dt
			if _tick_timer <= 0.0:
				_tick_timer = 0.625 # 96 BPM 精密滴答
				_tick_env = 0.14 if _tick_parity else 0.09
				_tick_parity = not _tick_parity
			_tick_env *= 0.978
			var tick_f: float = 1620.0 if _tick_parity else 1280.0
			var tick_s: float = sin(_t * TAU * tick_f) * _tick_env * 0.18
			var env2: float = clampf(_note_env_age / 0.012, 0.0, 1.0) * exp(-_note_env_age * 1.35)
			var chime: float = (
				sin(_t * TAU * _note_freq) * 0.048
				+ sin(_t * TAU * _note_freq * 2.41) * 0.016
				+ sin(_t * TAU * _note_freq * 3.92) * 0.008
			) * env2
			ml = chime + tick_s * (1.0 if _tick_parity else 0.45)
			mr = chime * 0.92 + tick_s * (0.45 if _tick_parity else 1.0)
		3:
			# no_medicine: 苦修低吟木钵（双音微差拍频长鸣）
			var env3: float = clampf(_note_env_age / 0.42, 0.0, 1.0) * exp(-_note_env_age * 0.58)
			var bowl_l: float = (sin(_t * TAU * _note_freq) * 0.055 + sin(_t * TAU * (_note_freq * 2.76)) * 0.012) * env3
			var bowl_r: float = (sin(_t * TAU * (_note_freq + 1.35)) * 0.055 + sin(_t * TAU * (_note_freq * 2.76 + 2.1)) * 0.012) * env3
			ml = bowl_l
			mr = bowl_r
		_:
			# supercond_e2: 利底亚晶振泛音（清澈高频微闪）
			var env4: float = clampf(_note_env_age / 0.04, 0.0, 1.0) * exp(-_note_env_age * 1.15)
			var shimmer: float = 0.8 + 0.2 * sin(_t * 6.5)
			var crys_l: float = (
				sin(_t * TAU * _note_freq) * 0.036
				+ sin(_t * TAU * _note_freq * 2.0) * 0.024 * shimmer
				+ sin(_t * TAU * _note_freq * 3.0) * 0.012
			) * env4
			var crys_r: float = (
				sin(_t * TAU * (_note_freq * 1.5)) * 0.026
				+ sin(_t * TAU * (_note_freq * 2.0 + 0.8)) * 0.020 * shimmer
			) * env4
			ml = crys_l
			mr = crys_r

	return Vector2(ml, mr)


func _step_sfx(dt: float, raw_n: float) -> Vector2:
	_sfx_time_left = maxf(0.0, _sfx_time_left - dt)
	_sfx_elapsed += dt
	var e: float = _sfx_elapsed
	var p: float = clampf(e / maxf(_sfx_dur, 0.001), 0.0, 1.0)
	var sl: float = 0.0
	var sr: float = 0.0

	match _sfx_kind:
		"build":
			# 低闷陶土落位：低通土石闷响 + 俯冲陶共振
			_sfx_lp += (raw_n - _sfx_lp) * 0.09
			var thud_env: float = exp(-e * 20.0)
			var clay_f: float = lerpf(168.0, 86.0, p)
			var sig: float = sin(_t * TAU * clay_f) * 0.28 * thud_env + _sfx_lp * 0.24 * exp(-e * 34.0)
			sl = sig
			sr = sig * 0.96
		"ancient_demolish":
			# 厚重石砖崩落 + 低频冲击 + 二次碎落
			_sfx_lp += (raw_n - _sfx_lp) * 0.14
			_sfx_lp2 += (_sfx_lp - _sfx_lp2) * 0.18
			var impact_env: float = exp(-e * 6.8)
			var sub_f: float = lerpf(88.0, 36.0, minf(1.0, e * 2.6))
			var sub: float = sin(_t * TAU * sub_f) * 0.34 * impact_env
			var rubble1: float = _sfx_lp2 * 0.42 * exp(-e * 5.2)
			var bounce_t: float = maxf(0.0, e - 0.19)
			var rubble2: float = (_sfx_lp * 0.26 * exp(-bounce_t * 14.0)) if e > 0.19 else 0.0
			var stone_hit: float = sin(_t * TAU * 124.0) * 0.14 * exp(-bounce_t * 18.0) if e > 0.19 else 0.0
			sl = sub + rubble1 + rubble2 + stone_hit
			sr = sub + rubble1 * 0.85 + rubble2 * 1.15 - stone_hit * 0.5
		"kiln_out":
			# 闷灭余烬嘶声 + 余温坠落低音
			var hp_n: float = raw_n - _sfx_prev_n
			_sfx_prev_n = raw_n
			_sfx_lp += (hp_n - _sfx_lp) * lerpf(0.28, 0.04, p)
			var hiss_env: float = clampf(e / 0.03, 0.0, 1.0) * exp(-e * 3.8)
			var coal_f: float = lerpf(192.0, 56.0, p)
			var sig_k: float = _sfx_lp * 0.32 * hiss_env + sin(_t * TAU * coal_f) * 0.16 * exp(-e * 4.5)
			sl = sig_k
			sr = sig_k * 0.90
		"decree":
			# 低沉木钟号角（稳重仪式感）
			var env_d: float = clampf(e / 0.035, 0.0, 1.0) * exp(-e * 3.4)
			var strike: float = sin(_t * TAU * 420.0) * 0.10 * exp(-e * 35.0)
			var horn: float = (
				sin(_t * TAU * 146.83) * 0.24
				+ sin(_t * TAU * 293.66) * 0.13
				+ sin(_t * TAU * 440.0) * 0.06
			) * env_d
			sl = horn + strike
			sr = horn * 0.96 + strike * 0.82
		"mutation_d":
			# 空灵泛音和弦（错峰晶澈起音）
			var n1: float = sin(_t * TAU * 392.0) * 0.13 * clampf(e / 0.06, 0.0, 1.0) * exp(-e * 2.1)
			var e2: float = maxf(0.0, e - 0.09)
			var n2: float = (sin(_t * TAU * 587.33) * 0.12 * clampf(e2 / 0.08, 0.0, 1.0) * exp(-e2 * 2.0)) if e > 0.09 else 0.0
			var e3: float = maxf(0.0, e - 0.20)
			var n3: float = (sin(_t * TAU * 739.99) * 0.10 * clampf(e3 / 0.08, 0.0, 1.0) * exp(-e3 * 1.9)) if e > 0.20 else 0.0
			var e4: float = maxf(0.0, e - 0.30)
			var n4: float = (sin(_t * TAU * 1174.66) * 0.06 * clampf(e4 / 0.08, 0.0, 1.0) * exp(-e4 * 2.2)) if e > 0.30 else 0.0
			sl = n1 + n2 * 0.72 + n3 * 1.0 + n4 * 0.65
			sr = n1 * 0.82 + n2 * 1.0 + n3 * 0.70 + n4 * 1.0
		"curtain_drop":
			# 巨幕低频震鸣 + 非谐波青铜泛音 + 空气撕裂噪声
			_sfx_lp += (raw_n - _sfx_lp) * lerpf(0.20, 0.03, p)
			var drop_env: float = clampf(e / 0.025, 0.0, 1.0) * exp(-e * 1.75)
			var boom: float = sin(_t * TAU * lerpf(82.0, 41.0, minf(1.0, e * 1.8))) * 0.30 * drop_env
			var sub_b: float = sin(_t * TAU * 55.0) * 0.18 * exp(-e * 1.3)
			var metal: float = (
				sin(_t * TAU * 220.0) * 0.10
				+ sin(_t * TAU * 348.5) * 0.08
				+ sin(_t * TAU * 612.0) * 0.045
			) * exp(-e * 2.4)
			var air_tear: float = _sfx_lp * 0.22 * exp(-e * 3.1)
			sl = boom + sub_b + metal * 0.90 + air_tear
			sr = boom + sub_b + metal * 1.08 + air_tear * 0.88
		"achievement":
			# 明亮双音钟鸣（C5 -> G5）
			var bell1: float = (
				sin(_t * TAU * 523.25) * 0.16
				+ sin(_t * TAU * 1046.5) * 0.07
				+ sin(_t * TAU * 1569.75) * 0.035
			) * clampf(e / 0.01, 0.0, 1.0) * exp(-e * 4.2)
			var ea: float = maxf(0.0, e - 0.14)
			var bell2: float = (
				sin(_t * TAU * 783.99) * 0.17
				+ sin(_t * TAU * 1567.98) * 0.08
				+ sin(_t * TAU * 2351.97) * 0.03
			) * clampf(ea / 0.01, 0.0, 1.0) * exp(-ea * 3.0) if e > 0.14 else 0.0
			sl = bell1 + bell2 * 0.85
			sr = bell1 * 0.85 + bell2
		"frost_death":
			# 寒风骤冷叹息钟
			_sfx_lp += (raw_n - _sfx_lp) * lerpf(0.16, 0.025, p)
			var sigh_env: float = clampf(e / 0.12, 0.0, 1.0) * exp(-e * 2.0)
			var toll_env: float = clampf(e / 0.02, 0.0, 1.0) * exp(-e * 1.9)
			var cold_bell: float = (
				sin(_t * TAU * lerpf(261.63, 246.94, p * 0.4)) * 0.14
				+ sin(_t * TAU * 196.0) * 0.16
				+ sin(_t * TAU * 293.66 * 1.06) * 0.045
			) * toll_env
			var frost_wind: float = _sfx_lp * 0.28 * sigh_env
			sl = cold_bell + frost_wind
			sr = cold_bell * 0.92 + frost_wind * 1.12
		_:
			var fb_env: float = exp(-e * 18.0)
			sl = sin(_t * TAU * 220.0) * 0.18 * fb_env
			sr = sl

	return Vector2(sl, sr)
