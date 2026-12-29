class_name MainController
extends Node3D

## 《碗口大的天》Godot 4.3 原生 3D 主控制器
## 串联 SettlementEngine、World3DView、OrbitCamera3D、ToolIconFactory 与 LocalMiniCpmClient。

@onready var orbit_cam: OrbitCamera3D = $OrbitCamera3D
@onready var world_view: World3DView = $World3DView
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
@onready var cam_close_btn: Button = $HUD/TopBar/HBox/CamCloseBtn
@onready var cam_std_btn: Button = $HUD/TopBar/HBox/CamStdBtn
@onready var cam_over_btn: Button = $HUD/TopBar/HBox/CamOverBtn
@onready var speed_btn: Button = $HUD/TopBar/HBox/SpeedBtn
@onready var pause_btn: Button = $HUD/TopBar/HBox/PauseBtn
@onready var advance_btn: Button = $HUD/TopBar/HBox/AdvanceBtn
@onready var reopen_epiphany_btn: Button = $HUD/TopBar/HBox/ReopenEpiphanyBtn

# 居民分工与悬停条
@onready var labor_label: Label = $HUD/LaborBar/LaborLabel
@onready var hover_tip_label: Label = $HUD/HoverTipPanel/HoverTipLabel

# 工具说明卡与图文建造栏
@onready var tool_desc_card: PanelContainer = $HUD/ToolDescCard
@onready var desc_icon: TextureRect = $HUD/ToolDescCard/HBox/DescIcon
@onready var desc_title: Label = $HUD/ToolDescCard/HBox/TextVBox/DescTitle
@onready var desc_effect: Label = $HUD/ToolDescCard/HBox/TextVBox/DescEffect
@onready var desc_tradeoff: Label = $HUD/ToolDescCard/HBox/TextVBox/DescTradeoff
@onready var toolbar_panel: PanelContainer = $HUD/Toolbar
@onready var tool_buttons_box: HBoxContainer = $HUD/Toolbar/ToolButtons

# 居民详情卡
@onready var citizen_card: PanelContainer = $HUD/CitizenCard
@onready var citizen_title: Label = $HUD/CitizenCard/VBox/HeaderRow/CitizenTitle
@onready var citizen_action_detail: Label = $HUD/CitizenCard/VBox/ActionDetail
@onready var warmth_bar: ProgressBar = $HUD/CitizenCard/VBox/BarsRow/WarmthBar
@onready var mood_bar: ProgressBar = $HUD/CitizenCard/VBox/BarsRow/MoodBar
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
var active_tool: String = "clay_vault"
var hovered_tool_id: String = ""
var selected_citizen_id: String = ""
var _epiphany_collapsed: bool = false
var _epiphany_letter_requested: bool = false
var _dragging_build: bool = false
var _orbit_dragging: bool = false
var _pan_dragging: bool = false
var _right_down_pos: Vector2 = Vector2.ZERO
var _right_moved_dist: float = 0.0
var _last_painted_key: String = ""
var _last_crisis_seq: int = 0
var _last_crisis_ai_sec: float = -20.0
var _tool_buttons: Dictionary = {}
var _tool_icons: Dictionary = {}
var _last_tool_sig: String = ""
var _hud_refresh_accum: float = 0.0
var _health_check_accum: float = 0.0

# 自动化截图自审模式（--audit-shots=<dir>）
var _audit_dir: String = ""
var _audit_frame: int = 0


func _ready() -> void:
	engine = SettlementEngine.new()
	earth0_engine = SettlementEngine.create_earth0_showcase()

	_apply_cjk_theme()

	world_view.engine = engine
	world_view.earth0_engine = earth0_engine
	world_view.active_tool = active_tool

	# 预生成全部 48×48 彩色等距建筑图标
	for spec: Dictionary in SettlementEngine.BUILD_TOOLS:
		var tid: String = str(spec["id"])
		_tool_icons[tid] = ToolIconFactory.create_icon(tid, str(spec["accent_hex"]))

	# 绑定 AI 信号
	ai_client.citizen_voice_received.connect(_on_citizen_voice_received)
	ai_client.epiphany_letter_received.connect(_on_epiphany_letter_received)
	ai_client.server_health_checked.connect(_on_ai_health_checked)

	# 绑定 HUD 按钮
	cam_close_btn.pressed.connect(func() -> void: orbit_cam.set_preset("closeup"))
	cam_std_btn.pressed.connect(func() -> void: orbit_cam.set_preset("standard"))
	cam_over_btn.pressed.connect(func() -> void: orbit_cam.set_preset("overview"))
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
	_refresh_tool_desc_card()
	_refresh_hud()
	ai_client.check_health()

	# 检测是否携带 --audit-shots 参数
	for arg: String in OS.get_cmdline_args():
		if arg.begins_with("--audit-shots="):
			_audit_dir = arg.trim_prefix("--audit-shots=")
			DirAccess.make_dir_recursive_absolute(_audit_dir)


