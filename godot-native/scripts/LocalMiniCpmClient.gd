class_name LocalMiniCpmClient
extends Node

## 原生 Godot 4 HTTPRequest 异步客户端
## 对接本地 llama-server MiniCPM5（http://127.0.0.1:18080/v1/chat/completions），
## 带超时保护、json_schema -> json_object 自动回退、跨代祖训记忆反响与离线活人兜底。

signal citizen_voice_received(citizen_id: String, line: String, is_fallback: bool)
signal epiphany_letter_received(letter: String, is_fallback: bool)
signal decree_transduced(command_text: String, result: Dictionary, is_fallback: bool)
signal server_health_checked(online: bool)

@export var base_url: String = "http://127.0.0.1:18080/v1"
@export var model_name: String = "minicpm"
@export var api_key: String = ""
@export var request_timeout_sec: float = 10.0

var _voice_req: HTTPRequest
var _letter_req: HTTPRequest
var _decree_req: HTTPRequest
var _health_req: HTTPRequest

var _pending_voice_citizen_id: String = ""
var _pending_voice_payload: Dictionary = {}
var _pending_voice_retried: bool = false

var _pending_letter_payload: Dictionary = {}
var _pending_letter_retried: bool = false

var _pending_decree_text: String = ""
var _pending_decree_payload: Dictionary = {}
var _pending_decree_retried: bool = false

var server_online: bool = false


func _ready() -> void:
	_voice_req = HTTPRequest.new()
	_voice_req.timeout = request_timeout_sec
	_voice_req.request_completed.connect(_on_voice_completed)
	add_child(_voice_req)

	_letter_req = HTTPRequest.new()
	_letter_req.timeout = request_timeout_sec
	_letter_req.request_completed.connect(_on_letter_completed)
	add_child(_letter_req)

	_health_req = HTTPRequest.new()
	_health_req.timeout = 3.0
	_health_req.request_completed.connect(_on_health_completed)
	add_child(_health_req)

	_decree_req = HTTPRequest.new()
	_decree_req.timeout = request_timeout_sec
	_decree_req.request_completed.connect(_on_decree_completed)
	add_child(_decree_req)


func _clean_base_url() -> String:
	return base_url.strip_edges().trim_suffix("/")


func _build_headers() -> PackedStringArray:
	var headers := PackedStringArray(["Content-Type: application/json"])
	if not api_key.strip_edges().is_empty():
		headers.append("Authorization: Bearer %s" % api_key.strip_edges())
	return headers


func _strip_spoilers(text: String) -> String:
	var clean: String = text
	for w: String in DecreeTransducer.SPOILER_WORDS:
		clean = clean.replace(w, "")
	return clean.strip_edges()


func _extract_law_titles(payload: Dictionary) -> Array[String]:
	var titles: Array[String] = []
	var raw_laws: Variant = payload.get("active_laws", [])
	if raw_laws is Array:
		for item: Variant in raw_laws as Array:
			if item is Dictionary:
				var lt: String = _strip_spoilers(str((item as Dictionary).get("law_title", ""))).left(16)
				if not lt.is_empty() and lt != "随俗惯例":
					titles.append(lt)
			elif item is String:
				var s: String = _strip_spoilers(str(item)).left(16)
				if not s.is_empty() and s != "随俗惯例":
					titles.append(s)
	return titles


func _extract_recent_decree(payload: Dictionary) -> String:
	var raw_decree: Variant = payload.get("recent_decree", "")
	if raw_decree is Dictionary:
		return _strip_spoilers(str((raw_decree as Dictionary).get("command", ""))).left(20)
	return _strip_spoilers(str(raw_decree)).left(20)


func _extract_int(payload: Dictionary, key: String, fallback: int = 0) -> int:
	var val: Variant = payload.get(key, fallback)
	if val is int or val is float:
		return maxi(0, int(val))
	if val is String and (val as String).is_valid_int():
		return maxi(0, int(val))
	return fallback


