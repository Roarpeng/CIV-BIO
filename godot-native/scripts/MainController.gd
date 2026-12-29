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
var _speculum_stage: int = 0 # 0=局内, 1=贴地抬头看天, 2=双城光幕/一刀切对质
var _speculum_stage_timer: float = 0.0
var _speculum_metrics: Dictionary = {}
var _show_full_epiphany: bool = false
var _decree_bar: PanelContainer
var _decree_toggle_btn: Button
var _decree_open: bool = false
var _decree_toast: PanelContainer
var _decree_toast_lbl: Label
var _decree_toast_timer: float = 0.0
var _decree_input: LineEdit
var _decree_feedback_lbl: Label
var _tool_selected_bars: Dictionary = {}
var _tool_btn_accents: Dictionary = {}
var _sky_monologue_panel: PanelContainer
var _sky_monologue_lbl: Label
var _speculum_dock: PanelContainer
var _speculum_stamp_lbl: Label
var _speculum_mode_btn: Button
var _speculum_wipe_slider: HSlider
var _speculum_wipe_lbl: Label
var _speculum_left_speaker: Label
var _speculum_left_line: Label
var _speculum_right_speaker: Label
var _speculum_right_line: Label
var _speculum_seed_lbl: Label
var _speculum_export_status: Label
var _audio_engine: ProceduralAudioEngine
var _title_overlay: Control
var _title_bg_tex: TextureRect
var _title_dim: ColorRect
var _title_grad_rect: TextureRect
var _title_tag_lbl: Label
var _title_intro_lbl: Label
var _title_sec_lbl: Label
var _title_cta_btn: Button
var _selected_scenario_id: String = "no_glass"
var _title_scen_desc: Label
var _title_name_input: LineEdit
var _title_role_input: LineEdit
var _title_motto_input: LineEdit
var _title_seed_input: LineEdit
var _title_ai_lbl: Label
var _title_scen_btns: Dictionary = {}
var _bio_pill_lbl: Label
var _fallen_panel: PanelContainer
var _fallen_badge: Label
var _ach_toast: PanelContainer
var _ach_toast_title: Label
var _ach_toast_desc: Label
var _ach_toast_timer: float = 0.0
var _menu_toggle_btn: Button
var _menu_popup: PanelContainer
var _menu_popup_open: bool = false
var _main_menu_btn: Button
var _mute_btn: Button
var _lang_btn: Button
var _dossier_btn: Button
var _dossier_drawer: PanelContainer
var _dossier_body: Label
var _dossier_open: bool = false
var _continue_btn: Button
var _base_theme: Theme
var _title_active: bool = true
var _poster_export_busy: bool = false
var _last_dual_shot: Image = null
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

	_audio_engine = ProceduralAudioEngine.new()
	_audio_engine.speculum_phase = "title"
	add_child(_audio_engine)

	var sb_node: Node = get_node_or_null("/root/SteamBridge")
	if sb_node != null and sb_node.has_signal("achievement_unlocked"):
		sb_node.connect("achievement_unlocked", _on_achievement_unlocked)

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
	ai_client.decree_transduced.connect(_on_decree_transduced)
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

	_build_runtime_ui()
	_build_title_overlay()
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

	# 统一黑曜石 × 古铜金毛玻璃质感（阴影 + 圆角 + 极细描边）
	var panel_sb := StyleBoxFlat.new()
	panel_sb.bg_color = Color(0.036, 0.055, 0.102, 0.86)
	panel_sb.border_color = Color(0.85, 0.69, 0.40, 0.34)
	panel_sb.set_border_width_all(1)
	panel_sb.set_corner_radius_all(10)
	panel_sb.content_margin_left = 12
	panel_sb.content_margin_right = 12
	panel_sb.content_margin_top = 7
	panel_sb.content_margin_bottom = 7
	panel_sb.shadow_color = Color(0.0, 0.0, 0.0, 0.48)
	panel_sb.shadow_size = 14
	panel_sb.shadow_offset = Vector2(0, 4)
	theme.set_stylebox("panel", "PanelContainer", panel_sb)

	var btn_norm := StyleBoxFlat.new()
	btn_norm.bg_color = Color(0.085, 0.12, 0.20, 0.78)
	btn_norm.border_color = Color(0.85, 0.69, 0.40, 0.22)
	btn_norm.set_border_width_all(1)
	btn_norm.set_corner_radius_all(7)
	btn_norm.content_margin_left = 10
	btn_norm.content_margin_right = 10
	btn_norm.content_margin_top = 5
	btn_norm.content_margin_bottom = 5
	theme.set_stylebox("normal", "Button", btn_norm)

	var btn_hov := btn_norm.duplicate() as StyleBoxFlat
	btn_hov.bg_color = Color(0.145, 0.195, 0.31, 0.94)
	btn_hov.border_color = Color(0.99, 0.90, 0.54, 0.72)
	theme.set_stylebox("hover", "Button", btn_hov)

	var btn_prs := btn_norm.duplicate() as StyleBoxFlat
	btn_prs.bg_color = Color(0.24, 0.18, 0.09, 0.96)
	btn_prs.border_color = Color(0.99, 0.90, 0.54, 0.95)
	btn_prs.set_border_width_all(1)
	theme.set_stylebox("pressed", "Button", btn_prs)

	var btn_dis := btn_norm.duplicate() as StyleBoxFlat
	btn_dis.bg_color = Color(0.05, 0.07, 0.12, 0.42)
	btn_dis.border_color = Color(0.5, 0.55, 0.65, 0.16)
	theme.set_stylebox("disabled", "Button", btn_dis)

	var btn_foc := StyleBoxEmpty.new()
	theme.set_stylebox("focus", "Button", btn_foc)
	theme.set_color("font_color", "Button", Color("e8edf5"))
	theme.set_color("font_hover_color", "Button", Color("fef3c7"))
	theme.set_color("font_pressed_color", "Button", Color("fde68a"))
	theme.set_color("font_disabled_color", "Button", Color("64748b"))

	var le_norm := StyleBoxFlat.new()
	le_norm.bg_color = Color(0.045, 0.07, 0.125, 0.92)
	le_norm.border_color = Color(0.85, 0.69, 0.40, 0.28)
	le_norm.set_border_width_all(1)
	le_norm.set_corner_radius_all(7)
	le_norm.content_margin_left = 10
	le_norm.content_margin_right = 10
	le_norm.content_margin_top = 5
	le_norm.content_margin_bottom = 5
	var le_foc := le_norm.duplicate() as StyleBoxFlat
	le_foc.border_color = Color(0.99, 0.90, 0.54, 0.85)
	theme.set_stylebox("normal", "LineEdit", le_norm)
	theme.set_stylebox("focus", "LineEdit", le_foc)
	theme.set_color("font_color", "LineEdit", Color("f1f5f9"))
	theme.set_color("font_placeholder_color", "LineEdit", Color("64748b"))

	var pb_bg := StyleBoxFlat.new()
	pb_bg.bg_color = Color(0.08, 0.11, 0.19, 0.85)
	pb_bg.set_corner_radius_all(4)
	var pb_fg := StyleBoxFlat.new()
	pb_fg.bg_color = Color("d9b166")
	pb_fg.set_corner_radius_all(4)
	theme.set_stylebox("background", "ProgressBar", pb_bg)
	theme.set_stylebox("fill", "ProgressBar", pb_fg)

	var hud_layer: Node = get_node_or_null("HUD")
	if hud_layer != null:
		for child: Node in hud_layer.get_children():
			if child is Control:
				(child as Control).theme = theme
	_base_theme = theme

	# 悬浮胶囊 TopBar（留出优雅呼吸边距）
	var top_bar: PanelContainer = get_node_or_null("HUD/TopBar") as PanelContainer
	if top_bar != null:
		top_bar.offset_left = 12.0
		top_bar.offset_right = -12.0
		top_bar.offset_top = 10.0
		top_bar.offset_bottom = 50.0
		var top_hb: HBoxContainer = get_node_or_null("HUD/TopBar/HBox") as HBoxContainer
		if top_hb != null:
			top_hb.add_theme_constant_override("separation", 5)
		var top_compact_btn := btn_norm.duplicate() as StyleBoxFlat
		top_compact_btn.content_margin_left = 7
		top_compact_btn.content_margin_right = 7
		top_compact_btn.content_margin_top = 3
		top_compact_btn.content_margin_bottom = 3
		var top_t := theme.duplicate() as Theme
		top_t.set_stylebox("normal", "Button", top_compact_btn)
		top_t.set_font_size("font_size", "Label", 12)
		top_t.set_font_size("font_size", "Button", 12)
		top_bar.theme = top_t
		cold_bar.custom_minimum_size = Vector2(64, 10)
		cam_close_btn.text = "近"
		cam_std_btn.text = "标"
		cam_over_btn.text = "俯"

	# 极轻无框居民分工行（不再用厚重黑框切割画面）
	var labor_panel: PanelContainer = get_node_or_null("HUD/LaborBar") as PanelContainer
	if labor_panel != null:
		var empty_sb := StyleBoxEmpty.new()
		labor_panel.add_theme_stylebox_override("panel", empty_sb)
		labor_panel.offset_left = 24.0
		labor_panel.offset_top = 56.0
		labor_panel.offset_right = 620.0
		labor_panel.offset_bottom = 80.0
		labor_label.add_theme_color_override("font_color", Color(0.82, 0.87, 0.94, 0.78))
		labor_label.add_theme_color_override("font_shadow_color", Color(0.0, 0.0, 0.0, 0.75))
		labor_label.add_theme_constant_override("shadow_offset_y", 1)

	# 右上角地块悬停提示改为柔和小型胶囊
	var hov_panel: PanelContainer = get_node_or_null("HUD/HoverTipPanel") as PanelContainer
	if hov_panel != null:
		var hsb := panel_sb.duplicate() as StyleBoxFlat
		hsb.set_corner_radius_all(12)
		hsb.content_margin_left = 12
		hsb.content_margin_right = 12
		hsb.content_margin_top = 4
		hsb.content_margin_bottom = 4
		hov_panel.add_theme_stylebox_override("panel", hsb)
		hov_panel.offset_top = 60.0
		hov_panel.offset_bottom = 88.0
		hov_panel.offset_left = -260.0
		hov_panel.offset_right = -18.0
		hov_panel.visible = false

	# 底部居中悬浮纯图标坞
	var tb_sb := panel_sb.duplicate() as StyleBoxFlat
	tb_sb.bg_color = Color(0.032, 0.048, 0.092, 0.84)
	tb_sb.set_corner_radius_all(16)
	tb_sb.content_margin_left = 10
	tb_sb.content_margin_right = 10
	tb_sb.content_margin_top = 8
	tb_sb.content_margin_bottom = 8
	toolbar_panel.add_theme_stylebox_override("panel", tb_sb)

	# 悬停属性浮卡：精致毛玻璃 + 独立左上锚点动态定位
	var card_sb := panel_sb.duplicate() as StyleBoxFlat
	card_sb.bg_color = Color(0.035, 0.052, 0.10, 0.94)
	card_sb.border_color = Color(0.85, 0.69, 0.40, 0.65)
	card_sb.set_corner_radius_all(12)
	card_sb.content_margin_left = 14
	card_sb.content_margin_right = 14
	card_sb.content_margin_top = 10
	card_sb.content_margin_bottom = 10
	card_sb.shadow_size = 18
	tool_desc_card.add_theme_stylebox_override("panel", card_sb)
	tool_desc_card.anchor_left = 0.0
	tool_desc_card.anchor_right = 0.0
	tool_desc_card.anchor_top = 0.0
	tool_desc_card.anchor_bottom = 0.0
	tool_desc_card.visible = false
	tool_desc_card.mouse_filter = Control.MOUSE_FILTER_IGNORE

	var wb_fill := StyleBoxFlat.new()
	wb_fill.bg_color = Color("fb923c")
	wb_fill.set_corner_radius_all(4)
	warmth_bar.add_theme_stylebox_override("fill", wb_fill)
	var mb_fill := StyleBoxFlat.new()
	mb_fill.bg_color = Color("34d399")
	mb_fill.set_corner_radius_all(4)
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
			_handle_crisis_feedback(engine.last_crisis_event)
			if engine.total_elapsed_sec - _last_crisis_ai_sec >= 10.0:
				_last_crisis_ai_sec = engine.total_elapsed_sec
				_trigger_crisis_citizen_voice(engine.last_crisis_event)

	_hud_refresh_accum += delta
	if _hud_refresh_accum >= 0.16:
		_hud_refresh_accum = 0.0
		_rebuild_toolbar()
		_refresh_hud()

	if _ach_toast_timer > 0.0:
		_ach_toast_timer -= delta
		if _ach_toast_timer <= 0.0 and _ach_toast != null:
			_ach_toast.visible = false
	if _decree_toast_timer > 0.0:
		_decree_toast_timer -= delta
		if _decree_toast_timer <= 0.0 and _decree_toast != null:
			_decree_toast.visible = false

	if _audio_engine != null:
		_audio_engine.storm_intensity = clampf(0.35 + engine.cold_snap_progress * 0.65, 0.0, 1.0)
		_audio_engine.warmth_intensity = 0.7 if engine.kiln_lit else 0.1
		_audio_engine.wipe_ratio = world_view.speculum_wipe_ratio

	# 第 5 代 Speculum Climax 自动从贴地抬头过渡到双城光幕劈落
	if not _title_active and engine.generation == 5 and _speculum_stage == 1 and _audit_dir.is_empty():
		_speculum_stage_timer += delta
		if _speculum_stage_timer >= 3.2:
			_enter_speculum_dual_stage()

	_health_check_accum += delta
	if _health_check_accum >= 15.0:
		_health_check_accum = 0.0
		ai_client.check_health()

	if not _audit_dir.is_empty():
		_step_audit_capture()


