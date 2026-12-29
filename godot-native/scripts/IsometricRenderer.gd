class_name IsometricRenderer
extends Node2D

## Godot 4.3 原生 _draw() 2.5D 等距活体聚落渲染器
## 支持单岛（第 1–4 代）/ 双岛对照（第 5 代）、热力雪地渐变、墙缝荧光、
## 腐败孢子脉动、火窑熄灭态、居民冻伤/抗议/躺卧、暴雪峰值强化与精准逆投影拾取。

const GRID_SIZE: int = 14

var engine: SettlementEngine
var earth0_engine: SettlementEngine
var active_tool: String = "inspect"
var selected_citizen_id: String = ""
var hover_tile: Vector2i = Vector2i(-1, -1)
var viewport_size: Vector2 = Vector2(1280.0, 720.0)
var ui_font: Font = null
var _time_sec: float = 0.0

# 缓存最近一次主投影参数（供拾取逆投影）
var _last_proj: Dictionary = {
	"origin_x": 640.0,
	"origin_y": 140.0,
	"tile_w": 60.0,
	"tile_h": 30.0,
}


func _process(delta: float) -> void:
	_time_sec += delta
	queue_redraw()


func compute_projection(w: float, h: float, is_dual: bool, side: String) -> Dictionary:
	if is_dual:
		var pane_w: float = w * 0.5
		var avail_h: float = h * 0.62
		var tile_w: float = maxf(24.0, minf(pane_w / (float(GRID_SIZE) * 1.12), avail_h / (float(GRID_SIZE) * 0.58)))
		var tile_h: float = tile_w * 0.5
		var center_x: float = pane_w * 0.5 if side == "left" else pane_w * 1.5
		var origin_y: float = maxf(86.0, avail_h * 0.5 - float(GRID_SIZE - 1) * tile_h * 0.44 + 28.0)
		return {
			"origin_x": center_x,
			"origin_y": origin_y,
			"tile_w": tile_w,
			"tile_h": tile_h,
		}

	var avail_w: float = w * 0.90
	var avail_h: float = h * 0.72
	var tile_w_s: float = maxf(36.0, minf(avail_w / (float(GRID_SIZE) * 1.06), avail_h / (float(GRID_SIZE) * 0.56)))
	var tile_h_s: float = tile_w_s * 0.5
	var origin_x_s: float = w * 0.5
	var origin_y_s: float = maxf(96.0, (h - 60.0) * 0.5 - float(GRID_SIZE - 1) * tile_h_s * 0.47)
	return {
		"origin_x": origin_x_s,
		"origin_y": origin_y_s,
		"tile_w": tile_w_s,
		"tile_h": tile_h_s,
	}


func project(gx: float, gy: float, gz: float, proj: Dictionary) -> Vector2:
	var ox: float = float(proj["origin_x"])
	var oy: float = float(proj["origin_y"])
	var tw: float = float(proj["tile_w"])
	var th: float = float(proj["tile_h"])
	return Vector2(
		ox + (gx - gy) * (tw * 0.5),
		oy + (gx + gy) * (th * 0.5) - gz * th
	)


func unproject(world_pos: Vector2, proj: Dictionary) -> Vector2i:
	var ox: float = float(proj["origin_x"])
	var oy: float = float(proj["origin_y"])
	var tw: float = float(proj["tile_w"])
	var th: float = float(proj["tile_h"])
	var dx: float = (world_pos.x - ox) / (tw * 0.5)
	var dy: float = (world_pos.y - oy) / (th * 0.5)
	return Vector2i(
		roundi((dx + dy) * 0.5),
		roundi((dy - dx) * 0.5)
	)


func pick_tile(world_pos: Vector2) -> Vector2i:
	if engine == null:
		return Vector2i(-1, -1)
	var is_dual: bool = (engine.generation == 5)
	if is_dual and world_pos.x < viewport_size.x * 0.5:
		return Vector2i(-1, -1)
	var proj: Dictionary = compute_projection(viewport_size.x, viewport_size.y, is_dual, "right" if is_dual else "center")
	_last_proj = proj
	var g: Vector2i = unproject(world_pos, proj)
	if g.x >= 0 and g.x < GRID_SIZE and g.y >= 0 and g.y < GRID_SIZE:
		return g
	return Vector2i(-1, -1)


