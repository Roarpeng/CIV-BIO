class_name ToolIconFactory
extends RefCounted

## 2× 超采样抗锯齿（128×128 → 64×64 LANCZOS）透明底精致微缩等距图标工厂
## 告别粗糙不透明灰黑方底：柔和径向氛围光晕 + 高光轮廓 + 层次明暗。

static func create_icon(tool_id: String, accent_hex: String) -> ImageTexture:
	var hi: int = 128
	var img := Image.create(hi, hi, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.0, 0.0, 0.0, 0.0))

	var accent := Color(accent_hex)
	# 柔和中心氛围光晕（边缘完全透明）
	_radial_glow(img, 64.0, 66.0, 56.0, Color(accent.r, accent.g, accent.b, 0.24))

	match tool_id:
		"inspect":
			_circle_outline(img, 54.0, 52.0, 26.0, Color("f1f5f9"), 6.5)
			_circle_fill(img, 54.0, 52.0, 22.0, Color(0.37, 0.92, 0.83, 0.14))
			_line(img, 73.0, 71.0, 102.0, 100.0, Color("fde68a"), 9.5)
			_line(img, 73.0, 71.0, 102.0, 100.0, Color("fef3c7"), 3.5)
			_circle_fill(img, 54.0, 46.0, 8.0, Color("5eead4"))
			_round_rect(img, 45, 56, 18, 13, 5, Color("2dd4bf"))
			# 镜片反光弧
			_line(img, 41.0, 39.0, 48.0, 34.0, Color(1.0, 1.0, 1.0, 0.65), 3.2)

		"clay_vault":
			# 四角扶壁厚壁陶拱 + 碗口暗色烟孔 + 温暖门缝
			_radial_glow(img, 64.0, 82.0, 44.0, Color(0.85, 0.47, 0.26, 0.28))
			_iso_box(img, 64.0, 96.0, 82.0, 34.0, 42.0, Color("b96941"), Color("8f4828"), Color("632e18"))
			_iso_box(img, 64.0, 58.0, 60.0, 24.0, 14.0, Color("9a4f2c"), Color("73351c"), Color("4f2210"))
			_ellipse_fill(img, 64.0, 44.0, 14.0, 7.5, Color("0f172a"))
			_ellipse_fill(img, 64.0, 44.0, 9.5, 5.0, Color("020617"))
			# 门缝暖光
			_rect(img, 42, 74, 8, 16, Color("f59e0b"))
			_rect(img, 44, 76, 4, 14, Color("fde68a"))
			_diamond_outline(img, 64.0, 58.0, 82.0, 34.0, Color(1.0, 0.86, 0.68, 0.35), 2.0)

		"kiln":
			# 红陶鼓腹火窑 + 铁箍烟囱 + 跳动暖火
			_radial_glow(img, 64.0, 74.0, 52.0, Color(0.98, 0.48, 0.14, 0.40))
			_iso_box(img, 64.0, 100.0, 72.0, 30.0, 36.0, Color("cc6836"), Color("9e4520"), Color("6e2b11"))
			# 烟囱
			_rect(img, 68, 28, 18, 38, Color("5a372a"))
			_rect(img, 66, 26, 22, 6, Color("334155"))
			_rect(img, 68, 42, 18, 4, Color("1e293b"))
			# 炉火与耀光
			_circle_fill(img, 77.0, 20.0, 11.0, Color(0.99, 0.68, 0.22, 0.55))
			_circle_fill(img, 77.0, 19.0, 6.5, Color("fde047"))
			_circle_fill(img, 48.0, 80.0, 14.0, Color("fb923c"))
			_circle_fill(img, 48.0, 80.0, 8.5, Color("fde047"))
			_circle_fill(img, 48.0, 80.0, 4.5, Color("ffffff"))

		"sky_corridor":
			# 洁白石柱 + 交叉木梁 + 透蓝天窗
			_rect(img, 30, 48, 9, 48, Color("e2e8f0"))
			_rect(img, 89, 48, 9, 48, Color("e2e8f0"))
			_rect(img, 60, 58, 8, 42, Color("94a3b8"))
			_rect(img, 26, 92, 17, 7, Color("cbd5e1"))
			_rect(img, 85, 92, 17, 7, Color("cbd5e1"))
			_diamond_fill(img, 64.0, 42.0, 84.0, 34.0, Color(0.56, 0.86, 0.99, 0.56))
			_diamond_outline(img, 64.0, 42.0, 84.0, 34.0, Color("f8fafc"), 3.2)
			_line(img, 42.0, 42.0, 86.0, 42.0, Color(1.0, 1.0, 1.0, 0.72), 2.5)
			_circle_fill(img, 64.0, 56.0, 6.0, Color("fde68a"))

		"segregation_wall":
			# 黑曜石锯齿高墙 + 猩红警戒光带
			_iso_box(img, 64.0, 102.0, 76.0, 28.0, 62.0, Color("3f4f66"), Color("1e293b"), Color("0f172a"))
			_rect(img, 28, 52, 72, 8, Color("f43f5e"))
			_rect(img, 28, 54, 72, 3, Color("fecdd3"))
			# 垛口锯齿
			_rect(img, 30, 24, 14, 12, Color("334155"))
			_rect(img, 57, 18, 14, 12, Color("475569"))
			_rect(img, 84, 24, 14, 12, Color("334155"))

		"lime_brush":
			# 木柄宽刷 + 惨白生石灰弧带
			_line(img, 96.0, 22.0, 54.0, 68.0, Color("d97706"), 9.0)
			_line(img, 96.0, 22.0, 54.0, 68.0, Color("fde68a"), 2.5)
			_round_rect(img, 24, 64, 62, 26, 6, Color("f8fafc"))
			_rect(img, 22, 86, 66, 11, Color("cbd5e1"))
			_circle_fill(img, 98.0, 88.0, 6.5, Color("f8fafc"))
			_circle_fill(img, 28.0, 48.0, 5.0, Color("e2e8f0"))

		"bio_leaf_dome":
			# 翡翠生物发光穹顶 + 呼吸叶脉 + 顶冠星光
			_radial_glow(img, 64.0, 70.0, 54.0, Color(0.20, 0.85, 0.60, 0.42))
			_ellipse_fill(img, 64.0, 92.0, 44.0, 13.0, Color("134e4a"))
			_half_dome_fill(img, 64.0, 90.0, 40.0, Color(0.20, 0.83, 0.60, 0.88))
			_half_dome_fill(img, 64.0, 88.0, 31.0, Color(0.45, 0.96, 0.78, 0.42))
			_line(img, 64.0, 50.0, 64.0, 90.0, Color("ecfdf5"), 3.6)
			_line(img, 36.0, 78.0, 64.0, 64.0, Color("d1fae5"), 2.6)
			_line(img, 92.0, 78.0, 64.0, 64.0, Color("d1fae5"), 2.6)
			_circle_fill(img, 64.0, 48.0, 7.0, Color("99f6e4"))
			_circle_fill(img, 64.0, 48.0, 3.5, Color("ffffff"))

		"a_prime_tower":
			# 退台玻璃钢摩天塔 + 航空红灯
			_radial_glow(img, 64.0, 68.0, 50.0, Color(0.22, 0.74, 0.97, 0.30))
			_iso_box(img, 64.0, 108.0, 58.0, 22.0, 56.0, Color("bae6fd"), Color("0284c7"), Color("0c4a6e"))
			_iso_box(img, 64.0, 58.0, 38.0, 15.0, 24.0, Color("e0f2fe"), Color("0369a1"), Color("082f49"))
			for i: int in range(5):
				_rect(img, 40, 56 + i * 10, 48, 3, Color("e0f2fe"))
			_line(img, 64.0, 34.0, 64.0, 14.0, Color("cbd5e1"), 3.0)
			_circle_fill(img, 64.0, 13.0, 5.5, Color("ef4444"))

		"demolish":
			# 优雅双斜十字拆解稿 + 朱红光晕
			_radial_glow(img, 64.0, 64.0, 46.0, Color(0.98, 0.44, 0.52, 0.25))
			_line(img, 34.0, 96.0, 86.0, 40.0, Color("e2e8f0"), 9.0)
			_round_rect(img, 64, 22, 38, 18, 5, Color("fb7185"))
			_line(img, 24.0, 34.0, 46.0, 56.0, Color("fda4af"), 5.5)
			_line(img, 46.0, 34.0, 24.0, 56.0, Color("fda4af"), 5.5)

	img.resize(64, 64, Image.INTERPOLATE_LANCZOS)
	return ImageTexture.create_from_image(img)