func _step_audit_capture() -> void:
	_audit_frame += 1
	if _audit_frame == 16:
		_save_shot("00_title_screen.png")
		_start_new_run_from_title()
		_refresh_hud()
	elif _audit_frame == 36:
		hovered_tool_id = ""
		_refresh_tool_desc_card()
		_save_shot("01_3d_overview.png")
		# 模拟鼠标悬停在红陶火窑图标上：验证动态属性浮卡
		hovered_tool_id = "kiln"
		_refresh_tool_desc_card()
	elif _audit_frame == 44:
		_save_shot("01b_tool_hover.png")
		hovered_tool_id = ""
		_refresh_tool_desc_card()
		selected_citizen_id = str(engine.citizens[0]["id"])
		world_view.selected_citizen_id = selected_citizen_id
		world_view.hover_tile = Vector2i(6, 5)
		orbit_cam.target_yaw_deg = 132.0
		orbit_cam.set_preset("closeup", true)
		_refresh_hud()
	elif _audit_frame == 62:
		_save_shot("02_3d_closeup_orbit.png")
		engine.advance_generation(true)
		engine.advance_generation(true)
		for i: int in range(48):
			engine.step_tick(0.1)
		engine.apply_tool(5, 6, "bio_leaf_dome")
		engine.apply_tool(8, 6, "bio_leaf_dome")
		engine.apply_tool(5, 5, "clay_vault")
		var d_res: Dictionary = DecreeTransducer.transduce_offline("公开图纸护住青苔", engine)
		DecreeTransducer.apply_to_engine(d_res, engine)
		active_tool = "bio_leaf_dome"
		world_view.active_tool = active_tool
		world_view.hover_tile = Vector2i(7, 5)
		orbit_cam.set_preset("standard", true)
		orbit_cam.target_yaw_deg = 28.0
		orbit_cam.current_yaw_deg = 28.0
		_rebuild_toolbar()
		_refresh_tool_desc_card()
		_refresh_hud()
	elif _audit_frame == 82:
		_save_shot("03_3d_gen3_mutation_d.png")
		engine.advance_generation(true)
		engine.advance_generation(true)
		selected_citizen_id = ""
		world_view.selected_citizen_id = ""
		_start_speculum_climax(true)
		_refresh_hud()
	elif _audit_frame == 102:
		_save_shot("04_gen5_sky_lookup.png")
		_enter_speculum_dual_stage(true)
		_refresh_hud()
	elif _audit_frame == 126:
		_save_shot("05_gen5_speculum_dual.png")
		_capture_clean_dual_and_wipe()
	elif _audit_frame == 148:
		_save_shot("06_gen5_speculum_wipe.png")
		_export_poster_async(_audit_dir.path_join("07_verdict_poster_1080x1440.png"), false)
	elif _audit_frame == 162:
		_clear_decree_toast()
		engine.init_with_scenario("no_rubber", "陆沉", "铸钢吏", "绝对纪律", 7721)
		_speculum_stage = 0
		_dossier_open = true
		world_view.speculum_phase = "play"
		_apply_scenario_mimetic_theme(ScenarioCatalog.get_scenario("no_rubber"))
		_set_audio_scenario_safe("no_rubber")
		orbit_cam.set_preset("standard", true)
		_rebuild_toolbar()
		_refresh_hud()
	elif _audit_frame == 178:
		_save_shot("08_scenario_no_rubber.png")
		_clear_decree_toast()
		engine.init_with_scenario("supercond_e2", "白瓷", "净室使", "一切都要完美", 8808)
		_dossier_open = false
		_apply_scenario_mimetic_theme(ScenarioCatalog.get_scenario("supercond_e2"))
		_set_audio_scenario_safe("supercond_e2")
		orbit_cam.set_preset("standard", true)
		_rebuild_toolbar()
		_refresh_hud()
	elif _audit_frame == 194:
		_save_shot("09_scenario_supercond.png")
		get_tree().quit()


func _capture_clean_dual_and_wipe() -> void:
	var hud: CanvasLayer = get_node_or_null("HUD") as CanvasLayer
	if hud != null:
		hud.visible = false
	await get_tree().process_frame
	await get_tree().process_frame
	_last_dual_shot = get_viewport().get_texture().get_image()
	if hud != null:
		hud.visible = true
	_set_speculum_mode("wipe", true)
	_speculum_wipe_slider.value = 50.0
	world_view.speculum_wipe_ratio = 0.5
	_refresh_hud()


func _save_shot(filename: String) -> void:
	var img: Image = get_viewport().get_texture().get_image()
	if img != null:
		img.save_png(_audit_dir.path_join(filename))


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if citizen_input.has_focus() or (_decree_input != null and _decree_input.has_focus()):
			if (event as InputEventKey).keycode == KEY_ESCAPE:
				_decree_open = false
				if _decree_bar != null:
					_decree_bar.visible = false
				_decree_input.release_focus()
				citizen_input.release_focus()
			return
		var key_ev := event as InputEventKey
		if key_ev.keycode == KEY_ESCAPE:
			var closed_any: bool = false
			if _menu_popup_open:
				_menu_popup_open = false
				closed_any = true
			if _dossier_open:
				_dossier_open = false
				closed_any = true
			if _decree_open:
				_decree_open = false
				closed_any = true
			if closed_any:
				_refresh_hud()
				return
		if key_ev.keycode == KEY_SLASH and engine.generation < 5 and not _title_active:
			_decree_open = not _decree_open
			if _decree_bar != null:
				_decree_bar.visible = _decree_open
			if _decree_open and _decree_input != null:
				_decree_input.grab_focus()
			return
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
		if _audio_engine != null and active_tool != "inspect" and active_tool != "demolish":
			_audio_engine.play_sfx("build")
		_rebuild_toolbar()
		_refresh_hud()


