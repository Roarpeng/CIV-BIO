class_name OrbitCamera3D
extends Node3D

## 360° 平滑 3D 轨道相机支架
## 右键拖动 / Q,E 水平旋转 · 中键拖动 / Shift+右键 / R,F 调整俯仰 · 滚轮拉近细节 · WASD/方向键平移。

@export var min_distance: float = 5.2
@export var max_distance: float = 34.0
@export var min_pitch_deg: float = 20.0
@export var max_pitch_deg: float = 74.0

var target_focus: Vector3 = Vector3(0.0, 0.2, 0.0)
var target_yaw_deg: float = 38.0
var target_pitch_deg: float = 42.0
var target_distance: float = 16.5

var current_focus: Vector3 = Vector3(0.0, 0.2, 0.0)
var current_yaw_deg: float = 38.0
var current_pitch_deg: float = 42.0
var current_distance: float = 16.5

var _cinematic_active: bool = false
var _cinematic_pos: Vector3 = Vector3.ZERO
var _cinematic_look: Vector3 = Vector3(0.0, 12.0, 0.0)

var _shake_intensity: float = 0.0
var _shake_time_left: float = 0.0
var _shake_total_dur: float = 0.0
var _last_shake_offset: Vector3 = Vector3.ZERO
var _shake_rng := RandomNumberGenerator.new()

var camera: Camera3D


func _ready() -> void:
	_shake_rng.seed = 40961
	camera = Camera3D.new()
	camera.fov = 44.0
	camera.near = 0.2
	camera.far = 220.0
	add_child(camera)
	_apply_transform(true)


func trigger_shake(intensity: float = 0.25, duration: float = 0.35) -> void:
	var clamped_i: float = clampf(intensity, 0.0, 2.5)
	var clamped_d: float = clampf(duration, 0.02, 4.0)
	var current_eff: float = 0.0
	if _shake_time_left > 0.0 and _shake_total_dur > 0.001:
		current_eff = _shake_intensity * (_shake_time_left / _shake_total_dur)
	if clamped_i >= current_eff:
		_shake_intensity = clamped_i
		_shake_total_dur = clamped_d
		_shake_time_left = clamped_d
	else:
		_shake_time_left = maxf(_shake_time_left, clamped_d * 0.5)


func _process(delta: float) -> void:
	if _cinematic_active:
		if camera != null:
			# 先剥离上一帧震动偏移，防止 lerp 吞入残留位移造成漂移
			camera.global_position -= _last_shake_offset
			_last_shake_offset = Vector3.ZERO
			var ck: float = clampf(delta * 4.5, 0.0, 1.0)
			camera.global_position = camera.global_position.lerp(_cinematic_pos, ck)
			camera.look_at(_cinematic_look, Vector3.UP)
	else:
		var k: float = clampf(delta * 10.0, 0.0, 1.0)
		current_focus = current_focus.lerp(target_focus, k)
		current_yaw_deg = lerpf(current_yaw_deg, target_yaw_deg, k)
		current_pitch_deg = lerpf(current_pitch_deg, target_pitch_deg, k)
		current_distance = lerpf(current_distance, target_distance, k)
		_last_shake_offset = Vector3.ZERO
		_apply_transform(false)

	# 末尾施加阻尼随机微震（绝不永久偏移 orbit pivot / target）
	if _shake_time_left > 0.0 and camera != null:
		_shake_time_left = maxf(0.0, _shake_time_left - delta)
		var ratio: float = _shake_time_left / maxf(_shake_total_dur, 0.001)
		var damp: float = pow(ratio, 1.6)
		var amp: float = _shake_intensity * damp
		if amp > 0.0005:
			var s_off := Vector3(
				_shake_rng.randf_range(-1.0, 1.0) * amp,
				_shake_rng.randf_range(-0.75, 0.75) * amp,
				_shake_rng.randf_range(-1.0, 1.0) * amp
			)
			camera.global_position += s_off
			_last_shake_offset = s_off
		else:
			_last_shake_offset = Vector3.ZERO


func enter_sky_lookup(world_center: Vector3, immediate: bool = false) -> void:
	_cinematic_active = true
	_last_shake_offset = Vector3.ZERO
	_cinematic_pos = world_center + Vector3(1.2, 1.05, 5.1)
	_cinematic_look = world_center + Vector3(0.0, 5.2, -3.0)
	if camera != null:
		camera.fov = 62.0
		if immediate:
			camera.global_position = _cinematic_pos
			camera.look_at(_cinematic_look, Vector3.UP)