func _apply_cjk_theme() -> void:
	var cjk_font: Font = _load_cjk_font()
	if cjk_font != null:
		world_view.ui_font = cjk_font
	var theme := Theme.new()
	if cjk_font != null:
		theme.default_font = cjk_font
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.035, 0.055, 0.102, 0.90)
	sb.border_color = Color(0.85, 0.69, 0.40, 0.45)
	sb.set_border_width_all(1)
	sb.set_corner_radius_all(4)
	sb.content_margin_left = 10
	sb.content_margin_right = 10
	sb.content_margin_top = 6
	sb.content_margin_bottom = 6
	theme.set_stylebox("panel", "PanelContainer", sb)

	var hud_layer: Node = get_node_or_null("HUD")
	if hud_layer != null:
		for child: Node in hud_layer.get_children():
			if child is Control:
				(child as Control).theme = theme

	# Color the citizen progress bars clearly (amber warmth, teal mood)
	var wb_fill := StyleBoxFlat.new()
	wb_fill.bg_color = Color("fb923c")
	wb_fill.set_corner_radius_all(3)
	warmth_bar.add_theme_stylebox_override("fill", wb_fill)
	var mb_fill := StyleBoxFlat.new()
	mb_fill.bg_color = Color("34d399")
	mb_fill.set_corner_radius_all(3)
	mood_bar.add_theme_stylebox_override("fill", mb_fill)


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
		"Microsoft YaHei",
		"PingFang SC",
		"Droid Sans Fallback",
	])
	return sf


func _process(delta: float) -> void:
	engine.step_tick(delta)

	# 键盘平移与旋转（WASD 平移 / Q,E 360° 旋转 / R,F 俯仰）
	if not citizen_input.has_focus():
		var right_in: float = 0.0
		var fwd_in: float = 0.0
		if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
			right_in -= 1.0
		if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
			right_in += 1.0
		if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP):
			fwd_in += 1.0
		if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN):
			fwd_in -= 1.0
		if right_in != 0.0 or fwd_in != 0.0:
			orbit_cam.pan_local(right_in * 8.5 * delta, fwd_in * 8.5 * delta)
		if Input.is_key_pressed(KEY_Q):
			orbit_cam.orbit(-58.0 * delta, 0.0)
		if Input.is_key_pressed(KEY_E):
			orbit_cam.orbit(58.0 * delta, 0.0)
		if Input.is_key_pressed(KEY_R):
			orbit_cam.orbit(0.0, -38.0 * delta)
		if Input.is_key_pressed(KEY_F):
			orbit_cam.orbit(0.0, 38.0 * delta)

	# 危机事件监听
	if not engine.last_crisis_event.is_empty():
		var seq: int = int(engine.last_crisis_event.get("seq", 0))
		if seq > _last_crisis_seq:
			_last_crisis_seq = seq
			if engine.total_elapsed_sec - _last_crisis_ai_sec >= 10.0:
				_last_crisis_ai_sec = engine.total_elapsed_sec
				_trigger_crisis_citizen_voice(engine.last_crisis_event)

	_hud_refresh_accum += delta
	if _hud_refresh_accum >= 0.16:
		_hud_refresh_accum = 0.0
		_rebuild_toolbar()
		_refresh_hud()

	_health_check_accum += delta
	if _health_check_accum >= 15.0:
		_health_check_accum = 0.0
		ai_client.check_health()

	if not _audit_dir.is_empty():
		_step_audit_capture()