func _rebuild_toolbar() -> void:
	var avail: Array[Dictionary] = []
	var sig: String = engine.scenario_id + ":"
	for spec: Dictionary in SettlementEngine.BUILD_TOOLS:
		var tid: String = str(spec["id"])
		if engine.is_tool_available(tid):
			avail.append(_get_tool_spec_safe(tid))
			sig += tid + ","
	if sig == _last_tool_sig:
		return
	_last_tool_sig = sig

	for child: Node in tool_buttons_box.get_children():
		child.queue_free()
	_tool_buttons.clear()
	_tool_selected_bars.clear()
	_tool_btn_accents.clear()

	tool_buttons_box.add_theme_constant_override("separation", 8)
	var total_w: float = float(avail.size() * 68 + 16)
	toolbar_panel.offset_left = -total_w * 0.5
	toolbar_panel.offset_right = total_w * 0.5
	toolbar_panel.offset_top = -88.0
	toolbar_panel.offset_bottom = -14.0

	for spec: Dictionary in avail:
		var tid: String = str(spec["id"])
		var accent := Color(str(spec.get("accent_hex", "d9b166")))
		_tool_btn_accents[tid] = accent

		var btn := Button.new()
		btn.toggle_mode = true
		btn.button_pressed = (tid == active_tool)
		btn.text = ""
		btn.custom_minimum_size = Vector2(58, 58)
		btn.focus_mode = Control.FOCUS_NONE

		var b_norm := StyleBoxFlat.new()
		b_norm.bg_color = Color(0.08, 0.115, 0.19, 0.52)
		b_norm.border_color = Color(1.0, 1.0, 1.0, 0.08)
		b_norm.set_border_width_all(1)
		b_norm.set_corner_radius_all(11)
		var b_hov := b_norm.duplicate() as StyleBoxFlat
		b_hov.bg_color = Color(accent.r, accent.g, accent.b, 0.16)
		b_hov.border_color = Color(accent.r, accent.g, accent.b, 0.85)
		b_hov.set_border_width_all(2)
		var b_prs := b_norm.duplicate() as StyleBoxFlat
		b_prs.bg_color = Color(accent.r, accent.g, accent.b, 0.24)
		b_prs.border_color = Color(accent.r, accent.g, accent.b, 0.95)
		b_prs.set_border_width_all(2)
		btn.add_theme_stylebox_override("normal", b_norm)
		btn.add_theme_stylebox_override("hover", b_hov)
		btn.add_theme_stylebox_override("pressed", b_prs)

		# 超采样透明底纯图标（居中）
		var icon_rect := TextureRect.new()
		icon_rect.texture = _tool_icons.get(tid)
		icon_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		icon_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		icon_rect.anchor_left = 0.5
		icon_rect.anchor_right = 0.5
		icon_rect.anchor_top = 0.5
		icon_rect.anchor_bottom = 0.5
		icon_rect.offset_left = -22.0
		icon_rect.offset_right = 22.0
		icon_rect.offset_top = -23.0
		icon_rect.offset_bottom = 21.0
		icon_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
		btn.add_child(icon_rect)

		# 极精致右下角快捷键角标
		var hk := Label.new()
		hk.text = str(spec["hotkey"])
		hk.anchor_left = 1.0
		hk.anchor_right = 1.0
		hk.anchor_top = 1.0
		hk.anchor_bottom = 1.0
		hk.offset_left = -16.0
		hk.offset_right = -4.0
		hk.offset_top = -15.0
		hk.offset_bottom = -2.0
		hk.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		hk.add_theme_font_size_override("font_size", 10)
		hk.add_theme_color_override("font_color", Color(0.95, 0.91, 0.80, 0.62))
		hk.mouse_filter = Control.MOUSE_FILTER_IGNORE
		btn.add_child(hk)

		# 底部选中指示光条
		var sel_bar := ColorRect.new()
		sel_bar.color = accent
		sel_bar.anchor_left = 0.5
		sel_bar.anchor_right = 0.5
		sel_bar.anchor_top = 1.0
		sel_bar.anchor_bottom = 1.0
		sel_bar.offset_left = -14.0
		sel_bar.offset_right = 14.0
		sel_bar.offset_top = -3.0
		sel_bar.offset_bottom = -1.0
		sel_bar.visible = (tid == active_tool)
		sel_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
		btn.add_child(sel_bar)
		_tool_selected_bars[tid] = sel_bar

		btn.pressed.connect(func() -> void: _select_tool(tid))
		btn.mouse_entered.connect(func() -> void:
			hovered_tool_id = tid
			_refresh_tool_desc_card()
		)
		btn.mouse_exited.connect(func() -> void:
			if hovered_tool_id == tid:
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
		if _tool_selected_bars.has(tid):
			var bar: ColorRect = _tool_selected_bars[tid]
			if is_instance_valid(bar):
				bar.visible = (tid == active_tool)


func _refresh_tool_desc_card() -> void:
	# 平时只显示纯图标！仅当鼠标真正悬停在某个物品图标上时才浮现属性卡。
	if _title_active or engine.generation == 5 or hovered_tool_id.is_empty():
		tool_desc_card.visible = false
		return
	var spec: Dictionary = _get_tool_spec_safe(hovered_tool_id)
	if spec.is_empty():
		tool_desc_card.visible = false
		return

	var clay_c: int = int(spec["clay_cost"])
	var wood_c: int = int(spec["wood_cost"])
	var cost_txt: String = ("  ·  %d 陶 %d 柴" % [clay_c, wood_c]) if (clay_c > 0 or wood_c > 0) else "  ·  无消耗"
	desc_icon.texture = _tool_icons.get(hovered_tool_id)
	desc_title.text = "%s  [%s]  %s%s" % [str(spec["name"]), str(spec["hotkey"]), str(spec["tag"]), cost_txt]
	desc_effect.text = str(spec["effect_detail"])
	desc_tradeoff.text = str(spec["tradeoff_detail"])

	var vp_size: Vector2 = get_viewport().get_visible_rect().size
	var card_w: float = 376.0
	var card_h: float = 96.0
	var target_x: float = (vp_size.x - card_w) * 0.5
	var target_y: float = vp_size.y - 102.0 - card_h
	if _tool_buttons.has(hovered_tool_id):
		var btn: Button = _tool_buttons[hovered_tool_id]
		if is_instance_valid(btn) and btn.is_inside_tree():
			var rect: Rect2 = btn.get_global_rect()
			if rect.size.x > 1.0:
				target_x = rect.position.x + rect.size.x * 0.5 - card_w * 0.5
				target_y = rect.position.y - 14.0 - card_h
	target_x = clampf(target_x, 16.0, vp_size.x - card_w - 16.0)
	tool_desc_card.position = Vector2(target_x, maxf(64.0, target_y))
	tool_desc_card.size = Vector2(card_w, card_h)
	tool_desc_card.visible = true


func _refresh_hud() -> void:
	gen_label.text = "第%d代 · %s" % [engine.generation, engine.get_leader_name()]
	var fallen_cnt: int = _get_fallen_citizens_safe().size()
	var alive_cnt: int = engine.citizens.size()
	if _fallen_badge != null and _fallen_panel != null:
		if fallen_cnt > 0:
			_fallen_badge.text = _tr_opt("hud_alive_fallen", "活 %d · 逝 %d", "Alive %d · Fallen %d") % [alive_cnt, fallen_cnt]
			_fallen_badge.add_theme_color_override("font_color", Color("fda4af"))
			var f_sb := StyleBoxFlat.new()
			f_sb.bg_color = Color(0.45, 0.08, 0.12, 0.85)
			f_sb.border_color = Color(0.98, 0.44, 0.52, 0.85)
			f_sb.set_border_width_all(1)
			f_sb.set_corner_radius_all(8)
			f_sb.content_margin_left = 8
			f_sb.content_margin_right = 8
			f_sb.content_margin_top = 2
			f_sb.content_margin_bottom = 2
			_fallen_panel.add_theme_stylebox_override("panel", f_sb)
		else:
			_fallen_badge.text = _tr_opt("hud_alive_only", "活 %d", "Alive %d") % alive_cnt
			_fallen_badge.add_theme_color_override("font_color", Color("cbd5e1"))
			var a_sb := StyleBoxFlat.new()
			a_sb.bg_color = Color(0.08, 0.12, 0.20, 0.55)
			a_sb.border_color = Color(0.58, 0.64, 0.72, 0.28)
			a_sb.set_border_width_all(1)
			a_sb.set_corner_radius_all(8)
			a_sb.content_margin_left = 7
			a_sb.content_margin_right = 7
			a_sb.content_margin_top = 2
			a_sb.content_margin_bottom = 2
			_fallen_panel.add_theme_stylebox_override("panel", a_sb)
	wood_label.text = "木柴 %d" % int(roundf(engine.wood))
	clay_label.text = "陶土 %d" % int(roundf(engine.clay))
	temp_label.text = "%d°C" % int(roundf(engine.ambient_temp))
	cold_bar.value = engine.cold_snap_progress * 100.0
	sky_label.text = "天光 %d%%" % int(roundf(engine.city_sky_ratio * 100.0))
	kiln_alert.visible = not engine.kiln_lit
	speed_btn.text = "%dx" % engine.speed
	pause_btn.text = I18n.t("btn_resume") if engine.paused else I18n.t("btn_pause")

	# 居民实时分工微条 + CIV-BIO 激素与表型微读数
	var labor: Dictionary = engine.get_labor_summary()
	labor_label.text = "居民分工：伐木 %d · 采泥 %d · 取暖 %d · 冻伤 %d · 抗议 %d · 巡巷 %d" % [
		int(labor["wood"]),
		int(labor["clay"]),
		int(labor["warm"]),
		int(labor["cold"]),
		int(labor["protest"]),
		int(labor["other"]),
	]
	if _bio_pill_lbl != null:
		var bio: Dictionary = engine.latest_bio_state
		var sc: Dictionary = ScenarioCatalog.get_scenario(engine.scenario_id)
		_bio_pill_lbl.text = "剧本：%s  |  %s" % [str(sc.get("title", "")), str(bio.get("summary_line", ""))]

	var ht: Vector2i = world_view.hover_tile
	var has_hover_tile: bool = (ht.x >= 0 and ht.x < SettlementEngine.GRID_SIZE and ht.y >= 0 and ht.y < SettlementEngine.GRID_SIZE)
	if has_hover_tile:
		var t: Dictionary = engine.tiles[ht.y][ht.x]
		hover_tip_label.text = "%s  ·  %d°C" % [engine.get_tile_hover_label(t), int(roundf(float(t["temperature"])))]
	else:
		hover_tip_label.text = ""

	# 第 5 代终幕与防软锁
	var is_gen5: bool = (engine.generation == 5)
	advance_btn.visible = (not is_gen5) and (not _title_active)
	toolbar_panel.visible = (not is_gen5) and (not _title_active)
	_refresh_tool_desc_card()
	labor_label.get_parent().visible = (not is_gen5) and (not _title_active)
	hover_tip_label.get_parent().visible = (not is_gen5) and (not _title_active) and has_hover_tile
	if _menu_toggle_btn != null:
		_menu_toggle_btn.visible = not _title_active
	if _menu_popup != null:
		_menu_popup.visible = _menu_popup_open and (not _title_active)
	if _decree_toggle_btn != null:
		var law_count: int = _get_active_laws_safe().size()
		var law_base: String = _tr_opt("btn_law", "祖训", "Laws")
		_decree_toggle_btn.text = ("%s (%d)" % [law_base, law_count]) if law_count > 0 else law_base
		var target_w: float = 112.0 if law_count > 0 else 90.0
		_decree_toggle_btn.offset_right = 20.0 + target_w
		_decree_toggle_btn.visible = (not is_gen5) and (not _title_active)
		if _decree_bar != null:
			_decree_bar.offset_left = _decree_toggle_btn.offset_right + 10.0
			_decree_bar.offset_right = _decree_bar.offset_left + 388.0
	if _decree_bar != null:
		_decree_bar.visible = (not is_gen5) and (not _title_active) and _decree_open
	if _decree_toast != null and (is_gen5 or _title_active):
		_clear_decree_toast()
	if _bio_pill_lbl != null:
		_bio_pill_lbl.get_parent().visible = (not is_gen5) and (not _title_active)
	if _dossier_drawer != null:
		_dossier_drawer.visible = _dossier_open and (not _title_active)
		if _dossier_drawer.visible:
			_refresh_dossier_text()
	if not is_gen5:
		var block: String = engine.get_advance_block_reason()
		advance_btn.disabled = not block.is_empty()
		advance_btn.text = "双岛照见 · 120年后" if engine.generation == 4 else "熬过寒夜 → 30年后"
		advance_btn.tooltip_text = block if not block.is_empty() else "条件已满足，可推进至下一代"
		epiphany_panel.visible = false
		reopen_epiphany_btn.visible = false
		if _sky_monologue_panel != null:
			_sky_monologue_panel.visible = false
		if _speculum_dock != null:
			_speculum_dock.visible = false
		_epiphany_letter_requested = false
	else:
		if _speculum_stage == 0:
			_start_speculum_climax(false)
		if _sky_monologue_panel != null:
			_sky_monologue_panel.visible = (_speculum_stage == 1)
		if _speculum_dock != null:
			_speculum_dock.visible = (_speculum_stage == 2 and not _show_full_epiphany and not _epiphany_collapsed)
		epiphany_panel.visible = (_speculum_stage == 2 and _show_full_epiphany and not _epiphany_collapsed)
		reopen_epiphany_btn.visible = (_speculum_stage == 2 and _epiphany_collapsed)
		_refresh_speculum_dock()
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
		var letter_payload: Dictionary = {
			"player_name": engine.player_name,
			"player_motto": engine.player_motto,
			"descendant_name": str(ep["descendant_name"]),
			"city_sky_pct": roundi(engine.city_sky_ratio * 100.0),
			"vault_count": engine.vault_count,
			"leaf_dome_count": engine.leaf_dome_count,
		}
		letter_payload.merge(_build_memory_context(), false)
		ai_client.request_epiphany_letter(letter_payload)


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
	var voice_payload: Dictionary = {
		"citizen_name": str(target_c["name"]),
		"citizen_role": str(target_c["role"]),
		"warmth": roundi(float(target_c["warmth"])),
		"city_sky_pct": roundi(engine.city_sky_ratio * 100.0),
		"mutation_d_active": engine.moss_unlocked_mutation_d,
		"standing_tile_label": engine.get_tile_hover_label(tile),
		"crisis_event": str(crisis.get("text", "")),
	}
	voice_payload.merge(_build_memory_context(), false)
	ai_client.request_citizen_voice(str(target_c["id"]), voice_payload)


func _on_citizen_send_pressed() -> void:
	if selected_citizen_id.is_empty():
		return
	var c: Dictionary = engine.find_citizen_by_id(selected_citizen_id)
	if c.is_empty():
		return
	var msg: String = citizen_input.text.strip_edges()
	citizen_input.text = ""
	var tile: Dictionary = engine.get_tile(roundi(float(c["x"])), roundi(float(c["y"])))
	var chat_payload: Dictionary = {
		"citizen_name": str(c["name"]),
		"citizen_role": str(c["role"]),
		"warmth": roundi(float(c["warmth"])),
		"city_sky_pct": roundi(engine.city_sky_ratio * 100.0),
		"mutation_d_active": engine.moss_unlocked_mutation_d,
		"standing_tile_label": engine.get_tile_hover_label(tile),
		"player_message": msg,
	}
	chat_payload.merge(_build_memory_context(), false)
	ai_client.request_citizen_voice(selected_citizen_id, chat_payload)


func _on_citizen_voice_received(citizen_id: String, line: String, _is_fallback: bool) -> void:
	engine.set_citizen_live_speech(citizen_id, line, "wonder" if engine.moss_unlocked_mutation_d else "normal", 8.5)
	_refresh_citizen_card()


func _on_epiphany_letter_received(letter: String, _is_fallback: bool) -> void:
	epiphany_letter.text = "第五代后人来信：「%s」" % letter


func _on_ai_health_checked(online: bool) -> void:
	ai_badge.text = "AI 在线" if online else "离线"
	ai_badge.tooltip_text = "MiniCPM5 本地模型已连接" if online else "离线确定性兜底模式"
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
		_show_full_epiphany = false
		selected_citizen_id = ""
		world_view.selected_citizen_id = ""
		_emit_bus("generation_advanced", [engine.generation, {"sky_ratio": engine.city_sky_ratio, "vaults": engine.vault_count}])
		if _audit_dir.is_empty():
			SettlementEngine.save_autosave(engine)
		_clear_decree_toast()
		if engine.generation == 2:
			_select_tool("lime_brush")
		elif engine.generation == 4:
			_select_tool("demolish")
		elif engine.generation == 5:
			_start_speculum_climax(false)
		if engine.generation in [2, 3, 4]:
			var hint_fmt: String = _tr_opt("law_hint", "第 %d 代开启 · 可按 / 或点左下角「祖训」颁布本代习惯法", "Gen %d begins · Press / or click Laws to enact a rule")
			var hint_txt: String = (hint_fmt % engine.generation) if hint_fmt.find("%d") >= 0 else ("第 %d 代 · %s" % [engine.generation, hint_fmt])
			_show_toast(hint_txt, Color("fde68a"), 4.2)
		_rebuild_toolbar()
		_refresh_hud()


func _on_collapse_epiphany_pressed() -> void:
	_epiphany_collapsed = true
	_show_full_epiphany = false
	_refresh_hud()


func _on_reopen_epiphany_pressed() -> void:
	_epiphany_collapsed = false
	_show_full_epiphany = false
	_refresh_hud()


func _on_rewind_pressed(target_gen: int) -> void:
	if engine.rewind_to_generation(target_gen):
		_clear_decree_toast()
		_epiphany_collapsed = false
		_epiphany_letter_requested = false
		_speculum_stage = 0
		_show_full_epiphany = false
		_menu_popup_open = false
		world_view.speculum_mode = "dual"
		selected_citizen_id = ""
		world_view.selected_citizen_id = ""
		orbit_cam.set_preset("standard")
		_select_tool("lime_brush" if target_gen == 2 else "inspect")
		_rebuild_toolbar()
		_refresh_hud()


func _on_restart_pressed() -> void:
	engine.init_settlement()
	_clear_decree_toast()
	_epiphany_collapsed = false
	_epiphany_letter_requested = false
	_speculum_stage = 0
	_show_full_epiphany = false
	_menu_popup_open = false
	_last_crisis_seq = 0
	world_view.speculum_mode = "dual"
	selected_citizen_id = ""
	world_view.selected_citizen_id = ""
	orbit_cam.set_preset("standard")
	_select_tool("clay_vault")
	_rebuild_toolbar()
	_refresh_hud()


func _emit_bus(sig_name: String, args: Array) -> void:
	var bus: Node = get_node_or_null("/root/EventBus")
	if bus != null and bus.has_signal(sig_name):
		bus.callv("emit_signal", [sig_name] + args)


func _build_runtime_ui() -> void:
	var hud: Node = get_node_or_null("HUD")
	if hud == null:
		return
	var ui_theme: Theme = (hud.get_child(0) as Control).theme if hud.get_child_count() > 0 else null

	# 1) 左下角常驻金边高亮「祖训」胶囊（凸显自由口令/习惯法核心卖点）
	_decree_toggle_btn = Button.new()
	_decree_toggle_btn.text = _tr_opt("btn_law", "祖训", "Laws")
	_decree_toggle_btn.tooltip_text = _tr_opt("law_hint", "按 / 颁布本代祖训（写入长期习惯法）", "Press / to enact a generational law")
	_decree_toggle_btn.anchor_left = 0.0
	_decree_toggle_btn.anchor_right = 0.0
	_decree_toggle_btn.anchor_top = 1.0
	_decree_toggle_btn.anchor_bottom = 1.0
	_decree_toggle_btn.offset_left = 20.0
	_decree_toggle_btn.offset_top = -62.0
	_decree_toggle_btn.offset_right = 110.0
	_decree_toggle_btn.offset_bottom = -20.0
	if ui_theme != null:
		_decree_toggle_btn.theme = ui_theme
	var law_sb := StyleBoxFlat.new()
	law_sb.bg_color = Color(0.18, 0.13, 0.055, 0.92)
	law_sb.border_color = Color("fde68a")
	law_sb.set_border_width_all(2)
	law_sb.set_corner_radius_all(20)
	law_sb.content_margin_left = 14
	law_sb.content_margin_right = 14
	law_sb.content_margin_top = 6
	law_sb.content_margin_bottom = 6
	law_sb.shadow_color = Color(0.95, 0.72, 0.24, 0.30)
	law_sb.shadow_size = 10
	var law_hov := law_sb.duplicate() as StyleBoxFlat
	law_hov.bg_color = Color(0.28, 0.20, 0.075, 0.96)
	law_hov.border_color = Color("fef08a")
	_decree_toggle_btn.add_theme_stylebox_override("normal", law_sb)
	_decree_toggle_btn.add_theme_stylebox_override("hover", law_hov)
	_decree_toggle_btn.add_theme_stylebox_override("pressed", law_hov)
	_decree_toggle_btn.add_theme_color_override("font_color", Color("fef3c7"))
	_decree_toggle_btn.pressed.connect(func() -> void:
		_decree_open = not _decree_open
		if _decree_bar != null:
			_decree_bar.visible = _decree_open
		if _decree_open and _decree_input != null:
			_decree_input.grab_focus()
	)
	hud.add_child(_decree_toggle_btn)

	_decree_bar = PanelContainer.new()
	_decree_bar.visible = false
	_decree_bar.anchor_left = 0.0
	_decree_bar.anchor_right = 0.0
	_decree_bar.anchor_top = 1.0
	_decree_bar.anchor_bottom = 1.0
	_decree_bar.offset_left = 120.0
	_decree_bar.offset_top = -72.0
	_decree_bar.offset_right = 508.0
	_decree_bar.offset_bottom = -16.0
	if ui_theme != null:
		_decree_bar.theme = ui_theme

	# 顶部居中裁决回执与危机提示轻飘条（下移至第二行读数下方，绝不遮挡居民分工/剧本）
	_decree_toast = PanelContainer.new()
	_decree_toast.visible = false
	_decree_toast.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_decree_toast.anchor_left = 0.5
	_decree_toast.anchor_right = 0.5
	_decree_toast.offset_left = -260.0
	_decree_toast.offset_right = 260.0
	_decree_toast.offset_top = 104.0
	_decree_toast.offset_bottom = 140.0
	if ui_theme != null:
		_decree_toast.theme = ui_theme
	_decree_toast_lbl = Label.new()
	_decree_toast_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_decree_toast_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_decree_toast_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_decree_toast_lbl.add_theme_font_size_override("font_size", 12)
	_decree_toast_lbl.add_theme_color_override("font_color", Color("5eead4"))
	_decree_toast.add_child(_decree_toast_lbl)
	hud.add_child(_decree_toast)

	# 1b) 顶部左侧第二行极轻无框 CIV-BIO 表型微字（不挡视野）
	var bio_box := PanelContainer.new()
	bio_box.add_theme_stylebox_override("panel", StyleBoxEmpty.new())
	bio_box.anchor_left = 0.0
	bio_box.anchor_right = 0.0
	bio_box.offset_left = 24.0
	bio_box.offset_top = 77.0
	bio_box.offset_right = 520.0
	bio_box.offset_bottom = 98.0
	_bio_pill_lbl = Label.new()
	_bio_pill_lbl.add_theme_font_size_override("font_size", 11)
	_bio_pill_lbl.add_theme_color_override("font_color", Color(0.37, 0.92, 0.83, 0.82))
	_bio_pill_lbl.add_theme_color_override("font_shadow_color", Color(0.0, 0.0, 0.0, 0.8))
	_bio_pill_lbl.add_theme_constant_override("shadow_offset_y", 1)
	_bio_pill_lbl.text = "剧本：碗口大的天 · DOP 55 / OXY 58 / COR 48"
	bio_box.add_child(_bio_pill_lbl)
	hud.add_child(bio_box)

	# 1c) 右上角滑出式 Steam 成就解锁吐司
	_ach_toast = PanelContainer.new()
	_ach_toast.visible = false
	_ach_toast.anchor_left = 1.0
	_ach_toast.anchor_right = 1.0
	_ach_toast.offset_left = -320.0
	_ach_toast.offset_top = 132.0
	_ach_toast.offset_right = -14.0
	_ach_toast.offset_bottom = 192.0
	if ui_theme != null:
		_ach_toast.theme = ui_theme
	var av := VBoxContainer.new()
	_ach_toast_title = Label.new()
	_ach_toast_title.add_theme_font_size_override("font_size", 13)
	_ach_toast_title.add_theme_color_override("font_color", Color("fde68a"))
	_ach_toast_desc = Label.new()
	_ach_toast_desc.add_theme_font_size_override("font_size", 11)
	_ach_toast_desc.add_theme_color_override("font_color", Color("cbd5e1"))
	_ach_toast_desc.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	av.add_child(_ach_toast_title)
	av.add_child(_ach_toast_desc)
	_ach_toast.add_child(av)
	hud.add_child(_ach_toast)

	# 1d) 顶栏减负：存活/逝者紧凑胶囊 + 右上角「菜单 ⚙」收纳浮层（档案 / 音效 / 中EN / 主菜单）
	var top_hbox: Node = get_node_or_null("HUD/TopBar/HBox")
	if top_hbox != null:
		_fallen_panel = PanelContainer.new()
		_fallen_panel.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		_fallen_badge = Label.new()
		_fallen_badge.text = "活 0"
		_fallen_badge.add_theme_font_size_override("font_size", 12)
		_fallen_panel.add_child(_fallen_badge)
		top_hbox.add_child(_fallen_panel)
		top_hbox.move_child(_fallen_panel, mini(gen_label.get_index() + 1, top_hbox.get_child_count() - 1))

		_menu_toggle_btn = Button.new()
		_menu_toggle_btn.text = _tr_opt("btn_gear", "菜单 ⚙", "Menu ⚙")
		_menu_toggle_btn.pressed.connect(func() -> void:
			_menu_popup_open = not _menu_popup_open
			_refresh_hud()
		)
		top_hbox.add_child(_menu_toggle_btn)

	_menu_popup = PanelContainer.new()
	_menu_popup.visible = false
	_menu_popup.anchor_left = 1.0
	_menu_popup.anchor_right = 1.0
	_menu_popup.offset_left = -168.0
	_menu_popup.offset_right = -12.0
	_menu_popup.offset_top = 56.0
	_menu_popup.offset_bottom = 232.0
	if ui_theme != null:
		_menu_popup.theme = ui_theme
	var mp_v := VBoxContainer.new()
	mp_v.add_theme_constant_override("separation", 6)
	_dossier_btn = Button.new()
	_dossier_btn.text = I18n.t("btn_dossier")
	_dossier_btn.pressed.connect(func() -> void:
		_dossier_open = not _dossier_open
		_menu_popup_open = false
		_refresh_hud()
	)
	_mute_btn = Button.new()
	_mute_btn.text = I18n.t("btn_sfx_on")
	_mute_btn.pressed.connect(func() -> void:
		if _audio_engine != null:
			_audio_engine.set_muted(not _audio_engine.muted)
			_mute_btn.text = I18n.t("btn_sfx_off") if _audio_engine.muted else I18n.t("btn_sfx_on")
	)
	_lang_btn = Button.new()
	_lang_btn.text = I18n.t("btn_lang")
	_lang_btn.pressed.connect(_on_toggle_lang)
	_main_menu_btn = Button.new()
	_main_menu_btn.text = I18n.t("btn_menu")
	_main_menu_btn.pressed.connect(func() -> void:
		_title_active = true
		_dossier_open = false
		_menu_popup_open = false
		if _title_overlay != null:
			_title_overlay.visible = true
		_refresh_title_visuals()
		if _audio_engine != null:
			_audio_engine.speculum_phase = "title"
		_refresh_hud()
	)
	mp_v.add_child(_dossier_btn)
	mp_v.add_child(_mute_btn)
	mp_v.add_child(_lang_btn)
	mp_v.add_child(_main_menu_btn)
	_menu_popup.add_child(mp_v)
	hud.add_child(_menu_popup)

	# 1e) 右侧滑出式「档案 / 呈堂证供 / 12 成就墙」抽屉（平时完全隐藏）
	_dossier_drawer = PanelContainer.new()
	_dossier_drawer.visible = false
	_dossier_drawer.anchor_left = 1.0
	_dossier_drawer.anchor_right = 1.0
	_dossier_drawer.anchor_top = 0.0
	_dossier_drawer.anchor_bottom = 1.0
	_dossier_drawer.offset_left = -356.0
	_dossier_drawer.offset_right = -16.0
	_dossier_drawer.offset_top = 64.0
	_dossier_drawer.offset_bottom = -96.0
	if ui_theme != null:
		_dossier_drawer.theme = ui_theme
	var dr_v := VBoxContainer.new()
	dr_v.add_theme_constant_override("separation", 8)
	var dr_head := HBoxContainer.new()
	var dr_title := Label.new()
	dr_title.text = I18n.t("dossier_title")
	dr_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	dr_title.add_theme_font_size_override("font_size", 14)
	dr_title.add_theme_color_override("font_color", Color("fde68a"))
	var dr_close := Button.new()
	dr_close.text = I18n.t("dossier_close")
	dr_close.pressed.connect(func() -> void:
		_dossier_open = false
		_refresh_hud()
	)
	dr_head.add_child(dr_title)
	dr_head.add_child(dr_close)
	var dr_scroll := ScrollContainer.new()
	dr_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_dossier_body = Label.new()
	_dossier_body.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_dossier_body.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_dossier_body.add_theme_font_size_override("font_size", 12)
	_dossier_body.add_theme_color_override("font_color", Color("e2e8f0"))
	dr_scroll.add_child(_dossier_body)
	dr_v.add_child(dr_head)
	dr_v.add_child(dr_scroll)
	_dossier_drawer.add_child(dr_v)
	hud.add_child(_dossier_drawer)
	var dv := VBoxContainer.new()
	dv.add_theme_constant_override("separation", 3)
	var dh := HBoxContainer.new()
	dh.add_theme_constant_override("separation", 6)
	_decree_input = LineEdit.new()
	_decree_input.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_decree_input.placeholder_text = I18n.t("decree_ph")
	_decree_input.text_submitted.connect(func(_t: String) -> void: _on_decree_submit())
	var dbtn := Button.new()
	dbtn.text = "发送"
	dbtn.pressed.connect(_on_decree_submit)
	dh.add_child(_decree_input)
	dh.add_child(dbtn)
	_decree_feedback_lbl = Label.new()
	_decree_feedback_lbl.visible = false
	dv.add_child(dh)
	dv.add_child(_decree_feedback_lbl)
	_decree_bar.add_child(dv)
	hud.add_child(_decree_bar)

	# 2) 第 5 代第 1 拍：贴地仰望天空独白条
	_sky_monologue_panel = PanelContainer.new()
	_sky_monologue_panel.visible = false
	_sky_monologue_panel.anchor_left = 0.5
	_sky_monologue_panel.anchor_right = 0.5
	_sky_monologue_panel.anchor_top = 1.0
	_sky_monologue_panel.anchor_bottom = 1.0
	_sky_monologue_panel.offset_left = -430.0
	_sky_monologue_panel.offset_right = 430.0
	_sky_monologue_panel.offset_top = -142.0
	_sky_monologue_panel.offset_bottom = -28.0
	if ui_theme != null:
		_sky_monologue_panel.theme = ui_theme
	var sv := VBoxContainer.new()
	sv.add_theme_constant_override("separation", 6)
	_sky_monologue_lbl = Label.new()
	_sky_monologue_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_sky_monologue_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_sky_monologue_lbl.add_theme_font_size_override("font_size", 16)
	_sky_monologue_lbl.add_theme_color_override("font_color", Color("faf6ec"))
	var skip_btn := Button.new()
	skip_btn.text = "拉升镜头 · 劈开 0 号地球镜像光幕 ▶"
	skip_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	skip_btn.pressed.connect(func() -> void: _enter_speculum_dual_stage(false))
	sv.add_child(_sky_monologue_lbl)
	sv.add_child(skip_btn)
	_sky_monologue_panel.add_child(sv)
	hud.add_child(_sky_monologue_panel)

	# 3) 第 5 代第 2-4 拍：底部紧凑「镜像操控坞」+ 平行后人隔镜对质双卡
	_speculum_dock = PanelContainer.new()
	_speculum_dock.visible = false
	_speculum_dock.anchor_left = 0.5
	_speculum_dock.anchor_right = 0.5
	_speculum_dock.anchor_top = 1.0
	_speculum_dock.anchor_bottom = 1.0
	_speculum_dock.offset_left = -610.0
	_speculum_dock.offset_right = 610.0
	_speculum_dock.offset_top = -196.0
	_speculum_dock.offset_bottom = -10.0
	if ui_theme != null:
		_speculum_dock.theme = ui_theme
	var mv := VBoxContainer.new()
	mv.add_theme_constant_override("separation", 6)

	var top_row := HBoxContainer.new()
	top_row.add_theme_constant_override("separation", 8)
	_speculum_stamp_lbl = Label.new()
	_speculum_stamp_lbl.add_theme_font_size_override("font_size", 15)
	_speculum_stamp_lbl.add_theme_color_override("font_color", Color("fde68a"))
	_speculum_mode_btn = Button.new()
	_speculum_mode_btn.text = "同坐标一刀切"
	_speculum_mode_btn.pressed.connect(func() -> void:
		_set_speculum_mode("dual" if world_view.speculum_mode == "wipe" else "wipe", false)
	)
	_speculum_wipe_lbl = Label.new()
	_speculum_wipe_lbl.text = "光幕 50%"
	_speculum_wipe_lbl.add_theme_font_size_override("font_size", 12)
	_speculum_wipe_slider = HSlider.new()
	_speculum_wipe_slider.min_value = 0.0
	_speculum_wipe_slider.max_value = 100.0
	_speculum_wipe_slider.value = 50.0
	_speculum_wipe_slider.custom_minimum_size = Vector2(150, 18)
	_speculum_wipe_slider.value_changed.connect(func(v: float) -> void:
		world_view.speculum_wipe_ratio = v / 100.0
		_speculum_wipe_lbl.text = "光幕 %d%%" % roundi(v)
		if world_view.speculum_mode != "wipe":
			_set_speculum_mode("wipe", false)
	)
	var lookup_btn := Button.new()
	lookup_btn.text = "抬头看天"
	lookup_btn.pressed.connect(func() -> void: _start_speculum_climax(false))
	var full_btn := Button.new()
	full_btn.text = "完整判决"
	full_btn.pressed.connect(func() -> void:
		_show_full_epiphany = true
		_refresh_hud()
	)
	var export_btn := Button.new()
	export_btn.text = "导出判决书PNG"
	export_btn.pressed.connect(_on_export_poster_pressed)
	var rw2 := Button.new()
	rw2.text = "回溯第2代"
	rw2.pressed.connect(func() -> void: _on_rewind_pressed(2))
	var rw3 := Button.new()
	rw3.text = "回溯第3代"
	rw3.pressed.connect(func() -> void: _on_rewind_pressed(3))
	var rs := Button.new()
	rs.text = "重开"
	rs.pressed.connect(_on_restart_pressed)
	top_row.add_child(_speculum_stamp_lbl)
	top_row.add_child(_speculum_mode_btn)
	top_row.add_child(_speculum_wipe_lbl)
	top_row.add_child(_speculum_wipe_slider)
	top_row.add_child(lookup_btn)
	top_row.add_child(full_btn)
	top_row.add_child(export_btn)
	top_row.add_child(rw2)
	top_row.add_child(rw3)
	top_row.add_child(rs)

	var dlg_row := HBoxContainer.new()
	dlg_row.add_theme_constant_override("separation", 12)
	var lcard := VBoxContainer.new()
	lcard.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_speculum_left_speaker = Label.new()
	_speculum_left_speaker.add_theme_font_size_override("font_size", 12)
	_speculum_left_speaker.add_theme_color_override("font_color", Color("60a5fa"))
	_speculum_left_line = Label.new()
	_speculum_left_line.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_speculum_left_line.add_theme_font_size_override("font_size", 12)
	lcard.add_child(_speculum_left_speaker)
	lcard.add_child(_speculum_left_line)

	var rcard := VBoxContainer.new()
	rcard.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_speculum_right_speaker = Label.new()
	_speculum_right_speaker.add_theme_font_size_override("font_size", 12)
	_speculum_right_speaker.add_theme_color_override("font_color", Color("34d399"))
	_speculum_right_line = Label.new()
	_speculum_right_line.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_speculum_right_line.add_theme_font_size_override("font_size", 12)
	rcard.add_child(_speculum_right_speaker)
	rcard.add_child(_speculum_right_line)

	dlg_row.add_child(lcard)
	dlg_row.add_child(rcard)

	var foot_row := HBoxContainer.new()
	_speculum_seed_lbl = Label.new()
	_speculum_seed_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_speculum_seed_lbl.add_theme_font_size_override("font_size", 11)
	_speculum_seed_lbl.add_theme_color_override("font_color", Color("94a3b8"))
	_speculum_export_status = Label.new()
	_speculum_export_status.add_theme_font_size_override("font_size", 11)
	_speculum_export_status.add_theme_color_override("font_color", Color("fde68a"))
	foot_row.add_child(_speculum_seed_lbl)
	foot_row.add_child(_speculum_export_status)

	mv.add_child(top_row)
	mv.add_child(dlg_row)
	mv.add_child(foot_row)
	_speculum_dock.add_child(mv)
	hud.add_child(_speculum_dock)


func _on_decree_submit() -> void:
	if _decree_input == null:
		return
	var cmd: String = _decree_input.text.strip_edges()
	if cmd.is_empty():
		return
	_decree_input.text = ""
	ai_client.request_decree_transduction(cmd, {
		"generation": engine.generation,
		"wood": roundi(engine.wood),
		"clay": roundi(engine.clay),
		"city_sky_pct": roundi(engine.city_sky_ratio * 100.0),
		"order": roundi(engine.order_score),
		"cleanliness": roundi(engine.cleanliness_score),
	})


func _on_decree_transduced(command_text: String, result: Dictionary, _is_fallback: bool) -> void:
	var applied: Dictionary = DecreeTransducer.apply_to_engine(result, engine)
	_decree_open = false
	if _decree_bar != null:
		_decree_bar.visible = false
	if _decree_toast != null:
		_show_toast(
			"%s" % str(applied.get("summary", "")),
			Color("fb7185") if bool(applied.get("cheat_rejected", false)) else Color("5eead4"),
			4.2
		)
	if _audio_engine != null:
		_audio_engine.play_sfx("decree")
	if _audit_dir.is_empty():
		SettlementEngine.save_autosave(engine)
	_unlock_achievement("ACH_FIRST_DECREE")
	if bool(applied.get("cheat_rejected", false)):
		_unlock_achievement("ACH_CHEAT_REJECTED")
	if command_text.find("发柴") >= 0 or command_text.find("暖") >= 0:
		_unlock_achievement("ACH_SOFT_HEART")
	_emit_bus("decree_validated", [command_text, applied])
	_refresh_hud()


func _start_speculum_climax(immediate: bool) -> void:
	_clear_decree_toast()
	if _audit_dir.is_empty():
		_mark_run_completed()
	_speculum_metrics = SpeculumMetrics.compute_comparison(engine, earth0_engine)
	world_view.speculum_metrics = _speculum_metrics
	world_view.speculum_mode = "dual"
	world_view.speculum_phase = "sky_lookup"
	_speculum_stage = 1
	_speculum_stage_timer = 0.0
	_show_full_epiphany = false
	if _audio_engine != null:
		_audio_engine.speculum_phase = "sky_lookup"
	var sky_pct: int = roundi(engine.city_sky_ratio * 100.0)
	if _sky_monologue_lbl != null:
		if engine.moss_unlocked_mutation_d and engine.leaf_dome_count > 0:
			_sky_monologue_lbl.text = "第 120 年 · 暴雪骤停。你抬头望去——发光叶膜之外，整条银河铺满夜空（天光 %d%%）。\n「%s」" % [sky_pct, SettlementEngine.CONTROLLING_IDEA]
		else:
			_sky_monologue_lbl.text = "第 120 年 · 暴雪骤停。你站在第五代城里抬头望去——头顶只剩碗口大的冷天（天光 %d%%）。\n「%s」" % [sky_pct, SettlementEngine.CONTROLLING_IDEA]
	orbit_cam.enter_sky_lookup(Vector3(0.0, 0.0, 0.0), immediate)
	_emit_bus("speculum_climax_phase_changed", ["sky_lookup", _speculum_metrics])


func _enter_speculum_dual_stage(immediate: bool = false) -> void:
	_clear_decree_toast()
	_speculum_stage = 2
	_speculum_metrics = SpeculumMetrics.compute_comparison(engine, earth0_engine)
	world_view.speculum_metrics = _speculum_metrics
	world_view.speculum_mode = "dual"
	world_view.speculum_phase = "dual"
	if _audio_engine != null:
		_audio_engine.speculum_phase = "dual"
		_audio_engine.play_sfx("curtain_drop")
	var vm: String = str(_speculum_metrics.get("verdict_mode", "converged"))
	if vm == "breakthrough":
		_unlock_achievement("ACH_BREAKTHROUGH")
	elif vm == "austere_defiance":
		_unlock_achievement("ACH_AUSTERE_DEFIANCE")
	else:
		_unlock_achievement("ACH_CONVERGED_MIRROR")
	if engine.moss_unlocked_mutation_d:
		_unlock_achievement("ACH_MUTATION_D")
	if engine.a_prime_demolished:
		_unlock_achievement("ACH_PULL_STAKE")
	var enz: Array = engine.latest_bio_state.get("enzymes", [])
	if enz.has("purification_purge"):
		_unlock_achievement("ACH_PURIFICATION_PURGE")
	var sb_node: Node = get_node_or_null("/root/SteamBridge")
	if sb_node != null and sb_node.has_method("record_run_completed"):
		sb_node.call("record_run_completed")
	orbit_cam.set_preset("speculum_dual", immediate)
	_emit_bus("speculum_climax_phase_changed", ["dual_curtain", _speculum_metrics])
	_refresh_hud()


func _set_speculum_mode(mode: String, immediate: bool) -> void:
	world_view.speculum_mode = mode
	world_view.speculum_phase = mode
	if _audio_engine != null:
		_audio_engine.speculum_phase = mode
	if mode == "wipe":
		_unlock_achievement("ACH_WIPE_INSPECT")
	if _speculum_mode_btn != null:
		_speculum_mode_btn.text = "切回并列双城" if mode == "wipe" else "同坐标一刀切"
	orbit_cam.set_preset("speculum_wipe" if mode == "wipe" else "speculum_dual", immediate)
	_emit_bus("speculum_climax_phase_changed", [mode, _speculum_metrics])


func _refresh_speculum_dock() -> void:
	if _speculum_dock == null:
		return
	if _speculum_metrics.is_empty():
		_speculum_metrics = SpeculumMetrics.compute_comparison(engine, earth0_engine)
		world_view.speculum_metrics = _speculum_metrics
	var mode: String = str(_speculum_metrics.get("verdict_mode", "converged"))
	_speculum_stamp_lbl.text = str(_speculum_metrics.get("headline_stamp", ""))
	_speculum_stamp_lbl.add_theme_color_override("font_color", Color("34d399") if mode == "breakthrough" else (Color("5eead4") if mode == "austere_defiance" else Color("fb7185")))
	var dlg: Dictionary = _speculum_metrics.get("parallel_dialogue", {})
	_speculum_left_speaker.text = "◀ %s" % str(dlg.get("earth0_speaker", "0号地球"))
	_speculum_left_line.text = "「%s」" % str(dlg.get("earth0_line", ""))
	_speculum_right_speaker.text = "%s ▶" % str(dlg.get("player_speaker", "你的城邦"))
	_speculum_right_line.text = "「%s」" % str(dlg.get("player_line", ""))
	_speculum_seed_lbl.text = "种子挑战码：%s   |   拖拽上方滑块实时一刀切对比左右两个世界" % str(_speculum_metrics.get("seed_code", ""))


func _on_export_poster_pressed() -> void:
	var out_path: String = OS.get_user_data_dir().path_join("speculum_verdict_poster.png")
	_export_poster_async(out_path, false)


func _export_poster_async(out_path: String, quit_after: bool) -> void:
	if _poster_export_busy:
		return
	_poster_export_busy = true
	var shot: Image = _last_dual_shot
	if shot == null or shot.is_empty():
		var hud: CanvasLayer = get_node_or_null("HUD") as CanvasLayer
		var was_vis: bool = hud.visible if hud != null else true
		if hud != null:
			hud.visible = false
		await get_tree().process_frame
		await get_tree().process_frame
		shot = get_viewport().get_texture().get_image()
		if hud != null:
			hud.visible = was_vis
	var ep: Dictionary = engine.build_epiphany()
	var sc: Dictionary = ScenarioCatalog.get_scenario(engine.scenario_id)
	var vp: SubViewport = VerdictPosterExporter.build_poster_viewport(
		shot, _speculum_metrics, ep, engine.latest_bio_state, sc, world_view.ui_font
	)
	add_child(vp)
	await get_tree().process_frame
	await get_tree().process_frame
	await get_tree().process_frame
	var p_img: Image = vp.get_texture().get_image()
	var ok: bool = false
	if p_img != null and not p_img.is_empty():
		var parent_dir: String = out_path.get_base_dir()
		if not parent_dir.is_empty():
			DirAccess.make_dir_recursive_absolute(parent_dir)
		ok = (p_img.save_png(out_path) == OK)
	vp.queue_free()
	_poster_export_busy = false
	if ok:
		_unlock_achievement("ACH_POSTER_SHARED")
	if _speculum_export_status != null:
		_speculum_export_status.text = ("已导出真排版 1080×1440：%s" % out_path.get_file()) if ok else "导出失败"
	if quit_after:
		get_tree().quit()


func _unlock_achievement(ach_id: String) -> void:
	var sb_node: Node = get_node_or_null("/root/SteamBridge")
	if sb_node != null and sb_node.has_method("unlock"):
		sb_node.call("unlock", ach_id)


func _on_achievement_unlocked(_ach_id: String, title: String, desc: String) -> void:
	if _ach_toast == null:
		return
	_ach_toast_title.text = "🏆 成就解锁：%s" % title
	_ach_toast_desc.text = desc
	_ach_toast.visible = true
	_ach_toast_timer = 4.2
	if _audio_engine != null:
		_audio_engine.play_sfx("achievement")


func _build_title_overlay() -> void:
	var hud: Node = get_node_or_null("HUD")
	if hud == null:
		return
	var ui_theme: Theme = (hud.get_child(0) as Control).theme if hud.get_child_count() > 0 else null
	_title_overlay = Control.new()
	_title_overlay.set_anchors_preset(Control.PRESET_FULL_RECT)
	if ui_theme != null:
		_title_overlay.theme = ui_theme

	# 标题页背景：未通关前隐藏剧透双世界概念图，改用半透明暗夜渐层透出后方实机 3D 寒冬火窑
	var key_path: String = "res://assets/ui/steam_capsule_key_art.jpg"
	_title_bg_tex = TextureRect.new()
	_title_bg_tex.set_anchors_preset(Control.PRESET_FULL_RECT)
	_title_bg_tex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_title_bg_tex.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	if ResourceLoader.exists(key_path):
		_title_bg_tex.texture = load(key_path) as Texture2D
	_title_overlay.add_child(_title_bg_tex)

	_title_dim = ColorRect.new()
	_title_dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	_title_dim.color = Color(0.025, 0.04, 0.08, 0.34)
	_title_overlay.add_child(_title_dim)

	var grad := Gradient.new()
	grad.colors = PackedColorArray([Color(0.02, 0.035, 0.075, 0.78), Color(0.02, 0.035, 0.075, 0.14), Color(0.02, 0.035, 0.075, 0.56)])
	grad.offsets = PackedFloat32Array([0.0, 0.45, 1.0])
	var grad_tex := GradientTexture2D.new()
	grad_tex.gradient = grad
	grad_tex.fill_from = Vector2(0.0, 0.5)
	grad_tex.fill_to = Vector2(1.0, 0.5)
	_title_grad_rect = TextureRect.new()
	_title_grad_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	_title_grad_rect.texture = grad_tex
	_title_grad_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_title_grad_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_title_overlay.add_child(_title_grad_rect)

	# 左侧电影标题与低剧透高沉浸开场引导语（严禁在未通关标题页暴露核心母题）
	var left_v := VBoxContainer.new()
	left_v.anchor_left = 0.0
	left_v.anchor_top = 0.5
	left_v.anchor_bottom = 0.5
	left_v.offset_left = 54.0
	left_v.offset_top = -150.0
	left_v.offset_right = 600.0
	left_v.offset_bottom = 180.0
	left_v.add_theme_constant_override("separation", 12)

	_title_tag_lbl = Label.new()
	_title_tag_lbl.text = _tr_opt("title_tag", "微观五代活体聚落生存 · 基因缺失异化 · 120 年后见真章", "5-Gen Living Settlement · Gene Knockout · Verdict in 120 Years")
	_title_tag_lbl.add_theme_font_size_override("font_size", 13)
	_title_tag_lbl.add_theme_color_override("font_color", Color("d9b166"))
	var main_t := Label.new()
	main_t.text = "SPECULUM\n碗口大的天"
	main_t.add_theme_font_size_override("font_size", 54)
	main_t.add_theme_color_override("font_color", Color("faf6ec"))
	_title_intro_lbl = Label.new()
	_title_intro_lbl.text = _tr_opt("title_intro", "极寒降临。火窑快灭了，你先砌哪一面墙？", "Deep frost closes in. The kiln is fading—which wall do you lay first?")
	_title_intro_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_title_intro_lbl.add_theme_font_size_override("font_size", 16)
	_title_intro_lbl.add_theme_color_override("font_color", Color("e2e8f0"))
	var credit_l := Label.new()
	credit_l.text = "Built with 面壁MiniCPM  ·  Godot 4.3 Native  ·  离线可玩"
	credit_l.add_theme_font_size_override("font_size", 12)
	credit_l.add_theme_color_override("font_color", Color("94a3b8"))
	left_v.add_child(_title_tag_lbl)
	left_v.add_child(main_t)
	left_v.add_child(_title_intro_lbl)
	left_v.add_child(credit_l)
	_title_overlay.add_child(left_v)

	# 右侧黑曜石古铜金开局面板（5 剧本 + 身份 + 种子码 + 本地 AI 状态）
	var card := PanelContainer.new()
	card.anchor_left = 1.0
	card.anchor_right = 1.0
	card.anchor_top = 0.5
	card.anchor_bottom = 0.5
	card.offset_left = -540.0
	card.offset_top = -270.0
	card.offset_right = -44.0
	card.offset_bottom = 270.0
	_title_overlay.add_child(card)

	var cv := VBoxContainer.new()
	cv.add_theme_constant_override("separation", 8)
	card.add_child(cv)

	_title_sec_lbl = Label.new()
	_title_sec_lbl.text = I18n.t("title_sub")
	_title_sec_lbl.add_theme_font_size_override("font_size", 15)
	_title_sec_lbl.add_theme_color_override("font_color", Color("fde68a"))
	cv.add_child(_title_sec_lbl)

	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 6)
	grid.add_theme_constant_override("v_separation", 6)
	for sc: Dictionary in ScenarioCatalog.list_scenarios():
		var sid: String = str(sc["id"])
		var btn := Button.new()
		btn.toggle_mode = true
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.custom_minimum_size = Vector2(148, 48)
		btn.text = "%s\n[%s]" % [str(sc["title"]), str(sc["badge"])]
		btn.pressed.connect(func() -> void: _select_title_scenario(sid))
		grid.add_child(btn)
		_title_scen_btns[sid] = btn
	cv.add_child(grid)

	_title_scen_desc = Label.new()
	_title_scen_desc.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_title_scen_desc.custom_minimum_size = Vector2(0, 44)
	_title_scen_desc.add_theme_font_size_override("font_size", 12)
	_title_scen_desc.add_theme_color_override("font_color", Color("cbd5e1"))
	cv.add_child(_title_scen_desc)

	var id_row := HBoxContainer.new()
	id_row.add_theme_constant_override("separation", 6)
	_title_name_input = LineEdit.new()
	_title_name_input.text = "沈元"
	_title_name_input.placeholder_text = "先祖姓名"
	_title_name_input.custom_minimum_size = Vector2(100, 0)
	_title_role_input = LineEdit.new()
	_title_role_input.text = "掌灶人"
	_title_role_input.placeholder_text = "身份"
	_title_role_input.custom_minimum_size = Vector2(100, 0)
	_title_motto_input = LineEdit.new()
	_title_motto_input.text = "先活过今晚再说"
	_title_motto_input.placeholder_text = _tr_opt("motto_ph", "刻在窑门上的家训（如：先活过今晚再说）", "Carved on the kiln door (e.g. Survive tonight first)")
	_title_motto_input.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	id_row.add_child(_title_name_input)
	id_row.add_child(_title_role_input)
	id_row.add_child(_title_motto_input)
	cv.add_child(id_row)

	var seed_row := HBoxContainer.new()
	seed_row.add_theme_constant_override("separation", 6)
	_title_seed_input = LineEdit.new()
	_title_seed_input.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_title_seed_input.placeholder_text = "可选：粘贴 SPECULUM1:... 挑战种子码复现同局"
	seed_row.add_child(_title_seed_input)
	cv.add_child(seed_row)

	# 本地 AI 运行时状态条
	var ai_row := HBoxContainer.new()
	ai_row.add_theme_constant_override("separation", 8)
	_title_ai_lbl = Label.new()
	_title_ai_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_title_ai_lbl.add_theme_font_size_override("font_size", 11)
	_title_ai_lbl.add_theme_color_override("font_color", Color("34d399"))
	var sup_node: Node = get_node_or_null("/root/LocalAiSupervisor")
	if sup_node != null and sup_node.has_method("detect_runtime"):
		var info: Dictionary = sup_node.call("detect_runtime")
		if bool(info.get("ready", false)):
			_title_ai_lbl.text = "本地 AI 就绪：%s (%s)" % [str(info["model_name"]), str(info["tier"])]
			var boot_btn := Button.new()
			boot_btn.text = "启动本地 MiniCPM5"
			boot_btn.pressed.connect(func() -> void:
				var r: Dictionary = sup_node.call("start_server", 18080)
				_title_ai_lbl.text = ("已启动 llama-server (PID %d)" % int(r.get("pid", -1))) if bool(r.get("ok", false)) else str(r.get("reason", "启动失败"))
			)
			ai_row.add_child(_title_ai_lbl)
			ai_row.add_child(boot_btn)
		else:
			_title_ai_lbl.text = "未检测到本地 GGUF · 已启用确定性活人兜底"
			_title_ai_lbl.add_theme_color_override("font_color", Color("94a3b8"))
			ai_row.add_child(_title_ai_lbl)
	else:
		_title_ai_lbl.text = "本地 AI 监管未挂载 · 离线兜底模式"
		ai_row.add_child(_title_ai_lbl)
	cv.add_child(ai_row)

	_title_cta_btn = Button.new()
	_title_cta_btn.text = I18n.t("cta_start")
	_title_cta_btn.custom_minimum_size = Vector2(0, 52)
	var cta_sb := StyleBoxFlat.new()
	cta_sb.bg_color = Color("b45309")
	cta_sb.border_color = Color("fde68a")
	cta_sb.set_border_width_all(2)
	cta_sb.set_corner_radius_all(4)
	_title_cta_btn.add_theme_stylebox_override("normal", cta_sb)
	_title_cta_btn.add_theme_font_size_override("font_size", 18)
	_title_cta_btn.pressed.connect(_start_new_run_from_title)
	cv.add_child(_title_cta_btn)

	# 检测本地自动存档：支持一键续玩（Steam Auto-Cloud 兼容）
	var saved_data: Dictionary = SettlementEngine.load_autosave()
	if not saved_data.is_empty():
		var s_sc: Dictionary = ScenarioCatalog.get_scenario(str(saved_data.get("scenario_id", "no_glass")))
		_continue_btn = Button.new()
		_continue_btn.text = I18n.t("cta_continue") % [int(saved_data.get("generation", 1)), str(s_sc["title"])]
		_continue_btn.custom_minimum_size = Vector2(0, 38)
		_continue_btn.pressed.connect(func() -> void:
			var fresh: Dictionary = SettlementEngine.load_autosave()
			if engine.deserialize_run(fresh):
				_title_active = false
				_speculum_stage = 0
				_menu_popup_open = false
				_last_crisis_seq = 0
				if _title_overlay != null:
					_title_overlay.visible = false
				_apply_scenario_mimetic_theme(ScenarioCatalog.get_scenario(engine.scenario_id))
				_set_audio_scenario_safe(engine.scenario_id)
				if _audio_engine != null:
					_audio_engine.speculum_phase = "play"
				orbit_cam.set_preset("standard", true)
				_rebuild_toolbar()
				_refresh_hud()
		)
		cv.add_child(_continue_btn)

	_refresh_title_visuals()
	_select_title_scenario("no_glass")
	hud.add_child(_title_overlay)


