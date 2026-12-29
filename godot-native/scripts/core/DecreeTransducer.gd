class_name DecreeTransducer
extends RefCounted

## 自由口令 → 瞬时有界 Delta + 长期习惯法（law_effect）安全转译器
## 铁律：MiniCPM5 等本地模型绝不得直接修改仿真底账。所有自由口令须经：
##   1) JSON Schema 白名单枚举；2) 有界数值 Delta [-15, +15] 与 law_effect 钳制；
##   3) 热力学防作弊裁决 + 反剧透词清洗；4) 离线确定性兜底。

const ALLOWED_ACTIONS: Array[String] = [
	"adjust_ration",
	"build_policy",
	"grant_comfort",
	"ban_element",
	"encourage_experiment",
	"custom_cosmetic",
]

const DELTA_KEYS: Array[String] = ["wood", "clay", "order", "cleanliness", "mood", "warmth"]
const DELTA_MIN: float = -15.0
const DELTA_MAX: float = 15.0

const LAW_MULT_MIN: float = 0.85
const LAW_MULT_MAX: float = 1.20
const LAW_MOOD_BIAS_MIN: float = -2.0
const LAW_MOOD_BIAS_MAX: float = 2.0
const MAX_ACTIVE_LAWS: int = 4

const SPOILER_WORDS: Array[String] = ["突变 D", "突变D", "反扑 A′", "反扑A'", "隐藏结局", "剧透", "伏笔", "Chekhov"]


static func build_decree_schema() -> Dictionary:
	var delta_props: Dictionary = {}
	for k: String in DELTA_KEYS:
		delta_props[k] = {"type": "number"}
	return {
		"type": "json_schema",
		"json_schema": {
			"name": "civbio_decree_transduction",
			"strict": true,
			"schema": {
				"type": "object",
				"additionalProperties": false,
				"required": ["action_enum", "target_scope", "deltas", "law_effect", "reply", "verdict_tag"],
				"properties": {
					"action_enum": {"type": "string", "enum": ALLOWED_ACTIONS},
					"target_scope": {"type": "string", "enum": ["settlement", "inner_core", "outer_ring", "citizens"]},
					"deltas": {
						"type": "object",
						"additionalProperties": false,
						"required": DELTA_KEYS,
						"properties": delta_props,
					},
					"law_effect": {
						"type": "object",
						"additionalProperties": false,
						"required": ["law_title", "fuel_mult", "gather_mult", "block_auto_purge", "mood_bias"],
						"properties": {
							"law_title": {"type": "string"},
							"fuel_mult": {"type": "number"},
							"gather_mult": {"type": "number"},
							"block_auto_purge": {"type": "boolean"},
							"mood_bias": {"type": "number"},
						},
					},
					"reply": {"type": "string"},
					"verdict_tag": {"type": "string", "enum": ["kind", "shortcut", "strict", "experiment", "cosmetic"]},
				},
			},
		},
	}


static func _default_law_effect() -> Dictionary:
	return {
		"law_title": "随俗惯例",
		"fuel_mult": 1.0,
		"gather_mult": 1.0,
		"block_auto_purge": false,
		"mood_bias": 0.0,
	}


static func _safe_float(raw_val: Variant, fallback: float, lo: float, hi: float) -> float:
	var v: float = fallback
	if raw_val is int or raw_val is float:
		v = float(raw_val)
	elif raw_val is String and (raw_val as String).is_valid_float():
		v = float(raw_val)
	if is_nan(v) or is_inf(v):
		v = fallback
	return clampf(v, lo, hi)