func pick_citizen_at(world_pos: Vector2, max_radius: float = 34.0) -> Dictionary:
	if engine == null:
		return {}
	var is_dual: bool = (engine.generation == 5)
	if is_dual and world_pos.x < viewport_size.x * 0.5:
		return {}
	var proj: Dictionary = compute_projection(viewport_size.x, viewport_size.y, is_dual, "right" if is_dual else "center")
	var best: Dictionary = {}
	var best_d: float = max_radius
	for c: Dictionary in engine.citizens:
		var pt: Vector2 = project(float(c["x"]), float(c["y"]), 0.42, proj)
		var d: float = pt.distance_to(world_pos)
		if d < best_d:
			best_d = d
			best = c
	return best


func _draw() -> void:
	if engine == null:
		return
	var w: float = viewport_size.x
	var h: float = viewport_size.y

	# 夜空渐变氛围底色
	var bg_col: Color = Color(0.032, 0.068, 0.082) if engine.moss_unlocked_mutation_d else Color(0.035, 0.051, 0.086)
	draw_rect(Rect2(Vector2(-1200.0, -900.0), Vector2(w + 2400.0, h + 1800.0)), bg_col, true)

	if engine.generation == 5 and earth0_engine != null:
		var left_proj: Dictionary = compute_projection(w, h, true, "left")
		var right_proj: Dictionary = compute_projection(w, h, true, "right")
		_last_proj = right_proj
		_draw_world(earth0_engine, left_proj, false, "0 号地球 · 工业标准线", Color("38bdf8"), 20.0)
		draw_line(Vector2(w * 0.5, 68.0), Vector2(w * 0.5, h - 72.0), Color(0.85, 0.70, 0.40, 0.35), 1.5)
		_draw_world(engine, right_proj, true, "你的世界 · %s的后代" % engine.player_name, Color("34d399" if engine.moss_unlocked_mutation_d else "fde68a"), w * 0.5 + 20.0)
	else:
		var proj: Dictionary = compute_projection(w, h, false, "center")
		_last_proj = proj
		_draw_world(engine, proj, true, "", Color.WHITE, 0.0)

	# 突变 D 绽放闪光滤镜
	if engine.mutation_flash_sec > 0.0:
		var flash_alpha: float = clampf(engine.mutation_flash_sec / 4.5, 0.0, 1.0) * 0.22
		draw_rect(Rect2(Vector2(-600.0, -600.0), Vector2(w + 1200.0, h + 1200.0)), Color(0.20, 0.83, 0.60, flash_alpha), true)


func _diamond_points(center: Vector2, tw: float, th: float) -> PackedVector2Array:
	var hw: float = tw * 0.5
	var hh: float = th * 0.5
	return PackedVector2Array([
		Vector2(center.x, center.y - hh),
		Vector2(center.x + hw, center.y),
		Vector2(center.x, center.y + hh),
		Vector2(center.x - hw, center.y),
	])


func _draw_diamond_filled(center: Vector2, tw: float, th: float, fill_col: Color, stroke_col: Color = Color(0, 0, 0, 0), stroke_w: float = 0.8) -> void:
	var pts: PackedVector2Array = _diamond_points(center, tw, th)
	draw_colored_polygon(pts, fill_col)
	if stroke_col.a > 0.0:
		var closed := PackedVector2Array([pts[0], pts[1], pts[2], pts[3], pts[0]])
		draw_polyline(closed, stroke_col, stroke_w, true)


func _draw_ellipse(center: Vector2, rx: float, ry: float, col: Color, segments: int = 16) -> void:
	var pts := PackedVector2Array()
	pts.resize(segments)
	for i in range(segments):
		var a: float = TAU * float(i) / float(segments)
		pts[i] = Vector2(center.x + cos(a) * rx, center.y + sin(a) * ry)
	draw_colored_polygon(pts, col)


func _draw_ellipse_outline(center: Vector2, rx: float, ry: float, col: Color, width: float = 1.2, segments: int = 18) -> void:
	var pts := PackedVector2Array()
	pts.resize(segments + 1)
	for i in range(segments + 1):
		var a: float = TAU * float(i) / float(segments)
		pts[i] = Vector2(center.x + cos(a) * rx, center.y + sin(a) * ry)
	draw_polyline(pts, col, width, true)


