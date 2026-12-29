extends Node

## GodotSteam 桥接与本地成就/云存档持久化 Autoload
## 存在 Steamworks GDExtension 单例时自动对接原生 Steam；否则优雅降级至 user://civbio_meta_save.json。

signal achievement_unlocked(ach_id: String, title: String, desc: String)

const SAVE_PATH: String = "user://civbio_meta_save.json"

const ACHIEVEMENTS: Dictionary = {
	"ACH_FIRST_DECREE": {"title": "第一声神谕", "desc": "首次下达自由口令改造聚落法则"},
	"ACH_CHEAT_REJECTED": {"title": "热力学无情", "desc": "试图凭空刷资源，被物理引擎当场驳回"},
	"ACH_MUTATION_D": {"title": "裂缝里的微光", "desc": "护住角落意外，在第 3 代见证发光叶膜涌现"},
	"ACH_PULL_STAKE": {"title": "拒收十倍效率", "desc": "在第 4 代亲手拔除 A′ 商团施工桩"},
	"ACH_BREAKTHROUGH": {"title": "破壁之城", "desc": "在第 5 代双岛照见中达成银河共生破壁结局"},
	"ACH_AUSTERE_DEFIANCE": {"title": "清冷守天人", "desc": "错失奇迹却仍凭笨拙协作拒绝高墙"},
	"ACH_CONVERGED_MIRROR": {"title": "碗口闭环", "desc": "绕了一百二十年，亲手活成了 0 号现实地球"},
	"ACH_POSTER_SHARED": {"title": "呈堂证供", "desc": "导出 1080×1440《镜像判决书》海报"},
	"ACH_WIPE_INSPECT": {"title": "一刀切开两个世界", "desc": "在终局切换「同坐标一刀切」模式对比双城"},
	"ACH_PURIFICATION_PURGE": {"title": "温室肃清者", "desc": "在零应激高洁净下触发纯化清洗酶"},
	"ACH_SPECULUM_VETERAN": {"title": "平行观测者", "desc": "体验不同基因剧本并完成 2 局推演"},
	"ACH_SOFT_HEART": {"title": "寒夜留灯人", "desc": "通过自由口令向寒风中的居民发柴保暖"},
}

var _steam_ready: bool = false
var unlocked: Dictionary = {}
var completed_runs: int = 0


func _ready() -> void:
	_load_local()
	if Engine.has_singleton("Steam"):
		var res: Variant = Engine.get_singleton("Steam").call("steamInitEx")
		_steam_ready = (typeof(res) == TYPE_DICTIONARY and int((res as Dictionary).get("status", -1)) == 0)


func _process(_delta: float) -> void:
	if _steam_ready and Engine.has_singleton("Steam"):
		Engine.get_singleton("Steam").call("run_callbacks")


func unlock(ach_id: String) -> bool:
	if not ACHIEVEMENTS.has(ach_id) or unlocked.has(ach_id):
		return false
	unlocked[ach_id] = int(Time.get_unix_time_from_system())
	_save_local()
	if _steam_ready and Engine.has_singleton("Steam"):
		var st: Object = Engine.get_singleton("Steam")
		st.call("setAchievement", ach_id)
		st.call("storeStats")
	var meta: Dictionary = ACHIEVEMENTS[ach_id]
	achievement_unlocked.emit(ach_id, str(meta["title"]), str(meta["desc"]))
	return true


func record_run_completed() -> void:
	completed_runs += 1
	_save_local()
	if completed_runs >= 2:
		unlock("ACH_SPECULUM_VETERAN")


func get_unlocked_count() -> int:
	return unlocked.size()


func _load_local() -> void:
	if not FileAccess.file_exists(SAVE_PATH):
		return
	var fa: FileAccess = FileAccess.open(SAVE_PATH, FileAccess.READ)
	if fa == null:
		return
	var j := JSON.new()
	if j.parse(fa.get_as_text()) == OK and typeof(j.data) == TYPE_DICTIONARY:
		var d: Dictionary = j.data
		if typeof(d.get("unlocked", {})) == TYPE_DICTIONARY:
			unlocked = d["unlocked"]
		completed_runs = int(d.get("completed_runs", 0))
	fa.close()


func _save_local() -> void:
	var fa: FileAccess = FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if fa == null:
		return
	fa.store_string(JSON.stringify({
		"unlocked": unlocked,
		"completed_runs": completed_runs,
	}, "\t"))
	fa.close()
