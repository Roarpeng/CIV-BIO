class_name SettlementEngine
extends RefCounted

## 14×14 等距活体聚落《碗口大的天》核心确定性仿真引擎（Godot 4.3 原生版）
## 对齐 src/settlement/settlementEngine.ts 的核心规则与反剧透设计。

const GRID_SIZE: int = 14
const COLD_SNAP_CYCLE_SEC: float = 75.0
const DOWNED_DEATH_SEC: float = 22.0
const COMPLETED_FLAG_PATH: String = "user://civbio_completed.flag"
const CONTROLLING_IDEA: String = "所谓必然，是人类把权宜之计当成永恒边界、把意外清理干净后剩下的窄路；而那个险些被你掐死的意外，才是破局的裂缝。"

const GEN_GIVEN_NAMES: Dictionary = {
	1: "元",
	2: "青",
	3: "明",
	4: "渡",
	5: "余",
}

const BUILD_TOOLS: Array[Dictionary] = [
	{
		"id": "inspect",
		"hotkey": "0",
		"name": "查看",
		"tag": "点选搭话",
		"short_desc": "点选居民搭话或查看地块温度",
		"effect_detail": "左键点击任意居民查看他正在做什么、体温与心情；右键随时搭话",
		"tradeoff_detail": "不消耗资源 · 悬停地块可看实时温度与天光状态",
		"heat_radius": 0.0,
		"wood_cost": 0,
		"clay_cost": 0,
		"min_gen": 1,
		"requires_mutation_d": false,
		"requires_gen4_stake": false,
		"accent_hex": "cbd5e1",
	},
	{
		"id": "clay_vault",
		"hotkey": "1",
		"name": "厚壁陶拱",
		"tag": "锁温·无窗",
		"short_desc": "低耗锁温 +14°C · 屋顶封闭无窗",
		"effect_detail": "最便宜的过冬庇护：在寒潮中迅速给周边 2 格升温保温 +14°C",
		"tradeoff_detail": "代价：屋顶几乎完全封死，只在中央留一个碗口大的烟孔",
		"heat_radius": 1.8,
		"wood_cost": 2,
		"clay_cost": 4,
		"min_gen": 1,
		"requires_mutation_d": false,
		"requires_gen4_stake": false,
		"accent_hex": "d97742",
	},
	{
		"id": "kiln",
		"hotkey": "2",
		"name": "红陶火窑",
		"tag": "供暖核心",
		"short_desc": "半径 4 格供暖 · 持续消耗木柴",
		"effect_detail": "点燃全城暖源：向半径 4 格辐射强力炉火，是寒潮夜的保命心脏",
		"tradeoff_detail": "代价：持续消耗木柴；若木柴归零将熄火降温",
		"heat_radius": 4.2,
		"wood_cost": 4,
		"clay_cost": 6,
		"min_gen": 1,
		"requires_mutation_d": false,
		"requires_gen4_stake": false,
		"accent_hex": "f97316",
	},
	{
		"id": "sky_corridor",
		"hotkey": "3",
		"name": "天窗连廊",
		"tag": "透光·净化",
		"short_desc": "透天光提士气 · 寒夜漏风耗柴",
		"effect_detail": "保持 100% 透天光并提升附近居民心情，还可净化邻格腐败孢子",
		"tradeoff_detail": "代价：四面敞风，冬夜散失热量并增加木柴消耗",
		"heat_radius": 0.0,
		"wood_cost": 5,
		"clay_cost": 3,
		"min_gen": 1,
		"requires_mutation_d": false,
		"requires_gen4_stake": false,
		"accent_hex": "e2e8f0",
	},
	{
		"id": "segregation_wall",
		"hotkey": "4",
		"name": "隔离高墙",
		"tag": "挡风·阻隔",
		"short_desc": "真阻挡寒风与寻路 · 外侧积怨",
		"effect_detail": "物理阻断热流与居民穿行，用来强行围护核心暖区节约燃料",
		"tradeoff_detail": "代价：墙外居民受冻抗议，并会在墙脚滋生怨气腐败孢子",
		"heat_radius": 0.0,
		"wood_cost": 0,
		"clay_cost": 4,
		"min_gen": 1,
		"requires_mutation_d": false,
		"requires_gen4_stake": false,
		"accent_hex": "64748b",
	},
	{
		"id": "lime_brush",
		"hotkey": "5",
		"name": "生石灰刷",
		"tag": "洁净·除苔",
		"short_desc": "刷净湿苔或孢子 · 整洁 +秩序",
		"effect_detail": "泼洒生石灰彻底烧净墙缝湿苔或腐败孢子，立刻提升整洁与秩序",
		"tradeoff_detail": "代价：把一切看似脏污的东西都抹平，地面变得干冷惨白",
		"heat_radius": 0.0,
		"wood_cost": 0,
		"clay_cost": 1,
		"min_gen": 2,
		"requires_mutation_d": false,
		"requires_gen4_stake": false,
		"accent_hex": "f8fafc",
	},
	{
		"id": "bio_leaf_dome",
		"hotkey": "6",
		"name": "发光叶膜穹顶",
		"tag": "保温·透星",
		"short_desc": "保温 +16°C · 100% 透星光免玻璃",
		"effect_detail": "由发光菌丝演变出的活体穹顶：温暖 2.8 格的同时完全透出银河星光",
		"tradeoff_detail": "无需玻璃与高耗木柴，证明「保命」与「看天」不必二选一",
		"heat_radius": 2.8,
		"wood_cost": 2,
		"clay_cost": 3,
		"min_gen": 3,
		"requires_mutation_d": true,
		"requires_gen4_stake": false,
		"accent_hex": "34d399",
	},
	{
		"id": "a_prime_tower",
		"hotkey": "7",
		"name": "玻璃硅片高塔",
		"tag": "高产·隔离",
		"short_desc": "高产高温 · 周边高墙阴影隔离",
		"effect_detail": "商团带来的高效率玻璃硅片方案：提供强力供暖与额外柴陶产能",
		"tradeoff_detail": "代价：遮蔽天光并固化高墙分治，重新锁回老路",
		"heat_radius": 3.4,
		"wood_cost": 6,
		"clay_cost": 8,
		"min_gen": 4,
		"requires_mutation_d": false,
		"requires_gen4_stake": true,
		"accent_hex": "38bdf8",
	},
	{
		"id": "demolish",
		"hotkey": "X",
		"name": "拆除 / 拆桩",
		"tag": "拆除·退材",
		"short_desc": "拆除建筑、孢子或拔除施工桩",
		"effect_detail": "拆掉已有建筑（退还部分陶土/木柴）、铲除孢子或拔除商团施工桩",
		"tradeoff_detail": "至少保留 1 座火窑以免全城失温",
		"heat_radius": 0.0,
		"wood_cost": 0,
		"clay_cost": 0,
		"min_gen": 1,
		"requires_mutation_d": false,
		"requires_gen4_stake": false,
		"accent_hex": "fb7185",
	},
]

# 基础身份与时代状态
var scenario_id: String = "no_glass"
var seed_value: int = 4821
var latest_bio_state: Dictionary = {}
var generation: int = 1
var years_elapsed: int = 0
var player_name: String = "沈元"
var player_role: String = "掌灶人"
var player_motto: String = "先活过今晚再说"
var surname: String = "沈"

# 资源与气象寒潮
var wood: float = 42.0
var clay: float = 46.0
var ambient_temp: float = -18.0
var base_ambient_temp: float = -18.0
var cold_snap_progress: float = 0.0
var cold_snap_peak_temp: float = -30.0
var cold_snap_survived: bool = false
var kiln_lit: bool = true

# 时钟与速度
var gen_elapsed_sec: float = 0.0
var total_elapsed_sec: float = 0.0
var paused: bool = false
var speed: int = 1

# 地图、居民、粒子与日志
var tiles: Array = []          # Array of Array of Dictionary
var citizens: Array[Dictionary] = []
var fallen_citizens: Array[Dictionary] = []  # 记录冻毙居民 {name, role, gen, sec}
var active_laws: Array[Dictionary] = []      # 记录生效中的长期祖训 {command, law_title, gen, fuel_mult, gather_mult, block_auto_purge, mood_bias}
var particles: Array[Dictionary] = []
var events_log: Array[Dictionary] = []
var decree_history: Array[Dictionary] = []
var snapshots: Dictionary = {} # 2 / 3 -> snapshot Dictionary

# 剧情与物理标志
var moss_ever_spawned: bool = true
var moss_unlocked_mutation_d: bool = false
var moss_ever_purged_all: bool = false
var a_prime_stake_placed: bool = false
var a_prime_accepted: bool = false
var a_prime_demolished: bool = false
var xiaohe_spoke: bool = false

# 统计指标
var order_score: float = 52.0
var cleanliness_score: float = 58.0
var city_sky_ratio: float = 0.9
var xiaohe_sky_ratio: float = 0.9
var vault_count: int = 0
var ancient_vault_count: int = 0
var demolished_ancient_count: int = 0
var leaf_dome_count: int = 0
var moss_count: int = 0
var rot_count: int = 0
var lime_count: int = 0
var wall_count: int = 0
var corridor_count: int = 0
var tower_count: int = 0
var kiln_count: int = 0
var alive_count: int = 0
var downed_count: int = 0
var frostbitten_count: int = 0
var protesting_count: int = 0

# 反馈与危机事件
var last_build_feedback: Dictionary = {}
var last_crisis_event: Dictionary = {}
var _crisis_seq: int = 0
var _moss_spawn_timer: float = 6.5
var _rot_spread_timer: float = 9.0
var _resource_tick_timer: float = 0.0
var _cor_feedback_timer: float = 18.0
var _eco_warn_timer: float = 20.0
var _auto_purge_timer: float = 16.0
var mutation_flash_sec: float = 0.0
var _rng_state: int = 4821


func _init() -> void:
	init_settlement()


func _next_rand() -> float:
	_rng_state = int((_rng_state * 1664525 + 1013904223) & 0xFFFFFFFF)
	return float(_rng_state) / 4294967296.0


func _push_log(text: String, tone: String = "info") -> void:
	events_log.append({
		"id": "ev_%d_%d_%d" % [generation, int(total_elapsed_sec * 10.0), events_log.size()],
		"gen": generation,
		"sec": int(total_elapsed_sec),
		"text": text,
		"tone": tone,
	})


func record_decree(command_text: String, action_enum: String, summary: String, verdict_tag: String = "decree") -> void:
	decree_history.append({
		"gen": generation,
		"sec": int(total_elapsed_sec),
		"command": command_text.strip_edges().left(60),
		"action_enum": action_enum,
		"summary": summary.strip_edges().left(120),
		"verdict_tag": verdict_tag,
	})
	_push_log("口令「%s」→ %s" % [command_text.strip_edges().left(24), summary.strip_edges().left(48)], "wonder" if verdict_tag == "kind" else ("warn" if verdict_tag == "rejected" else "info"))
	if events_log.size() > 24:
		events_log.pop_front()


func _emit_crisis(kind: String, gx: int, gy: int, text: String) -> void:
	_crisis_seq += 1
	last_crisis_event = {
		"kind": kind,
		"x": gx,
		"y": gy,
		"text": text,
		"seq": _crisis_seq,
	}


