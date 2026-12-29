class_name MainController
extends Node2D

## 《碗口大的天》Godot 4.3 原生主控制器
## 串联 SettlementEngine、IsometricRenderer、LocalMiniCpmClient、Camera2D 与极简 HUD。

@onready var camera: Camera2D = $Camera2D
@onready var renderer: IsometricRenderer = $IsometricRenderer
@onready var ai_client: LocalMiniCpmClient = $LocalMiniCpmClient

# 顶部极简生存 HUD
@onready var gen_label: Label = $HUD/TopBar/HBox/GenLabel
@onready var wood_label: Label = $HUD/TopBar/HBox/WoodLabel
@onready var clay_label: Label = $HUD/TopBar/HBox/ClayLabel
@onready var temp_label: Label = $HUD/TopBar/HBox/TempLabel
@onready var cold_bar: ProgressBar = $HUD/TopBar/HBox/ColdSnapBar
@onready var sky_label: Label = $HUD/TopBar/HBox/SkyLabel
@onready var kiln_alert: Label = $HUD/TopBar/HBox/KilnAlert
@onready var ai_badge: Label = $HUD/TopBar/HBox/AiBadge
@onready var speed_btn: Button = $HUD/TopBar/HBox/SpeedBtn
@onready var pause_btn: Button = $HUD/TopBar/HBox/PauseBtn
@onready var advance_btn: Button = $HUD/TopBar/HBox/AdvanceBtn
@onready var reopen_epiphany_btn: Button = $HUD/TopBar/HBox/ReopenEpiphanyBtn

# 底部建造栏与事件条
@onready var tool_buttons_box: HBoxContainer = $HUD/Toolbar/ToolButtons
@onready var event_label: Label = $HUD/EventBanner/EventLabel

# 居民搭话卡
@onready var citizen_card: PanelContainer = $HUD/CitizenCard
@onready var citizen_title: Label = $HUD/CitizenCard/VBox/HeaderRow/CitizenTitle
@onready var citizen_stats: Label = $HUD/CitizenCard/VBox/CitizenStats
@onready var citizen_thought: Label = $HUD/CitizenCard/VBox/CitizenThought
@onready var citizen_input: LineEdit = $HUD/CitizenCard/VBox/InputRow/CitizenInput
@onready var citizen_send_btn: Button = $HUD/CitizenCard/VBox/InputRow/SendBtn
@onready var citizen_close_btn: Button = $HUD/CitizenCard/VBox/HeaderRow/CloseBtn

# 第 5 代双岛终幕面板
@onready var epiphany_panel: PanelContainer = $HUD/EpiphanyPanel
@onready var epiphany_title: Label = $HUD/EpiphanyPanel/VBox/VerdictTitle
@onready var epiphany_subtitle: Label = $HUD/EpiphanyPanel/VBox/VerdictSubtitle
@onready var epiphany_stats: Label = $HUD/EpiphanyPanel/VBox/StatsLabel
@onready var epiphany_letter: Label = $HUD/EpiphanyPanel/VBox/LetterLabel
@onready var collapse_epiphany_btn: Button = $HUD/EpiphanyPanel/VBox/BtnRow/CollapseBtn
@onready var rewind_g2_btn: Button = $HUD/EpiphanyPanel/VBox/BtnRow/RewindG2Btn
@onready var rewind_g3_btn: Button = $HUD/EpiphanyPanel/VBox/BtnRow/RewindG3Btn
@onready var restart_btn: Button = $HUD/EpiphanyPanel/VBox/BtnRow/RestartBtn

var engine: SettlementEngine
var earth0_engine: SettlementEngine
var active_tool: String = "inspect"
var selected_citizen_id: String = ""
var _epiphany_collapsed: bool = false
var _epiphany_letter_requested: bool = false
var _dragging_build: bool = false
var _last_painted_key: String = ""
var _dragging_camera: bool = false
var _last_crisis_seq: int = 0
var _last_crisis_ai_sec: float = -20.0
var _tool_buttons: Dictionary = {}
var _last_tool_sig: String = ""
var _hud_refresh_accum: float = 0.0
var _health_check_accum: float = 0.0