func _strip_think_and_fences(raw_content: String) -> String:
	var content: String = raw_content
	var think_regex := RegEx.new()
	think_regex.compile("(?is)<think>.*?</think>")
	content = think_regex.sub(content, "", true).strip_edges()
	if content.begins_with("```"):
		var first_nl: int = content.find("\n")
		if first_nl >= 0:
			content = content.substr(first_nl + 1)
		if content.ends_with("```"):
			content = content.substr(0, content.length() - 3)
		content = content.strip_edges()
	return content


func check_health() -> void:
	if _health_req.get_http_client_status() != HTTPClient.STATUS_DISCONNECTED:
		return
	var url: String = "%s/models" % _clean_base_url()
	var err: Error = _health_req.request(url, _build_headers(), HTTPClient.METHOD_GET)
	if err != OK:
		server_online = false
		server_health_checked.emit(false)


func _on_health_completed(result: int, response_code: int, _headers: PackedStringArray, _body: PackedByteArray) -> void:
	server_online = (result == HTTPRequest.RESULT_SUCCESS and response_code >= 200 and response_code < 300)
	server_health_checked.emit(server_online)


func request_citizen_voice(citizen_id: String, payload: Dictionary) -> void:
	if _voice_req.get_http_client_status() != HTTPClient.STATUS_DISCONNECTED:
		_voice_req.cancel_request()
	_pending_voice_citizen_id = citizen_id
	_pending_voice_payload = payload.duplicate(true)
	_pending_voice_retried = false
	_send_voice_request(true)


func _send_voice_request(use_json_schema: bool) -> void:
	var system_text: String = "你是寒冬活体聚落里一个有血有肉的居民，必须用第一人称「我」直接开口说话，严禁第三人称旁白描述自己。回一句话（12-34字，不要加姓名冒号前缀，不要说教，不要剧透未来剧情，也不要重复提示词）。紧扣你当下的冷暖体温、头顶看见的天空比例与脚下建筑说话；若数据里带 scenario_title、active_laws、recent_decree、fallen_count 或 demolished_ancient_count，请自然流露出对城规祖训、拆老城砖或寒夜逝者的记忆。"
	var fmt: Dictionary = {
		"type": "json_schema",
		"json_schema": {
			"name": "settlement_citizen_voice",
			"strict": true,
			"schema": {
				"type": "object",
				"additionalProperties": false,
				"required": ["line"],
				"properties": {
					"line": {"type": "string"},
				},
			},
		},
	} if use_json_schema else {"type": "json_object"}

	var body_dict: Dictionary = {
		"model": model_name if not model_name.is_empty() else "minicpm",
		"temperature": 0.82,
		"max_tokens": 96,
		"chat_template_kwargs": {"enable_thinking": false},
		"response_format": fmt,
		"messages": [
			{"role": "system", "content": system_text},
			{"role": "user", "content": JSON.stringify(_pending_voice_payload)},
		],
	}

	var err: Error = _voice_req.request(
		"%s/chat/completions" % _clean_base_url(),
		_build_headers(),
		HTTPClient.METHOD_POST,
		JSON.stringify(body_dict)
	)
	if err != OK:
		var fallback: String = _make_offline_voice(_pending_voice_payload)
		citizen_voice_received.emit(_pending_voice_citizen_id, fallback, true)