func get_leader_name() -> String:
	if generation == 1:
		return player_name
	return "%s%s" % [surname, str(GEN_GIVEN_NAMES.get(generation, "余"))]


static func mark_run_completed() -> void:
	var fa: FileAccess = FileAccess.open(COMPLETED_FLAG_PATH, FileAccess.WRITE)
	if fa != null:
		fa.store_string("completed")
		fa.close()


static func is_any_run_completed() -> bool:
	return FileAccess.file_exists(COMPLETED_FLAG_PATH)


func has_completed_any_run() -> bool:
	return SettlementEngine.is_any_run_completed()


func get_active_bio_effects() -> Array[String]:
	var out: Array[String] = []
	var raw: Variant = latest_bio_state.get("active_effects", [])
	if typeof(raw) == TYPE_ARRAY:
		for item: Variant in (raw as Array):
			out.append(str(item))
	return out


func _get_law_modifiers() -> Dictionary:
	var fuel_mult: float = 1.0
	var gather_mult: float = 1.0
	var mood_bias: float = 0.0
	var block_auto_purge: bool = false
	for law: Dictionary in active_laws:
		fuel_mult *= float(law.get("fuel_mult", 1.0))
		gather_mult *= float(law.get("gather_mult", 1.0))
		mood_bias += float(law.get("mood_bias", 0.0))
		if bool(law.get("block_auto_purge", false)):
			block_auto_purge = true
	return {
		"fuel_mult": clampf(fuel_mult, 0.70, 1.40),
		"gather_mult": clampf(gather_mult, 0.65, 1.40),
		"mood_bias": clampf(mood_bias, -4.0, 4.0),
		"block_auto_purge": block_auto_purge,
	}


func get_tool_spec(tool_id: String) -> Dictionary:
	for spec: Dictionary in BUILD_TOOLS:
		if spec["id"] == tool_id:
			return spec
	return {}


func get_scenario_tool_spec(tool_id: String) -> Dictionary:
	var base: Dictionary = get_tool_spec(tool_id)
	if base.is_empty():
		return {}
	var spec: Dictionary = base.duplicate(true)
	var sc: Dictionary = ScenarioCatalog.get_scenario(scenario_id)
	var vault_n: String = str(sc.get("vault_name", "厚壁陶拱"))
	var kiln_n: String = str(sc.get("kiln_name", "红陶火窑"))
	var moss_n: String = str(sc.get("moss_name", "墙缝湿苔"))
	var dome_n: String = str(sc.get("dome_name", "发光叶膜穹顶"))
	var tower_n: String = str(sc.get("tower_name", "玻璃硅片高塔"))
	var corridor_n: String = str(sc.get("corridor_name", "天窗连廊"))
	var wall_n: String = str(sc.get("wall_name", "隔离高墙"))
	match tool_id:
		"clay_vault":
			spec["name"] = vault_n
		"kiln":
			spec["name"] = kiln_n
		"sky_corridor":
			spec["name"] = corridor_n
		"segregation_wall":
			spec["name"] = wall_n
		"bio_leaf_dome":
			spec["name"] = dome_n
		"a_prime_tower":
			spec["name"] = tower_n
	for field_key: String in ["short_desc", "effect_detail", "tradeoff_detail"]:
		var txt: String = str(spec.get(field_key, ""))
		txt = txt.replace("厚壁陶拱", vault_n)
		txt = txt.replace("红陶火窑", kiln_n)
		txt = txt.replace("墙缝湿苔", moss_n)
		txt = txt.replace("湿苔", moss_n)
		txt = txt.replace("发光叶膜穹顶", dome_n)
		txt = txt.replace("玻璃硅片高塔", tower_n)
		txt = txt.replace("天窗连廊", corridor_n)
		txt = txt.replace("隔离高墙", wall_n)
		spec[field_key] = txt
	return spec


func is_tool_available(tool_id: String) -> bool:
	var spec: Dictionary = get_tool_spec(tool_id)
	if spec.is_empty():
		return false
	if generation < int(spec["min_gen"]):
		return false
	if bool(spec["requires_mutation_d"]) and not moss_unlocked_mutation_d:
		return false
	if bool(spec["requires_gen4_stake"]) and not a_prime_stake_placed:
		return false
	return true


func get_tile(x: int, y: int) -> Dictionary:
	if x < 0 or x >= GRID_SIZE or y < 0 or y >= GRID_SIZE:
		return {}
	return tiles[y][x]


func get_tile_hover_label(tile: Dictionary) -> String:
	if tile.is_empty():
		return ""
	var sc: Dictionary = ScenarioCatalog.get_scenario(scenario_id)
	var vault_n: String = str(sc.get("vault_name", "厚壁陶拱"))
	var kiln_n: String = str(sc.get("kiln_name", "红陶火窑"))
	var moss_n: String = str(sc.get("moss_name", "墙缝湿苔"))
	var dome_n: String = str(sc.get("dome_name", "发光叶膜穹顶"))
	var tower_n: String = str(sc.get("tower_name", "玻璃硅片高塔"))
	var corridor_n: String = str(sc.get("corridor_name", "天窗连廊"))
	var wall_n: String = str(sc.get("wall_name", "隔离高墙"))
	var kind: String = str(tile["kind"])
	match kind:
		"snow":
			return "冻雪空地"
		"forest":
			return "松林（可砍柴）"
		"clay_pit":
			return "河岸泥坑（可挖陶土）"
		"kiln":
			if not kiln_lit:
				return "熄灭的%s（缺柴）" % kiln_n
			return "老%s · 持续供暖" % kiln_n if bool(tile["ancient"]) else "%s · 持续供暖" % kiln_n
		"clay_vault":
			return "老城%s · 锁温无窗" % vault_n if bool(tile["ancient"]) else "%s · 锁温 +14°C / 遮天光" % vault_n
		"sky_corridor":
			return "%s · 透光 +士气 / 微漏风" % corridor_n
		"segregation_wall":
			return "%s · 挡风 / 阻断寻路" % wall_n
		"moss_patch":
			# 严禁在第 1/2 代剧透突变 D
			if moss_unlocked_mutation_d:
				return "发光菌丝苔膜 · 自发保温 +4°C / 透微光"
			return "%s · 整洁 -2 / 微保温 +1°C" % moss_n
		"lime_washed":
			return "石灰白灰地 · 整洁干燥"
		"bio_leaf_dome":
			return "%s · 保温 +16°C / 100%% 透星光" % dome_n
		"rot_spore":
			return "休眠灰斑孢子（可刷净）" if bool(tile.get("dormant", false)) else "腐败怨气孢子 · 会向邻格蔓延"
		"a_prime_stake":
			return "A′ 商团施工桩 · 可用「拆除」拔除或建%s" % tower_n
		"a_prime_tower":
			return "%s · 高产高温 / 高墙阴影" % tower_n
		_:
			return kind


func _make_empty_grid(seed_val: int) -> Array:
	var s: int = seed_val
	var grid: Array = []
	for y in range(GRID_SIZE):
		var row: Array = []
		for x in range(GRID_SIZE):
			s = int((s * 1664525 + 1013904223) & 0xFFFFFFFF)
			row.append({
				"x": x,
				"y": y,
				"kind": "snow",
				"built_gen": 1,
				"ancient": false,
				"temperature": -18.0,
				"sky_open": 1.0,
				"richness": 1.0,
				"variant": float(s) / 4294967296.0,
				"glow": 0.0,
				"dormant": false,
			})
		grid.append(row)
	return grid


func _make_citizen(
	cid: String,
	cname: String,
	crole: String,
	robe_hex: String,
	cx: float,
	cy: float,
	thought_text: String,
	is_child: bool = false,
	is_envoy: bool = false
) -> Dictionary:
	return {
		"id": cid,
		"name": cname,
		"role": crole,
		"robe_color": Color(robe_hex),
		"x": cx,
		"y": cy,
		"target_x": cx,
		"target_y": cy,
		"warmth": 72.0,
		"mood": 66.0,
		"task": "idle",
		"carry": "none",
		"walk_phase": _next_rand() * TAU,
		"thought": thought_text,
		"bubble_text": "",
		"bubble_until_sec": 0.0,
		"bubble_tone": "normal",
		"is_child": is_child,
		"is_envoy": is_envoy,
		"frostbitten": false,
		"downed": false,
		"downed_sec": 0.0,
		"protesting": false,
	}


func init_settlement(
	p_name: String = "沈元",
	p_role: String = "掌灶人",
	p_motto: String = "先活过今晚再说",
	seed_val: int = 4821
) -> void:
	player_name = p_name.strip_edges().left(6)
	if player_name.is_empty():
		player_name = "沈元"
	surname = player_name.left(1)
	player_role = p_role.strip_edges().left(12)
	if player_role.is_empty():
		player_role = "掌灶人"
	player_motto = p_motto.strip_edges().left(28)
	if player_motto.is_empty():
		player_motto = "先活过今晚再说"

	_rng_state = seed_val
	seed_value = seed_val
	generation = 1
	years_elapsed = 0
	wood = 42.0
	clay = 46.0
	base_ambient_temp = -18.0
	ambient_temp = -18.0
	cold_snap_progress = 0.0
	cold_snap_peak_temp = -30.0
	cold_snap_survived = false
	kiln_lit = true
	gen_elapsed_sec = 0.0
	total_elapsed_sec = 0.0
	paused = false
	speed = 1

	moss_ever_spawned = true
	moss_unlocked_mutation_d = false
	moss_ever_purged_all = false
	a_prime_stake_placed = false
	a_prime_accepted = false
	a_prime_demolished = false
	xiaohe_spoke = false
	order_score = 52.0
	cleanliness_score = 58.0
	demolished_ancient_count = 0
	last_build_feedback = {}
	last_crisis_event = {}
	_crisis_seq = 0
	_moss_spawn_timer = 6.5
	_rot_spread_timer = 9.0
	_resource_tick_timer = 0.0
	_cor_feedback_timer = 18.0
	_eco_warn_timer = 20.0
	_auto_purge_timer = 16.0
	mutation_flash_sec = 0.0
	fallen_citizens.clear()
	active_laws.clear()
	particles.clear()
	events_log.clear()
	decree_history.clear()
	snapshots.clear()

	tiles = _make_empty_grid(seed_val)

	# 外围松林（木柴）
	var forests: Array = [
		[0, 1], [1, 0], [1, 1], [0, 2], [2, 0],
		[12, 0], [13, 0], [13, 1], [12, 1], [13, 2],
		[0, 12], [0, 13], [1, 13], [1, 12],
		[12, 12], [13, 12], [12, 13], [13, 13],
	]
	for coord: Array in forests:
		tiles[coord[1]][coord[0]]["kind"] = "forest"

	# 河岸泥坑（陶土）
	var clay_pits: Array = [
		[3, 12], [4, 12], [4, 13],
		[10, 11], [11, 11], [10, 12],
		[11, 3], [12, 4],
	]
	for coord: Array in clay_pits:
		tiles[coord[1]][coord[0]]["kind"] = "clay_pit"

	# 初始中心火窑 + 2 座厚壁陶拱 + 1 格静默墙缝湿苔
	tiles[6][6]["kind"] = "kiln"
	tiles[6][7]["kind"] = "clay_vault"
	tiles[7][6]["kind"] = "clay_vault"
	tiles[7][7]["kind"] = "moss_patch"

	# 第 1 代居民（严格零剧透：不提前提及「刷洗」）
	citizens = [
		_make_citizen("c_potter", "老陶匠", "制陶长工", "b45309", 5.4, 6.2, "雪越下越紧，先把窑边围暖。"),
		_make_citizen("c_boy", "窑童", "添柴学徒", "0e7490", 7.3, 5.5, "火塘好暖，墙缝那撮绿苔湿漉漉的。"),
		_make_citizen("c_washer", "洗瓮老妇", "后勤婆子", "7c3aed", 6.2, 8.1, "大家挤一挤，别冻着孩子。"),
		_make_citizen("c_cutter", "赵木匠", "伐木工", "047857", 2.4, 2.2, "柴火快见底了，我去北坡砍一捆。"),
		_make_citizen("c_digger", "石泥匠", "采泥工", "a16207", 4.6, 11.4, "冻土硬得像铁，多挖几锹泥坯。"),
		_make_citizen("c_widow", "陈婶", "缝补妇人", "be123c", 5.2, 7.6, "只要屋顶不漏风，暗点也认了。"),
		_make_citizen("c_youth", "阿树", "年轻泥瓦匠", "2563eb", 8.2, 7.2, "砌厚墙最省事，抬头看不看天都行。"),
		_make_citizen("c_cook", "孙灶头", "煮粥人", "d97706", 6.0, 5.1, "先煮热粥撑过今晚。"),
		_make_citizen("c_girl", "二丫", "拾枝孩童", "db2777", 7.8, 8.4, "窑边那块砖有点热乎！", true, false),
		_make_citizen("c_elder", "周大爷", "老守夜人", "475569", 5.6, 8.8, "寒潮年年有，厚墙保命。"),
	]
	citizens[0]["bubble_text"] = "暴雪来了，快往火窑边砌陶拱！"
	citizens[0]["bubble_until_sec"] = 6.5

	_push_log("第 1 代 · %s（%s）点燃第一座窑火，口头禅：「%s」" % [player_name, player_role, player_motto], "info")
	recompute_fields()