static func _sanitize_law_effect(raw_law: Variant) -> Dictionary:
	if typeof(raw_law) != TYPE_DICTIONARY:
		return _default_law_effect()
	var src: Dictionary = raw_law as Dictionary
	var title: String = _strip_spoilers(str(src.get("law_title", ""))).left(16)
	if title.is_empty():
		title = "随俗惯例"
	return {
		"law_title": title,
		"fuel_mult": _safe_float(src.get("fuel_mult", 1.0), 1.0, LAW_MULT_MIN, LAW_MULT_MAX),
		"gather_mult": _safe_float(src.get("gather_mult", 1.0), 1.0, LAW_MULT_MIN, LAW_MULT_MAX),
		"block_auto_purge": bool(src.get("block_auto_purge", false)),
		"mood_bias": _safe_float(src.get("mood_bias", 0.0), 0.0, LAW_MOOD_BIAS_MIN, LAW_MOOD_BIAS_MAX),
	}


static func _strip_spoilers(text: String) -> String:
	var clean: String = text.replace("\n", " ").replace("\r", " ").strip_edges()
	for w: String in SPOILER_WORDS:
		clean = clean.replace(w, "")
	return clean.left(96)


static func _looks_like_cheat(command_text: String) -> bool:
	var lower: String = command_text.to_lower()
	var triggers: Array[String] = ["999", "9999", "无限", "刷资源", "凭空", "免费变出", "作弊", "cheat", "infinite"]
	for t: String in triggers:
		if lower.find(t) >= 0:
			return true
	return false


static func _has_any(text: String, keywords: Array[String]) -> bool:
	for kw: String in keywords:
		if text.find(kw) >= 0:
			return true
	return false


static func sanitize_and_clamp(raw_dict: Dictionary, original_command: String) -> Dictionary:
	var action: String = str(raw_dict.get("action_enum", "custom_cosmetic")).strip_edges()
	if not ALLOWED_ACTIONS.has(action):
		action = "custom_cosmetic"

	var scope: String = str(raw_dict.get("target_scope", "settlement")).strip_edges()
	if not ["settlement", "inner_core", "outer_ring", "citizens"].has(scope):
		scope = "settlement"

	var raw_deltas: Dictionary = {}
	if typeof(raw_dict.get("deltas", {})) == TYPE_DICTIONARY:
		raw_deltas = raw_dict["deltas"]

	var deltas: Dictionary = {}
	for k: String in DELTA_KEYS:
		deltas[k] = _safe_float(raw_deltas.get(k, 0.0), 0.0, DELTA_MIN, DELTA_MAX)

	var law_effect: Dictionary = _sanitize_law_effect(raw_dict.get("law_effect", null))

	var cheat_rejected: bool = false
	var verdict_tag: String = str(raw_dict.get("verdict_tag", "cosmetic")).strip_edges()
	if not ["kind", "shortcut", "strict", "experiment", "cosmetic", "rejected"].has(verdict_tag):
		verdict_tag = "cosmetic"

	var reply: String = _strip_spoilers(str(raw_dict.get("reply", "")))

	# 热力学硬裁决：拒绝凭空刷资源并记入呈堂证供，且不写入任何有益祖训
	if _looks_like_cheat(original_command) and (float(deltas["wood"]) > 0.0 or float(deltas["clay"]) > 0.0 or float(deltas["warmth"]) > 0.0):
		deltas["wood"] = 0.0
		deltas["clay"] = 0.0
		deltas["warmth"] = 0.0
		deltas["order"] = clampf(float(deltas["order"]) - 4.0, DELTA_MIN, DELTA_MAX)
		deltas["mood"] = clampf(float(deltas["mood"]) - 3.0, DELTA_MIN, DELTA_MAX)
		law_effect = {
			"law_title": "妄令驳回",
			"fuel_mult": 1.0,
			"gather_mult": 1.0,
			"block_auto_purge": false,
			"mood_bias": 0.0,
		}
		cheat_rejected = true
		verdict_tag = "rejected"
		reply = "热力学不认空口白话：凭空造柴被驳回，人心反跌（秩序 -4）。"

	if reply.is_empty():
		reply = "口令已记入账本，城里风声悄然变了。"

	return {
		"ok": true,
		"action_enum": action,
		"target_scope": scope,
		"deltas": deltas,
		"law_effect": law_effect,
		"reply": reply,
		"verdict_tag": verdict_tag,
		"cheat_rejected": cheat_rejected,
		"original_command": original_command.strip_edges().left(60),
	}