func _select_title_scenario(sid: String) -> void:
	_selected_scenario_id = sid
	for k: String in _title_scen_btns.keys():
		var b: Button = _title_scen_btns[k]
		if is_instance_valid(b):
			b.button_pressed = (k == sid)
	var sc: Dictionary = ScenarioCatalog.get_scenario(sid)
	if _title_scen_desc != null:
		if I18n.lang == "en":
			_title_scen_desc.text = "%s · %d°C · Wood %d / Clay %d\n%s" % [
				str(sc.get("subtitle_en", sc["subtitle"])),
				int(roundf(float(sc["initial_temp"]))),
				int(roundf(float(sc["initial_wood"]))),
				int(roundf(float(sc["initial_clay"]))),
				str(sc.get("desc_en", sc["desc"])),
			]
		else:
			_title_scen_desc.text = "%s · 初始 %d°C · 柴 %d / 陶 %d\n%s" % [
				str(sc["subtitle"]),
				int(roundf(float(sc["initial_temp"]))),
				int(roundf(float(sc["initial_wood"]))),
				int(roundf(float(sc["initial_clay"]))),
				str(sc["desc"]),
			]


func _start_new_run_from_title() -> void:
	var sid: String = _selected_scenario_id
	var seed_val: int = 4821
	if _title_seed_input != null and not _title_seed_input.text.strip_edges().is_empty():
		var decoded: Dictionary = ScenarioCatalog.decode_seed_code(_title_seed_input.text)
		if bool(decoded.get("ok", false)):
			sid = str(decoded["scenario_id"])
			seed_val = int(decoded["seed_val"])
	var p_name: String = _title_name_input.text if _title_name_input != null else "沈元"
	var p_role: String = _title_role_input.text if _title_role_input != null else "掌灶人"
	var p_motto: String = _title_motto_input.text if _title_motto_input != null else "先活过今晚再说"

	engine.init_with_scenario(sid, p_name, p_role, p_motto, seed_val)
	_title_active = false
	_clear_decree_toast()
	_speculum_stage = 0
	_epiphany_collapsed = false
	_show_full_epiphany = false
	_epiphany_letter_requested = false
	_menu_popup_open = false
	_last_crisis_seq = 0
	_last_dual_shot = null
	world_view.speculum_mode = "dual"
	world_view.speculum_phase = "dual"
	if _title_overlay != null:
		_title_overlay.visible = false
	_apply_scenario_mimetic_theme(ScenarioCatalog.get_scenario(sid))
	_set_audio_scenario_safe(sid)
	if _audio_engine != null:
		_audio_engine.speculum_phase = "play"
		_audio_engine.play_sfx("build")
	orbit_cam.set_preset("standard", true)
	_select_tool("clay_vault")
	_rebuild_toolbar()
	_refresh_hud()


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST and _audit_dir.is_empty() and engine != null and not _title_active:
		SettlementEngine.save_autosave(engine)