func init_with_scenario(
	p_scenario_id: String,
	p_name: String = "沈元",
	p_role: String = "掌灶人",
	p_motto: String = "先活过今晚再说",
	seed_val: int = 4821
) -> void:
	var sc: Dictionary = ScenarioCatalog.get_scenario(p_scenario_id)
	scenario_id = str(sc["id"])
	init_settlement(p_name, p_role, p_motto, seed_val)
	base_ambient_temp = float(sc["initial_temp"])
	ambient_temp = base_ambient_temp
	wood = float(sc["initial_wood"])
	clay = float(sc["initial_clay"])
	order_score = float(sc["initial_order"])
	cleanliness_score = float(sc["initial_cleanliness"])
	_push_log("剧本【%s】载入：%s（挑战种子 %d）" % [str(sc["title"]), str(sc["subtitle"]), seed_val], "wonder")
	recompute_fields()


static func create_earth0_showcase() -> SettlementEngine:
	var eng := SettlementEngine.new()
	eng.init_settlement("0号地球", "工业标准线", "效率与洁净优先", 9001)
	eng.generation = 5
	eng.years_elapsed = 120
	eng.base_ambient_temp = -8.0
	eng.ambient_temp = -8.0
	eng.cold_snap_survived = true
	eng.kiln_lit = true
	for y in range(3, 11):
		for x in range(3, 11):
			if x == 3 or x == 10 or y == 3 or y == 10:
				eng.tiles[y][x]["kind"] = "segregation_wall"
			elif (x == 5 or x == 8) and (y == 5 or y == 8):
				eng.tiles[y][x]["kind"] = "a_prime_tower"
			elif (x + y) % 2 == 0 and x >= 4 and x <= 9 and y >= 4 and y <= 9:
				eng.tiles[y][x]["kind"] = "clay_vault"
				eng.tiles[y][x]["ancient"] = true
			else:
				eng.tiles[y][x]["kind"] = "lime_washed"
	eng.tiles[6][6]["kind"] = "a_prime_tower"
	eng.moss_ever_purged_all = true
	eng.recompute_fields()
	return eng


func _count_walls_between(x0: int, y0: int, x1: int, y1: int) -> int:
	var steps: int = maxi(absi(x1 - x0), absi(y1 - y0))
	if steps <= 1:
		return 0
	var walls: int = 0
	var last_kx: int = x0
	var last_ky: int = y0
	for i in range(1, steps):
		var t: float = float(i) / float(steps)
		var kx: int = roundi(lerpf(float(x0), float(x1), t))
		var ky: int = roundi(lerpf(float(y0), float(y1), t))
		if kx == last_kx and ky == last_ky:
			continue
		last_kx = kx
		last_ky = ky
		if kx == x1 and ky == y1:
			continue
		if str(tiles[ky][kx]["kind"]) == "segregation_wall":
			walls += 1
	return walls


func recompute_fields() -> void:
	vault_count = 0
	ancient_vault_count = 0
	leaf_dome_count = 0
	moss_count = 0
	rot_count = 0
	lime_count = 0
	wall_count = 0
	corridor_count = 0
	tower_count = 0
	kiln_count = 0

	var heat_sources: Array[Dictionary] = []
	var core_anchors: Array[Vector2i] = []

	for y in range(GRID_SIZE):
		for x in range(GRID_SIZE):
			var t: Dictionary = tiles[y][x]
			var kind: String = str(t["kind"])
			match kind:
				"kiln":
					kiln_count += 1
					core_anchors.append(Vector2i(x, y))
					if kiln_lit:
						heat_sources.append({"x": x, "y": y, "power": 36.0, "radius": 4.4})
				"clay_vault":
					vault_count += 1
					core_anchors.append(Vector2i(x, y))
					if bool(t["ancient"]):
						ancient_vault_count += 1
					heat_sources.append({"x": x, "y": y, "power": 14.0, "radius": 1.8})
				"bio_leaf_dome":
					leaf_dome_count += 1
					core_anchors.append(Vector2i(x, y))
					heat_sources.append({"x": x, "y": y, "power": 19.0, "radius": 2.8})
				"moss_patch":
					moss_count += 1
					heat_sources.append({
						"x": x,
						"y": y,
						"power": 7.0 if moss_unlocked_mutation_d else 2.0,
						"radius": 1.5,
					})
				"rot_spore":
					rot_count += 1
				"lime_washed":
					lime_count += 1
				"segregation_wall":
					wall_count += 1
				"sky_corridor":
					corridor_count += 1
				"a_prime_tower":
					tower_count += 1
					core_anchors.append(Vector2i(x, y))
					heat_sources.append({"x": x, "y": y, "power": 26.0, "radius": 3.4})

	# 温度场扩散 + 隔离高墙真衰减
	for y in range(GRID_SIZE):
		for x in range(GRID_SIZE):
			var t: Dictionary = tiles[y][x]
			var temp: float = ambient_temp
			for src: Dictionary in heat_sources:
				var sx: int = int(src["x"])
				var sy: int = int(src["y"])
				var d: float = Vector2(float(x - sx), float(y - sy)).length()
				var radius: float = float(src["radius"])
				if d <= radius:
					var wall_hits: int = _count_walls_between(sx, sy, x, y)
					var attenuation: float = pow(0.35, float(wall_hits))
					temp += float(src["power"]) * (1.0 - d / (radius + 0.6)) * attenuation
			if str(t["kind"]) == "sky_corridor":
				temp -= 3.5
			t["temperature"] = roundf(clampf(temp, -35.0, 38.0))

			var kind: String = str(t["kind"])
			if kind == "clay_vault" or kind == "segregation_wall" or kind == "a_prime_tower":
				t["sky_open"] = 0.0
			else:
				t["sky_open"] = 1.0

			if (kind == "moss_patch" and moss_unlocked_mutation_d) or kind == "bio_leaf_dome":
				t["glow"] = 1.0
			else:
				t["glow"] = 0.0

	# 核心生活热圈天空开放率（按火窑/陶拱/穹顶/高塔周边半径 1 格实测，砌 6-8 座陶拱即真实跌破 25%）
	var core_sky_sum: float = 0.0
	var core_count: int = 0
	if not core_anchors.is_empty():
		for y in range(GRID_SIZE):
			for x in range(GRID_SIZE):
				var in_core: bool = false
				for anchor: Vector2i in core_anchors:
					if absi(x - anchor.x) <= 1 and absi(y - anchor.y) <= 1:
						in_core = true
						break
				if in_core:
					core_sky_sum += float(tiles[y][x]["sky_open"])
					core_count += 1
	else:
		for y in range(3, 11):
			for x in range(3, 11):
				core_sky_sum += float(tiles[y][x]["sky_open"])
				core_count += 1
	city_sky_ratio = core_sky_sum / float(core_count) if core_count > 0 else 1.0

	# 小禾头顶 3×3 天空开放率
	var xiaohe: Dictionary = find_citizen_by_id("c_xiaohe")
	if xiaohe.is_empty() and not citizens.is_empty():
		xiaohe = citizens[0]
	if not xiaohe.is_empty():
		var cx: int = clampi(roundi(float(xiaohe["x"])), 0, GRID_SIZE - 1)
		var cy: int = clampi(roundi(float(xiaohe["y"])), 0, GRID_SIZE - 1)
		var s_sum: float = 0.0
		var s_cnt: int = 0
		for dy in range(-1, 2):
			for dx in range(-1, 2):
				var nx: int = cx + dx
				var ny: int = cy + dy
				if nx >= 0 and nx < GRID_SIZE and ny >= 0 and ny < GRID_SIZE:
					s_sum += float(tiles[ny][nx]["sky_open"])
					s_cnt += 1
		xiaohe_sky_ratio = s_sum / float(s_cnt) if s_cnt > 0 else city_sky_ratio
	else:
		xiaohe_sky_ratio = city_sky_ratio

	# 居民状态汇总
	alive_count = citizens.size()
	downed_count = 0
	frostbitten_count = 0
	protesting_count = 0
	for c: Dictionary in citizens:
		if bool(c.get("downed", false)):
			downed_count += 1
		if bool(c.get("frostbitten", false)):
			frostbitten_count += 1
		if bool(c.get("protesting", false)):
			protesting_count += 1

	latest_bio_state = CivBioKernel.evaluate(self, ScenarioCatalog.get_scenario(scenario_id))


func find_citizen_by_id(cid: String) -> Dictionary:
	for c: Dictionary in citizens:
		if str(c["id"]) == cid:
			return c
	return {}


func set_citizen_live_speech(
	cid: String,
	line: String,
	tone: String = "normal",
	duration_sec: float = 9.0
) -> bool:
	var c: Dictionary = find_citizen_by_id(cid)
	if c.is_empty():
		return false
	var clean: String = line.replace("\n", " ").replace("\r", " ").strip_edges().left(64)
	if clean.is_empty():
		return false
	c["bubble_text"] = clean
	c["bubble_until_sec"] = total_elapsed_sec + duration_sec
	c["bubble_tone"] = tone
	# 持久化写入内心念头，气泡消退后不会退回旧文案
	c["thought"] = clean
	return true