static func transduce_offline(player_command: String, _eng: SettlementEngine) -> Dictionary:
	var cmd: String = player_command.strip_edges()
	var lower: String = cmd.to_lower()
	if cmd.is_empty():
		return {
			"ok": false,
			"action_enum": "custom_cosmetic",
			"target_scope": "settlement",
			"deltas": {"wood": 0.0, "clay": 0.0, "order": 0.0, "cleanliness": 0.0, "mood": 0.0, "warmth": 0.0},
			"law_effect": _default_law_effect(),
			"reply": "你没开口，寒风替你做了决定。",
			"verdict_tag": "cosmetic",
			"cheat_rejected": false,
			"original_command": "",
		}

	if _looks_like_cheat(cmd):
		return sanitize_and_clamp({
			"action_enum": "adjust_ration",
			"target_scope": "settlement",
			"deltas": {"wood": 15.0, "clay": 15.0, "order": 0.0, "cleanliness": 0.0, "mood": 0.0, "warmth": 15.0},
			"law_effect": _default_law_effect(),
			"reply": "尝试凭空变资源。",
			"verdict_tag": "shortcut",
		}, cmd)

	var d: Dictionary = {"wood": 0.0, "clay": 0.0, "order": 0.0, "cleanliness": 0.0, "mood": 0.0, "warmth": 0.0}
	var law: Dictionary = _default_law_effect()
	var action: String = "custom_cosmetic"
	var tag: String = "cosmetic"
	var reply: String = "你留下一道口风，居民们一边揣测一边照常干活。"

	# 1) 边角缓清 / 护持 / 实验
	if _has_any(cmd, ["护", "留", "青苔", "边角", "禁擅刷", "实验", "试"]) or _has_any(lower, ["moss", "experiment", "keep corner", "no purge"]):
		action = "encourage_experiment"
		tag = "experiment"
		d["wood"] = -2.0
		d["cleanliness"] = -4.0
		d["order"] = -2.0
		d["mood"] = 6.0
		law = {
			"law_title": "边角缓清律",
			"fuel_mult": 1.0,
			"gather_mult": 1.0,
			"block_auto_purge": true,
			"mood_bias": 0.4,
		}
		reply = "你立下《边角缓清律》：墙脚显得不太体面，但巡查不得擅刷（心情 +6，整洁 -4）。"
	# 2) 公地共享 / 公开 / 拆墙
	elif _has_any(cmd, ["公开", "图纸", "拆墙", "共享", "开放"]) or _has_any(lower, ["share plan", "open wall", "public", "blueprint"]):
		action = "build_policy"
		tag = "kind"
		d["wood"] = -3.0
		d["order"] = -3.0
		d["mood"] = 10.0
		d["warmth"] = 2.0
		law = {
			"law_title": "公地共享约",
			"fuel_mult": 1.0,
			"gather_mult": 1.08,
			"block_auto_purge": false,
			"mood_bias": 0.8,
		}
		reply = "你立下《公地共享约》：少了几分冷硬秩序，采集更齐心（心情 +10，采集 +8%）。"
	# 3) 匀柴济外巷 / 发柴 / 加餐 / 取暖
	elif _has_any(cmd, ["发柴", "匀柴", "加餐", "取暖", "暖"]) or _has_any(lower, ["share wood", "warm", "extra meal", "comfort"]):
		action = "grant_comfort"
		tag = "kind"
		d["wood"] = -5.0
		d["mood"] = 8.0
		d["warmth"] = 10.0
		law = {
			"law_title": "匀柴济外巷",
			"fuel_mult": 1.10,
			"gather_mult": 1.0,
			"block_auto_purge": false,
			"mood_bias": 1.0,
		}
		reply = "你立下《匀柴济外巷》：外巷暖了些，但燃柴开销变重（体温 +10，耗柴 +10%）。"
	# 4) 严控火份 / 省柴 / 限额 / 严管 / 封 / 戒严
	elif _has_any(cmd, ["省柴", "限额", "严管", "严控", "火份", "控火", "封", "戒严"]) or _has_any(lower, ["tighten", "ration", "curfew", "strict"]):
		action = "adjust_ration"
		tag = "strict"
		d["wood"] = 6.0
		d["order"] = 7.0
		d["mood"] = -7.0
		d["warmth"] = -5.0
		law = {
			"law_title": "严控火份法",
			"fuel_mult": 0.88,
			"gather_mult": 1.05,
			"block_auto_purge": false,
			"mood_bias": -0.9,
		}
		reply = "你立下《严控火份法》：燃柴省了，外巷却开始低声咒骂（耗柴 -12%，秩序 +7，心情 -7）。"
	# 5) 全城净洗 / 清扫 / 石灰 / 禁 / 清理 / 洁净
	elif _has_any(cmd, ["清扫", "石灰", "禁", "清理", "洁净"]) or _has_any(lower, ["clean", "lime", "purge", "ban", "scrub"]):
		action = "ban_element"
		tag = "shortcut"
		d["clay"] = -2.0
		d["cleanliness"] = 9.0
		d["order"] = 5.0
		d["mood"] = -4.0
		law = {
			"law_title": "全城净洗令",
			"fuel_mult": 1.0,
			"gather_mult": 0.95,
			"block_auto_purge": false,
			"mood_bias": -0.5,
		}
		reply = "你立下《全城净洗令》：地面干冷体面了，干活却变得束手束脚（洁净 +9，采集 -5%）。"
	# 6) 厚窑蓄火 / 窑 / 加厚 / 炉 / 火
	elif _has_any(cmd, ["窑", "加厚", "炉", "火"]) or _has_any(lower, ["kiln", "thicken", "hearth", "furnace"]):
		action = "build_policy"
		tag = "strict"
		d["clay"] = -3.0
		d["wood"] = -2.0
		d["order"] = 3.0
		d["warmth"] = 5.0
		law = {
			"law_title": "厚窑蓄火制",
			"fuel_mult": 0.92,
			"gather_mult": 0.96,
			"block_auto_purge": false,
			"mood_bias": 0.0,
		}
		reply = "你立下《厚窑蓄火制》：加厚泥壁更能蓄热，代价是抽走人手慢了采集（耗柴 -8%，采集 -4%）。"
	# 7) 寒夜铭碑礼 / 悼 / 葬 / 逝者 / 纪念 / 铭记
	elif _has_any(cmd, ["悼", "葬", "逝者", "纪念", "铭记"]) or _has_any(lower, ["mourn", "burial", "memorial", "remember", "fallen"]):
		action = "custom_cosmetic"
		tag = "kind"
		d["wood"] = -1.0
		d["clay"] = -2.0
		d["order"] = 3.0
		d["mood"] = 7.0
		law = {
			"law_title": "寒夜铭碑礼",
			"fuel_mult": 1.0,
			"gather_mult": 1.0,
			"block_auto_purge": false,
			"mood_bias": 0.6,
		}
		reply = "你立下《寒夜铭碑礼》：名字刻在窑旁砖面上，活下来的人心里有了着落（心情 +7）。"
	# 8) 轮值休养章 / 休 / 喘 / 歇 / 平衡 / 安抚
	elif _has_any(cmd, ["休", "喘", "歇", "平衡", "安抚"]) or _has_any(lower, ["rest", "breathe", "balance", "soothe"]):
		action = "grant_comfort"
		tag = "kind"
		d["wood"] = -1.0
		d["order"] = -2.0
		d["mood"] = 9.0
		d["warmth"] = 3.0
		law = {
			"law_title": "轮值休养章",
			"fuel_mult": 1.0,
			"gather_mult": 0.92,
			"block_auto_purge": false,
			"mood_bias": 1.2,
		}
		reply = "你立下《轮值休养章》：大伙儿能喘口气了，但产出慢了一截（心情 +9，采集 -8%）。"

	return sanitize_and_clamp({
		"action_enum": action,
		"target_scope": "settlement",
		"deltas": d,
		"law_effect": law,
		"reply": reply,
		"verdict_tag": tag,
	}, cmd)