func _step_audit_capture() -> void:
	_audit_frame += 1
	if _audit_frame == 20:
		# Shot 1: Overview + visual icon toolbar + tool desc card
		_save_shot("01_3d_overview.png")
		selected_citizen_id = str(engine.citizens[0]["id"])
		world_view.selected_citizen_id = selected_citizen_id
		world_view.hover_tile = Vector2i(6, 5)
		orbit_cam.target_yaw_deg = 132.0
		orbit_cam.set_preset("closeup", true)
		_refresh_hud()
	elif _audit_frame == 38:
		# Shot 2: Close-up rotated 3D view + selected citizen card & path dots + kiln heat ring
		_save_shot("02_3d_closeup_orbit.png")
		# Trigger Gen 3 Mutation D + place 2 glowing bio leaf domes
		engine.advance_generation(true)
		engine.advance_generation(true)
		for i: int in range(48):
			engine.step_tick(0.1)
		engine.apply_tool(5, 6, "bio_leaf_dome")
		engine.apply_tool(8, 6, "bio_leaf_dome")
		engine.apply_tool(5, 5, "clay_vault")
		active_tool = "bio_leaf_dome"
		world_view.active_tool = active_tool
		world_view.hover_tile = Vector2i(7, 5)
		orbit_cam.set_preset("standard", true)
		orbit_cam.target_yaw_deg = 28.0
		orbit_cam.current_yaw_deg = 28.0
		_rebuild_toolbar()
		_refresh_tool_desc_card()
		_refresh_hud()
	elif _audit_frame == 58:
		# Shot 3: Gen 3 Mutation D glowing leaf domes in winter valley
		_save_shot("03_3d_gen3_mutation_d.png")
		engine.advance_generation(true)
		engine.advance_generation(true)
		selected_citizen_id = ""
		world_view.selected_citizen_id = ""
		orbit_cam.set_preset("dual", true)
		_refresh_hud()
	elif _audit_frame == 78:
		# Shot 4: Gen 5 Dual 3D Valley Comparison
		_save_shot("04_3d_gen5_dual.png")
		get_tree().quit()


func _save_shot(filename: String) -> void:
	var img: Image = get_viewport().get_texture().get_image()
	if img != null:
		img.save_png(_audit_dir.path_join(filename))


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if citizen_input.has_focus():
			return
		var key_ev := event as InputEventKey
		var key_str: String = OS.get_keycode_string(key_ev.keycode).to_upper()
		for spec: Dictionary in SettlementEngine.BUILD_TOOLS:
			if str(spec["hotkey"]) == key_str and engine.is_tool_available(str(spec["id"])):
				_select_tool(str(spec["id"]))
				return
		return

	if event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_WHEEL_UP and mb.pressed:
			orbit_cam.zoom(-1.25)
			return
		if mb.button_index == MOUSE_BUTTON_WHEEL_DOWN and mb.pressed:
			orbit_cam.zoom(1.25)
			return
		if mb.button_index == MOUSE_BUTTON_MIDDLE:
			_pan_dragging = mb.pressed
			return
		if mb.button_index == MOUSE_BUTTON_RIGHT:
			if mb.pressed:
				_orbit_dragging = true
				_right_down_pos = mb.position
				_right_moved_dist = 0.0
			else:
				_orbit_dragging = false
				# Short right-click picks a citizen directly in any tool!
				if _right_moved_dist < 7.0:
					var off_x: float = world_view.get_active_player_offset_x()
					var cid: String = orbit_cam.pick_citizen_3d(mb.position, engine, off_x, 44.0)
					if not cid.is_empty():
						_select_citizen(cid)
			return
		if mb.button_index == MOUSE_BUTTON_LEFT:
			if mb.pressed:
				var off_x: float = world_view.get_active_player_offset_x()
				if active_tool == "inspect":
					var cid_l: String = orbit_cam.pick_citizen_3d(mb.position, engine, off_x, 46.0)
					_select_citizen(cid_l)
					return
				var gp: Vector2i = orbit_cam.screen_to_grid(mb.position, off_x)
				if gp.x >= 0 and gp.x < SettlementEngine.GRID_SIZE and gp.y >= 0 and gp.y < SettlementEngine.GRID_SIZE:
					_dragging_build = true
					_last_painted_key = "%d,%d" % [gp.x, gp.y]
					_apply_tool_at(gp.x, gp.y)
			else:
				_dragging_build = false
				_last_painted_key = ""
			return

	if event is InputEventMouseMotion:
		var mm := event as InputEventMouseMotion
		if _orbit_dragging:
			_right_moved_dist += mm.relative.length()
			orbit_cam.orbit(-mm.relative.x * 0.35, mm.relative.y * 0.28)
			return
		if _pan_dragging:
			orbit_cam.pan_local(-mm.relative.x * 0.025, mm.relative.y * 0.025)
			return
		var off_x: float = world_view.get_active_player_offset_x()
		var gp: Vector2i = orbit_cam.screen_to_grid(mm.position, off_x)
		if gp.x >= 0 and gp.x < SettlementEngine.GRID_SIZE and gp.y >= 0 and gp.y < SettlementEngine.GRID_SIZE:
			world_view.hover_tile = gp
			if _dragging_build and active_tool != "inspect":
				var key: String = "%d,%d" % [gp.x, gp.y]
				if _last_painted_key != key:
					_last_painted_key = key
					_apply_tool_at(gp.x, gp.y)
		else:
			world_view.hover_tile = Vector2i(-1, -1)