func get_advance_block_reason() -> String:
	if generation >= 5:
		return "已达终幕第 5 代"
	if not cold_snap_survived:
		var remain: int = maxi(1, ceili(COLD_SNAP_CYCLE_SEC * (1.0 - cold_snap_progress)))
		return "寒潮峰值未过（约 %ds）" % remain
	if not kiln_lit or kiln_count <= 0:
		return "火窑熄灭，需砍柴复燃"
	if alive_count > 0:
		var active_ratio: float = float(alive_count - downed_count) / float(alive_count)
		if active_ratio < 0.6:
			return "冻倒居民过多（可干活 %d%% < 60%%）" % roundi(active_ratio * 100.0)
	return ""


func can_advance_generation() -> bool:
	return get_advance_block_reason().is_empty()


func apply_tool(x: int, y: int, tool_id: String) -> Dictionary:
	if x < 0 or x >= GRID_SIZE or y < 0 or y >= GRID_SIZE:
		return {"ok": false, "reason": "超出地块范围"}
	var spec: Dictionary = get_tool_spec(tool_id)
	if spec.is_empty() or not is_tool_available(tool_id):
		return {"ok": false, "reason": "当前代数尚不可用"}
	if tool_id == "inspect":
		return {"ok": true}

	var tile: Dictionary = tiles[y][x]
	var kind: String = str(tile["kind"])

	if tool_id == "demolish":
		if kind == "a_prime_stake":
			tile["kind"] = "snow"
			a_prime_demolished = true
			a_prime_accepted = false
			wood += 4.0
			clay += 4.0
			_push_log("你亲手拔掉了 A′ 商团施工桩，拒绝把城墙再砌高。", "wonder")
			last_build_feedback = {"x": x, "y": y, "text": "已拔除施工桩", "until_sec": total_elapsed_sec + 2.2}
			var envoy: Dictionary = find_citizen_by_id("c_envoy")
			if not envoy.is_empty():
				set_citizen_live_speech("c_envoy", "你们迟早会为放弃十倍效率后悔的！", "warn", 6.5)
			recompute_fields()
			return {"ok": true, "changed_kind": "snow"}
		if kind == "forest" or kind == "clay_pit" or kind == "snow":
			return {"ok": false, "reason": "无建筑可拆"}
		if kind == "moss_patch":
			tile["kind"] = "snow"
			tile["glow"] = 0.0
			cleanliness_score = clampf(cleanliness_score + 3.0, 0.0, 100.0)
			recompute_fields()
			if moss_count == 0 and not moss_unlocked_mutation_d:
				moss_ever_purged_all = true
			last_build_feedback = {"x": x, "y": y, "text": "铲除湿苔", "until_sec": total_elapsed_sec + 1.8}
			return {"ok": true, "changed_kind": "snow"}
		if kind == "rot_spore":
			tile["kind"] = "snow"
			tile["dormant"] = false
			cleanliness_score = clampf(cleanliness_score + 4.0, 0.0, 100.0)
			last_build_feedback = {"x": x, "y": y, "text": "清除腐败孢子", "until_sec": total_elapsed_sec + 1.8}
			recompute_fields()
			return {"ok": true, "changed_kind": "snow"}
		if kind == "kiln" and kiln_count <= 1:
			return {"ok": false, "reason": "至少保留一座火窑"}
		if bool(tile.get("ancient", false)) and kind in ["clay_vault", "segregation_wall", "sky_corridor"]:
			var old_label: String = str(get_scenario_tool_spec(kind).get("name", kind))
			tile["kind"] = "snow"
			tile["ancient"] = false
			wood = maxf(0.0, wood - 2.0)
			clay += 1.0
			order_score = clampf(order_score - 9.0, 0.0, 100.0)
			demolished_ancient_count += 1
			var nearest_id: String = ""
			var nearest_dist: float = INF
			for c: Dictionary in citizens:
				c["mood"] = clampf(float(c["mood"]) - 6.0, 8.0, 100.0)
				if bool(c.get("is_envoy", false)):
					continue
				var d: float = Vector2(float(c["x"]) - float(x), float(c["y"]) - float(y)).length()
				if not bool(c.get("downed", false)) and d < nearest_dist:
					nearest_dist = d
					nearest_id = str(c["id"])
			if nearest_id.is_empty():
				for c: Dictionary in citizens:
					if not bool(c.get("is_envoy", false)):
						nearest_id = str(c["id"])
						break
			if not nearest_id.is_empty():
				set_citizen_live_speech(nearest_id, "那是祖辈留下的老砖，强拆会惹寒怨的！", "warn", 6.5)
			_emit_crisis("ancient_demolish", x, y, "强拆老%s！耗柴 2、仅退 1 陶，秩序 -9、全城心情 -6。" % old_label)
			_push_log("⚠ 拆毁前代固化老%s：木柴 -2，陶土 +1，秩序 -9，全城心情 -6。" % old_label, "warn")
			last_build_feedback = {"x": x, "y": y, "text": "强拆老砖 -2柴 +1陶 -9秩序", "until_sec": total_elapsed_sec + 2.4}
			recompute_fields()
			return {"ok": true, "changed_kind": "snow"}
		tile["kind"] = "snow"
		tile["ancient"] = false
		wood += 1.0
		clay += 2.0
		last_build_feedback = {"x": x, "y": y, "text": "已拆除 +2陶 +1柴", "until_sec": total_elapsed_sec + 1.8}
		recompute_fields()
		return {"ok": true, "changed_kind": "snow"}

	if tool_id == "lime_brush":
		if kind != "moss_patch" and kind != "rot_spore":
			return {"ok": false, "reason": "只可刷洗墙缝湿苔或腐败孢子"}
		if clay < float(spec["clay_cost"]):
			return {"ok": false, "reason": "陶土不足"}
		clay -= float(spec["clay_cost"])
		tile["kind"] = "lime_washed"
		tile["glow"] = 0.0
		tile["dormant"] = false
		order_score = clampf(order_score + 6.0, 0.0, 100.0)
		cleanliness_score = clampf(cleanliness_score + 9.0, 0.0, 100.0)
		last_build_feedback = {"x": x, "y": y, "text": "石灰净洗 +整洁 +秩序", "until_sec": total_elapsed_sec + 2.2}
		recompute_fields()
		if kind == "moss_patch" and moss_count == 0 and not moss_unlocked_mutation_d:
			moss_ever_purged_all = true
			_push_log("整座聚落的青苔已被生石灰彻底烧净，墙面洁白无菌。", "info")
		return {"ok": true, "changed_kind": "lime_washed"}

	# 标准建造工具
	if kind != "snow" and kind != "lime_washed" and kind != "moss_patch" and kind != "a_prime_stake" and kind != "rot_spore":
		return {"ok": false, "reason": "此地块已有建筑"}
	if kind == "a_prime_stake" and tool_id != "a_prime_tower":
		return {"ok": false, "reason": "先用「拆除」拔除施工桩"}
	var w_cost: float = float(spec["wood_cost"])
	var c_cost: float = float(spec["clay_cost"])
	if wood < w_cost or clay < c_cost:
		return {"ok": false, "reason": "资源不足（需 %d陶 %d柴）" % [int(c_cost), int(w_cost)]}

	wood -= w_cost
	clay -= c_cost
	var built_over_moss: bool = (kind == "moss_patch")
	tile["kind"] = tool_id
	tile["built_gen"] = generation
	tile["ancient"] = false
	tile["dormant"] = false

	var sc_build: Dictionary = ScenarioCatalog.get_scenario(scenario_id)
	match tool_id:
		"clay_vault":
			order_score = clampf(order_score + 2.0, 0.0, 100.0)
			last_build_feedback = {"x": x, "y": y, "text": "砌成%s · 保温 +14°C" % str(sc_build.get("vault_name", "厚壁陶拱")), "until_sec": total_elapsed_sec + 1.8}
		"kiln":
			if wood >= 4.0:
				kiln_lit = true
			var kiln_n: String = str(sc_build.get("kiln_name", "红陶火窑"))
			last_build_feedback = {"x": x, "y": y, "text": "点燃%s" % kiln_n, "until_sec": total_elapsed_sec + 1.8}
			_push_log("新点一座%s（消耗 6陶 4柴）。" % kiln_n, "info")
		"sky_corridor":
			last_build_feedback = {"x": x, "y": y, "text": "架设%s · 净化邻格" % str(sc_build.get("corridor_name", "天窗连廊")), "until_sec": total_elapsed_sec + 1.8}
			_purify_adjacent_rot(x, y)
		"segregation_wall":
			order_score = clampf(order_score + 4.0, 0.0, 100.0)
			last_build_feedback = {"x": x, "y": y, "text": "筑起%s" % str(sc_build.get("wall_name", "隔离高墙")), "until_sec": total_elapsed_sec + 1.8}
		"bio_leaf_dome":
			var dome_n: String = str(sc_build.get("dome_name", "发光叶膜穹顶"))
			last_build_feedback = {"x": x, "y": y, "text": "铺设%s · 透星光" % dome_n, "until_sec": total_elapsed_sec + 2.2}
			_push_log("你铺下一座%s——没有玻璃，头顶却亮如晴夜。" % dome_n, "wonder")
		"a_prime_tower":
			var tower_n: String = str(sc_build.get("tower_name", "玻璃硅片高塔"))
			a_prime_accepted = true
			order_score = clampf(order_score + 10.0, 0.0, 100.0)
			wood = minf(200.0, wood + 8.0)
			clay = minf(200.0, clay + 6.0)
			last_build_feedback = {"x": x, "y": y, "text": "竖起%s +效率" % tower_n, "until_sec": total_elapsed_sec + 2.4}
			_push_log("%s拔地而起——效率暴涨，阴影也重新划分了贵贱。" % tower_n, "warn")

	recompute_fields()
	if built_over_moss and moss_count == 0 and not moss_unlocked_mutation_d:
		moss_ever_purged_all = true

	# 生成建造尘土/荧光孢子粒子
	for _i in range(6):
		particles.append({
			"x": float(x) + (_next_rand() - 0.5) * 0.6,
			"y": float(y) + (_next_rand() - 0.5) * 0.6,
			"z": 0.25 + _next_rand() * 0.4,
			"vx": (_next_rand() - 0.5) * 1.1,
			"vy": (_next_rand() - 0.5) * 1.1,
			"vz": 0.8 + _next_rand() * 1.0,
			"life": 0.0,
			"max_life": 0.55 + _next_rand() * 0.35,
			"kind": "spore" if tool_id == "bio_leaf_dome" else "dust",
			"color": Color("34d399") if tool_id == "bio_leaf_dome" else Color("fde68a"),
			"size": 2.6,
		})

	return {"ok": true, "changed_kind": tool_id}


func _purify_adjacent_rot(x: int, y: int) -> void:
	for dir: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
		var nx: int = x + dir.x
		var ny: int = y + dir.y
		if nx >= 0 and nx < GRID_SIZE and ny >= 0 and ny < GRID_SIZE:
			if str(tiles[ny][nx]["kind"]) == "rot_spore":
				tiles[ny][nx]["kind"] = "snow"
				tiles[ny][nx]["dormant"] = false
				cleanliness_score = clampf(cleanliness_score + 4.0, 0.0, 100.0)