func _draw_iso_box(
	center: Vector2,
	tw: float,
	th: float,
	height: float,
	top_col: Color,
	left_col: Color,
	right_col: Color,
	stroke_col: Color = Color(0, 0, 0, 0.30)
) -> void:
	var hw: float = tw * 0.5
	var hh: float = th * 0.5
	var left_face := PackedVector2Array([
		Vector2(center.x - hw, center.y),
		Vector2(center.x, center.y + hh),
		Vector2(center.x, center.y + hh - height),
		Vector2(center.x - hw, center.y - height),
	])
	draw_colored_polygon(left_face, left_col)

	var right_face := PackedVector2Array([
		Vector2(center.x + hw, center.y),
		Vector2(center.x, center.y + hh),
		Vector2(center.x, center.y + hh - height),
		Vector2(center.x + hw, center.y - height),
	])
	draw_colored_polygon(right_face, right_col)

	_draw_diamond_filled(Vector2(center.x, center.y - height), tw, th, top_col, stroke_col, 0.8)


func _draw_world(
	st: SettlementEngine,
	proj: Dictionary,
	is_interactive: bool,
	label: String,
	label_col: Color,
	label_x: float
) -> void:
	var tw: float = float(proj["tile_w"])
	var th: float = float(proj["tile_h"])

	# 浮空岛岩层厚底座
	var left_c: Vector2 = project(-0.5, float(GRID_SIZE) - 0.5, 0.0, proj)
	var bottom_c: Vector2 = project(float(GRID_SIZE) - 0.5, float(GRID_SIZE) - 0.5, 0.0, proj)
	var right_c: Vector2 = project(float(GRID_SIZE) - 0.5, -0.5, 0.0, proj)
	var slab_depth: float = th * 1.15
	draw_colored_polygon(PackedVector2Array([
		left_c, bottom_c, bottom_c + Vector2(0.0, slab_depth), left_c + Vector2(0.0, slab_depth)
	]), Color("1e2534"))
	draw_colored_polygon(PackedVector2Array([
		right_c, bottom_c, bottom_c + Vector2(0.0, slab_depth), right_c + Vector2(0.0, slab_depth)
	]), Color("141926"))

	# 地表菱形网格 + 温度热力渐变
	for y in range(GRID_SIZE):
		for x in range(GRID_SIZE):
			var tile: Dictionary = st.tiles[y][x]
			var kind: String = str(tile["kind"])
			var pos: Vector2 = project(float(x), float(y), 0.0, proj)
			var t_norm: float = clampf((float(tile["temperature"]) + 22.0) / 40.0, 0.0, 1.0)
			var base_col: Color = Color(0.17, 0.23, 0.33, 0.95)
			if t_norm > 0.55:
				base_col = Color(0.45, 0.42, 0.40, 0.94)
			elif t_norm > 0.25:
				base_col = Color(0.27, 0.34, 0.45, 0.94)

			if kind == "lime_washed":
				base_col = Color("cfd6de")
			elif kind == "clay_pit":
				base_col = Color("5e3d2a")

			var stroke_c: Color = Color(0.39, 0.45, 0.55, 0.28) if kind == "lime_washed" else Color(0.58, 0.64, 0.72, 0.14)
			_draw_diamond_filled(pos, tw, th, base_col, stroke_c, 0.7)

			# 火窑暖光热晕叠加
			if t_norm > 0.42 and kind != "lime_washed" and st.kiln_lit:
				var warm_a: float = (t_norm - 0.35) * 0.26
				_draw_diamond_filled(pos, tw, th, Color(0.98, 0.57, 0.25, warm_a))

			# 平面细节：泥坑 / 墙缝湿苔 / 腐败孢子
			if kind == "clay_pit":
				_draw_diamond_filled(pos + Vector2(0.0, 1.0), tw * 0.58, th * 0.58, Color("3b2518"))
				_draw_ellipse(pos + Vector2(-tw * 0.08, 0.0), tw * 0.14, th * 0.14, Color(0.49, 0.76, 0.88, 0.38))
			elif kind == "moss_patch":
				var is_glow: bool = st.moss_unlocked_mutation_d or float(tile["glow"]) > 0.0
				var pulse: float = 0.82 + sin(_time_sec * 3.1 + float(x) * 0.9 + float(y) * 1.3) * 0.18
				if is_glow:
					_draw_ellipse(pos, tw * 0.48, th * 0.52, Color(0.20, 0.83, 0.60, 0.28 * pulse))
				for m in range(5):
					var ox: float = float((m * 17 + x * 7) % 11 - 5) * tw * 0.055
					var oy: float = float((m * 13 + y * 5) % 9 - 4) * th * 0.05
					_draw_ellipse(
						pos + Vector2(ox, oy),
						tw * (0.12 if is_glow else 0.09),
						th * (0.13 if is_glow else 0.09),
						Color("34d399") if is_glow else Color("2d5a3d"),
						10
					)
			elif kind == "rot_spore":
				var dormant: bool = bool(tile.get("dormant", false))
				var r_pulse: float = 0.75 + sin(_time_sec * 4.2 + float(x) * 1.4 + float(y)) * 0.25
				var r_col: Color = Color("52525b") if dormant else Color(0.58, 0.20, 0.92, 0.85 * r_pulse)
				_draw_ellipse(pos, tw * 0.34, th * 0.34, Color(r_col.r, r_col.g, r_col.b, 0.35), 12)
				for k in range(4):
					var rx: float = float((k * 11 + x * 3) % 7 - 3) * tw * 0.07
					var ry: float = float((k * 7 + y * 5) % 5 - 2) * th * 0.08
					draw_circle(pos + Vector2(rx, ry), tw * 0.06, r_col)

	# 画家算法深度排序（建筑 + 居民共同排序）
	var items: Array[Dictionary] = []
	for y in range(GRID_SIZE):
		for x in range(GRID_SIZE):
			var tile: Dictionary = st.tiles[y][x]
			var kind: String = str(tile["kind"])
			if kind == "snow" or kind == "lime_washed" or kind == "clay_pit" or kind == "moss_patch" or kind == "rot_spore":
				continue
			items.append({
				"depth": float(x + y) + 0.05,
				"type": "tile",
				"data": tile,
			})
	for c: Dictionary in st.citizens:
		items.append({
			"depth": float(c["x"]) + float(c["y"]) + 0.15,
			"type": "citizen",
			"data": c,
		})
	items.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return float(a["depth"]) < float(b["depth"]))

	for it: Dictionary in items:
		if it["type"] == "tile":
			_draw_structure(it["data"], st, proj)
		else:
			var c: Dictionary = it["data"]
			_draw_citizen(c, proj, is_interactive and str(c["id"]) == selected_citizen_id)

	# 悬停高亮框、建造幽灵预览与地块小标签
	if is_interactive and hover_tile.x >= 0 and hover_tile.x < GRID_SIZE and hover_tile.y >= 0 and hover_tile.y < GRID_SIZE:
		var hpos: Vector2 = project(float(hover_tile.x), float(hover_tile.y), 0.0, proj)
		var is_danger: bool = (active_tool == "demolish")
		var h_stroke: Color = Color("fb7185") if is_danger else Color("fde68a")
		var h_fill: Color = Color(0.98, 0.44, 0.52, 0.20) if is_danger else Color(0.99, 0.90, 0.54, 0.16)
		_draw_diamond_filled(hpos, tw * 0.96, th * 0.96, h_fill, h_stroke, 2.0)

		if active_tool == "clay_vault" or active_tool == "segregation_wall":
			var gh: float = th * 1.4 if active_tool == "segregation_wall" else th * 0.92
			_draw_iso_box(
				hpos, tw * 0.84, th * 0.84, gh,
				Color(0.28, 0.33, 0.41, 0.48) if active_tool == "segregation_wall" else Color(0.72, 0.42, 0.26, 0.48),
				Color(0.20, 0.25, 0.33, 0.48) if active_tool == "segregation_wall" else Color(0.54, 0.28, 0.16, 0.48),
				Color(0.12, 0.16, 0.23, 0.48) if active_tool == "segregation_wall" else Color(0.41, 0.20, 0.11, 0.48)
			)
		elif active_tool == "bio_leaf_dome":
			draw_arc(hpos - Vector2(0.0, th * 0.15), tw * 0.34, PI, TAU, 16, Color(0.20, 0.83, 0.60, 0.65), 2.5, true)

		var htile: Dictionary = st.tiles[hover_tile.y][hover_tile.x]
		var tag: String = "%s · %d°C" % [st.get_tile_hover_label(htile), roundi(float(htile["temperature"]))]
		_draw_tag_box(hpos + Vector2(0.0, th * 0.65), tag, Color(0.85, 0.70, 0.40, 0.55), Color("f8fafc"), 11)

	# 建造浮字反馈
	if not st.last_build_feedback.is_empty() and st.total_elapsed_sec < float(st.last_build_feedback["until_sec"]):
		var fb: Dictionary = st.last_build_feedback
		var fb_pos: Vector2 = project(float(fb["x"]), float(fb["y"]), 1.45, proj)
		_draw_tag_box(fb_pos, str(fb["text"]), Color("fde68a"), Color("fde68a"), 12)

	# 暴雪、荧光孢子与尘土粒子
	for p: Dictionary in st.particles:
		var pp: Vector2 = project(float(p["x"]), float(p["y"]), float(p["z"]), proj)
		var p_col: Color = p["color"]
		var alpha: float = 0.72 if str(p["kind"]) == "snow" else clampf(1.0 - float(p["life"]) / float(p["max_life"]), 0.0, 1.0)
		draw_circle(pp, float(p["size"]), Color(p_col.r, p_col.g, p_col.b, alpha))

	# 居民头顶气泡（最多显示 3 个避免画面杂乱）
	if is_interactive:
		var shown: int = 0
		for c: Dictionary in st.citizens:
			var btxt: String = str(c["bubble_text"])
			if btxt.is_empty() or st.total_elapsed_sec > float(c["bubble_until_sec"]):
				continue
			var bp: Vector2 = project(float(c["x"]), float(c["y"]), 1.15 if not bool(c["is_child"]) else 0.95, proj)
			var tone: String = str(c["bubble_tone"])
			var border_c: Color = Color("d9b166")
			if tone == "wonder":
				border_c = Color("34d399")
			elif tone == "warn":
				border_c = Color("fb7185")
			elif tone == "cold":
				border_c = Color("7dd3fc")
			_draw_tag_box(bp - Vector2(0.0, 26.0 + float(shown % 2) * 20.0), "%s：%s" % [str(c["name"]), btxt], border_c, Color("faf6ec"), 12)
			shown += 1
			if shown >= 3:
				break

	# 双岛照见分栏标签
	if not label.is_empty():
		_draw_tag_box(Vector2(label_x + 90.0, 86.0), label, label_col, label_col, 13)