func _ready() -> void:
	engine = SettlementEngine.new()
	earth0_engine = SettlementEngine.create_earth0_showcase()

	var cjk_font: Font = _load_cjk_font()
	if cjk_font != null:
		renderer.ui_font = cjk_font
		var hud_theme := Theme.new()
		hud_theme.default_font = cjk_font
		var hud_layer: Node = get_node_or_null("HUD")
		if hud_layer != null:
			for child: Node in hud_layer.get_children():
				if child is Control:
					(child as Control).theme = hud_theme

	renderer.engine = engine
	renderer.earth0_engine = earth0_engine
	renderer.active_tool = active_tool
	_update_viewport_metrics()
	get_viewport().size_changed.connect(_update_viewport_metrics)

	# 绑定 AI 客户端信号
	ai_client.citizen_voice_received.connect(_on_citizen_voice_received)
	ai_client.epiphany_letter_received.connect(_on_epiphany_letter_received)
	ai_client.server_health_checked.connect(_on_ai_health_checked)

	# 绑定 HUD 按钮信号
	speed_btn.pressed.connect(_on_speed_pressed)
	pause_btn.pressed.connect(_on_pause_pressed)
	advance_btn.pressed.connect(_on_advance_pressed)
	reopen_epiphany_btn.pressed.connect(_on_reopen_epiphany_pressed)
	citizen_send_btn.pressed.connect(_on_citizen_send_pressed)
	citizen_input.text_submitted.connect(func(_t: String) -> void: _on_citizen_send_pressed())
	citizen_close_btn.pressed.connect(_on_citizen_close_pressed)
	collapse_epiphany_btn.pressed.connect(_on_collapse_epiphany_pressed)
	rewind_g2_btn.pressed.connect(func() -> void: _on_rewind_pressed(2))
	rewind_g3_btn.pressed.connect(func() -> void: _on_rewind_pressed(3))
	restart_btn.pressed.connect(_on_restart_pressed)

	citizen_card.visible = false
	epiphany_panel.visible = false
	reopen_epiphany_btn.visible = false

	_rebuild_toolbar()
	_refresh_hud()
	ai_client.check_health()


func _load_cjk_font() -> Font:
	var candidates: Array[String] = [
		"/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
		"/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
		"/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf",
		"/usr/share/fonts/truetype/arphic/uming.ttc",
	]
	for p: String in candidates:
		if FileAccess.file_exists(p):
			var ff := FontFile.new()
			if ff.load_dynamic_font(p) == OK:
				return ff
	var sf := SystemFont.new()
	sf.font_names = PackedStringArray([
		"Noto Sans CJK SC",
		"Noto Serif CJK SC",
		"WenQuanYi Micro Hei",
		"Microsoft YaHei",
		"PingFang SC",
		"Droid Sans Fallback",
	])
	return sf


func _update_viewport_metrics() -> void:
	var vs: Vector2 = get_viewport().get_visible_rect().size
	if vs.x < 320.0 or vs.y < 240.0:
		vs = Vector2(1280.0, 720.0)
	renderer.viewport_size = vs
	if camera != null and camera.position == Vector2.ZERO:
		camera.position = vs * 0.5


func _process(delta: float) -> void:
	engine.step_tick(delta)

	# 键盘平移镜头（WASD / 方向键）
	var pan := Vector2.ZERO
	if not citizen_input.has_focus():
		if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP):
			pan.y -= 1.0
		if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN):
			pan.y += 1.0
		if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
			pan.x -= 1.0
		if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
			pan.x += 1.0
	if pan != Vector2.ZERO:
		camera.position += pan.normalized() * (340.0 * delta / camera.zoom.x)

	# 危机事件监听：节流 >= 10s 异步触发居民活人吐槽
	if not engine.last_crisis_event.is_empty():
		var seq: int = int(engine.last_crisis_event.get("seq", 0))
		if seq > _last_crisis_seq:
			_last_crisis_seq = seq
			if engine.total_elapsed_sec - _last_crisis_ai_sec >= 10.0 and not engine.citizens.is_empty():
				_last_crisis_ai_sec = engine.total_elapsed_sec
				var speaker: Dictionary = engine.citizens[0]
				_request_voice_for_citizen(speaker, str(engine.last_crisis_event.get("text", "")))

	# 第 5 代自动弹出终幕照见（支持随时收起看双岛再展开）
	if engine.generation == 5 and not _epiphany_letter_requested:
		_epiphany_letter_requested = true
		_epiphany_collapsed = false
		_show_epiphany_panel()

	_hud_refresh_accum += delta
	if _hud_refresh_accum >= 0.15:
		_hud_refresh_accum = 0.0
		_refresh_hud()

	_health_check_accum += delta
	if _health_check_accum >= 15.0:
		_health_check_accum = 0.0
		ai_client.check_health()