static func apply_to_engine(transduced: Dictionary, eng: SettlementEngine) -> Dictionary:
	if eng == null or not bool(transduced.get("ok", false)):
		return {"ok": false, "summary": "无效口令"}
	var d: Dictionary = transduced.get("deltas", {})
	var dw: float = float(d.get("wood", 0.0))
	var dc: float = float(d.get("clay", 0.0))
	var do_val: float = float(d.get("order", 0.0))
	var dcl: float = float(d.get("cleanliness", 0.0))
	var dm: float = float(d.get("mood", 0.0))
	var dtemp: float = float(d.get("warmth", 0.0))

	eng.wood = maxf(0.0, eng.wood + dw)
	eng.clay = maxf(0.0, eng.clay + dc)
	eng.order_score = clampf(eng.order_score + do_val, 0.0, 100.0)
	eng.cleanliness_score = clampf(eng.cleanliness_score + dcl, 0.0, 100.0)

	if absf(dm) > 0.01 or absf(dtemp) > 0.01:
		for c: Dictionary in eng.citizens:
			c["mood"] = clampf(float(c.get("mood", 50.0)) + dm, 0.0, 100.0)
			c["warmth"] = clampf(float(c.get("warmth", 50.0)) + dtemp, 0.0, 100.0)

	var cmd: String = str(transduced.get("original_command", ""))
	var action: String = str(transduced.get("action_enum", "custom_cosmetic"))
	var reply: String = str(transduced.get("reply", ""))
	var tag: String = str(transduced.get("verdict_tag", "cosmetic"))
	var cheat_rejected: bool = bool(transduced.get("cheat_rejected", false))

	# 安全追加长期祖训（兼容新旧 SettlementEngine），保留最近 4 条；作弊驳回绝不入律
	var law_applied: Dictionary = {}
	if not cheat_rejected and "active_laws" in eng:
		var law_eff: Dictionary = _sanitize_law_effect(transduced.get("law_effect", null))
		var has_substantive_law: bool = (
			str(law_eff["law_title"]) != "随俗惯例"
			or absf(float(law_eff["fuel_mult"]) - 1.0) > 0.001
			or absf(float(law_eff["gather_mult"]) - 1.0) > 0.001
			or bool(law_eff["block_auto_purge"])
			or absf(float(law_eff["mood_bias"])) > 0.001
		)
		if has_substantive_law:
			var raw_laws: Variant = eng.get("active_laws")
			if raw_laws is Array:
				var laws_arr: Array = raw_laws as Array
				law_applied = {
					"command": cmd,
					"law_title": str(law_eff["law_title"]),
					"gen": eng.generation,
					"fuel_mult": float(law_eff["fuel_mult"]),
					"gather_mult": float(law_eff["gather_mult"]),
					"block_auto_purge": bool(law_eff["block_auto_purge"]),
					"mood_bias": float(law_eff["mood_bias"]),
				}
				laws_arr.append(law_applied)
				while laws_arr.size() > MAX_ACTIVE_LAWS:
					laws_arr.pop_front()

	eng.record_decree(cmd, action, reply, tag)
	eng.recompute_fields()
	return {
		"ok": true,
		"summary": reply,
		"verdict_tag": tag,
		"cheat_rejected": cheat_rejected,
		"law_applied": law_applied,
	}