func _draw_structure(tile: Dictionary, st: SettlementEngine, proj: Dictionary) -> void:
	var tw: float = float(proj["tile_w"])
	var th: float = float(proj["tile_h"])
	var x: int = int(tile["x"])
	var y: int = int(tile["y"])
	var pos: Vector2 = project(float(x), float(y), 0.0, proj)
	var kind: String = str(tile["kind"])
	var ancient: bool = bool(tile["ancient"])

	match kind:
		"forest":
			draw_rect(Rect2(pos + Vector2(-2.0, -th * 0.48), Vector2(4.0, th * 0.50)), Color("4b3220"), true)
			draw_colored_polygon(PackedVector2Array([
				pos + Vector2(0.0, -th * 1.0),
				pos + Vector2(-tw * 0.34, -th * 0.34),
				pos + Vector2(tw * 0.34, -th * 0.34),
			]), Color("143f34"))
			draw_colored_polygon(PackedVector2Array([
				pos + Vector2(0.0, -th * 1.32),
				pos + Vector2(-tw * 0.25, -th * 0.72),
				pos + Vector2(tw * 0.25, -th * 0.72),
			]), Color("1b5242"))
			draw_colored_polygon(PackedVector2Array([
				pos + Vector2(0.0, -th * 1.34),
				pos + Vector2(-tw * 0.10, -th * 1.05),
				pos + Vector2(tw * 0.10, -th * 1.05),
			]), Color(0.89, 0.91, 0.94, 0.75))

		"kiln":
			if st.kiln_lit:
				var flicker: float = 0.86 + sin(_time_sec * 5.2 + float(x)) * 0.14
				_draw_ellipse(pos, tw * 1.15, th * 1.05, Color(0.98, 0.57, 0.24, 0.22 * flicker), 20)
			_draw_iso_box(
				pos, tw * 0.82, th * 0.82, th * 0.90,
				Color("64748b" if not st.kiln_lit else ("8c4d32" if ancient else "c26133")),
				Color("475569" if not st.kiln_lit else ("6b3822" if ancient else "964320")),
				Color("334155" if not st.kiln_lit else ("4f2817" if ancient else "703016"))
			)
			# 炉门（点燃暖橙 vs 熄灭灰暗）
			draw_circle(pos + Vector2(-tw * 0.16, -th * 0.12), tw * 0.10, Color("fdba74") if st.kiln_lit else Color("1e293b"))
			if st.kiln_lit:
				var puff_y: float = fmod(_time_sec * 14.0 + float(x) * 9.0, 26.0)
				draw_circle(pos + Vector2(puff_y * 0.25, -th * 1.1 - puff_y), 4.0 + puff_y * 0.20, Color(0.89, 0.91, 0.94, maxf(0.0, 0.34 - puff_y / 76.0)))

		"clay_vault":
			var vh: float = th * 1.05 if ancient else th * 0.92
			_draw_iso_box(
				pos, tw * 0.88, th * 0.88, vh,
				Color("6c4c3d" if ancient else "9c5a3c"),
				Color("4e352a" if ancient else "743f28"),
				Color("3b261e" if ancient else "572e1c")
			)
			# 招牌「碗口大的天」屋顶烟孔
			_draw_ellipse(pos - Vector2(0.0, vh), tw * 0.13, th * 0.13, Color("141b29"), 12)
			_draw_ellipse_outline(pos - Vector2(0.0, vh), tw * 0.13, th * 0.13, Color(0.99, 0.73, 0.45, 0.35), 1.0, 12)

		"segregation_wall":
			_draw_iso_box(pos, tw * 0.90, th * 0.90, th * 1.65, Color("334155"), Color("1e293b"), Color("0f172a"), Color(0.58, 0.64, 0.72, 0.25))
			draw_rect(Rect2(pos + Vector2(-tw * 0.26, -th * 1.56), Vector2(tw * 0.52, 2.2)), Color(0.96, 0.25, 0.37, 0.62), true)

		"sky_corridor":
			var ch: float = th * 0.55
			_draw_diamond_filled(pos - Vector2(0.0, ch), tw * 0.86, th * 0.86, Color(0.73, 0.90, 0.99, 0.24), Color(0.89, 0.91, 0.94, 0.85), 1.5)
			for pillar_off: Vector2 in [
				Vector2(-tw * 0.36, 0.0), Vector2(tw * 0.36, 0.0),
				Vector2(0.0, -th * 0.36), Vector2(0.0, th * 0.36),
			]:
				draw_line(pos + pillar_off, pos + pillar_off - Vector2(0.0, ch), Color(0.89, 0.91, 0.94, 0.82), 1.5)

		"bio_leaf_dome":
			var pulse: float = 0.88 + sin(_time_sec * 2.5 + float(x)) * 0.12
			_draw_ellipse(pos - Vector2(0.0, th * 0.25), tw * 0.72, th * 0.68, Color(0.20, 0.83, 0.60, 0.24 * pulse), 20)
			_draw_ellipse(pos, tw * 0.42, th * 0.44, Color(0.06, 0.73, 0.51, 0.32), 18)
			var dome_pts := PackedVector2Array()
			var r: float = tw * 0.36
			var center_d: Vector2 = pos - Vector2(0.0, th * 0.10)
			for i in range(15):
				var a: float = PI + (PI * float(i) / 14.0)
				dome_pts.append(center_d + Vector2(cos(a) * r, sin(a) * r))
			draw_colored_polygon(dome_pts, Color(0.20, 0.83, 0.60, 0.56 * pulse))
			draw_arc(center_d, r, PI, TAU, 18, Color("a7f3d0"), 1.4, true)
			draw_line(center_d + Vector2(0.0, -r), center_d, Color(0.82, 0.98, 0.90, 0.72), 1.0)

		"a_prime_stake":
			var blink: bool = sin(_time_sec * 5.0) > 0.0
			draw_line(pos + Vector2(0.0, 2.0), pos - Vector2(0.0, th * 1.45), Color("fb7185"), 3.0)
			draw_circle(pos - Vector2(0.0, th * 1.50), 5.5, Color("fde68a") if blink else Color("fb7185"))
			_draw_diamond_filled(pos, tw * 0.65, th * 0.65, Color(0, 0, 0, 0), Color(0.98, 0.44, 0.52, 0.82), 1.5)

		"a_prime_tower":
			var th_h: float = th * 2.35
			_draw_iso_box(pos, tw * 0.74, th * 0.74, th_h, Color("7dd3fc"), Color("0369a1"), Color("0c4a6e"), Color(0.73, 0.90, 0.99, 0.45))
			for i in range(1, 5):
				var wy: float = pos.y - (th_h * float(i) / 5.0)
				draw_polyline(PackedVector2Array([
					Vector2(pos.x - tw * 0.30, wy),
					Vector2(pos.x, wy + th * 0.25),
					Vector2(pos.x + tw * 0.30, wy),
				]), Color(0.88, 0.95, 1.0, 0.68), 1.0)