func _screen_to_renderer_pos(screen_pos: Vector2) -> Vector2:
	return renderer.get_global_transform_with_canvas().affine_inverse() * screen_pos


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		var mm := event as InputEventMouseMotion
		if _dragging_camera:
			camera.position -= mm.relative / camera.zoom.x
			return
		var local_pos: Vector2 = _screen_to_renderer_pos(mm.position)
		var g: Vector2i = renderer.pick_tile(local_pos)
		renderer.hover_tile = g
		if _dragging_build and active_tool != "inspect" and g.x >= 0:
			var key: String = "%d,%d" % [g.x, g.y]
			if key != _last_painted_key:
				_last_painted_key = key
				_apply_tile_action(g.x, g.y)

	elif event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_WHEEL_UP and mb.pressed:
			var z: float = clampf(camera.zoom.x * 1.12, 0.70, 2.20)
			camera.zoom = Vector2(z, z)
			return
		if mb.button_index == MOUSE_BUTTON_WHEEL_DOWN and mb.pressed:
			var z2: float = clampf(camera.zoom.x * 0.89, 0.70, 2.20)
			camera.zoom = Vector2(z2, z2)
			return
		if mb.button_index == MOUSE_BUTTON_MIDDLE:
			_dragging_camera = mb.pressed
			return

		var local_pos: Vector2 = _screen_to_renderer_pos(mb.position)

		# 任意建造工具下右键点击小人直接搭话（判定半径 34px）
		if mb.button_index == MOUSE_BUTTON_RIGHT and mb.pressed:
			var hit_c: Dictionary = renderer.pick_citizen_at(local_pos, 34.0)
			if not hit_c.is_empty():
				_open_citizen_card(hit_c)
			else:
				selected_citizen_id = ""
				renderer.selected_citizen_id = ""
				citizen_card.visible = false
			return

		if mb.button_index == MOUSE_BUTTON_LEFT:
			if not mb.pressed:
				_dragging_build = false
				_last_painted_key = ""
				return
			if active_tool == "inspect":
				var picked_c: Dictionary = renderer.pick_citizen_at(local_pos, 34.0)
				if not picked_c.is_empty():
					_open_citizen_card(picked_c)
				else:
					selected_citizen_id = ""
					renderer.selected_citizen_id = ""
					citizen_card.visible = false
				return
			var g: Vector2i = renderer.pick_tile(local_pos)
			if g.x >= 0:
				_dragging_build = true
				_last_painted_key = "%d,%d" % [g.x, g.y]
				_apply_tile_action(g.x, g.y)

	elif event is InputEventKey and event.pressed and not event.echo:
		if citizen_input.has_focus():
			if event.keycode == KEY_ESCAPE:
				citizen_input.release_focus()
				_on_citizen_close_pressed()
			return
		var key_event := event as InputEventKey
		match key_event.keycode:
			KEY_0: _select_tool("inspect")
			KEY_1: _select_tool("clay_vault")
			KEY_2: _select_tool("kiln")
			KEY_3: _select_tool("sky_corridor")
			KEY_4: _select_tool("segregation_wall")
			KEY_5: _select_tool("lime_brush")
			KEY_6: _select_tool("bio_leaf_dome")
			KEY_7: _select_tool("a_prime_tower")
			KEY_X: _select_tool("demolish")
			KEY_SPACE: _on_pause_pressed()
			KEY_F: _on_speed_pressed()
			KEY_ESCAPE: _on_citizen_close_pressed()


func _apply_tile_action(gx: int, gy: int) -> void:
	var res: Dictionary = engine.apply_tool(gx, gy, active_tool)
	if not bool(res.get("ok", false)):
		var reason: String = str(res.get("reason", ""))
		if not reason.is_empty():
			event_label.text = "⚠ %s" % reason
	_refresh_hud()


func _select_tool(tool_id: String) -> void:
	if not engine.is_tool_available(tool_id):
		return
	active_tool = tool_id
	renderer.active_tool = tool_id
	for tid: String in _tool_buttons.keys():
		var btn: Button = _tool_buttons[tid]
		btn.button_pressed = (tid == active_tool)


