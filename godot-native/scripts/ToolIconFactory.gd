class_name ToolIconFactory
extends RefCounted

## 程序化生成清晰、有辨识度的 48×48 彩色等距建筑/工具图标（ImageTexture）
## 彻底告别纯文字底部工具栏。

static func create_icon(tool_id: String, accent_hex: String) -> ImageTexture:
	var s: int = 48
	var img := Image.create(s, s, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.06, 0.09, 0.15, 1.0))

	var accent := Color(accent_hex)
	# Subtle top/bottom frame highlight
	_rect(img, 0, 0, s, 2, Color(accent.r, accent.g, accent.b, 0.55))
	_rect(img, 0, s - 2, s, 2, Color(0.0, 0.0, 0.0, 0.45))

	match tool_id:
		"inspect":
			# Magnifying glass + person dot
			_circle_outline(img, 21, 20, 10, Color("e2e8f0"), 2.5)
			_line(img, 28, 28, 38, 38, Color("fde68a"), 3.2)
			_circle_fill(img, 21, 18, 3.0, Color("5eead4"))
			_rect(img, 18, 21, 6, 5, Color("5eead4"))
		"clay_vault":
			# Thick terracotta dome arch with signature dark "bowl-sized" smoke hole on top
			_iso_box(img, 24, 34, 28, 12, 16, Color("a85c3a"), Color("7f3f24"), Color("5c2b17"))
			_ellipse_fill(img, 24, 18, 5, 3, Color("0f172a"))
			_ellipse_fill(img, 24, 18, 3, 1.8, Color("020617"))
		"kiln":
			# Glowing hearth kiln + orange flame + smoke puff
			_circle_fill(img, 24, 26, 15, Color(0.98, 0.45, 0.09, 0.24))
			_iso_box(img, 24, 36, 26, 11, 15, Color("c26133"), Color("964320"), Color("6e2e14"))
			_circle_fill(img, 24, 13, 4.5, Color("fde047"))
			_circle_fill(img, 24, 11, 2.5, Color("ffffff"))
			_circle_fill(img, 18, 30, 4.5, Color("fb923c"))
		"sky_corridor":
			# Airy white porcelain pillars + open sky skylight top
			_rect(img, 12, 18, 3, 18, Color("e2e8f0"))
			_rect(img, 33, 18, 3, 18, Color("e2e8f0"))
			_rect(img, 22, 22, 3, 15, Color("cbd5e1"))
			_diamond_fill(img, 24, 16, 28, 12, Color(0.56, 0.85, 0.99, 0.55))
			_diamond_outline(img, 24, 16, 28, 12, Color("f8fafc"))
			_line(img, 16, 16, 32, 16, Color("f8fafc"), 1.5)
		"segregation_wall":
			# Tall dark obsidian fortress wall + crimson warning stripe
			_iso_box(img, 24, 38, 28, 10, 24, Color("475569"), Color("1e293b"), Color("0f172a"))
			_rect(img, 12, 20, 24, 3, Color("f43f5e"))
			_rect(img, 14, 10, 6, 4, Color("334155"))
			_rect(img, 28, 10, 6, 4, Color("334155"))
		"lime_brush":
			# Whitewash broom/brush sweeping bright lime stripe
			_line(img, 34, 10, 20, 26, Color("d97706"), 3.2)
			_rect(img, 10, 25, 22, 10, Color("f8fafc"))
			_rect(img, 8, 34, 26, 4, Color("cbd5e1"))
			_circle_fill(img, 35, 34, 2.5, Color("e2e8f0"))
			_circle_fill(img, 12, 18, 2.0, Color("94a3b8"))
		"bio_leaf_dome":
			# Luminous emerald leaf-membrane dome
			_circle_fill(img, 24, 26, 17, Color(0.20, 0.83, 0.60, 0.25))
			_half_dome_fill(img, 24, 32, 15, Color("34d399"))
			_line(img, 24, 17, 24, 32, Color("ecfdf5"), 1.8)
			_line(img, 17, 25, 24, 22, Color("ecfdf5"), 1.2)
			_line(img, 31, 25, 24, 22, Color("ecfdf5"), 1.2)
		"a_prime_tower":
			# Sleek blue-cyan silicon/glass skyscraper
			_iso_box(img, 24, 40, 20, 8, 28, Color("bae6fd"), Color("0284c7"), Color("0c4a6e"))
			for i: int in range(4):
				_rect(img, 16, 17 + i * 5, 16, 2, Color("e0f2fe"))
		"demolish":
			# Crimson demolition hammer / pickaxe + cross
			_line(img, 14, 36, 32, 16, Color("e2e8f0"), 3.4)
			_rect(img, 24, 8, 15, 7, Color("fb7185"))
			_line(img, 11, 14, 19, 22, Color("fb7185"), 2.0)
			_line(img, 19, 14, 11, 22, Color("fb7185"), 2.0)

	return ImageTexture.create_from_image(img)