static func _blend_px(img: Image, x: int, y: int, c: Color) -> void:
	if x >= 0 and x < img.get_width() and y >= 0 and y < img.get_height():
		var dst: Color = img.get_pixel(x, y)
		img.set_pixel(x, y, dst.blend(c))


static func _radial_glow(img: Image, cx: float, cy: float, r: float, c: Color) -> void:
	var r2: float = r * r
	for y: int in range(maxi(0, int(floor(cy - r))), mini(img.get_height(), int(ceil(cy + r)) + 1)):
		for x: int in range(maxi(0, int(floor(cx - r))), mini(img.get_width(), int(ceil(cx + r)) + 1)):
			var dx: float = float(x) - cx
			var dy: float = float(y) - cy
			var d2: float = dx * dx + dy * dy
			if d2 < r2:
				var falloff: float = 1.0 - sqrt(d2) / r
				var a: float = c.a * falloff * falloff
				_blend_px(img, x, y, Color(c.r, c.g, c.b, a))


static func _rect(img: Image, x0: int, y0: int, w: int, h: int, c: Color) -> void:
	for y: int in range(y0, y0 + h):
		for x: int in range(x0, x0 + w):
			_blend_px(img, x, y, c)


static func _round_rect(img: Image, x0: int, y0: int, w: int, h: int, rad: int, c: Color) -> void:
	for y: int in range(y0, y0 + h):
		for x: int in range(x0, x0 + w):
			var lx: int = mini(x - x0, (x0 + w - 1) - x)
			var ly: int = mini(y - y0, (y0 + h - 1) - y)
			if lx < rad and ly < rad:
				var dx: float = float(rad - lx)
				var dy: float = float(rad - ly)
				if dx * dx + dy * dy > float(rad * rad):
					continue
			_blend_px(img, x, y, c)