func _on_toggle_lang() -> void:
	I18n.toggle_lang()
	if _dossier_btn != null:
		_dossier_btn.text = I18n.t("btn_dossier")
	if _mute_btn != null and _audio_engine != null:
		_mute_btn.text = I18n.t("btn_sfx_off") if _audio_engine.muted else I18n.t("btn_sfx_on")
	if _lang_btn != null:
		_lang_btn.text = I18n.t("btn_lang")
	if _main_menu_btn != null:
		_main_menu_btn.text = I18n.t("btn_menu")
	if _menu_toggle_btn != null:
		_menu_toggle_btn.text = _tr_opt("btn_gear", "菜单 ⚙", "Menu ⚙")
	if _decree_toggle_btn != null:
		_decree_toggle_btn.tooltip_text = _tr_opt("law_hint", "按 / 颁布本代祖训（写入长期习惯法）", "Press / to enact a generational law")
	if _decree_input != null:
		_decree_input.placeholder_text = I18n.t("decree_ph")
	if _title_seed_input != null:
		_title_seed_input.placeholder_text = I18n.t("seed_ph")
	if _title_motto_input != null:
		_title_motto_input.placeholder_text = _tr_opt("motto_ph", "刻在窑门上的家训（如：先活过今晚再说）", "Carved on the kiln door (e.g. Survive tonight first)")
	if _title_tag_lbl != null:
		_title_tag_lbl.text = _tr_opt("title_tag", "微观五代活体聚落生存 · 基因缺失异化 · 120 年后见真章", "5-Gen Living Settlement · Gene Knockout · Verdict in 120 Years")
	if _title_intro_lbl != null:
		_title_intro_lbl.text = _tr_opt("title_intro", "极寒降临。火窑快灭了，你先砌哪一面墙？", "Deep frost closes in. The kiln is fading—which wall do you lay first?")
	if _title_sec_lbl != null:
		_title_sec_lbl.text = I18n.t("title_sub")
	if _title_cta_btn != null:
		_title_cta_btn.text = I18n.t("cta_start")
	cam_close_btn.text = I18n.t("btn_cam_close")
	cam_std_btn.text = I18n.t("btn_cam_std")
	cam_over_btn.text = I18n.t("btn_cam_over")
	_select_title_scenario(_selected_scenario_id)
	_refresh_hud()