static func _set_px(img: Image, x: int, y: int, c: Color) -> void:
	if x >= 0 and x < img.get_width() and y >= 0 and y < img.get_height():
		var dst: Color = img.get_pixel(x, y)
		img.set_pixel(x, y, dst.blend(c))


static func _rect(img: Image, x0: int, y0: int, w: int, h: int, c: Color) -> void:
	for y: int in range(y0, y0 + h):
		for x: int in range(x0, x0 + w):
			_set_px(img, x, y, c)


static func _circle_fill(img: Image, cx: float, cy: float, r: float, c: Color) -> void:
	var r2: float = r * r
	for y: int in range(int(floor(cy - r)), int(ceil(cy + r)) + 1):
		for x: int in range(int(floor(cx - r)), int(ceil(cx + r)) + 1):
			var dx: float = float(x) - cx
			var dy: float = float(y) - cy
			if dx * dx + dy * dy <= r2:
				_set_px(img, x, y, c)


static func _circle_outline(img: Image, cx: float, cy: float, r: float, c: Color, thickness: float) -> void:
	var r_in: float = maxf(0.0, r - thickness * 0.5)
	var r_out: float = r + thickness * 0.5
	for y: int in range(int(floor(cy - r_out)), int(ceil(cy + r_out)) + 1):
		for x: int in range(int(floor(cx - r_out)), int(ceil(cx + r_out)) + 1):
			var d: float = Vector2(float(x) - cx, float(y) - cy).length()
			if d >= r_in and d <= r_out:
				_set_px(img, x, y, c)


static func _ellipse_fill(img: Image, cx: float, cy: float, rx: float, ry: float, c: Color) -> void:
	for y: int in range(int(floor(cy - ry)), int(ceil(cy + ry)) + 1):
		for x: int in range(int(floor(cx - rx)), int(ceil(cx + rx)) + 1):
			var nx: float = (float(x) - cx) / rx
			var ny: float = (float(y) - cy) / ry
			if nx * nx + ny * ny <= 1.0:
				_set_px(img, x, y, c)


static func _half_dome_fill(img: Image, cx: float, cy: float, r: float, c: Color) -> void:
	var r2: float = r * r
	for y: int in range(int(floor(cy - r)), int(ceil(cy)) + 1):
		for x: int in range(int(floor(cx - r)), int(ceil(cx + r)) + 1):
			var dx: float = float(x) - cx
			var dy: float = float(y) - cy
			if dx * dx + dy * dy <= r2:
				_set_px(img, x, y, c)


static func _line(img: Image, x0: float, y0: float, x1: float, y1: float, c: Color, thickness: float) -> void:
	var steps: int = maxi(8, int(ceil(Vector2(x1 - x0, y1 - y0).length() * 2.0)))
	for i: int in range(steps + 1):
		var t: float = float(i) / float(steps)
		_circle_fill(img, lerpf(x0, x1, t), lerpf(y0, y1, t), thickness * 0.5, c)


static func _diamond_fill(img: Image, cx: float, cy: float, w: float, h: float, c: Color) -> void:
	var hw: float = w * 0.5
	var hh: float = h * 0.5
	for y: int in range(int(floor(cy - hh)), int(ceil(cy + hh)) + 1):
		for x: int in range(int(floor(cx - hw)), int(ceil(cx + hw)) + 1):
			if absf(float(x) - cx) / hw + absf(float(y) - cy) / hh <= 1.0:
				_set_px(img, x, y, c)


static func _diamond_outline(img: Image, cx: float, cy: float, w: float, h: float, c: Color) -> void:
	var hw: float = w * 0.5
	var hh: float = h * 0.5
	_line(img, cx, cy - hh, cx + hw, cy, c, 1.5)
	_line(img, cx + hw, cy, cx, cy + hh, c, 1.5)
	_line(img, cx, cy + hh, cx - hw, cy, c, 1.5)
	_line(img, cx - hw, cy, cx, cy - hh, c, 1.5)


static func _iso_box(img: Image, cx: float, base_y: float, w: float, h: float, bh: float, top_c: Color, left_c: Color, right_c: Color) -> void:
	var hw: float = w * 0.5
	var hh: float = h * 0.5
	# Left & Right faces
	for dy: int in range(0, int(bh) + 1):
		var y_base: float = base_y - float(dy)
		for dx: int in range(int(-hw), 1):
			var y_off: float = (float(dx) + hw) / hw * hh
			_set_px(img, int(cx) + dx, int(y_base + y_off), left_c)
		for dx: int in range(0, int(hw) + 1):
			var y_off_r: float = (hw - float(dx)) / hw * hh
			_set_px(img, int(cx) + dx, int(y_base + y_off_r), right_c)
	# Top diamond face
	_diamond_fill(img, cx, base_y - bh, w, h, top_c)