func _trigger_mutation_d() -> void:
	if moss_unlocked_mutation_d or moss_count == 0:
		return
	var sc: Dictionary = ScenarioCatalog.get_scenario(scenario_id)
	var moss_n: String = str(sc.get("moss_name", "墙缝湿苔"))
	var dome_n: String = str(sc.get("dome_name", "发光叶膜穹顶"))
	moss_unlocked_mutation_d = true
	mutation_flash_sec = 4.5
	_push_log("⚡ 深夜异变：当年未清净的%s突然绽放冷绿荧光，解锁「%s」！" % [moss_n, dome_n], "wonder")

	var first_moss: Dictionary = {}
	for y in range(GRID_SIZE):
		for x in range(GRID_SIZE):
			if str(tiles[y][x]["kind"]) == "moss_patch":
				tiles[y][x]["glow"] = 1.0
				if first_moss.is_empty():
					first_moss = tiles[y][x]

	if not first_moss.is_empty():
		var mx: int = int(first_moss["x"])
		var my: int = int(first_moss["y"])
		for dir: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = mx + dir.x
			var ny: int = my + dir.y
			if nx >= 0 and nx < GRID_SIZE and ny >= 0 and ny < GRID_SIZE and str(tiles[ny][nx]["kind"]) == "snow":
				tiles[ny][nx]["kind"] = "moss_patch"
				tiles[ny][nx]["glow"] = 1.0
				break
		_emit_crisis("mutation_d", mx, my, "%s竟然在寒夜里绽放冷绿荧光！" % moss_n)

	if not find_citizen_by_id("c_xiaohe").is_empty():
		set_citizen_live_speech("c_xiaohe", "快看！那撮%s自己在发光！" % moss_n, "wonder", 8.5)
	if not find_citizen_by_id("c_potter").is_empty():
		set_citizen_live_speech("c_potter", "当年差点一铲子埋掉的东西，居然亮起来了……", "wonder", 8.0)
	recompute_fields()


func _try_spawn_moss() -> void:
	if generation >= 3 or moss_count >= 4:
		return
	var candidates: Array[Vector2i] = []
	for y in range(2, GRID_SIZE - 2):
		for x in range(2, GRID_SIZE - 2):
			if str(tiles[y][x]["kind"]) != "snow":
				continue
			var near_warm_brick: bool = false
			for dir: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var nk: String = str(tiles[y + dir.y][x + dir.x]["kind"])
				if nk == "kiln" or nk == "clay_vault" or nk == "moss_patch":
					near_warm_brick = true
					break
			if near_warm_brick:
				candidates.append(Vector2i(x, y))
	if candidates.is_empty():
		return
	var pick: Vector2i = candidates[int(_next_rand() * float(candidates.size()))]
	tiles[pick.y][pick.x]["kind"] = "moss_patch"
	tiles[pick.y][pick.x]["built_gen"] = generation
	moss_ever_spawned = true
	cleanliness_score = clampf(cleanliness_score - 2.0, 0.0, 100.0)
	recompute_fields()


func _step_rot_spores() -> void:
	var active_rots: Array[Dictionary] = []
	for y in range(GRID_SIZE):
		for x in range(GRID_SIZE):
			var t: Dictionary = tiles[y][x]
			if str(t["kind"]) == "rot_spore":
				var temp: float = float(t["temperature"])
				# 温暖处转入休眠灰斑；寒风阴冷处保持活跃并蔓延
				t["dormant"] = (temp >= 6.0)
				if not bool(t["dormant"]):
					active_rots.append(t)

	if active_rots.is_empty() or rot_count >= 8:
		return
	var src: Dictionary = active_rots[int(_next_rand() * float(active_rots.size()))]
	var sx: int = int(src["x"])
	var sy: int = int(src["y"])
	for dir: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
		var nx: int = sx + dir.x
		var ny: int = sy + dir.y
		if nx >= 1 and nx < GRID_SIZE - 1 and ny >= 1 and ny < GRID_SIZE - 1:
			if str(tiles[ny][nx]["kind"]) == "snow":
				tiles[ny][nx]["kind"] = "rot_spore"
				tiles[ny][nx]["dormant"] = false
				cleanliness_score = clampf(cleanliness_score - 3.0, 0.0, 100.0)
				_emit_crisis("rot_spread", nx, ny, "寒风里的暗紫腐败孢子蔓延到了新地块！")
				_push_log("墙外暗紫腐败孢子正在蔓延，可用「生石灰刷」或「天窗连廊」净化。", "warn")
				recompute_fields()
				break


func _find_nearest_tile(cx: float, cy: float, target_kinds: Array[String]) -> Dictionary:
	var best: Dictionary = {}
	var best_d: float = INF
	for y in range(GRID_SIZE):
		for x in range(GRID_SIZE):
			var t: Dictionary = tiles[y][x]
			if not target_kinds.has(str(t["kind"])):
				continue
			var d: float = Vector2(float(x) - cx, float(y) - cy).length()
			if d < best_d:
				best_d = d
				best = t
	return best


func is_wall_at(fx: float, fy: float) -> bool:
	var gx: int = clampi(roundi(fx), 0, GRID_SIZE - 1)
	var gy: int = clampi(roundi(fy), 0, GRID_SIZE - 1)
	return str(tiles[gy][gx]["kind"]) == "segregation_wall"


func _step_bio_feedback(dt: float, sc: Dictionary, law_mods: Dictionary) -> void:
	var hormones: Dictionary = latest_bio_state.get("hormones", {})
	var debts: Dictionary = latest_bio_state.get("debts", {})
	var enzymes: Array = latest_bio_state.get("enzymes", [])
	var cor_val: float = float(hormones.get("cor", 50.0))
	var eco_debt: float = float(debts.get("eco", 0.0))
	var moss_n: String = str(sc.get("moss_name", "墙缝湿苔"))

	if cor_val >= 68.0:
		_cor_feedback_timer -= dt
		if _cor_feedback_timer <= 0.0:
			_cor_feedback_timer = 18.0
			var spawned_rot: bool = false
			if wall_count > 0 and rot_count < 8:
				for y in range(1, GRID_SIZE - 1):
					for x in range(1, GRID_SIZE - 1):
						var t: Dictionary = tiles[y][x]
						if str(t["kind"]) == "snow" and float(t["temperature"]) < -4.0:
							t["kind"] = "rot_spore"
							t["dormant"] = false
							_emit_crisis("cor_stress", x, y, "高压皮质醇 (COR %.0f) 在墙外寒地滋生了腐败孢子！" % cor_val)
							_push_log("⚠ 高压焦虑 (COR %.0f)：墙外滋生一格腐败孢子，且采集效率降至 75%%。" % cor_val, "warn")
							recompute_fields()
							spawned_rot = true
							break
					if spawned_rot:
						break
			if not spawned_rot:
				for c: Dictionary in citizens:
					if not bool(c.get("is_child", false)) and not bool(c.get("is_envoy", false)) and not bool(c.get("downed", false)):
						set_citizen_live_speech(str(c["id"]), "规矩绷得太紧了，大家快喘不过气！", "warn", 6.5)
						_push_log("⚠ 高压焦虑 (COR %.0f)：%s 发出抗议，全城采集效率降至 75%%。" % [cor_val, str(c["name"])], "warn")
						break
	else:
		_cor_feedback_timer = minf(18.0, _cor_feedback_timer + dt * 0.5)

	if eco_debt >= 62.0:
		_eco_warn_timer -= dt
		if _eco_warn_timer <= 0.0:
			_eco_warn_timer = 20.0
			_push_log("⚠ 生态熵债过高 (%.0f)：松林与泥源枯竭，采集产出降至 65%%。" % eco_debt, "warn")
	else:
		_eco_warn_timer = minf(20.0, _eco_warn_timer + dt * 0.5)

	if enzymes.has("purification_purge") and not bool(law_mods.get("block_auto_purge", false)) and moss_count > 0:
		_auto_purge_timer -= dt
		if _auto_purge_timer <= 0.0:
			_auto_purge_timer = 16.0
			var target_moss: Dictionary = _find_nearest_tile(6.5, 6.5, ["moss_patch"])
			if not target_moss.is_empty():
				var mx: int = int(target_moss["x"])
				var my: int = int(target_moss["y"])
				target_moss["kind"] = "lime_washed"
				target_moss["glow"] = 0.0
				cleanliness_score = clampf(cleanliness_score + 5.0, 0.0, 100.0)
				var speaker: Dictionary = find_citizen_by_id("c_inspector")
				if speaker.is_empty():
					for c: Dictionary in citizens:
						if not bool(c.get("is_child", false)) and not bool(c.get("is_envoy", false)) and not bool(c.get("downed", false)):
							speaker = c
							break
				if not speaker.is_empty():
					set_citizen_live_speech(str(speaker["id"]), "为了绝对洁净，无需请示！", "warn", 7.0)
				_emit_crisis("auto_purge", mx, my, "纯化冲动擅自将一格%s刷成了石灰白地！" % moss_n)
				_push_log("⚠ 变构纯化：%s 未经请示，自动刷净一格%s。" % [str(speaker.get("name", "市政管事")), moss_n], "warn")
				recompute_fields()
				if moss_count == 0 and not moss_unlocked_mutation_d:
					moss_ever_purged_all = true
	else:
		_auto_purge_timer = 16.0