func _apply_scenario_mimetic_theme(sc: Dictionary) -> void:
	world_view.apply_scenario_atmosphere(sc)
	if _base_theme == null:
		return
	var r: int = int(sc.get("ui_corner_radius", 10))
	var acc := Color(str(sc.get("accent_hex", "d9b166")))
	var base_sb := _base_theme.get_stylebox("panel", "PanelContainer") as StyleBoxFlat
	if base_sb != null:
		var updated := base_sb.duplicate() as StyleBoxFlat
		updated.set_corner_radius_all(r)
		updated.border_color = Color(acc.r, acc.g, acc.b, 0.62)
		updated.set_border_width_all(2 if r == 0 else 1)
		_base_theme.set_stylebox("panel", "PanelContainer", updated)
	var tb := toolbar_panel
	if tb != null:
		var tbsb := StyleBoxFlat.new()
		tbsb.bg_color = Color(0.032, 0.048, 0.092, 0.86)
		tbsb.border_color = Color(acc.r, acc.g, acc.b, 0.55)
		tbsb.set_border_width_all(2 if r == 0 else 1)
		tbsb.set_corner_radius_all(0 if r == 0 else 16)
		tbsb.content_margin_left = 10
		tbsb.content_margin_right = 10
		tbsb.content_margin_top = 8
		tbsb.content_margin_bottom = 8
		tb.add_theme_stylebox_override("panel", tbsb)