func _select_tool(tool_id: String) -> void:
	active_tool = tool_id
	world_view.active_tool = tool_id
	_refresh_tool_desc_card()
	_refresh_tool_button_highlights()


func _select_citizen(cid: String) -> void:
	selected_citizen_id = cid
	world_view.selected_citizen_id = cid
	_refresh_citizen_card()


func _apply_tool_at(gx: int, gy: int) -> void:
	var res: Dictionary = engine.apply_tool(gx, gy, active_tool)
	if bool(res.get("ok", false)):
		_rebuild_toolbar()
		_refresh_hud()


func _rebuild_toolbar() -> void:
	var avail: Array[Dictionary] = []
	var sig: String = ""
	for spec: Dictionary in SettlementEngine.BUILD_TOOLS:
		var tid: String = str(spec["id"])
		if engine.is_tool_available(tid):
			avail.append(spec)
			sig += tid + ","
	if sig == _last_tool_sig:
		return
	_last_tool_sig = sig

	for child: Node in tool_buttons_box.get_children():
		child.queue_free()
	_tool_buttons.clear()

	for spec: Dictionary in avail:
		var tid: String = str(spec["id"])
		var btn := Button.new()
		btn.toggle_mode = true
		btn.button_pressed = (tid == active_tool)
		btn.icon = _tool_icons.get(tid)
		btn.expand_icon = true
		btn.custom_minimum_size = Vector2(114, 62)
		var cost_str: String = (
			"%d陶 %d柴" % [int(spec["clay_cost"]), int(spec["wood_cost"])]
			if (int(spec["clay_cost"]) > 0 or int(spec["wood_cost"]) > 0)
			else ("[%s]" % str(spec["hotkey"]))
		)
		btn.text = "%s\n%s\n%s" % [str(spec["name"]), str(spec["tag"]), cost_str]
		btn.tooltip_text = "%s\n%s" % [str(spec["effect_detail"]), str(spec["tradeoff_detail"])]
		btn.pressed.connect(func() -> void: _select_tool(tid))
		btn.mouse_entered.connect(func() -> void:
			hovered_tool_id = tid
			_refresh_tool_desc_card()
		)
		btn.mouse_exited.connect(func() -> void:
			hovered_tool_id = ""
			_refresh_tool_desc_card()
		)
		tool_buttons_box.add_child(btn)
		_tool_buttons[tid] = btn


func _refresh_tool_button_highlights() -> void:
	for tid: String in _tool_buttons.keys():
		var btn: Button = _tool_buttons[tid]
		if is_instance_valid(btn):
			btn.button_pressed = (tid == active_tool)


func _refresh_tool_desc_card() -> void:
	var shown_id: String = hovered_tool_id if not hovered_tool_id.is_empty() else active_tool
	var spec: Dictionary = engine.get_tool_spec(shown_id)
	if spec.is_empty():
		return
	desc_icon.texture = _tool_icons.get(shown_id)
	desc_title.text = "[%s] %s · %s" % [str(spec["hotkey"]), str(spec["name"]), str(spec["tag"])]
	desc_effect.text = str(spec["effect_detail"])
	desc_tradeoff.text = "%s  |  右键拖动 360° 旋转 · 滚轮缩放细节" % str(spec["tradeoff_detail"])