func _on_voice_completed(result: int, response_code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
	if (response_code == 400 or response_code == 422) and not _pending_voice_retried:
		_pending_voice_retried = true
		_send_voice_request(false)
		return

	if result == HTTPRequest.RESULT_SUCCESS and response_code >= 200 and response_code < 300:
		server_online = true
		var parsed_line: String = _extract_json_field(body.get_string_from_utf8(), "line", 64)
		if not parsed_line.is_empty() and not _looks_like_prompt_leak(parsed_line):
			citizen_voice_received.emit(_pending_voice_citizen_id, parsed_line, false)
			return
	else:
		server_online = false

	var fallback: String = _make_offline_voice(_pending_voice_payload)
	citizen_voice_received.emit(_pending_voice_citizen_id, fallback, true)


func request_epiphany_letter(payload: Dictionary) -> void:
	if _letter_req.get_http_client_status() != HTTPClient.STATUS_DISCONNECTED:
		_letter_req.cancel_request()
	_pending_letter_payload = payload.duplicate(true)
	_pending_letter_retried = false
	_send_letter_request(true)


func _send_letter_request(use_json_schema: bool) -> void:
	var system_text: String = "你是120年后活体聚落的后代，给祖先写一封简短深沉的回信（55-105字，中文口语书信感，不要标题前缀，不要说教，严禁出现剧透元术语）。必须紧扣传入的实际天空比例、厚壁陶拱数量、叶膜穹顶数量与祖先当年的口头禅；若传入 scenario_title、active_laws、recent_decree、fallen_count 或 demolished_ancient_count，请把这些祖训、老城砖拆除与寒夜逝者的记忆自然写进信里。"
	var fmt: Dictionary = {
		"type": "json_schema",
		"json_schema": {
			"name": "settlement_epiphany_letter",
			"strict": true,
			"schema": {
				"type": "object",
				"additionalProperties": false,
				"required": ["letter"],
				"properties": {
					"letter": {"type": "string"},
				},
			},
		},
	} if use_json_schema else {"type": "json_object"}

	var body_dict: Dictionary = {
		"model": model_name if not model_name.is_empty() else "minicpm",
		"temperature": 0.78,
		"max_tokens": 210,
		"chat_template_kwargs": {"enable_thinking": false},
		"response_format": fmt,
		"messages": [
			{"role": "system", "content": system_text},
			{"role": "user", "content": JSON.stringify(_pending_letter_payload)},
		],
	}

	var err: Error = _letter_req.request(
		"%s/chat/completions" % _clean_base_url(),
		_build_headers(),
		HTTPClient.METHOD_POST,
		JSON.stringify(body_dict)
	)
	if err != OK:
		epiphany_letter_received.emit(_make_offline_letter(_pending_letter_payload), true)


func _on_letter_completed(result: int, response_code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
	if (response_code == 400 or response_code == 422) and not _pending_letter_retried:
		_pending_letter_retried = true
		_send_letter_request(false)
		return

	if result == HTTPRequest.RESULT_SUCCESS and response_code >= 200 and response_code < 300:
		server_online = true
		var parsed_letter: String = _extract_json_field(body.get_string_from_utf8(), "letter", 180)
		if not parsed_letter.is_empty() and not _looks_like_prompt_leak(parsed_letter):
			epiphany_letter_received.emit(parsed_letter, false)
			return
	else:
		server_online = false

	epiphany_letter_received.emit(_make_offline_letter(_pending_letter_payload), true)


func _extract_json_field(raw_http_body: String, field_name: String, max_len: int) -> String:
	var outer_json := JSON.new()
	if outer_json.parse(raw_http_body) != OK:
		return ""
	if typeof(outer_json.data) != TYPE_DICTIONARY:
		return ""
	var outer: Dictionary = outer_json.data
	var choices: Array = outer.get("choices", [])
	if choices.is_empty() or typeof(choices[0]) != TYPE_DICTIONARY:
		return ""
	var msg: Dictionary = choices[0].get("message", {})
	var content: String = _strip_think_and_fences(str(msg.get("content", "")))

	# 截取最外层 JSON 对象
	var first_brace: int = content.find("{")
	var last_brace: int = content.rfind("}")
	if first_brace >= 0 and last_brace > first_brace:
		content = content.substr(first_brace, last_brace - first_brace + 1)

	var inner_json := JSON.new()
	if inner_json.parse(content) != OK or typeof(inner_json.data) != TYPE_DICTIONARY:
		return ""
	var inner: Dictionary = inner_json.data
	var val: String = str(inner.get(field_name, "")).replace("\n", " ").replace("\r", " ").strip_edges()
	val = val.trim_prefix("「").trim_suffix("」").trim_prefix("\"").trim_suffix("\"").trim_prefix("“").trim_suffix("”")

	# 去除模型偶尔自带的「姓名：」前缀与前导残留标点
	var prefix_regex := RegEx.new()
	prefix_regex.compile("^[^：:]{2,8}[：:]\\s*")
	val = prefix_regex.sub(val, "", false).strip_edges()
	var lead_punct := RegEx.new()
	lead_punct.compile("^[。，、；：,.!?\\s]+")
	val = lead_punct.sub(val, "", false).strip_edges()
	val = _strip_spoilers(val)
	return val.left(max_len)


func _looks_like_prompt_leak(text: String) -> bool:
	var bad_tokens: Array[String] = ["JSON", "字段", "提示词", "恰好", "不要加", "不要说教", "scenario_title", "active_laws", "fallen_count"]
	for tok: String in bad_tokens:
		if text.findn(tok) >= 0:
			return true
	return false


func _make_offline_voice(payload: Dictionary) -> String:
	var warmth: float = float(payload.get("warmth", 50.0))
	var sky_pct: int = int(payload.get("city_sky_pct", 80))
	var mutation_d: bool = bool(payload.get("mutation_d_active", false))
	var tile_label: String = str(payload.get("standing_tile_label", "雪地"))
	var scenario_title: String = _strip_spoilers(str(payload.get("scenario_title", "")))
	var law_titles: Array[String] = _extract_law_titles(payload)
	var recent_decree: String = _extract_recent_decree(payload)
	var fallen_count: int = _extract_int(payload, "fallen_count", 0)
	var demolished_ancient: int = _extract_int(payload, "demolished_ancient_count", 0)

	if mutation_d:
		return "头上那层绿莹莹的叶膜真暖和，站这儿也能数见星星了。"
	if warmth < 18.0:
		return "冷得牙齿直打颤，快往火窑边补一座陶拱挡挡风吧。"
	if fallen_count > 0 and warmth < 48.0:
		return "城里已经冻没 %d 个人了，风一紧，我晚上连眼都不敢闭。" % fallen_count
	if demolished_ancient > 0 and sky_pct >= 50:
		return "老砖都拆掉 %d 格了，天是亮了些，可夜里风刮进来直割耳朵。" % demolished_ancient
	if not law_titles.is_empty():
		var latest_law: String = law_titles[law_titles.size() - 1]
		return "打从立了「%s」，我脚下这片%s也像跟着换了规矩。" % [latest_law, tile_label]
	if not recent_decree.is_empty():
		return "大伙儿还在念叨你那句「%s」，先熬过今晚再看吧。" % recent_decree
	if warmth < 38.0:
		return "风刮得脸疼，脚下这片%s根本留不住多少热气。" % tile_label
	if sky_pct < 35:
		return "屋里倒是暖和，就是一抬头，头顶的天窄得像个碗口。"
	if not scenario_title.is_empty():
		return "这「%s」的冬夜熬人，火窑还燃着，先撑到天亮吧。" % scenario_title
	return "火窑还在燃着，先撑过今晚的寒风再说吧。"


func _make_offline_letter(payload: Dictionary) -> String:
	var ancestor: String = str(payload.get("player_name", "先祖"))
	var sky_pct: int = int(payload.get("city_sky_pct", 80))
	var vaults: int = int(payload.get("vault_count", 0))
	var domes: int = int(payload.get("leaf_dome_count", 0))
	var motto: String = _strip_spoilers(str(payload.get("player_motto", "先活过今晚再说")))
	var scenario_title: String = _strip_spoilers(str(payload.get("scenario_title", "")))
	var law_titles: Array[String] = _extract_law_titles(payload)
	var recent_decree: String = _extract_recent_decree(payload)
	var fallen_count: int = _extract_int(payload, "fallen_count", 0)
	var demolished_ancient: int = _extract_int(payload, "demolished_ancient_count", 0)

	var memory_bits: PackedStringArray = PackedStringArray()
	if not law_titles.is_empty():
		memory_bits.append("那条「%s」至今还刻在规矩里" % law_titles[law_titles.size() - 1])
	elif not recent_decree.is_empty():
		memory_bits.append("你当年喊的「%s」还留在账本上" % recent_decree)
	if demolished_ancient > 0:
		memory_bits.append("你拆过的 %d 格老城砖留下的缺口一直吹着风" % demolished_ancient)
	if fallen_count > 0:
		memory_bits.append("寒夜里倒下的 %d 个名字被刻在了窑墙上" % fallen_count)
	var memory_clause: String = ("；" + "，".join(memory_bits)) if not memory_bits.is_empty() else ""
	var sc_prefix: String = ("在「%s」的" % scenario_title) if not scenario_title.is_empty() else ""

	if domes > 0:
		return _strip_spoilers("%s，120 年后我们%s坐在 %d 座发光叶膜下给你写信，头顶还看得见 %d%% 的银河%s。谢谢你当年没把那一点绿意全抹平。" % [ancestor, sc_prefix, domes, sky_pct, memory_clause])
	return _strip_spoilers("%s，%s你留下的 %d 格厚壁陶拱早已变成老城墙，核心区天空占 %d%%%s。城门上还刻着你的那句「%s」。（本地 AI 离线，此为回溯信件）" % [ancestor, sc_prefix, vaults, sky_pct, memory_clause, motto])


func request_decree_transduction(command_text: String, payload: Dictionary) -> void:
	if not server_online:
		var offline_res: Dictionary = DecreeTransducer.transduce_offline(command_text, null)
		decree_transduced.emit(command_text, offline_res, true)
		return
	if _decree_req.get_http_client_status() != HTTPClient.STATUS_DISCONNECTED:
		_decree_req.cancel_request()
	_pending_decree_text = command_text
	_pending_decree_payload = payload.duplicate(true)
	_pending_decree_retried = false
	_send_decree_request(true)


func _send_decree_request(use_json_schema: bool) -> void:
	var sys_prompt: String = "你是冷酷诚实的聚落物理裁决器。把玩家口令转译为瞬时有界 delta 与长期习惯法 law_effect：严禁输出剧透词，所有 delta 严格在 [-15, 15] 内，任何好处必须带真实代价。law_effect 包含 4-6 字中文 law_title、fuel_mult [0.85,1.20]、gather_mult [0.85,1.20]、block_auto_purge(bool)、mood_bias [-2.0,2.0]。reply 用简短中文（16-40字）说出后果。"
	var fmt: Dictionary = DecreeTransducer.build_decree_schema() if use_json_schema else {"type": "json_object"}
	var body_dict: Dictionary = {
		"model": model_name if not model_name.is_empty() else "minicpm",
		"temperature": 0.4,
		"max_tokens": 260,
		"chat_template_kwargs": {"enable_thinking": false},
		"response_format": fmt,
		"messages": [
			{"role": "system", "content": sys_prompt},
			{"role": "user", "content": JSON.stringify({"command": _pending_decree_text, "state": _pending_decree_payload})},
		],
	}
	var err: Error = _decree_req.request(
		"%s/chat/completions" % _clean_base_url(),
		_build_headers(),
		HTTPClient.METHOD_POST,
		JSON.stringify(body_dict)
	)
	if err != OK:
		decree_transduced.emit(_pending_decree_text, DecreeTransducer.transduce_offline(_pending_decree_text, null), true)


func _on_decree_completed(result: int, response_code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
	if result == HTTPRequest.RESULT_SUCCESS and response_code >= 400 and response_code < 500 and not _pending_decree_retried:
		_pending_decree_retried = true
		_send_decree_request(false)
		return
	if result == HTTPRequest.RESULT_SUCCESS and response_code >= 200 and response_code < 300:
		server_online = true
		var raw_body: String = body.get_string_from_utf8()
		var outer_json := JSON.new()
		if outer_json.parse(raw_body) == OK and typeof(outer_json.data) == TYPE_DICTIONARY:
			var choices: Array = (outer_json.data as Dictionary).get("choices", [])
			if not choices.is_empty() and typeof(choices[0]) == TYPE_DICTIONARY:
				var raw_content: String = str((choices[0] as Dictionary).get("message", {}).get("content", ""))
				var content: String = _strip_think_and_fences(raw_content)
				var first_b: int = content.find("{")
				var last_b: int = content.rfind("}")
				if first_b >= 0 and last_b > first_b:
					var inner_json := JSON.new()
					if inner_json.parse(content.substr(first_b, last_b - first_b + 1)) == OK and typeof(inner_json.data) == TYPE_DICTIONARY:
						var clamped: Dictionary = DecreeTransducer.sanitize_and_clamp(inner_json.data as Dictionary, _pending_decree_text)
						decree_transduced.emit(_pending_decree_text, clamped, false)
						return
	else:
		server_online = false
	decree_transduced.emit(_pending_decree_text, DecreeTransducer.transduce_offline(_pending_decree_text, null), true)