func exit_cinematic() -> void:
	_cinematic_active = false
	_last_shake_offset = Vector3.ZERO
	if camera != null:
		camera.fov = 44.0


func _apply_transform(immediate: bool) -> void:
	if camera == null:
		return
	var yaw: float = deg_to_rad(current_yaw_deg)
	var pitch: float = deg_to_rad(current_pitch_deg)
	var horiz: float = cos(pitch) * current_distance
	var offset := Vector3(
		sin(yaw) * horiz,
		sin(pitch) * current_distance,
		cos(yaw) * horiz
	)
	camera.global_position = current_focus + offset
	camera.look_at(current_focus, Vector3.UP)
	if immediate:
		target_focus = current_focus


func orbit(delta_yaw_deg: float, delta_pitch_deg: float) -> void:
	target_yaw_deg += delta_yaw_deg
	target_pitch_deg = clampf(target_pitch_deg + delta_pitch_deg, min_pitch_deg, max_pitch_deg)


func zoom(delta_dist: float) -> void:
	target_distance = clampf(target_distance + delta_dist, min_distance, max_distance)


func pan_local(right_amount: float, forward_amount: float, bounds: float = 14.0) -> void:
	var yaw: float = deg_to_rad(current_yaw_deg)
	var right := Vector3(cos(yaw), 0.0, -sin(yaw))
	var forward := Vector3(-sin(yaw), 0.0, -cos(yaw))
	target_focus += right * right_amount + forward * forward_amount
	target_focus.x = clampf(target_focus.x, -bounds, bounds)
	target_focus.z = clampf(target_focus.z, -bounds, bounds)


func set_preset(preset_id: String, immediate: bool = false) -> void:
	exit_cinematic()
	match preset_id:
		"closeup":
			target_focus = Vector3(0.0, 0.45, 0.0)
			target_pitch_deg = 26.0
			target_distance = 7.4
		"overview":
			target_focus = Vector3(0.0, 0.0, 0.0)
			target_pitch_deg = 62.0
			target_distance = 22.5
		"dual", "speculum_dual":
			target_focus = Vector3(0.0, 0.6, 1.2)
			target_yaw_deg = 4.0
			target_pitch_deg = 32.0
			target_distance = 27.5
		"speculum_wipe":
			target_focus = Vector3(0.0, 0.7, 0.4)
			target_yaw_deg = 12.0
			target_pitch_deg = 32.0
			target_distance = 20.5
		_:
			# standard
			target_focus = Vector3(0.0, 0.2, 0.0)
			target_yaw_deg = 38.0
			target_pitch_deg = 42.0
			target_distance = 16.5
	if immediate:
		current_focus = target_focus
		current_yaw_deg = target_yaw_deg
		current_pitch_deg = target_pitch_deg
		current_distance = target_distance
		_apply_transform(true)


func screen_to_world_ground(screen_pos: Vector2) -> Vector3:
	if camera == null:
		return Vector3.ZERO
	var origin: Vector3 = camera.project_ray_origin(screen_pos)
	var dir: Vector3 = camera.project_ray_normal(screen_pos)
	if absf(dir.y) < 0.0001:
		return Vector3.ZERO
	var t: float = -origin.y / dir.y
	if t < 0.0:
		return Vector3.ZERO
	return origin + dir * t


static func grid_to_world(gx: float, gy: float, gz: float = 0.0, offset_x: float = 0.0) -> Vector3:
	var half: float = (float(SettlementEngine.GRID_SIZE) - 1.0) * 0.5
	return Vector3(gx - half + offset_x, gz, gy - half)


func screen_to_grid(screen_pos: Vector2, offset_x: float = 0.0) -> Vector2i:
	var hit: Vector3 = screen_to_world_ground(screen_pos)
	var half: float = (float(SettlementEngine.GRID_SIZE) - 1.0) * 0.5
	return Vector2i(roundi(hit.x - offset_x + half), roundi(hit.z + half))


func pick_citizen_3d(screen_pos: Vector2, eng: SettlementEngine, offset_x: float = 0.0, max_px: float = 42.0) -> String:
	if camera == null or eng == null:
		return ""
	var best_id: String = ""
	var best_d: float = max_px
	for c: Dictionary in eng.citizens:
		var wp: Vector3 = grid_to_world(float(c["x"]), float(c["y"]), 0.55, offset_x)
		if camera.is_position_behind(wp):
			continue
		var sp: Vector2 = camera.unproject_position(wp)
		var d: float = sp.distance_to(screen_pos)
		if d < best_d:
			best_d = d
			best_id = str(c["id"])
	return best_id