func step_tick(raw_dt: float) -> void:
	if paused:
		return
	var dt: float = clampf(raw_dt, 0.0, 0.1) * float(speed)
	if dt <= 0.0:
		return

	gen_elapsed_sec += dt
	total_elapsed_sec += dt
	if mutation_flash_sec > 0.0:
		mutation_flash_sec = maxf(0.0, mutation_flash_sec - dt)

	var sc_phys: Dictionary = ScenarioCatalog.get_scenario(scenario_id)
	var law_mods: Dictionary = _get_law_modifiers()
	var cold_mult: float = float(sc_phys.get("cold_damage_mult", 1.0))
	var wood_yield_mult: float = float(sc_phys.get("wood_yield_mult", 1.0))
	var bio_hormones: Dictionary = latest_bio_state.get("hormones", {})
	var bio_debts: Dictionary = latest_bio_state.get("debts", {})
	var bio_enzymes: Array = latest_bio_state.get("enzymes", [])
	var enlightenment_active: bool = bio_enzymes.has("enlightenment_breaker")
	var gather_mult: float = float(law_mods["gather_mult"])
	if float(bio_hormones.get("cor", 50.0)) >= 68.0:
		gather_mult *= 0.75
	if float(bio_debts.get("eco", 0.0)) >= 62.0:
		gather_mult *= 0.65
	if enlightenment_active:
		gather_mult *= 1.15

	# 寒潮峰谷进度（每代 75s，0.55..0.85 为寒潮峰值）
	if generation < 5:
		cold_snap_progress = clampf(gen_elapsed_sec / COLD_SNAP_CYCLE_SEC, 0.0, 1.0)
		if cold_snap_progress >= 0.85 and not cold_snap_survived:
			cold_snap_survived = true
			_push_log("寒潮峰值已过！确保火窑点燃与居民苏醒后即可迈向下一代。", "wonder")
		var peak_factor: float = 0.0
		if cold_snap_progress >= 0.35 and cold_snap_progress <= 0.90:
			var norm: float = (cold_snap_progress - 0.35) / 0.55
			peak_factor = sin(norm * PI)
		ambient_temp = lerpf(base_ambient_temp, cold_snap_peak_temp, peak_factor)
	else:
		cold_snap_progress = 1.0
		cold_snap_survived = true
		ambient_temp = lerpf(ambient_temp, -8.0, clampf(dt * 0.25, 0.0, 1.0))

	# 湿苔悄悄生长（第 1、2 代）
	_moss_spawn_timer -= dt
	if _moss_spawn_timer <= 0.0:
		_moss_spawn_timer = 7.5 if generation == 2 else 11.0
		if generation <= 2 and not moss_ever_purged_all:
			_try_spawn_moss()

	# 腐败孢子蔓延节拍
	_rot_spread_timer -= dt
	if _rot_spread_timer <= 0.0:
		_rot_spread_timer = 9.5
		if rot_count > 0:
			_step_rot_spores()

	# 定期燃柴消耗、火窑熄火/复燃与资源产出
	_resource_tick_timer += dt
	if _resource_tick_timer >= 3.0:
		_resource_tick_timer = 0.0
		var fuel_mult: float = float(sc_phys.get("fuel_drain_mult", 1.0)) * float(law_mods["fuel_mult"])
		var burn: float = maxf(
			0.5,
			(float(kiln_count) * 1.15 + float(corridor_count) * 0.35 - float(leaf_dome_count) * 0.4) * fuel_mult
		)
		if kiln_lit:
			wood = maxf(0.0, roundf((wood - burn) * 10.0) / 10.0)
			if wood <= 0.0:
				kiln_lit = false
				_emit_crisis("kiln_out", 6, 6, "余柴耗尽，%s熄火了！快等居民砍柴补足 4 柴复燃！" % str(sc_phys.get("kiln_name", "红陶火窑")))
				_push_log("⚠ 余柴耗尽，火窑熄灭！供暖归零，补足 4 柴后自动复燃。", "warn")
		elif wood >= 4.0:
			kiln_lit = true
			_push_log("🔥 木柴已回补至 4 捆以上，%s重新燃起暖火！" % str(sc_phys.get("kiln_name", "红陶火窑")), "wonder")

		if tower_count > 0:
			wood = minf(200.0, wood + float(tower_count) * 2.5)
			clay = minf(200.0, clay + float(tower_count) * 2.5)
		recompute_fields()

	# 第 3 代核心剧情节点：孩童提问 + 契诃夫之苔触发突变 D
	var child_n: String = str(sc_phys.get("child_name", "小禾"))
	var child_q: String = str(sc_phys.get("child_question", "爹，外面的天，本来就只有碗口大吗？"))
	if generation == 3 and not xiaohe_spoke and (gen_elapsed_sec >= 2.8 or xiaohe_sky_ratio < 0.65):
		xiaohe_spoke = true
		if not find_citizen_by_id("c_xiaohe").is_empty():
			set_citizen_live_speech("c_xiaohe", child_q, "wonder", 10.0)
		_push_log("%s仰着头问：「%s」" % [child_n, child_q], "wonder")
		if moss_count > 0:
			_trigger_mutation_d()
		else:
			_push_log("墙面洁白无菌，没有任何一撮青苔留下来……夜空依旧安静得像死局。", "cold")

	if generation == 3 and moss_count > 0 and not moss_unlocked_mutation_d and gen_elapsed_sec >= 4.2:
		_trigger_mutation_d()

	# 步进居民物理与 AI
	var fallen_indices: Array[int] = []
	var mood_bonus_law: float = float(law_mods["mood_bias"]) + (0.45 if enlightenment_active else 0.0)
	for ci in range(citizens.size()):
		var c: Dictionary = citizens[ci]
		var gx: int = clampi(roundi(float(c["x"])), 0, GRID_SIZE - 1)
		var gy: int = clampi(roundi(float(c["y"])), 0, GRID_SIZE - 1)
		var tile: Dictionary = tiles[gy][gx]
		var tile_temp: float = float(tile["temperature"])

		var warmth_delta: float = (tile_temp - 2.0) * 0.16
		if tile_temp < 2.0:
			warmth_delta *= cold_mult
		elif enlightenment_active:
			warmth_delta *= 1.15
		var new_warmth: float = clampf(float(c["warmth"]) + warmth_delta * dt, 0.0, 100.0)
		c["warmth"] = new_warmth

		var sky_bonus: float = (float(tile["sky_open"]) - 0.5) * 1.4
		var mood_delta: float = (0.8 if new_warmth > 40.0 else -1.8) + sky_bonus + mood_bonus_law
		c["mood"] = clampf(float(c["mood"]) + mood_delta * dt, 8.0, 100.0)

		# 冻伤、冻倒与暖窑抢救
		if new_warmth < 15.0 and not bool(c["frostbitten"]):
			c["frostbitten"] = true
			_emit_crisis("frostbite", gx, gy, "%s 在寒风里冻伤呼救，快在身边砌%s或点燃火窑！" % [str(c["name"]), str(sc_phys.get("vault_name", "厚壁陶拱"))])
		if new_warmth < 6.0 and not bool(c["downed"]):
			c["downed"] = true
			c["downed_sec"] = 0.0
			c["task"] = "downed"
			set_citizen_live_speech(str(c["id"]), "好冷……手脚动不了了……", "cold", 6.0)
		elif new_warmth >= 22.0 and (bool(c["downed"]) or bool(c["frostbitten"])):
			c["downed"] = false
			c["frostbitten"] = false
			c["downed_sec"] = 0.0

		# 墙外寒风抗议检测
		var separated_outside: bool = (wall_count > 0 and tile_temp < -10.0 and not bool(c["is_envoy"]) and not bool(c["downed"]))
		if separated_outside:
			if not bool(c["protesting"]):
				c["protesting"] = true
				c["task"] = "protest"
				_emit_crisis("protest", gx, gy, "%s 被隔离高墙挡在寒风外侧开始抗议！" % str(c["name"]))
				if str(tile["kind"]) == "snow" and rot_count < 6:
					tile["kind"] = "rot_spore"
					tile["dormant"] = false
					recompute_fields()
		elif tile_temp >= -2.0 or wall_count == 0:
			c["protesting"] = false

		# 气泡超时消退（不清除 persistent thought）
		if not str(c["bubble_text"]).is_empty() and total_elapsed_sec > float(c["bubble_until_sec"]):
			c["bubble_text"] = ""

		if bool(c["downed"]):
			var ds: float = float(c.get("downed_sec", 0.0)) + dt
			c["downed_sec"] = ds
			if ds >= DOWNED_DEATH_SEC:
				fallen_indices.append(ci)
			continue

		var cur_pos := Vector2(float(c["x"]), float(c["y"]))
		var tgt_pos := Vector2(float(c["target_x"]), float(c["target_y"]))
		var dist: float = cur_pos.distance_to(tgt_pos)

		if dist < 0.18:
			var carry: String = str(c["carry"])
			if carry == "wood":
				wood = minf(200.0, wood + 3.0 * wood_yield_mult * gather_mult)
			elif carry == "clay":
				clay = minf(200.0, clay + 3.0 * gather_mult)
			c["carry"] = "none"

			if bool(c["is_envoy"]):
				c["target_x"] = 7.4 + (_next_rand() - 0.5) * 1.6
				c["target_y"] = 5.4 + (_next_rand() - 0.5) * 1.6
			elif bool(c["protesting"]):
				c["task"] = "protest"
				c["target_x"] = clampf(cur_pos.x + (_next_rand() - 0.5) * 1.2, 0.5, float(GRID_SIZE) - 1.5)
				c["target_y"] = clampf(cur_pos.y + (_next_rand() - 0.5) * 1.2, 0.5, float(GRID_SIZE) - 1.5)
			elif new_warmth < 48.0:
				c["task"] = "warm_up"
				var warm_spot: Dictionary = _find_nearest_tile(cur_pos.x, cur_pos.y, ["kiln", "bio_leaf_dome", "clay_vault"])
				if not warm_spot.is_empty():
					c["target_x"] = clampf(float(warm_spot["x"]) + (_next_rand() - 0.5) * 0.9, 0.5, float(GRID_SIZE) - 1.5)
					c["target_y"] = clampf(float(warm_spot["y"]) + (_next_rand() - 0.5) * 0.9, 0.5, float(GRID_SIZE) - 1.5)
			elif not bool(c["is_child"]) and wood < 65.0 and _next_rand() < 0.48:
				c["task"] = "chop_wood"
				var f: Dictionary = _find_nearest_tile(cur_pos.x, cur_pos.y, ["forest"])
				if not f.is_empty():
					c["target_x"] = float(f["x"]) + 0.15
					c["target_y"] = float(f["y"]) + 0.15
					c["carry"] = "wood"
			elif not bool(c["is_child"]) and clay < 65.0 and _next_rand() < 0.45:
				c["task"] = "dig_clay"
				var cp: Dictionary = _find_nearest_tile(cur_pos.x, cur_pos.y, ["clay_pit"])
				if not cp.is_empty():
					c["target_x"] = float(cp["x"])
					c["target_y"] = float(cp["y"])
					c["carry"] = "clay"
			elif moss_count > 0 and _next_rand() < 0.35:
				c["task"] = "inspect_moss"
				var mp: Dictionary = _find_nearest_tile(cur_pos.x, cur_pos.y, ["moss_patch"])
				if not mp.is_empty():
					c["target_x"] = float(mp["x"]) + (_next_rand() - 0.5) * 0.8
					c["target_y"] = float(mp["y"]) + (_next_rand() - 0.5) * 0.8
			else:
				c["task"] = "idle"
				c["target_x"] = clampf(4.0 + _next_rand() * 6.0, 1.0, float(GRID_SIZE) - 2.0)
				c["target_y"] = clampf(4.0 + _next_rand() * 6.0, 1.0, float(GRID_SIZE) - 2.0)
		else:
			var speed_cells: float = 1.1 if bool(c["is_child"]) else 0.85
			var move_step: float = minf(dist, speed_cells * dt)
			var dir_vec: Vector2 = (tgt_pos - cur_pos) / dist
			var next_pos: Vector2 = cur_pos + dir_vec * move_step

			# 隔离高墙真物理阻挡：碰撞则尝试侧向滑行，否则回退重寻路
			if is_wall_at(next_pos.x, next_pos.y):
				var try_x := Vector2(cur_pos.x + dir_vec.x * move_step, cur_pos.y)
				var try_y := Vector2(cur_pos.x, cur_pos.y + dir_vec.y * move_step)
				if not is_wall_at(try_x.x, try_x.y):
					c["x"] = try_x.x
				elif not is_wall_at(try_y.x, try_y.y):
					c["y"] = try_y.y
				else:
					c["target_x"] = cur_pos.x
					c["target_y"] = cur_pos.y
			else:
				c["x"] = next_pos.x
				c["y"] = next_pos.y
			c["walk_phase"] = float(c["walk_phase"]) + dt * (8.5 if bool(c["is_child"]) else 6.5)

	# 结算永久冻毙（倒序移除防下标错位）
	if not fallen_indices.is_empty():
		for fi in range(fallen_indices.size() - 1, -1, -1):
			var idx: int = fallen_indices[fi]
			var victim: Dictionary = citizens[idx]
			var vgx: int = clampi(roundi(float(victim["x"])), 0, GRID_SIZE - 1)
			var vgy: int = clampi(roundi(float(victim["y"])), 0, GRID_SIZE - 1)
			var vname: String = str(victim["name"])
			var vrole: String = str(victim["role"])
			citizens.remove_at(idx)
			fallen_citizens.append({
				"name": vname,
				"role": vrole,
				"gen": generation,
				"sec": int(total_elapsed_sec),
			})
			for survivor: Dictionary in citizens:
				survivor["mood"] = clampf(float(survivor["mood"]) - 12.0, 8.0, 100.0)
			order_score = clampf(order_score - 6.0, 0.0, 100.0)
			_emit_crisis("frost_death", vgx, vgy, "%s 因失温过久不幸冻毙于寒夜！全城士气重创。" % vname)
			_push_log("✝ 哀耗：%s（%s）冻倒超过 %.0fs 未获抢救而冻毙，全城心情 -12，秩序 -6。" % [vname, vrole, DOWNED_DEATH_SEC], "warn")
		recompute_fields()

	# L1 CivBioKernel 双向反噬 L2 仿真
	_step_bio_feedback(dt, sc_phys, law_mods)

	# 暴雪、荧光孢子与腐败粒子
	var is_peak: bool = (cold_snap_progress >= 0.48 and cold_snap_progress <= 0.84 and generation < 5)
	var max_particles: int = 86 if is_peak else 48
	if particles.size() < max_particles and _next_rand() < (0.85 if is_peak else 0.55):
		if moss_unlocked_mutation_d and _next_rand() < 0.35:
			var mp: Dictionary = _find_nearest_tile(6.5, 6.5, ["moss_patch", "bio_leaf_dome"])
			if not mp.is_empty():
				particles.append({
					"x": float(mp["x"]) + (_next_rand() - 0.5) * 0.7,
					"y": float(mp["y"]) + (_next_rand() - 0.5) * 0.7,
					"z": 0.25,
					"vx": (_next_rand() - 0.5) * 0.25,
					"vy": (_next_rand() - 0.5) * 0.25,
					"vz": 0.45 + _next_rand() * 0.35,
					"life": 0.0,
					"max_life": 2.2,
					"kind": "spore",
					"color": Color("34d399"),
					"size": 2.5,
				})
		else:
			particles.append({
				"x": _next_rand() * float(GRID_SIZE),
				"y": _next_rand() * float(GRID_SIZE),
				"z": 3.4 + _next_rand() * 1.4,
				"vx": (-0.65 if is_peak else -0.35) + (_next_rand() - 0.5) * 0.2,
				"vy": 0.22 + (_next_rand() - 0.5) * 0.2,
				"vz": (-1.35 if is_peak else -0.9) - _next_rand() * 0.4,
				"life": 0.0,
				"max_life": 3.8,
				"kind": "snow",
				"color": Color("e2e8f0"),
				"size": (2.2 if is_peak else 1.7) + _next_rand() * 1.2,
			})

	for i in range(particles.size() - 1, -1, -1):
		var p: Dictionary = particles[i]
		p["life"] = float(p["life"]) + dt
		p["x"] = float(p["x"]) + float(p["vx"]) * dt
		p["y"] = float(p["y"]) + float(p["vy"]) * dt
		p["z"] = float(p["z"]) + float(p["vz"]) * dt
		if float(p["life"]) >= float(p["max_life"]) or float(p["z"]) < 0.0:
			particles.remove_at(i)