func _refresh_hud() -> void:
	gen_label.text = "第%d代 · %s" % [engine.generation, engine.get_leader_name()]
	wood_label.text = "木柴 %d" % int(roundf(engine.wood))
	clay_label.text = "陶土 %d" % int(roundf(engine.clay))
	temp_label.text = "%d°C" % int(roundf(engine.ambient_temp))
	cold_bar.value = engine.cold_snap_progress * 100.0
	sky_label.text = "天光 %d%%" % int(roundf(engine.city_sky_ratio * 100.0))
	kiln_alert.visible = not engine.kiln_lit
	speed_btn.text = "%dx" % engine.speed
	pause_btn.text = "继续" if engine.paused else "暂停"

	# 居民实时分工微条
	var labor: Dictionary = engine.get_labor_summary()
	labor_label.text = "居民分工：伐木 %d · 采泥 %d · 取暖 %d · 冻伤 %d · 抗议 %d · 巡巷 %d" % [
		int(labor["wood"]),
		int(labor["clay"]),
		int(labor["warm"]),
		int(labor["cold"]),
		int(labor["protest"]),
		int(labor["other"]),
	]

	# 悬停地块实时温度与说明
	var ht: Vector2i = world_view.hover_tile
	if ht.x >= 0 and ht.x < SettlementEngine.GRID_SIZE and ht.y >= 0 and ht.y < SettlementEngine.GRID_SIZE:
		var t: Dictionary = engine.tiles[ht.y][ht.x]
		hover_tip_label.text = "%s · %d°C" % [engine.get_tile_hover_label(t), int(roundf(float(t["temperature"])))]
	else:
		hover_tip_label.text = "右键拖动 360° 旋转 · 滚轮拉近 · 中键平移"

	# 第 5 代终幕与防软锁
	var is_gen5: bool = (engine.generation == 5)
	advance_btn.visible = not is_gen5
	toolbar_panel.visible = not is_gen5
	tool_desc_card.visible = not is_gen5
	if not is_gen5:
		var block: String = engine.get_advance_block_reason()
		advance_btn.disabled = not block.is_empty()
		advance_btn.text = "双岛照见 · 120年后" if engine.generation == 4 else "熬过寒夜 → 30年后"
		advance_btn.tooltip_text = block if not block.is_empty() else "条件已满足，可推进至下一代"
		epiphany_panel.visible = false
		reopen_epiphany_btn.visible = false
		_epiphany_letter_requested = false
	else:
		epiphany_panel.visible = not _epiphany_collapsed
		reopen_epiphany_btn.visible = _epiphany_collapsed
		_populate_epiphany_panel()

	_refresh_citizen_card()


func _refresh_citizen_card() -> void:
	if selected_citizen_id.is_empty() or engine.generation == 5:
		citizen_card.visible = false
		return
	var c: Dictionary = engine.find_citizen_by_id(selected_citizen_id)
	if c.is_empty():
		citizen_card.visible = false
		return
	citizen_card.visible = true
	var badge: Dictionary = engine.get_citizen_action_badge(c)
	citizen_title.text = "%s · %s" % [str(c["name"]), str(c["role"])]
	citizen_action_detail.text = "正在做：【%s】%s" % [str(badge["label"]), str(badge["detail"])]
	citizen_action_detail.add_theme_color_override("font_color", badge["color"])
	warmth_bar.value = float(c["warmth"])
	mood_bar.value = float(c["mood"])
	citizen_stats.text = "体温 %d° · 心情 %d" % [int(roundf(float(c["warmth"]))), int(roundf(float(c["mood"])))]
	var shown: String = str(c.get("bubble_text", ""))
	if shown.is_empty():
		shown = str(c.get("thought", "……"))
	citizen_thought.text = "「%s」" % shown


func _populate_epiphany_panel() -> void:
	var ep: Dictionary = engine.build_epiphany()
	epiphany_title.text = str(ep["verdict_title"])
	epiphany_subtitle.text = "%s\n%s" % [str(ep["verdict_subtitle"]), str(ep["controlling_idea"])]
	var parts: Array[String] = []
	for item: Dictionary in ep["stats"]:
		parts.append("%s：%s" % [str(item["label"]), str(item["value"])])
	epiphany_stats.text = "   |   ".join(parts)
	if not _epiphany_letter_requested:
		_epiphany_letter_requested = true
		epiphany_letter.text = "第五代后人 %s 正在写信……\n「%s」" % [str(ep["descendant_name"]), str(ep["descendant_words"])]
		ai_client.request_epiphany_letter({
			"player_name": engine.player_name,
			"player_motto": engine.player_motto,
			"descendant_name": str(ep["descendant_name"]),
			"city_sky_pct": roundi(engine.city_sky_ratio * 100.0),
			"vault_count": engine.vault_count,
			"leaf_dome_count": engine.leaf_dome_count,
		})