func _refresh_dossier_text() -> void:
	if _dossier_body == null:
		return
	var sc: Dictionary = ScenarioCatalog.get_scenario(engine.scenario_id)
	var bio: Dictionary = engine.latest_bio_state
	var h: Dictionary = bio.get("hormones", {})
	var d: Dictionary = bio.get("debts", {})
	var enz: Array = bio.get("enzymes", [])
	var lines: Array[String] = []
	lines.append("【当前剧本】%s（%s）" % [str(sc["title"]), str(sc["subtitle"])])
	lines.append("挑战码：%s" % ScenarioCatalog.encode_seed_code(engine.scenario_id, engine.seed_value, "RUN"))
	lines.append("表型诊断：%s" % str(bio.get("phenotype_label", "")))
	lines.append("触发变构酶：%s" % ("、".join(PackedStringArray(enz)) if not enz.is_empty() else "尚未催化"))
	lines.append("")
	lines.append("【6 维文明激素 (健康窗 35–75)】")
	lines.append("DOP 多巴胺: %.1f   OXY 催产素: %.1f" % [float(h.get("dop", 50)), float(h.get("oxy", 50))])
	lines.append("COR 皮质醇: %.1f   ADR 肾上腺: %.1f" % [float(h.get("cor", 50)), float(h.get("adr", 50))])
	lines.append("SER 血清素: %.1f   MEL 褪黑素: %.1f" % [float(h.get("ser", 50)), float(h.get("mel", 50))])
	lines.append("")
	lines.append("【4 维热力学熵债】")
	lines.append("生态: %.1f  异化: %.1f  认知: %.1f  暴力: %.1f" % [float(d.get("eco", 0)), float(d.get("ali", 0)), float(d.get("cog", 0)), float(d.get("vio", 0))])
	lines.append("")
	var active_laws: Array = _get_active_laws_safe()
	var laws_hdr_fmt: String = _tr_opt("dossier_laws", "【生效中的长期祖训 (%d)】", "【Active Household Laws (%d)】")
	lines.append((laws_hdr_fmt % active_laws.size()) if laws_hdr_fmt.find("%d") >= 0 else ("%s (%d)" % [laws_hdr_fmt, active_laws.size()]))
	if active_laws.is_empty():
		lines.append("（尚未确立长期祖训；按 / 或点左下角「祖训」颁布）")
	else:
		for law_v: Variant in active_laws:
			if typeof(law_v) != TYPE_DICTIONARY:
				lines.append("· %s" % str(law_v))
				continue
			var ld: Dictionary = law_v as Dictionary
			var tags: Array[String] = []
			var fm: float = float(ld.get("fuel_mult", 1.0))
			var gm: float = float(ld.get("gather_mult", 1.0))
			var mb: float = float(ld.get("mood_bias", 0.0))
			if absf(fm - 1.0) > 0.01:
				tags.append("耗柴×%.2f" % fm)
			if absf(gm - 1.0) > 0.01:
				tags.append("采集×%.2f" % gm)
			if absf(mb) > 0.05:
				tags.append("心情%+.1f" % mb)
			if bool(ld.get("block_auto_purge", false)):
				tags.append("禁擅清边角")
			var tag_str: String = (" [%s]" % " / ".join(tags)) if not tags.is_empty() else ""
			lines.append("· G%d 《%s》「%s」%s" % [int(ld.get("gen", 1)), str(ld.get("law_title", "习惯法")), str(ld.get("command", "")).left(18), tag_str])
	lines.append("")
	var bio_fx: Array[String] = _get_active_bio_effects_safe()
	var fx_hdr_fmt: String = _tr_opt("dossier_bio_effects", "【当前法则反噬效应 (%d)】", "【Active Bio-Rule Effects (%d)】")
	lines.append((fx_hdr_fmt % bio_fx.size()) if fx_hdr_fmt.find("%d") >= 0 else ("%s (%d)" % [fx_hdr_fmt, bio_fx.size()]))
	if bio_fx.is_empty():
		lines.append("（当前稳态，尚无显性规则反噬）")
	else:
		for eff: String in bio_fx:
			lines.append("· %s" % eff)
	var dem_cnt: int = _get_demolished_ancient_count_safe()
	lines.append("老城砖拆除记录：%d 处%s" % [dem_cnt, "（曾触动旧城记忆）" if dem_cnt > 0 else ""])
	lines.append("")
	var fallen: Array = _get_fallen_citizens_safe()
	var fallen_hdr_fmt: String = _tr_opt("dossier_fallen", "【寒夜逝者名录 (%d)】", "【Memorial of the Fallen (%d)】")
	lines.append((fallen_hdr_fmt % fallen.size()) if fallen_hdr_fmt.find("%d") >= 0 else ("%s (%d)" % [fallen_hdr_fmt, fallen.size()]))
	if fallen.is_empty():
		lines.append("（尚无居民冻毙）")
	else:
		for fc_v: Variant in fallen:
			if typeof(fc_v) == TYPE_DICTIONARY:
				var fc: Dictionary = fc_v as Dictionary
				lines.append("· G%d %s（%s）— 逝于第 %ds" % [int(fc.get("gen", 1)), str(fc.get("name", "")), str(fc.get("role", "")), int(fc.get("sec", 0))])
			else:
				lines.append("· %s" % str(fc_v))
	lines.append("")
	lines.append("【呈堂证供 · 历史颁令记录 (%d)】" % engine.decree_history.size())
	if engine.decree_history.is_empty():
		lines.append("（尚未下达口令；按 / 或点击左下角「祖训」）")
	else:
		for item: Dictionary in engine.decree_history.slice(-6):
			lines.append("· G%d 「%s」→ %s" % [int(item.get("gen", 1)), str(item.get("command", "")), str(item.get("summary", "")).left(28)])
	lines.append("")
	var sb_node: Node = get_node_or_null("/root/SteamBridge")
	if sb_node != null:
		var achs: Dictionary = sb_node.get("ACHIEVEMENTS")
		var unlocked: Dictionary = sb_node.get("unlocked")
		lines.append("【Steam 成就墙 %d / %d】" % [unlocked.size(), achs.size()])
		for aid: String in achs.keys():
			var meta: Dictionary = achs[aid]
			var mark: String = "✓" if unlocked.has(aid) else "○"
			lines.append("%s %s — %s" % [mark, str(meta["title"]), str(meta["desc"])])
	_dossier_body.text = "\n".join(lines)