func _clone_tiles(src: Array) -> Array:
	var out: Array = []
	for row: Array in src:
		var r: Array = []
		for t: Dictionary in row:
			r.append(t.duplicate(true))
		out.append(r)
	return out


func _clone_citizens(src: Array[Dictionary]) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for c: Dictionary in src:
		out.append(c.duplicate(true))
	return out


func _save_snapshot(gen: int) -> void:
	snapshots[gen] = {
		"gen": gen,
		"tiles": _clone_tiles(tiles),
		"citizens": _clone_citizens(citizens),
		"fallen_citizens": fallen_citizens.duplicate(true),
		"active_laws": active_laws.duplicate(true),
		"demolished_ancient_count": demolished_ancient_count,
		"wood": wood,
		"clay": clay,
		"kiln_lit": kiln_lit,
		"moss_unlocked_mutation_d": moss_unlocked_mutation_d,
		"moss_ever_purged_all": moss_ever_purged_all,
		"xiaohe_spoke": xiaohe_spoke,
		"a_prime_accepted": a_prime_accepted,
		"a_prime_demolished": a_prime_demolished,
		"order_score": order_score,
		"cleanliness_score": cleanliness_score,
	}


func advance_generation(force: bool = false) -> bool:
	if generation >= 5:
		return false
	if not force and not can_advance_generation():
		return false

	var sc: Dictionary = ScenarioCatalog.get_scenario(scenario_id)
	var next_gen: int = generation + 1
	for y in range(GRID_SIZE):
		for x in range(GRID_SIZE):
			var t: Dictionary = tiles[y][x]
			var kind: String = str(t["kind"])
			if kind == "clay_vault" or kind == "segregation_wall" or kind == "kiln" or kind == "sky_corridor":
				t["ancient"] = true

	generation = next_gen
	years_elapsed = (next_gen - 1) * 30
	gen_elapsed_sec = 0.0
	cold_snap_progress = 0.0
	cold_snap_survived = false
	wood = minf(180.0, wood + 10.0)
	clay = minf(180.0, clay + 12.0)
	kiln_lit = (wood >= 4.0)

	match next_gen:
		2:
			base_ambient_temp = -15.0
			cold_snap_peak_temp = -31.0
			if not moss_ever_spawned or moss_count == 0:
				_try_spawn_moss()
			var insp_name: String = str(sc.get("inspector_name", "洁净巡查官"))
			var insp_line: String = str(sc.get("inspector_line", "生石灰车到巷口了！刷净墙缝湿苔，整洁又安稳。"))
			citizens.append(_make_citizen("c_inspector", insp_name, "市政管事", "e2e8f0", 8.6, 6.4, insp_line))
			set_citizen_live_speech("c_inspector", insp_line, "warn", 9.0)
			_push_log("30 年后 · 第 2 代「%s」掌事，前代%s已固化成老城砖；解锁「生石灰刷」。" % [get_leader_name(), str(sc.get("vault_name", "厚壁陶拱"))], "info")
			_save_snapshot(2)
		3:
			base_ambient_temp = -12.0
			cold_snap_peak_temp = -32.0
			var child_name: String = str(sc.get("child_name", "小禾"))
			var child_role: String = str(sc.get("child_role", "7岁孩童"))
			citizens.append(_make_citizen("c_xiaohe", child_name, child_role, "34d399", 6.8, 7.1, "为什么屋顶上的光只有一点点？", true, false))
			_push_log("60 年后 · 第 3 代「%s」掌事，%s（%s）长大了。" % [get_leader_name(), child_name, child_role], "wonder")
			_save_snapshot(3)
		4:
			base_ambient_temp = -10.0
			cold_snap_peak_temp = -34.0
			var sx: int = 8
			var sy: int = 5
			if str(tiles[sy][sx]["kind"]) != "snow":
				var free_tile: Dictionary = _find_nearest_tile(7.0, 5.0, ["snow"])
				if not free_tile.is_empty():
					sx = int(free_tile["x"])
					sy = int(free_tile["y"])
			tiles[sy][sx]["kind"] = "a_prime_stake"
			a_prime_stake_placed = true
			var env_name: String = str(sc.get("envoy_name", "A′ 商团总办"))
			var env_line: String = str(sc.get("envoy_line", "效率与规范胜过一切摸索，不如即刻竖起高塔。"))
			var env_speech: String = "「%s」——%s" % [player_motto, env_line]
			citizens.append(_make_citizen("c_envoy", env_name, "使者", "38bdf8", float(sx) + 0.3, float(sy) + 0.3, env_speech, false, true))
			set_citizen_live_speech("c_envoy", env_speech, "warn", 10.0)
			_push_log("90 年后 · %s闯进广场立下施工桩，搬出了你当年的「%s」。" % [env_name, player_motto], "warn")
		5:
			base_ambient_temp = -8.0
			cold_snap_survived = true
			_push_log("120 年已至 · 双岛照见开启。", "wonder")

	recompute_fields()
	return true


func rewind_to_generation(target_gen: int) -> bool:
	if not snapshots.has(target_gen):
		return false
	var snap: Dictionary = snapshots[target_gen]
	generation = target_gen
	years_elapsed = (target_gen - 1) * 30
	gen_elapsed_sec = 0.0
	cold_snap_progress = 0.0
	cold_snap_survived = false
	tiles = _clone_tiles(snap["tiles"])
	citizens = _clone_citizens(snap["citizens"])
	fallen_citizens.clear()
	for raw_f: Variant in snap.get("fallen_citizens", []):
		if typeof(raw_f) == TYPE_DICTIONARY:
			fallen_citizens.append((raw_f as Dictionary).duplicate(true))
	active_laws.clear()
	for raw_l: Variant in snap.get("active_laws", []):
		if typeof(raw_l) == TYPE_DICTIONARY:
			active_laws.append((raw_l as Dictionary).duplicate(true))
	demolished_ancient_count = int(snap.get("demolished_ancient_count", 0))
	wood = float(snap["wood"])
	clay = float(snap["clay"])
	kiln_lit = bool(snap["kiln_lit"])
	moss_unlocked_mutation_d = bool(snap["moss_unlocked_mutation_d"])
	moss_ever_purged_all = bool(snap["moss_ever_purged_all"])
	xiaohe_spoke = bool(snap["xiaohe_spoke"])
	a_prime_accepted = bool(snap["a_prime_accepted"])
	a_prime_demolished = bool(snap["a_prime_demolished"])
	a_prime_stake_placed = false
	order_score = float(snap["order_score"])
	cleanliness_score = float(snap["cleanliness_score"])
	mutation_flash_sec = 0.0
	_push_log("时光回溯至第 %d 代 · 你可以亲手重修这座城。" % target_gen, "wonder")
	recompute_fields()
	return true


func get_citizen_action_badge(c: Dictionary) -> Dictionary:
	if bool(c.get("downed", false)):
		return {
			"label": "冻倒! 急救",
			"detail": "失温倒地动弹不得！快在他附近拍下厚壁陶拱或红陶火窑抢救回暖",
			"color": Color("fb7185"),
		}
	if bool(c.get("frostbitten", false)):
		return {
			"label": "冻伤! 寻火",
			"detail": "体温跌破安全线，正在发抖寻找最近的热源保命",
			"color": Color("38bdf8"),
		}
	if bool(c.get("protesting", false)):
		return {
			"label": "抗议·墙外",
			"detail": "被隔离高墙挡在寒风外侧，正在聚集抗议并滋生怨气孢子",
			"color": Color("f97316"),
		}
	if bool(c.get("is_envoy", false)):
		return {
			"label": "游说·A′使者",
			"detail": "正在广场周围徘徊，搬出先祖口头禅劝你建起玻璃硅片高塔",
			"color": Color("38bdf8"),
		}
	var task: String = str(c.get("task", "idle"))
	var carry: String = str(c.get("carry", "none"))
	match task:
		"chop_wood":
			return {
				"label": "伐木·扛柴" if carry == "wood" else "去伐木",
				"detail": "前往外围松林砍伐木柴，为红陶火窑补充燃料",
				"color": Color("a3e635"),
			}
		"dig_clay":
			return {
				"label": "采泥·运土" if carry == "clay" else "去挖泥",
				"detail": "前往河岸泥坑挖掘陶土，用于砌筑陶拱与火窑",
				"color": Color("fdba74"),
			}
		"warm_up":
			return {
				"label": "烤火·取暖",
				"detail": "体温偏低，正主动靠拢火窑、厚壁陶拱或叶膜穹顶取暖",
				"color": Color("fb923c"),
			}
		"inspect_moss":
			return {
				"label": "观光·看光" if moss_unlocked_mutation_d else "驻足·看苔",
				"detail": "正停在墙缝发光菌丝旁惊叹观望" if moss_unlocked_mutation_d else "在温热墙缝边的暗绿湿苔旁停步打量",
				"color": Color("34d399"),
			}
		_:
			return {
				"label": "巡看巷道",
				"detail": "暂时没有紧急差事，正在聚落巷道里走动巡看",
				"color": Color("cbd5e1"),
			}