func _draw_citizen(c: Dictionary, proj: Dictionary, selected: bool) -> void:
	var pos: Vector2 = project(float(c["x"]), float(c["y"]), 0.0, proj)
	var is_child: bool = bool(c["is_child"])
	var downed: bool = bool(c.get("downed", false))
	var frostbitten: bool = bool(c.get("frostbitten", false))
	var protesting: bool = bool(c.get("protesting", false))
	var scale_f: float = 0.74 if is_child else 1.0

	var bob: float = 0.0 if downed else absf(sin(float(c["walk_phase"]))) * (2.8 if is_child else 3.4)
	var shiver: float = sin(_time_sec * 28.0 + float(c["x"]) * 5.0) * 1.4 if float(c["warmth"]) < 32.0 and not downed else 0.0
	var p: Vector2 = pos + Vector2(shiver, -bob)

	# 影与选中光环
	_draw_ellipse(pos + Vector2(0.0, 2.0), 8.0 * scale_f, 4.2 * scale_f, Color(0.0, 0.0, 0.0, 0.42), 12)
	if frostbitten:
		_draw_ellipse_outline(pos + Vector2(0.0, 2.0), 11.5 * scale_f, 6.0 * scale_f, Color(0.49, 0.83, 0.99, 0.9), 1.8, 14)
	if selected:
		_draw_ellipse_outline(pos + Vector2(0.0, 2.0), 10.5 * scale_f, 5.5 * scale_f, Color("fde68a"), 2.2, 14)

	var robe_col: Color = c["robe_color"]
	if downed:
		# 冻倒躺卧姿态
		draw_rect(Rect2(pos + Vector2(-9.0 * scale_f, -4.0 * scale_f), Vector2(14.0 * scale_f, 6.5 * scale_f)), robe_col, true)
		draw_circle(pos + Vector2(7.0 * scale_f, -2.5 * scale_f), 3.8 * scale_f, Color("bfdbfe"))
	else:
		draw_rect(Rect2(p + Vector2(-5.0 * scale_f, -15.0 * scale_f), Vector2(10.0 * scale_f, 14.0 * scale_f)), robe_col, true)
		draw_circle(p + Vector2(0.0, -18.5 * scale_f), 4.2 * scale_f, Color("f6d5b0"))

	# 抗议小红旗
	if protesting and not downed:
		draw_line(p + Vector2(-6.0, -8.0), p + Vector2(-6.0, -25.0), Color("e2e8f0"), 1.2)
		draw_colored_polygon(PackedVector2Array([
			p + Vector2(-6.0, -25.0),
			p + Vector2(3.0, -22.0),
			p + Vector2(-6.0, -19.0),
		]), Color("fb7185"))

	# 携带木柴或陶土
	var carry: String = str(c["carry"])
	if carry != "none" and not downed:
		draw_rect(Rect2(p + Vector2(4.0 * scale_f, -12.0 * scale_f), Vector2(5.0 * scale_f, 5.0 * scale_f)), Color("92400e") if carry == "wood" else Color("d97742"), true)


func _draw_tag_box(center: Vector2, text: String, border_col: Color, text_col: Color, font_size: int) -> void:
	var font: Font = ui_font if ui_font != null else ThemeDB.fallback_font
	if font == null:
		return
	var sz: Vector2 = font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, font_size)
	var pad_x: float = 8.0
	var bw: float = minf(340.0, sz.x + pad_x * 2.0)
	var bh: float = float(font_size) + 9.0
	var rect := Rect2(center.x - bw * 0.5, center.y - bh * 0.5, bw, bh)
	draw_rect(rect, Color(0.031, 0.047, 0.086, 0.92), true)
	draw_rect(rect, border_col, false, 1.1)
	draw_string(font, Vector2(rect.position.x + pad_x, rect.position.y + float(font_size) + 1.0), text, HORIZONTAL_ALIGNMENT_LEFT, bw - pad_x * 2.0, font_size, text_col)