func _rebuild_toolbar() -> void:
	for child: Node in tool_buttons_box.get_children():
		child.queue_free()
	_tool_buttons.clear()

	for spec: Dictionary in SettlementEngine.BUILD_TOOLS:
		var tid: String = str(spec["id"])
		if not engine.is_tool_available(tid):
			continue
		var btn := Button.new()
		btn.toggle_mode = true
		btn.button_pressed = (tid == active_tool)
		var w_cost: int = int(spec["wood_cost"])
		var c_cost: int = int(spec["clay_cost"])
		var cost_text: String = ""
		if w_cost > 0 or c_cost > 0:
			cost_text = " (%d柴/%d陶)" % [w_cost, c_cost]
		btn.text = "[%s] %s%s" % [str(spec["hotkey"]), str(spec["name"]), cost_text]
		btn.tooltip_text = str(spec["short_desc"])
		btn.pressed.connect(func() -> void: _select_tool(tid))
		tool_buttons_box.add_child(btn)
		_tool_buttons[tid] = btn

	_last_tool_sig = _compute_tool_signature()


func _compute_tool_signature() -> String:
	var ids: PackedStringArray = PackedStringArray()
	for spec: Dictionary in SettlementEngine.BUILD_TOOLS:
		if engine.is_tool_available(str(spec["id"])):
			ids.append(str(spec["id"]))
	return ",".join(ids)


func _open_citizen_card(c: Dictionary) -> void:
	selected_citizen_id = str(c["id"])
	renderer.selected_citizen_id = selected_citizen_id
	citizen_card.visible = true
	_refresh_citizen_card()


func _refresh_citizen_card() -> void:
	if not citizen_card.visible or selected_citizen_id.is_empty():
		return
	var c: Dictionary = engine.find_citizen_by_id(selected_citizen_id)
	if c.is_empty():
		citizen_card.visible = false
		return
	citizen_title.text = "%s · %s" % [str(c["name"]), str(c["role"])]
	var status_tag: String = "冻倒" if bool(c.get("downed", false)) else ("冻伤" if bool(c.get("frostbitten", false)) else ("抗议中" if bool(c.get("protesting", false)) else "正常"))
	citizen_stats.text = "体温 %d  |  心情 %d  |  状态：%s" % [roundi(float(c["warmth"])), roundi(float(c["mood"])), status_tag]
	citizen_thought.text = "「%s」" % str(c["thought"])


func _request_voice_for_citizen(c: Dictionary, player_message: String = "") -> void:
	var gx: int = clampi(roundi(float(c["x"])), 0, SettlementEngine.GRID_SIZE - 1)
	var gy: int = clampi(roundi(float(c["y"])), 0, SettlementEngine.GRID_SIZE - 1)
	var tile: Dictionary = engine.get_tile(gx, gy)
	var payload: Dictionary = {
		"citizen_name": str(c["name"]),
		"citizen_role": str(c["role"]),
		"warmth": roundi(float(c["warmth"])),
		"mood": roundi(float(c["mood"])),
		"standing_tile_label": engine.get_tile_hover_label(tile),
		"generation": engine.generation,
		"player_motto": engine.player_motto,
		"city_sky_pct": roundi(engine.city_sky_ratio * 100.0),
		"mutation_d_active": engine.moss_unlocked_mutation_d,
		"player_message": player_message,
	}
	ai_client.request_citizen_voice(str(c["id"]), payload)


func _on_citizen_send_pressed() -> void:
	if selected_citizen_id.is_empty():
		return
	var c: Dictionary = engine.find_citizen_by_id(selected_citizen_id)
	if c.is_empty():
		return
	var msg: String = citizen_input.text.strip_edges()
	citizen_input.text = ""
	citizen_thought.text = "（%s 正在哈着白气回话……）" % str(c["name"])
	_request_voice_for_citizen(c, msg)


func _on_citizen_voice_received(citizen_id: String, line: String, _is_fallback: bool) -> void:
	var tone: String = "wonder" if engine.moss_unlocked_mutation_d else "normal"
	engine.set_citizen_live_speech(citizen_id, line, tone, 9.0)
	if citizen_card.visible and selected_citizen_id == citizen_id:
		_refresh_citizen_card()


func _on_citizen_close_pressed() -> void:
	citizen_card.visible = false
	selected_citizen_id = ""
	renderer.selected_citizen_id = ""


func _on_speed_pressed() -> void:
	engine.speed = 2 if engine.speed == 1 else 1
	speed_btn.text = "%dx" % engine.speed


func _on_pause_pressed() -> void:
	engine.paused = not engine.paused
	pause_btn.text = "继续" if engine.paused else "暂停"


func _on_advance_pressed() -> void:
	if not engine.can_advance_generation():
		return
	engine.advance_generation(false)
	_epiphany_letter_requested = false
	_rebuild_toolbar()
	_refresh_hud()