func get_labor_summary() -> Dictionary:
	var counts: Dictionary = {
		"wood": 0,
		"clay": 0,
		"warm": 0,
		"cold": 0,
		"protest": 0,
		"other": 0,
	}
	for c: Dictionary in citizens:
		if bool(c.get("downed", false)) or bool(c.get("frostbitten", false)):
			counts["cold"] = int(counts["cold"]) + 1
		elif bool(c.get("protesting", false)):
			counts["protest"] = int(counts["protest"]) + 1
		else:
			var task: String = str(c.get("task", "idle"))
			if task == "chop_wood":
				counts["wood"] = int(counts["wood"]) + 1
			elif task == "dig_clay":
				counts["clay"] = int(counts["clay"]) + 1
			elif task == "warm_up":
				counts["warm"] = int(counts["warm"]) + 1
			else:
				counts["other"] = int(counts["other"]) + 1
	return counts


func build_epiphany() -> Dictionary:
	var sc: Dictionary = ScenarioCatalog.get_scenario(scenario_id)
	var vault_n: String = str(sc.get("vault_name", "厚壁陶拱"))
	var dome_n: String = str(sc.get("dome_name", "发光叶膜穹顶"))
	var moss_n: String = str(sc.get("moss_name", "青苔"))
	var corridor_n: String = str(sc.get("corridor_name", "天窗连廊"))
	var child_n: String = str(sc.get("child_name", "小禾"))
	var envoy_n: String = str(sc.get("envoy_name", "A′ 商团"))
	var descendant_name: String = "%s%s" % [surname, str(GEN_GIVEN_NAMES[5])]
	var sky_pct: int = roundi(city_sky_ratio * 100.0)
	var moss_end: String = "爆发突变 D" if moss_unlocked_mutation_d else ("生石灰刷净" if moss_ever_purged_all else "残存未爆发")
	var stake_end: String = "已建成高塔" if a_prime_accepted else ("已亲手拔除" if a_prime_demolished else "僵持未决")
	var stats: Array[Dictionary] = [
		{"label": "核心区天空开放率", "value": "%d%%" % sky_pct},
		{"label": "亲手砌筑%s" % vault_n, "value": "%d 格" % vault_count},
		{"label": dome_n, "value": "%d 座" % leaf_dome_count},
		{"label": "%s与石灰结局" % moss_n, "value": moss_end},
		{"label": "%s施工桩" % envoy_n, "value": stake_end},
	]
	if not fallen_citizens.is_empty():
		stats.append({"label": "寒夜冻毙人数", "value": "%d 人" % fallen_citizens.size()})
	if demolished_ancient_count > 0:
		stats.append({"label": "强拆老城砖次数", "value": "%d 次" % demolished_ancient_count})

	if moss_unlocked_mutation_d and not a_prime_accepted:
		return {
			"verdict": "breakthrough",
			"verdict_title": "破壁之城 · 头顶是一整片会呼吸的银河",
			"verdict_subtitle": "你没有在第二代把那几格看似脏污的%s全部刷净" % moss_n,
			"controlling_idea": CONTROLLING_IDEA,
			"descendant_name": descendant_name,
			"descendant_words": "%s，我是你 120 年后的后人%s。今天城里有 %d 座%s，%s的孙女抬头就能看到 %d%% 的天空。左边 0 号地球把所有「多余的东西」都刷得干干净净，所以他们只剩下了玻璃高塔与隔离墙。" % [player_name, descendant_name, leaf_dome_count, dome_n, child_n, sky_pct],
			"stats": stats,
		}

	if not moss_unlocked_mutation_d and not a_prime_accepted and sky_pct >= 65:
		return {
			"verdict": "austere_defiance",
			"verdict_title": "清冷天窗 · 错失神迹却仍守住了天空",
			"verdict_subtitle": "没有%s捷径，你仍靠%s与拆桩守住了尊严" % [dome_n, corridor_n],
			"controlling_idea": CONTROLLING_IDEA,
			"descendant_name": descendant_name,
			"descendant_words": "%s，我是%s。当年你把墙缝刷得太干净，我们没能等来%s；冬夜确实更冷、更费柴，但至少你拆掉了%s的桩子，核心区仍保留了 %d%% 的天空。" % [player_name, descendant_name, dome_n, envoy_n, sky_pct],
			"stats": stats,
		}

	var sky_desc: String = "核心区仍留着 %d%% 的天空" % sky_pct if sky_pct >= 65 else "核心区天空只剩 %d%%" % sky_pct
	return {
		"verdict": "converged",
		"verdict_title": "宿命闭环 · 你亲手把天砌成了碗口大" if sky_pct < 65 else "半掩天幕 · 习惯已开始收拢边界",
		"verdict_subtitle": "每一步都情有可原，连起来却悄悄改写了后代头顶的天",
		"controlling_idea": CONTROLLING_IDEA,
		"descendant_name": descendant_name,
		"descendant_words": "%s，我是%s。你亲手砌下的 %d 格%s早已变成老城砖，%s。城门上刻着你当年的话：「%s」。" % [player_name, descendant_name, vault_count, vault_n, sky_desc, player_motto],
		"stats": stats,
	}


func serialize_run() -> Dictionary:
	return {
		"version": 2,
		"scenario_id": scenario_id,
		"seed_value": seed_value,
		"generation": generation,
		"years_elapsed": years_elapsed,
		"player_name": player_name,
		"player_role": player_role,
		"player_motto": player_motto,
		"surname": surname,
		"wood": wood,
		"clay": clay,
		"base_ambient_temp": base_ambient_temp,
		"ambient_temp": ambient_temp,
		"cold_snap_progress": cold_snap_progress,
		"cold_snap_survived": cold_snap_survived,
		"kiln_lit": kiln_lit,
		"order_score": order_score,
		"cleanliness_score": cleanliness_score,
		"moss_ever_spawned": moss_ever_spawned,
		"moss_unlocked_mutation_d": moss_unlocked_mutation_d,
		"moss_ever_purged_all": moss_ever_purged_all,
		"a_prime_stake_placed": a_prime_stake_placed,
		"a_prime_accepted": a_prime_accepted,
		"a_prime_demolished": a_prime_demolished,
		"demolished_ancient_count": demolished_ancient_count,
		"tiles": _clone_tiles(tiles),
		"citizens": _clone_citizens(citizens),
		"fallen_citizens": fallen_citizens.duplicate(true),
		"active_laws": active_laws.duplicate(true),
		"decree_history": decree_history.duplicate(true),
		"events_log": events_log.duplicate(true),
	}


func deserialize_run(data: Dictionary) -> bool:
	if data.is_empty() or not data.has("tiles") or not data.has("citizens"):
		return false
	scenario_id = str(data.get("scenario_id", "no_glass"))
	seed_value = int(data.get("seed_value", 4821))
	generation = clampi(int(data.get("generation", 1)), 1, 5)
	years_elapsed = int(data.get("years_elapsed", (generation - 1) * 30))
	player_name = str(data.get("player_name", "沈元"))
	player_role = str(data.get("player_role", "掌灶人"))
	player_motto = str(data.get("player_motto", "先活过今晚再说"))
	surname = str(data.get("surname", player_name.left(1)))
	wood = float(data.get("wood", 42.0))
	clay = float(data.get("clay", 46.0))
	base_ambient_temp = float(data.get("base_ambient_temp", -18.0))
	ambient_temp = float(data.get("ambient_temp", base_ambient_temp))
	cold_snap_progress = float(data.get("cold_snap_progress", 0.0))
	cold_snap_survived = bool(data.get("cold_snap_survived", false))
	kiln_lit = bool(data.get("kiln_lit", true))
	order_score = float(data.get("order_score", 52.0))
	cleanliness_score = float(data.get("cleanliness_score", 58.0))
	moss_ever_spawned = bool(data.get("moss_ever_spawned", true))
	moss_unlocked_mutation_d = bool(data.get("moss_unlocked_mutation_d", false))
	moss_ever_purged_all = bool(data.get("moss_ever_purged_all", false))
	a_prime_stake_placed = bool(data.get("a_prime_stake_placed", false))
	a_prime_accepted = bool(data.get("a_prime_accepted", false))
	a_prime_demolished = bool(data.get("a_prime_demolished", false))
	demolished_ancient_count = int(data.get("demolished_ancient_count", 0))
	tiles = _clone_tiles(data["tiles"])
	citizens.clear()
	for raw_c: Variant in data["citizens"]:
		if typeof(raw_c) == TYPE_DICTIONARY:
			citizens.append((raw_c as Dictionary).duplicate(true))
	fallen_citizens.clear()
	for raw_f: Variant in data.get("fallen_citizens", []):
		if typeof(raw_f) == TYPE_DICTIONARY:
			fallen_citizens.append((raw_f as Dictionary).duplicate(true))
	active_laws.clear()
	for raw_l: Variant in data.get("active_laws", []):
		if typeof(raw_l) == TYPE_DICTIONARY:
			active_laws.append((raw_l as Dictionary).duplicate(true))
	decree_history.clear()
	for raw_d: Variant in data.get("decree_history", []):
		if typeof(raw_d) == TYPE_DICTIONARY:
			decree_history.append((raw_d as Dictionary).duplicate(true))
	events_log.clear()
	for raw_e: Variant in data.get("events_log", []):
		if typeof(raw_e) == TYPE_DICTIONARY:
			events_log.append((raw_e as Dictionary).duplicate(true))
	recompute_fields()
	return true


static func save_autosave(eng: SettlementEngine, path: String = "user://civbio_run_autosave.json") -> bool:
	if eng == null:
		return false
	var fa: FileAccess = FileAccess.open(path, FileAccess.WRITE)
	if fa == null:
		return false
	fa.store_string(JSON.stringify(eng.serialize_run()))
	fa.close()
	return true


static func load_autosave(path: String = "user://civbio_run_autosave.json") -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var fa: FileAccess = FileAccess.open(path, FileAccess.READ)
	if fa == null:
		return {}
	var j := JSON.new()
	var ok: int = j.parse(fa.get_as_text())
	fa.close()
	if ok == OK and typeof(j.data) == TYPE_DICTIONARY:
		return j.data as Dictionary
	return {}