func _trigger_crisis_citizen_voice(crisis: Dictionary) -> void:
	var target_c: Dictionary = {}
	var best_d: float = 999.0
	var cx: float = float(crisis.get("x", 6))
	var cy: float = float(crisis.get("y", 6))
	for c: Dictionary in engine.citizens:
		if bool(c.get("downed", false)):
			continue
		var d: float = Vector2(float(c["x"]) - cx, float(c["y"]) - cy).length()
		if d < best_d:
			best_d = d
			target_c = c
	if target_c.is_empty():
		return
	var tile: Dictionary = engine.get_tile(roundi(float(target_c["x"])), roundi(float(target_c["y"])))
	ai_client.request_citizen_voice(str(target_c["id"]), {
		"citizen_name": str(target_c["name"]),
		"citizen_role": str(target_c["role"]),
		"warmth": roundi(float(target_c["warmth"])),
		"city_sky_pct": roundi(engine.city_sky_ratio * 100.0),
		"mutation_d_active": engine.moss_unlocked_mutation_d,
		"standing_tile_label": engine.get_tile_hover_label(tile),
		"crisis_event": str(crisis.get("text", "")),
	})


func _on_citizen_send_pressed() -> void:
	if selected_citizen_id.is_empty():
		return
	var c: Dictionary = engine.find_citizen_by_id(selected_citizen_id)
	if c.is_empty():
		return
	var msg: String = citizen_input.text.strip_edges()
	citizen_input.text = ""
	var tile: Dictionary = engine.get_tile(roundi(float(c["x"])), roundi(float(c["y"])))
	ai_client.request_citizen_voice(selected_citizen_id, {
		"citizen_name": str(c["name"]),
		"citizen_role": str(c["role"]),
		"warmth": roundi(float(c["warmth"])),
		"city_sky_pct": roundi(engine.city_sky_ratio * 100.0),
		"mutation_d_active": engine.moss_unlocked_mutation_d,
		"standing_tile_label": engine.get_tile_hover_label(tile),
		"player_message": msg,
	})


func _on_citizen_voice_received(citizen_id: String, line: String, _is_fallback: bool) -> void:
	engine.set_citizen_live_speech(citizen_id, line, "wonder" if engine.moss_unlocked_mutation_d else "normal", 8.5)
	_refresh_citizen_card()


func _on_epiphany_letter_received(letter: String, _is_fallback: bool) -> void:
	epiphany_letter.text = "第五代后人来信：「%s」" % letter


func _on_ai_health_checked(online: bool) -> void:
	ai_badge.text = "MiniCPM5 在线" if online else "离线兜底"
	ai_badge.add_theme_color_override("font_color", Color("34d399") if online else Color("94a3b8"))


func _on_speed_pressed() -> void:
	engine.speed = 2 if engine.speed == 1 else 1
	_refresh_hud()


func _on_pause_pressed() -> void:
	engine.paused = not engine.paused
	_refresh_hud()


func _on_advance_pressed() -> void:
	if engine.advance_generation(false):
		_epiphany_collapsed = false
		_epiphany_letter_requested = false
		selected_citizen_id = ""
		world_view.selected_citizen_id = ""
		if engine.generation == 2:
			_select_tool("lime_brush")
		elif engine.generation == 4:
			_select_tool("demolish")
		elif engine.generation == 5:
			orbit_cam.set_preset("dual")
		_rebuild_toolbar()
		_refresh_hud()


func _on_collapse_epiphany_pressed() -> void:
	_epiphany_collapsed = true
	_refresh_hud()


func _on_reopen_epiphany_pressed() -> void:
	_epiphany_collapsed = false
	_refresh_hud()


func _on_rewind_pressed(target_gen: int) -> void:
	if engine.rewind_to_generation(target_gen):
		_epiphany_collapsed = false
		_epiphany_letter_requested = false
		selected_citizen_id = ""
		world_view.selected_citizen_id = ""
		orbit_cam.set_preset("standard")
		_select_tool("lime_brush" if target_gen == 2 else "inspect")
		_rebuild_toolbar()
		_refresh_hud()


func _on_restart_pressed() -> void:
	engine.init_settlement()
	_epiphany_collapsed = false
	_epiphany_letter_requested = false
	selected_citizen_id = ""
	world_view.selected_citizen_id = ""
	orbit_cam.set_preset("standard")
	_select_tool("clay_vault")
	_rebuild_toolbar()
	_refresh_hud()


func _on_citizen_close_pressed() -> void:
	_select_citizen("")
