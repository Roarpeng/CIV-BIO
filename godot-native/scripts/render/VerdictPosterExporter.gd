class_name VerdictPosterExporter
extends RefCounted

## 1080×1440 高清 PNG《镜像判决书》合成导出器（纯 Godot Image，零外部依赖）
## 嵌入双世界 3D 实景大片 + 重合/破壁比例条 + 结局印章色带 + 同目录文字摘要副卡。

const POSTER_W: int = 1080
const POSTER_H: int = 1440


static func _fill_rect(img: Image, x0: int, y0: int, w: int, h: int, col: Color) -> void:
	var rx0: int = clampi(x0, 0, img.get_width())
	var ry0: int = clampi(y0, 0, img.get_height())
	var rx1: int = clampi(x0 + w, 0, img.get_width())
	var ry1: int = clampi(y0 + h, 0, img.get_height())
	if rx1 <= rx0 or ry1 <= ry0:
		return
	img.fill_rect(Rect2i(rx0, ry0, rx1 - rx0, ry1 - ry0), col)


static func _draw_frame(img: Image, x0: int, y0: int, w: int, h: int, thickness: int, col: Color) -> void:
	_fill_rect(img, x0, y0, w, thickness, col)
	_fill_rect(img, x0, y0 + h - thickness, w, thickness, col)
	_fill_rect(img, x0, y0, thickness, h, col)
	_fill_rect(img, x0 + w - thickness, y0, thickness, h, col)


static func export_poster(viewport_image: Image, metrics: Dictionary, epiphany: Dictionary, out_path: String) -> Dictionary:
	var poster: Image = Image.create(POSTER_W, POSTER_H, false, Image.FORMAT_RGBA8)
	var bg_col := Color("080c16")
	var brass := Color("d9b166")
	var brass_dim := Color(0.85, 0.69, 0.40, 0.35)
	var verdict_mode: String = str(metrics.get("verdict_mode", "converged"))
	var accent: Color = Color("34d399") if verdict_mode == "breakthrough" else (Color("5eead4") if verdict_mode == "austere_defiance" else Color("ef4444"))
	var earth0_col := Color("60a5fa")

	poster.fill(bg_col)
	_draw_frame(poster, 22, 22, POSTER_W - 44, POSTER_H - 44, 3, brass)
	_draw_frame(poster, 34, 34, POSTER_W - 68, POSTER_H - 68, 1, brass_dim)

	# 顶部印章条带
	_fill_rect(poster, 60, 62, POSTER_W - 120, 4, brass)
	_fill_rect(poster, 60, 74, 240, 12, accent)
	_fill_rect(poster, POSTER_W - 300, 74, 240, 12, earth0_col)

	# 嵌入 3D 双世界实景截图（y = 112..890）
	var shot_w: int = POSTER_W - 120
	var shot_h: int = 778
	if viewport_image != null and not viewport_image.is_empty():
		var shot: Image = viewport_image.duplicate()
		if shot.get_format() != Image.FORMAT_RGBA8:
			shot.convert(Image.FORMAT_RGBA8)
		shot.resize(shot_w, shot_h, Image.INTERPOLATE_BILINEAR)
		poster.blit_rect(shot, Rect2i(0, 0, shot_w, shot_h), Vector2i(60, 112))
	else:
		_fill_rect(poster, 60, 112, shot_w, shot_h, Color("101726"))

	# 中央古铜金镜像中线装饰
	_draw_frame(poster, 60, 112, shot_w, shot_h, 2, brass)
	_fill_rect(poster, POSTER_W / 2 - 2, 112, 4, shot_h, Color(0.99, 0.90, 0.54, 0.85))

	# 重合 / 破壁比例条
	var conv_pct: int = clampi(int(metrics.get("convergence_pct", 50)), 0, 100)
	var div_pct: int = 100 - conv_pct
	var bar_x: int = 60
	var bar_y: int = 948
	var bar_w: int = POSTER_W - 120
	var bar_h: int = 56
	_fill_rect(poster, bar_x, bar_y, bar_w, bar_h, Color("131b2b"))
	var left_w: int = int(roundf(float(bar_w) * float(conv_pct) / 100.0))
	_fill_rect(poster, bar_x, bar_y, left_w, bar_h, Color("3b82f6") if verdict_mode == "breakthrough" else Color("ef4444"))
	_fill_rect(poster, bar_x + left_w, bar_y, bar_w - left_w, bar_h, accent)
	_draw_frame(poster, bar_x, bar_y, bar_w, bar_h, 2, brass)
	_fill_rect(poster, bar_x + left_w - 3, bar_y - 10, 6, bar_h + 20, Color("fde68a"))

	# 底部三大叙事模块块面（供玩家与分享卡模板排版叠加）
	_fill_rect(poster, 60, 1046, (bar_w - 28) / 2, 220, Color("0f172a"))
	_draw_frame(poster, 60, 1046, (bar_w - 28) / 2, 220, 2, earth0_col)
	_fill_rect(poster, 60 + (bar_w + 28) / 2, 1046, (bar_w - 28) / 2, 220, Color("0f172a"))
	_draw_frame(poster, 60 + (bar_w + 28) / 2, 1046, (bar_w - 28) / 2, 220, 2, accent)

	# 页脚种子挑战码与结局色章
	_fill_rect(poster, 60, 1300, bar_w, 78, Color("101726"))
	_draw_frame(poster, 60, 1300, bar_w, 78, 1, brass_dim)
	_fill_rect(poster, 78, 1324, 180, 30, brass)
	_fill_rect(poster, POSTER_W - 258, 1324, 180, 30, accent)

	var parent_dir: String = out_path.get_base_dir()
	if not parent_dir.is_empty():
		DirAccess.make_dir_recursive_absolute(parent_dir)

	var err: Error = poster.save_png(out_path)
	if err != OK:
		return {"ok": false, "error": "save_png failed: %d" % err, "path": out_path}

	# 同步保存可读判决书副卡文本（便于社区发帖与后续 FreeType 排版）
	var meta_path: String = out_path.get_basename() + "_verdict.txt"
	var dlg: Dictionary = metrics.get("parallel_dialogue", {})
	var lines: Array[String] = [
		"=== SPECULUM · 镜像判决书 ===",
		str(epiphany.get("verdict_title", "")),
		str(metrics.get("headline_stamp", "")),
		"宿命重合度：%d%%  |  破壁偏离度：%d%%" % [conv_pct, div_pct],
		"核心母题：%s" % str(epiphany.get("controlling_idea", SettlementEngine.CONTROLLING_IDEA)),
		"",
		"[%s] %s" % [str(dlg.get("earth0_speaker", "")), str(dlg.get("earth0_line", ""))],
		"[%s] %s" % [str(dlg.get("player_speaker", "")), str(dlg.get("player_line", ""))],
		"",
		"种子挑战码：%s" % str(metrics.get("seed_code", "")),
	]
	var fa: FileAccess = FileAccess.open(meta_path, FileAccess.WRITE)
	if fa != null:
		fa.store_string("\n".join(lines))
		fa.close()

	return {
		"ok": true,
		"path": out_path,
		"meta_path": meta_path,
		"width": POSTER_W,
		"height": POSTER_H,
	}