static func _circle_fill(img: Image, cx: float, cy: float, r: float, c: Color) -> void:
	var r2: float = r * r
	for y: int in range(int(floor(cy - r)), int(ceil(cy + r)) + 1):
		for x: int in range(int(floor(cx - r)), int(ceil(cx + r)) + 1):
			var dx: float = float(x) - cx
			var dy: float = float(y) - cy
			if dx * dx + dy * dy <= r2:
				_blend_px(img, x, y, c)


static func _circle_outline(img: Image, cx: float, cy: float, r: float, c: Color, thickness: float) -> void:
	var r_in: float = maxf(0.0, r - thickness * 0.5)
	var r_out: float = r + thickness * 0.5
	for y: int in range(int(floor(cy - r_out)), int(ceil(cy + r_out)) + 1):
		for x: int in range(int(floor(cx - r_out)), int(ceil(cx + r_out)) + 1):
			var d: float = Vector2(float(x) - cx, float(y) - cy).length()
			if d >= r_in and d <= r_out:
				_blend_px(img, x, y, c)


static func _ellipse_fill(img: Image, cx: float, cy: float, rx: float, ry: float, c: Color) -> void:
	for y: int in range(int(floor(cy - ry)), int(ceil(cy + ry)) + 1):
		for x: int in range(int(floor(cx - rx)), int(ceil(cx + rx)) + 1):
			var nx: float = (float(x) - cx) / rx
			var ny: float = (float(y) - cy) / ry
			if nx * nx + ny * ny <= 1.0:
				_blend_px(img, x, y, c)


static func _half_dome_fill(img: Image, cx: float, cy: float, r: float, c: Color) -> void:
	var r2: float = r * r
	for y: int in range(int(floor(cy - r)), int(ceil(cy)) + 1):
		for x: int in range(int(floor(cx - r)), int(ceil(cx + r)) + 1):
			var dx: float = float(x) - cx
			var dy: float = float(y) - cy
			if dx * dx + dy * dy <= r2:
				_blend_px(img, x, y, c)


static func _line(img: Image, x0: float, y0: float, x1: float, y1: float, c: Color, thickness: float) -> void:
	var steps: int = maxi(12, int(ceil(Vector2(x1 - x0, y1 - y0).length() * 2.0)))
	for i: int in range(steps + 1):
		var t: float = float(i) / float(steps)
		_circle_fill(img, lerpf(x0, x1, t), lerpf(y0, y1, t), thickness * 0.5, c)


static func _diamond_fill(img: Image, cx: float, cy: float, w: float, h: float, c: Color) -> void:
	var hw: float = w * 0.5
	var hh: float = h * 0.5
	for y: int in range(int(floor(cy - hh)), int(ceil(cy + hh)) + 1):
		for x: int in range(int(floor(cx - hw)), int(ceil(cx + hw)) + 1):
			if absf(float(x) - cx) / hw + absf(float(y) - cy) / hh <= 1.0:
				_blend_px(img, x, y, c)


static func _diamond_outline(img: Image, cx: float, cy: float, w: float, h: float, c: Color, thickness: float = 2.0) -> void:
	var hw: float = w * 0.5
	var hh: float = h * 0.5
	_line(img, cx, cy - hh, cx + hw, cy, c, thickness)
	_line(img, cx + hw, cy, cx, cy + hh, c, thickness)
	_line(img, cx, cy + hh, cx - hw, cy, c, thickness)
	_line(img, cx - hw, cy, cx, cy - hh, c, thickness)


static func _iso_box(img: Image, cx: float, base_y: float, w: float, h: float, bh: float, top_c: Color, left_c: Color, right_c: Color) -> void:
	var hw: float = w * 0.5
	var hh: float = h * 0.5
	for dy: int in range(0, int(bh) + 1):
		var y_base: float = base_y - float(dy)
		for dx: int in range(int(-hw), 1):
			var y_off: float = (float(dx) + hw) / hw * hh
			_blend_px(img, int(cx) + dx, int(y_base + y_off), left_c)
		for dx: int in range(0, int(hw) + 1):
			var y_off_r: float = (hw - float(dx)) / hw * hh
			_blend_px(img, int(cx) + dx, int(y_base + y_off_r), right_c)
	_diamond_fill(img, cx, base_y - bh, w, h, top_c)