func _show_epiphany_panel() -> void:
	var ep: Dictionary = engine.build_epiphany()
	epiphany_title.text = str(ep["verdict_title"])
	epiphany_subtitle.text = "%s\n主旨：%s" % [str(ep["verdict_subtitle"]), str(ep["controlling_idea"])]
	var stat_lines := PackedStringArray()
	for s: Dictionary in ep["stats"]:
		stat_lines.append("%s：%s" % [str(s["label"]), str(s["value"])])
	epiphany_stats.text = "  |  ".join(stat_lines)
	epiphany_letter.text = "%s：%s" % [str(ep["descendant_name"]), str(ep["descendant_words"])]
	rewind_g2_btn.disabled = not engine.snapshots.has(2)
	rewind_g3_btn.disabled = not engine.snapshots.has(3)
	epiphany_panel.visible = true
	reopen_epiphany_btn.visible = false

	ai_client.request_epiphany_letter({
		"player_name": engine.player_name,
		"player_motto": engine.player_motto,
		"city_sky_pct": roundi(engine.city_sky_ratio * 100.0),
		"vault_count": engine.vault_count,
		"leaf_dome_count": engine.leaf_dome_count,
		"moss_unlocked_mutation_d": engine.moss_unlocked_mutation_d,
	})


func _on_epiphany_letter_received(letter: String, _is_fallback: bool) -> void:
	if engine.generation == 5:
		var ep: Dictionary = engine.build_epiphany()
		epiphany_letter.text = "%s：%s" % [str(ep["descendant_name"]), letter]


func _on_collapse_epiphany_pressed() -> void:
	_epiphany_collapsed = true
	epiphany_panel.visible = false
	reopen_epiphany_btn.visible = true


func _on_reopen_epiphany_pressed() -> void:
	_epiphany_collapsed = false
	epiphany_panel.visible = true
	reopen_epiphany_btn.visible = false


func _on_rewind_pressed(target_gen: int) -> void:
	if engine.rewind_to_generation(target_gen):
		epiphany_panel.visible = false
		reopen_epiphany_btn.visible = false
		_epiphany_collapsed = false
		_epiphany_letter_requested = false
		_rebuild_toolbar()
		_refresh_hud()


func _on_restart_pressed() -> void:
	engine.init_settlement()
	active_tool = "inspect"
	renderer.active_tool = "inspect"
	selected_citizen_id = ""
	renderer.selected_citizen_id = ""
	citizen_card.visible = false
	epiphany_panel.visible = false
	reopen_epiphany_btn.visible = false
	_epiphany_collapsed = false
	_epiphany_letter_requested = false
	_last_crisis_seq = 0
	_rebuild_toolbar()
	_refresh_hud()


func _on_ai_health_checked(online: bool) -> void:
	ai_badge.text = "AI 在线" if online else "AI 离线"
	ai_badge.modulate = Color("34d399") if online else Color("94a3b8")


func _refresh_hud() -> void:
	if _compute_tool_signature() != _last_tool_sig:
		_rebuild_toolbar()

	gen_label.text = "第 %d 代 · %d年 (%s)" % [engine.generation, engine.years_elapsed, engine.get_leader_name()]
	wood_label.text = "柴 %.0f" % engine.wood
	clay_label.text = "陶 %.0f" % engine.clay
	temp_label.text = "%d°C" % roundi(engine.ambient_temp)
	cold_bar.value = engine.cold_snap_progress * 100.0
	sky_label.text = "核心天空 %d%%" % roundi(engine.city_sky_ratio * 100.0)
	kiln_alert.visible = not engine.kiln_lit

	if engine.generation >= 5:
		advance_btn.visible = false
		reopen_epiphany_btn.visible = _epiphany_collapsed
	else:
		advance_btn.visible = true
		reopen_epiphany_btn.visible = false
		var block_reason: String = engine.get_advance_block_reason()
		if block_reason.is_empty():
			advance_btn.disabled = false
			advance_btn.text = "熬过寒夜 → 30年后"
			advance_btn.tooltip_text = "推进至下一代"
		else:
			advance_btn.disabled = true
			advance_btn.text = block_reason
			advance_btn.tooltip_text = block_reason

	if not engine.events_log.is_empty():
		var latest: Dictionary = engine.events_log[engine.events_log.size() - 1]
		event_label.text = str(latest["text"])

	_refresh_citizen_card()