func _on_citizen_close_pressed() -> void:
	_select_citizen("")


func _clear_decree_toast() -> void:
	_decree_toast_timer = 0.0
	if _decree_toast != null:
		_decree_toast.visible = false
	if _decree_toast_lbl != null:
		_decree_toast_lbl.text = ""


func _show_toast(text: String, color: Color = Color("5eead4"), duration: float = 4.2) -> void:
	if _decree_toast == null or _decree_toast_lbl == null:
		return
	_decree_toast_lbl.text = text
	_decree_toast_lbl.add_theme_color_override("font_color", color)
	_decree_toast.visible = true
	_decree_toast_timer = duration


func _handle_crisis_feedback(crisis: Dictionary) -> void:
	if engine.generation == 5:
		return
	var kind: String = str(crisis.get("kind", ""))
	var text: String = str(crisis.get("text", ""))
	if kind == "kiln_out":
		_show_toast("%s  ·  可按 / 颁布「祖训」省柴或暖外巷" % text, Color("fb7185"), 5.5)
		_trigger_shake_safe(0.28, 0.38)
		_trigger_crisis_pulse_safe("kiln_out")
		if _audio_engine != null:
			_audio_engine.play_sfx("kiln_out")
	elif kind == "frost_death":
		_show_toast("%s  ·  可按 / 颁布「祖训」介入干预" % text, Color("fda4af"), 6.0)
		_trigger_shake_safe(0.34, 0.48)
		_trigger_crisis_pulse_safe("frost_death")
		if _audio_engine != null:
			_audio_engine.play_sfx("frost_death")
	elif kind == "ancient_demolish":
		_show_toast("%s  ·  可按 / 颁布「祖训」安抚守旧人心" % text, Color("fbbf24"), 5.5)
		_trigger_shake_safe(0.38, 0.45)
		_trigger_crisis_pulse_safe("ancient_demolish")
		if _audio_engine != null:
			_audio_engine.play_sfx("ancient_demolish")
	elif kind == "auto_purge":
		_show_toast("%s  ·  可按 / 颁布「祖训」约束擅自清扫" % text, Color("fb7185"), 5.8)
		_trigger_shake_safe(0.22, 0.32)
		_trigger_crisis_pulse_safe("auto_purge")
		if _audio_engine != null:
			_audio_engine.play_sfx("ancient_demolish")
	elif kind == "mutation_d":
		_show_toast("%s  ·  可按 / 颁布「祖训」护留此物" % text, Color("34d399"), 6.0)
		_trigger_shake_safe(0.14, 0.25)
		_trigger_crisis_pulse_safe("mutation_d")
		if _audio_engine != null:
			_audio_engine.play_sfx("mutation_d")


func _refresh_title_visuals() -> void:
	var unlocked: bool = _is_any_run_completed()
	if _title_bg_tex != null:
		_title_bg_tex.visible = unlocked and (_title_bg_tex.texture != null)
	if _title_grad_rect != null:
		_title_grad_rect.visible = not unlocked
	if _title_dim != null:
		_title_dim.color = Color(0.03, 0.045, 0.085, 0.48) if unlocked else Color(0.02, 0.035, 0.07, 0.24)


func _script_has_method(scr: Script, method_name: String) -> bool:
	if scr == null:
		return false
	if scr.has_method(method_name):
		return true
	for m: Dictionary in scr.get_script_method_list():
		if str(m.get("name", "")) == method_name:
			return true
	return false


func _is_any_run_completed() -> bool:
	var scr: Script = SettlementEngine
	if _script_has_method(scr, "is_any_run_completed"):
		return bool(scr.call("is_any_run_completed"))
	if engine != null and engine.has_method("has_completed_any_run"):
		return bool(engine.call("has_completed_any_run"))
	return FileAccess.file_exists("user://civbio_completed.flag")


func _mark_run_completed() -> void:
	var scr: Script = SettlementEngine
	if _script_has_method(scr, "mark_run_completed"):
		scr.call("mark_run_completed")
		return
	var f: FileAccess = FileAccess.open("user://civbio_completed.flag", FileAccess.WRITE)
	if f != null:
		f.store_string("1")
		f.close()


func _get_tool_spec_safe(tool_id: String) -> Dictionary:
	if engine == null:
		return {}
	if engine.has_method("get_scenario_tool_spec"):
		var raw: Variant = engine.call("get_scenario_tool_spec", tool_id)
		if typeof(raw) == TYPE_DICTIONARY:
			return raw as Dictionary
	return engine.get_tool_spec(tool_id)


func _get_fallen_citizens_safe() -> Array:
	if engine != null and "fallen_citizens" in engine:
		var raw: Variant = engine.get("fallen_citizens")
		if raw is Array:
			return raw as Array
	return []


func _get_active_laws_safe() -> Array:
	if engine != null and "active_laws" in engine:
		var raw: Variant = engine.get("active_laws")
		if raw is Array:
			return raw as Array
	return []


func _get_demolished_ancient_count_safe() -> int:
	if engine != null and "demolished_ancient_count" in engine:
		return int(engine.get("demolished_ancient_count"))
	return 0


func _get_active_bio_effects_safe() -> Array[String]:
	var out: Array[String] = []
	if engine != null and engine.has_method("get_active_bio_effects"):
		var raw: Variant = engine.call("get_active_bio_effects")
		if raw is Array:
			for item: Variant in raw:
				out.append(str(item))
	return out


func _build_memory_context() -> Dictionary:
	var sc: Dictionary = ScenarioCatalog.get_scenario(engine.scenario_id)
	var law_titles: Array[String] = []
	for law_v: Variant in _get_active_laws_safe():
		if typeof(law_v) == TYPE_DICTIONARY:
			var t: String = str((law_v as Dictionary).get("law_title", "")).strip_edges()
			if not t.is_empty():
				law_titles.append(t)
		else:
			var s: String = str(law_v).strip_edges()
			if not s.is_empty():
				law_titles.append(s)
	var recent_decree: String = ""
	if not engine.decree_history.is_empty():
		var last_d: Dictionary = engine.decree_history[engine.decree_history.size() - 1]
		recent_decree = str(last_d.get("command", ""))
	return {
		"active_laws": law_titles,
		"recent_decree": recent_decree,
		"fallen_count": _get_fallen_citizens_safe().size(),
		"scenario_title": str(sc.get("title", "")),
		"demolished_ancient_count": _get_demolished_ancient_count_safe(),
	}


func _set_audio_scenario_safe(sid: String) -> void:
	if _audio_engine != null and _audio_engine.has_method("set_scenario"):
		_audio_engine.call("set_scenario", sid)


func _trigger_shake_safe(intensity: float = 0.25, duration: float = 0.35) -> void:
	if orbit_cam != null and orbit_cam.has_method("trigger_shake"):
		orbit_cam.call("trigger_shake", intensity, duration)


func _trigger_crisis_pulse_safe(kind: String) -> void:
	if world_view != null and world_view.has_method("trigger_crisis_pulse"):
		world_view.call("trigger_crisis_pulse", kind)


func _tr_opt(key: String, fallback_zh: String, fallback_en: String = "") -> String:
	if I18n.TEXT.has(key):
		return I18n.t(key)
	if I18n.lang == "en" and not fallback_en.is_empty():
		return fallback_en
	return fallback_zh