static func _make_box(bg: Color, border: Color, bw: int = 1, radius: int = 2, pad: int = 14) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(bw)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad
	sb.content_margin_right = pad
	sb.content_margin_top = pad
	sb.content_margin_bottom = pad
	return sb


static func build_poster_viewport(
	viewport_image: Image,
	metrics: Dictionary,
	epiphany: Dictionary,
	bio_state: Dictionary,
	scenario_meta: Dictionary,
	ui_font: Font
) -> SubViewport:
	var vp := SubViewport.new()
	vp.size = Vector2i(POSTER_W, POSTER_H)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.transparent_bg = false
	vp.disable_3d = true

	var verdict_mode: String = str(metrics.get("verdict_mode", "converged"))
	var accent: Color = Color("34d399") if verdict_mode == "breakthrough" else (Color("5eead4") if verdict_mode == "austere_defiance" else Color("ef4444"))
	var brass := Color("d9b166")
	var earth0_col := Color("60a5fa")
	var conv_pct: int = clampi(int(metrics.get("convergence_pct", 50)), 0, 100)
	var div_pct: int = 100 - conv_pct

	var bg := ColorRect.new()
	bg.color = Color("080c16")
	bg.size = Vector2(POSTER_W, POSTER_H)
	vp.add_child(bg)

	var frame := PanelContainer.new()
	frame.position = Vector2(28, 28)
	frame.size = Vector2(POSTER_W - 56, POSTER_H - 56)
	frame.add_theme_stylebox_override("panel", _make_box(Color("090e1a"), brass, 3, 2, 34))
	if ui_font != null:
		var t := Theme.new()
		t.default_font = ui_font
		frame.theme = t
	vp.add_child(frame)

	var root_v := VBoxContainer.new()
	root_v.add_theme_constant_override("separation", 18)
	frame.add_child(root_v)

	# 1) 顶栏标题与印章
	var head_row := HBoxContainer.new()
	var brand_l := Label.new()
	brand_l.text = "SPECULUM · 镜像判决书"
	brand_l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	brand_l.add_theme_font_size_override("font_size", 24)
	brand_l.add_theme_color_override("font_color", brass)
	var scen_lbl := Label.new()
	scen_lbl.text = "剧本：%s  |  %s" % [str(scenario_meta.get("title", "碗口大的天")), str(scenario_meta.get("subtitle", ""))]
	scen_lbl.add_theme_font_size_override("font_size", 18)
	scen_lbl.add_theme_color_override("font_color", Color("94a3b8"))
	head_row.add_child(brand_l)
	head_row.add_child(scen_lbl)
	root_v.add_child(head_row)

	var title_lbl := Label.new()
	title_lbl.text = str(epiphany.get("verdict_title", "镜像终局"))
	title_lbl.add_theme_font_size_override("font_size", 36)
	title_lbl.add_theme_color_override("font_color", accent)
	title_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root_v.add_child(title_lbl)

	# 2) 双世界 3D 实景大片框
	var shot_panel := PanelContainer.new()
	shot_panel.add_theme_stylebox_override("panel", _make_box(Color("101726"), brass, 2, 2, 4))
	var shot_rect := TextureRect.new()
	shot_rect.custom_minimum_size = Vector2(944, 520)
	shot_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	shot_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	if viewport_image != null and not viewport_image.is_empty():
		var img_copy: Image = viewport_image.duplicate()
		if img_copy.get_format() != Image.FORMAT_RGBA8:
			img_copy.convert(Image.FORMAT_RGBA8)
		shot_rect.texture = ImageTexture.create_from_image(img_copy)
	shot_panel.add_child(shot_rect)
	root_v.add_child(shot_panel)

	# 3) 重合 / 破壁巨型印章条
	var ratio_panel := PanelContainer.new()
	ratio_panel.add_theme_stylebox_override("panel", _make_box(Color("101726"), accent, 2, 2, 16))
	var ratio_v := VBoxContainer.new()
	ratio_v.add_theme_constant_override("separation", 10)
	var ratio_head := HBoxContainer.new()
	var left_pct := Label.new()
	left_pct.text = "◀ 0号地球宿命重合  %d%%" % conv_pct
	left_pct.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_pct.add_theme_font_size_override("font_size", 24)
	left_pct.add_theme_color_override("font_color", earth0_col if verdict_mode == "breakthrough" else Color("ef4444"))
	var right_pct := Label.new()
	right_pct.text = "破壁偏离  %d%% ▶" % div_pct
	right_pct.add_theme_font_size_override("font_size", 24)
	right_pct.add_theme_color_override("font_color", accent)
	ratio_head.add_child(left_pct)
	ratio_head.add_child(right_pct)
	ratio_v.add_child(ratio_head)

	var bar := ProgressBar.new()
	bar.custom_minimum_size = Vector2(900, 26)
	bar.min_value = 0.0
	bar.max_value = 100.0
	bar.value = float(conv_pct)
	bar.show_percentage = false
	var bar_bg := StyleBoxFlat.new()
	bar_bg.bg_color = accent
	var bar_fg := StyleBoxFlat.new()
	bar_fg.bg_color = earth0_col if verdict_mode == "breakthrough" else Color("ef4444")
	bar.add_theme_stylebox_override("background", bar_bg)
	bar.add_theme_stylebox_override("fill", bar_fg)
	ratio_v.add_child(bar)
	ratio_panel.add_child(ratio_v)
	root_v.add_child(ratio_panel)

	# 4) 6 维文明激素与表型
	var bio_panel := PanelContainer.new()
	bio_panel.add_theme_stylebox_override("panel", _make_box(Color("101726"), Color(0.85, 0.69, 0.40, 0.45), 1, 2, 14))
	var bio_v := VBoxContainer.new()
	bio_v.add_theme_constant_override("separation", 8)
	var bio_title := Label.new()
	var enz: Array = bio_state.get("enzymes", [])
	var enz_str: String = "、".join(PackedStringArray(enz)) if not enz.is_empty() else "自然演进"
	bio_title.text = "文明表型：%s   |   触发变构酶：%s" % [str(bio_state.get("phenotype_label", "张力演进过渡体")), enz_str]
	bio_title.add_theme_font_size_override("font_size", 20)
	bio_title.add_theme_color_override("font_color", Color("fde68a"))
	bio_v.add_child(bio_title)

	var h_dict: Dictionary = bio_state.get("hormones", {})
	var h_row := HBoxContainer.new()
	h_row.add_theme_constant_override("separation", 12)
	var h_meta: Array = [
		["DOP 多巴胺", "dop", Color("f59e0b")],
		["OXY 催产素", "oxy", Color("34d399")],
		["COR 皮质醇", "cor", Color("ef4444")],
		["ADR 肾上腺", "adr", Color("fb7185")],
		["SER 血清素", "ser", Color("60a5fa")],
		["MEL 褪黑素", "mel", Color("a78bfa")],
	]
	for item: Array in h_meta:
		var cell := VBoxContainer.new()
		cell.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var lbl := Label.new()
		var val: float = float(h_dict.get(str(item[1]), 50.0))
		lbl.text = "%s\n%.1f" % [str(item[0]), val]
		lbl.add_theme_font_size_override("font_size", 15)
		lbl.add_theme_color_override("font_color", item[2])
		lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var pb := ProgressBar.new()
		pb.custom_minimum_size = Vector2(120, 10)
		pb.max_value = 100.0
		pb.value = val
		pb.show_percentage = false
		var fg := StyleBoxFlat.new()
		fg.bg_color = item[2]
		pb.add_theme_stylebox_override("fill", fg)
		cell.add_child(lbl)
		cell.add_child(pb)
		h_row.add_child(cell)
	bio_v.add_child(h_row)
	bio_panel.add_child(bio_v)
	root_v.add_child(bio_panel)

	# 5) 左右平行后人隔镜对质双栏卡
	var dlg: Dictionary = metrics.get("parallel_dialogue", {})
	var dlg_row := HBoxContainer.new()
	dlg_row.add_theme_constant_override("separation", 18)

	var lbox := PanelContainer.new()
	lbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	lbox.custom_minimum_size = Vector2(0, 195)
	lbox.add_theme_stylebox_override("panel", _make_box(Color("0f172a"), earth0_col, 2, 2, 16))
	var lv := VBoxContainer.new()
	lv.add_theme_constant_override("separation", 8)
	var ls := Label.new()
	ls.text = "◀ %s" % str(dlg.get("earth0_speaker", "0号地球"))
	ls.add_theme_font_size_override("font_size", 19)
	ls.add_theme_color_override("font_color", earth0_col)
	var ll := Label.new()
	ll.text = "「%s」" % str(dlg.get("earth0_line", ""))
	ll.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	ll.add_theme_font_size_override("font_size", 18)
	ll.add_theme_color_override("font_color", Color("e2e8f0"))
	lv.add_child(ls)
	lv.add_child(ll)
	lbox.add_child(lv)

	var rbox := PanelContainer.new()
	rbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	rbox.custom_minimum_size = Vector2(0, 195)
	rbox.add_theme_stylebox_override("panel", _make_box(Color("0f172a"), accent, 2, 2, 16))
	var rv := VBoxContainer.new()
	rv.add_theme_constant_override("separation", 8)
	var rs := Label.new()
	rs.text = "%s ▶" % str(dlg.get("player_speaker", "你的城邦"))
	rs.add_theme_font_size_override("font_size", 19)
	rs.add_theme_color_override("font_color", accent)
	var rl := Label.new()
	rl.text = "「%s」" % str(dlg.get("player_line", ""))
	rl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	rl.add_theme_font_size_override("font_size", 18)
	rl.add_theme_color_override("font_color", Color("faf6ec"))
	rv.add_child(rs)
	rv.add_child(rl)
	rbox.add_child(rv)

	dlg_row.add_child(lbox)
	dlg_row.add_child(rbox)
	root_v.add_child(dlg_row)

	# 6) 母题与页脚种子码
	var motto_lbl := Label.new()
	motto_lbl.text = "「%s」" % str(epiphany.get("controlling_idea", SettlementEngine.CONTROLLING_IDEA))
	motto_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	motto_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	motto_lbl.add_theme_font_size_override("font_size", 19)
	motto_lbl.add_theme_color_override("font_color", brass)
	root_v.add_child(motto_lbl)

	var foot_bar := PanelContainer.new()
	foot_bar.add_theme_stylebox_override("panel", _make_box(Color("101726"), Color(0.85, 0.69, 0.40, 0.5), 1, 2, 14))
	var foot_h := HBoxContainer.new()
	var seed_lbl := Label.new()
	seed_lbl.text = "挑战种子码：%s" % str(metrics.get("seed_code", "SPECULUM1:NG:4821:RUN"))
	seed_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	seed_lbl.add_theme_font_size_override("font_size", 20)
	seed_lbl.add_theme_color_override("font_color", Color("fde68a"))
	var credit_lbl := Label.new()
	credit_lbl.text = "Built with 面壁MiniCPM  ·  CIV-BIO"
	credit_lbl.add_theme_font_size_override("font_size", 17)
	credit_lbl.add_theme_color_override("font_color", Color("94a3b8"))
	foot_h.add_child(seed_lbl)
	foot_h.add_child(credit_lbl)
	foot_bar.add_child(foot_h)
	root_v.add_child(foot_bar)

	return vp
