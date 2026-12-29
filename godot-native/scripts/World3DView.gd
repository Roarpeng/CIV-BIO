class_name World3DView
extends Node3D

## Godot 4.3 真 3D 寒冬河谷活体聚落渲染器
## 告别扁平黑色浮空岛：延展 64×64 雪原山谷、冰封河道、远景松林、实时月光阴影、
## 火窑动态暖橙点光、精细 3D 组合建筑、可辨识居民动作与携带道具、路径指示线与 3D 幽灵热圈。

const GRID_SIZE: int = 14
const DUAL_HALF_OFFSET: float = 9.2

var engine: SettlementEngine
var earth0_engine: SettlementEngine
var ui_font: Font = null
var active_tool: String = "inspect"
var selected_citizen_id: String = ""
var hover_tile: Vector2i = Vector2i(-1, -1)
var speculum_mode: String = "dual" # "dual" | "wipe"
var speculum_phase: String = "dual" # "sky_lookup" | "dual" | "wipe"
var speculum_wipe_ratio: float = 0.5
var speculum_metrics: Dictionary = {}
var scenario_id: String = "no_glass"

var _scenario_tint: Color = Color.WHITE
var _scenario_metalness: float = 0.0
var _scenario_accent: Color = Color("d9b166")
var _crisis_pulse_kind: String = ""
var _crisis_pulse_left: float = 0.0
var _crisis_pulse_dur: float = 0.0
var _base_ambient_color: Color = Color("43608c")
var _base_fog_color: Color = Color("0f1b2e")
var _base_moon_color: Color = Color("b9d3ff")
var _base_ambient_energy: float = 0.42
var _base_fog_density: float = 0.015

var _time_sec: float = 0.0
var _env_root: Node3D
var _player_root: Node3D
var _earth0_root: Node3D
var _player_ground_meshes: Array = []
var _player_ground_mats: Array = []
var _player_struct_nodes: Dictionary = {}
var _player_struct_sigs: Dictionary = {}
var _player_citizen_nodes: Dictionary = {}
var _earth0_ground_meshes: Array = []
var _earth0_ground_mats: Array = []
var _earth0_struct_nodes: Dictionary = {}
var _earth0_motto_label: Label3D
var _earth0_built: bool = false
var _starfield_mesh: MultiMeshInstance3D
var _speculum_curtain: Node3D
var _speculum_stamp_label: Label3D
var _speculum_anchors_root: Node3D
var _speculum_anchor_sig: String = ""
var _snow_mesh: MultiMeshInstance3D
var _snow_data: Array[Dictionary] = []
var _hover_cursor: Node3D
var _hover_ring: MeshInstance3D
var _hover_ghost: MeshInstance3D
var _selected_path_group: Node3D
var _selected_ring: MeshInstance3D
var _dual_label_left: Label3D
var _dual_label_right: Label3D
var _shared_mats: Dictionary = {}
var _glb_cache: Dictionary = {}
var _valley_shader: Shader
var _tile_shader: Shader
var _membrane_mat: ShaderMaterial
var _curtain_mat: ShaderMaterial
var _sky_mat_ref: ProceduralSkyMaterial
var _env_ref: Environment
var _moon_light_ref: DirectionalLight3D
var _ember_mesh: MultiMeshInstance3D
var _ember_data: Array[Dictionary] = []
var _player_offset_x: float = 0.0
var _earth0_offset_x: float = -DUAL_HALF_OFFSET


func _load_art_assets() -> void:
	var model_paths: Array[String] = [
		"res://assets/models/kiln.glb",
		"res://assets/models/clay_vault.glb",
		"res://assets/models/bio_leaf_dome.glb",
		"res://assets/models/sky_corridor.glb",
		"res://assets/models/segregation_wall.glb",
		"res://assets/models/earth0_tower.glb",
		"res://assets/models/earth0_block.glb",
		"res://assets/models/pine_cluster.glb",
		"res://assets/models/citizen_adult.glb",
		"res://assets/models/citizen_child.glb",
	]
	for p: String in model_paths:
		if ResourceLoader.exists(p):
			_glb_cache[p] = load(p)

	if ResourceLoader.exists("res://assets/shaders/stylized_snow_valley.gdshader"):
		_valley_shader = load("res://assets/shaders/stylized_snow_valley.gdshader") as Shader
	if ResourceLoader.exists("res://assets/shaders/thermal_ground_tile.gdshader"):
		_tile_shader = load("res://assets/shaders/thermal_ground_tile.gdshader") as Shader
	if ResourceLoader.exists("res://assets/shaders/bio_leaf_membrane.gdshader"):
		var sh: Shader = load("res://assets/shaders/bio_leaf_membrane.gdshader") as Shader
		if sh != null:
			_membrane_mat = ShaderMaterial.new()
			_membrane_mat.shader = sh
	if ResourceLoader.exists("res://assets/shaders/speculum_curtain.gdshader"):
		var csh: Shader = load("res://assets/shaders/speculum_curtain.gdshader") as Shader
		if csh != null:
			_curtain_mat = ShaderMaterial.new()
			_curtain_mat.shader = csh


func _instantiate_glb(rel_path: String) -> Node3D:
	if not _glb_cache.has(rel_path):
		return null
	var res: Variant = _glb_cache[rel_path]
	if res is PackedScene:
		var inst: Node = (res as PackedScene).instantiate()
		if inst is Node3D:
			return inst as Node3D
		if inst != null:
			inst.free()
	return null


func _enable_shadow_recursive(node: Node) -> void:
	if node is MeshInstance3D:
		(node as MeshInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	for ch: Node in node.get_children():
		_enable_shadow_recursive(ch)


func _ready() -> void:
	_load_art_assets()
	_build_environment_and_lights()
	_build_starfield()
	_build_valley_terrain()
	_build_snow_particles()
	_build_ember_particles()
	_build_hover_and_selection_helpers()

	_player_root = Node3D.new()
	_player_root.name = "PlayerSettlement"
	add_child(_player_root)

	_earth0_root = Node3D.new()
	_earth0_root.name = "Earth0Settlement"
	_earth0_root.visible = false
	add_child(_earth0_root)

	_speculum_anchors_root = Node3D.new()
	_speculum_anchors_root.name = "SpeculumAnchors"
	_speculum_anchors_root.visible = false
	add_child(_speculum_anchors_root)

	_build_speculum_curtain()
	_build_dual_labels()


func get_active_player_offset_x() -> float:
	if engine != null and engine.generation == 5:
		return 0.0 if speculum_mode == "wipe" else DUAL_HALF_OFFSET
	return 0.0


func _mat(key: String, col: Color, roughness: float = 0.85, metallic: float = 0.0, emission: Color = Color.BLACK, emission_energy: float = 0.0, alpha: float = 1.0) -> StandardMaterial3D:
	if _shared_mats.has(key):
		return _shared_mats[key] as StandardMaterial3D
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(col.r, col.g, col.b, alpha)
	m.roughness = roughness
	m.metallic = metallic
	if alpha < 0.99:
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	if emission_energy > 0.01:
		m.emission_enabled = true
		m.emission = emission
		m.emission_energy_multiplier = emission_energy
	_shared_mats[key] = m
	return m


func _build_environment_and_lights() -> void:
	_env_root = Node3D.new()
	_env_root.name = "EnvironmentRoot"
	add_child(_env_root)

	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color("050b1a")
	sky_mat.sky_horizon_color = Color("162640")
	sky_mat.ground_bottom_color = Color("090f1d")
	sky_mat.ground_horizon_color = Color("122038")
	sky_mat.sun_angle_max = 8.0
	_sky_mat_ref = sky_mat

	var sky := Sky.new()
	sky.sky_material = sky_mat

	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("43608c")
	env.ambient_light_energy = 0.42
	env.fog_enabled = true
	env.fog_light_color = Color("0f1b2e")
	env.fog_density = 0.015
	env.fog_sky_affect = 0.32
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.glow_enabled = true
	env.glow_intensity = 0.28
	env.glow_bloom = 0.09
	env.glow_hdr_threshold = 1.48
	_env_ref = env
	_base_ambient_color = env.ambient_light_color
	_base_fog_color = env.fog_light_color
	_base_ambient_energy = env.ambient_light_energy
	_base_fog_density = env.fog_density

	var we := WorldEnvironment.new()
	we.environment = env
	_env_root.add_child(we)

	# Crisp Nordic moonlight with soft real shadows
	var sun := DirectionalLight3D.new()
	sun.light_color = Color("b9d3ff")
	sun.light_energy = 0.88
	sun.shadow_enabled = true
	sun.rotation_degrees = Vector3(-52.0, 32.0, 0.0)
	_moon_light_ref = sun
	_base_moon_color = sun.light_color
	_env_root.add_child(sun)

	# Gentle warm rim bounce so shaded sides stay legible
	var fill := DirectionalLight3D.new()
	fill.light_color = Color("ffcb94")
	fill.light_energy = 0.22
	fill.shadow_enabled = false
	fill.rotation_degrees = Vector3(-28.0, -142.0, 0.0)
	_env_root.add_child(fill)


func _build_valley_terrain() -> void:
	# Wide 68×68 snow valley mesh with surrounding mountain ridge
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var size: float = 68.0
	var segs: int = 34
	var step: float = size / float(segs)
	var half: float = size * 0.5

	for gz: int in range(segs):
		for gx: int in range(segs):
			var x0: float = -half + float(gx) * step
			var z0: float = -half + float(gz) * step
			var x1: float = x0 + step
			var z1: float = z0 + step

			var p00 := Vector3(x0, _valley_height(x0, z0), z0)
			var p10 := Vector3(x1, _valley_height(x1, z0), z0)
			var p01 := Vector3(x0, _valley_height(x0, z1), z1)
			var p11 := Vector3(x1, _valley_height(x1, z1), z1)

			st.add_vertex(p00)
			st.add_vertex(p10)
			st.add_vertex(p11)
			st.add_vertex(p00)
			st.add_vertex(p11)
			st.add_vertex(p01)

	st.generate_normals()
	var terrain_mesh := st.commit()
	var terrain := MeshInstance3D.new()
	terrain.mesh = terrain_mesh
	if _valley_shader != null:
		var vmat := ShaderMaterial.new()
		vmat.shader = _valley_shader
		terrain.material_override = vmat
	else:
		terrain.material_override = _mat("valley_snow", Color("172336"), 0.94, 0.0)
	_env_root.add_child(terrain)

	# Frozen river curving across the valley behind the settlement
	var river := MeshInstance3D.new()
	var rmesh := BoxMesh.new()
	rmesh.size = Vector3(68.0, 0.06, 3.6)
	river.mesh = rmesh
	river.position = Vector3(0.0, -0.14, -12.5)
	river.rotation_degrees = Vector3(0.0, -6.0, 0.0)
	river.material_override = _mat("frozen_river", Color("4e7aa3"), 0.18, 0.35, Color("294f75"), 0.12)
	_env_root.add_child(river)

	# Surrounding pine forest ring framing the winter valley
	var rng := RandomNumberGenerator.new()
	rng.seed = 20261229
	for i: int in range(64):
		var angle: float = float(i) / 64.0 * TAU + rng.randf_range(-0.08, 0.08)
		var rad: float = rng.randf_range(13.5, 25.5)
		var tx: float = cos(angle) * rad
		var tz: float = sin(angle) * rad
		# Keep the Gen 5 Earth-0 area relatively open on the west flank
		if absf(tz) < 7.8 and tx < -2.0 and tx > -17.5:
			continue
		if absf(tz) < 7.8 and tx > 2.0 and tx < 17.5:
			continue
		var ty: float = _valley_height(tx, tz)
		var pine := _make_pine_prop(rng.randf_range(0.85, 1.55))
		pine.position = Vector3(tx, ty, tz)
		_env_root.add_child(pine)


func _valley_height(x: float, z: float) -> float:
	# Keep central playable flats completely level so grid & rays align cleanly
	var d_center: float = maxf(absf(x), absf(z))
	if d_center <= 8.2:
		return -0.05
	var t: float = clampf((d_center - 8.2) / 18.0, 0.0, 1.0)
	var ridge: float = t * t * 4.6
	var wave: float = (sin(x * 0.19) * cos(z * 0.17) + sin((x + z) * 0.11) * 0.5) * 0.9 * t
	# Keep Gen 5 left/right plateau level
	if absf(z) <= 7.8 and absf(x) <= 17.0:
		return -0.06
	return -0.05 + ridge + wave


func _build_snow_particles() -> void:
	_snow_mesh = MultiMeshInstance3D.new()
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.instance_count = 240
	var flake := SphereMesh.new()
	flake.radius = 0.042
	flake.height = 0.084
	flake.radial_segments = 6
	flake.rings = 4
	mm.mesh = flake
	_snow_mesh.multimesh = mm
	_snow_mesh.material_override = _mat("snow_flake", Color("e2e8f0"), 0.9, 0.0, Color("cbd5e1"), 0.4, 0.78)
	add_child(_snow_mesh)

	var rng := RandomNumberGenerator.new()
	rng.seed = 4821
	for i: int in range(mm.instance_count):
		_snow_data.append({
			"x": rng.randf_range(-19.0, 19.0),
			"y": rng.randf_range(0.4, 13.0),
			"z": rng.randf_range(-18.0, 18.0),
			"speed": rng.randf_range(1.4, 2.8),
		})


func _build_hover_and_selection_helpers() -> void:
	_hover_cursor = Node3D.new()
	_hover_cursor.visible = false
	add_child(_hover_cursor)

	var sq := MeshInstance3D.new()
	var sq_mesh := BoxMesh.new()
	sq_mesh.size = Vector3(0.96, 0.05, 0.96)
	sq.mesh = sq_mesh
	sq.position = Vector3(0.0, 0.03, 0.0)
	sq.material_override = _mat("hover_sq", Color("fde68a"), 0.5, 0.0, Color("fde68a"), 0.8, 0.36)
	_hover_cursor.add_child(sq)

	_hover_ghost = MeshInstance3D.new()
	var gm := BoxMesh.new()
	gm.size = Vector3(0.84, 0.72, 0.84)
	_hover_ghost.mesh = gm
	_hover_ghost.position = Vector3(0.0, 0.36, 0.0)
	_hover_ghost.material_override = _mat("hover_ghost", Color("fde68a"), 0.6, 0.0, Color("fde68a"), 0.4, 0.28)
	_hover_cursor.add_child(_hover_ghost)

	_hover_ring = MeshInstance3D.new()
	var torus := TorusMesh.new()
	torus.inner_radius = 0.94
	torus.outer_radius = 1.0
	_hover_ring.mesh = torus
	_hover_ring.position = Vector3(0.0, 0.06, 0.0)
	_hover_ring.scale = Vector3(1.0, 0.15, 1.0)
	_hover_ring.material_override = _mat("heat_ring", Color("fb923c"), 0.4, 0.0, Color("fb923c"), 1.2, 0.65)
	_hover_ring.visible = false
	_hover_cursor.add_child(_hover_ring)

	_selected_ring = MeshInstance3D.new()
	var s_torus := TorusMesh.new()
	s_torus.inner_radius = 0.34
	s_torus.outer_radius = 0.42
	_selected_ring.mesh = s_torus
	_selected_ring.scale = Vector3(1.0, 0.2, 1.0)
	_selected_ring.material_override = _mat("sel_ring", Color("fde047"), 0.3, 0.0, Color("fde047"), 1.4, 0.9)
	_selected_ring.visible = false
	add_child(_selected_ring)

	_selected_path_group = Node3D.new()
	add_child(_selected_path_group)
	for i: int in range(8):
		var dot := MeshInstance3D.new()
		var dm := SphereMesh.new()
		dm.radius = 0.065
		dm.height = 0.13
		dot.mesh = dm
		dot.material_override = _mat("path_dot", Color("5eead4"), 0.3, 0.0, Color("5eead4"), 1.1, 0.85)
		dot.visible = false
		_selected_path_group.add_child(dot)


func _build_starfield() -> void:
	var count: int = 240
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	var sm := SphereMesh.new()
	sm.radius = 0.14
	sm.height = 0.28
	sm.radial_segments = 6
	sm.rings = 3
	mm.mesh = sm
	mm.instance_count = count

	var rng := RandomNumberGenerator.new()
	rng.seed = 20261229
	for i: int in range(count):
		var in_band: bool = (i < 110)
		var sx: float = rng.randf_range(-42.0, 42.0)
		var sy: float = rng.randf_range(22.0, 38.0)
		var sz: float = rng.randf_range(-7.5, 7.5) if in_band else rng.randf_range(-42.0, 42.0)
		var s: float = rng.randf_range(0.55, 1.8) if in_band else rng.randf_range(0.4, 1.1)
		mm.set_instance_transform(i, Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * s), Vector3(sx, sy, sz)))
		var c: Color = Color("99f6e4") if (i % 5 == 0) else (Color("fde68a") if (i % 7 == 0) else Color("e0f2fe"))
		mm.set_instance_color(i, c)

	_starfield_mesh = MultiMeshInstance3D.new()
	_starfield_mesh.multimesh = mm
	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.vertex_color_use_as_albedo = true
	_starfield_mesh.material_override = mat
	_env_root.add_child(_starfield_mesh)


func _build_speculum_curtain() -> void:
	_speculum_curtain = Node3D.new()
	_speculum_curtain.name = "SpeculumCurtain"
	_speculum_curtain.visible = false
	add_child(_speculum_curtain)

	# 半透明古铜金竖直镜面光幕
	var plane := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = Vector3(0.06, 11.2, 16.4)
	plane.mesh = bm
	plane.position = Vector3(0.0, 5.2, 0.0)
	if _curtain_mat != null:
		plane.material_override = _curtain_mat
	else:
		var pmat := StandardMaterial3D.new()
		pmat.albedo_color = Color(0.85, 0.69, 0.40, 0.22)
		pmat.emission_enabled = true
		pmat.emission = Color("f5c56b")
		pmat.emission_energy_multiplier = 1.6
		pmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		pmat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		pmat.render_priority = 4
		plane.material_override = pmat
	_speculum_curtain.add_child(plane)

	# 前后发亮古铜金切刃立柱 + 底部导轨光带
	var rail_mat := _mat("curtain_rail", Color("fde68a"), 0.2, 0.8, Color("d9b166"), 1.6, 0.82)
	for z_off: float in [-8.2, 8.2]:
		var pillar := MeshInstance3D.new()
		var pm := CylinderMesh.new()
		pm.top_radius = 0.045
		pm.bottom_radius = 0.075
		pm.height = 10.6
		pillar.mesh = pm
		pillar.position = Vector3(0.0, 5.1, z_off)
		pillar.material_override = rail_mat
		_speculum_curtain.add_child(pillar)

	var floor_seam := MeshInstance3D.new()
	var fm := BoxMesh.new()
	fm.size = Vector3(0.16, 0.10, 16.6)
	floor_seam.mesh = fm
	floor_seam.position = Vector3(0.0, 0.06, 0.0)
	floor_seam.material_override = rail_mat
	_speculum_curtain.add_child(floor_seam)

	_speculum_stamp_label = Label3D.new()
	_speculum_stamp_label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	_speculum_stamp_label.no_depth_test = true
	_speculum_stamp_label.font_size = 34
	_speculum_stamp_label.pixel_size = 0.019
	_speculum_stamp_label.outline_size = 8
	_speculum_stamp_label.modulate = Color("fde68a")
	_speculum_stamp_label.position = Vector3(0.0, 6.9, 0.0)
	_speculum_curtain.add_child(_speculum_stamp_label)


func _build_dual_labels() -> void:
	_dual_label_left = Label3D.new()
	_dual_label_left.text = "◀ 0 号现实地球 · 玻璃钢现代单轨"
	_dual_label_left.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	_dual_label_left.no_depth_test = true
	_dual_label_left.font_size = 28
	_dual_label_left.pixel_size = 0.018
	_dual_label_left.modulate = Color("60a5fa")
	_dual_label_left.outline_size = 6
	_dual_label_left.position = Vector3(-DUAL_HALF_OFFSET, 5.9, 0.0)
	_dual_label_left.visible = false
	add_child(_dual_label_left)

	_dual_label_right = Label3D.new()
	_dual_label_right.text = "你的五代镜像城邦 ▶"
	_dual_label_right.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	_dual_label_right.no_depth_test = true
	_dual_label_right.font_size = 28
	_dual_label_right.pixel_size = 0.018
	_dual_label_right.modulate = Color("34d399")
	_dual_label_right.outline_size = 6
	_dual_label_right.position = Vector3(DUAL_HALF_OFFSET, 5.9, 0.0)
	_dual_label_right.visible = false
	add_child(_dual_label_right)


func _ensure_ground_grid(root: Node3D, meshes: Array, mats: Array, use_thermal_shader: bool = false) -> void:
	if not meshes.is_empty():
		return
	var tile_mesh := BoxMesh.new()
	tile_mesh.size = Vector3(0.96, 0.08, 0.96)
	for y: int in range(GRID_SIZE):
		var row_m: Array = []
		var row_mat: Array = []
		for x: int in range(GRID_SIZE):
			var mi := MeshInstance3D.new()
			mi.mesh = tile_mesh
			mi.position = OrbitCamera3D.grid_to_world(float(x), float(y), -0.02, 0.0)
			if use_thermal_shader and _tile_shader != null:
				var smat := ShaderMaterial.new()
				smat.shader = _tile_shader
				smat.set_shader_parameter("seed_offset", float(x * 7 + y * 13))
				mi.material_override = smat
				row_mat.append(smat)
			else:
				var mat := StandardMaterial3D.new()
				mat.roughness = 0.92
				mi.material_override = mat
				row_mat.append(mat)
			root.add_child(mi)
			row_m.append(mi)
		meshes.append(row_m)
		mats.append(row_mat)


func _process(delta: float) -> void:
	_time_sec += delta
	if engine == null:
		return

	var is_dual: bool = (engine.generation == 5)
	var is_lookup: bool = is_dual and (speculum_phase == "sky_lookup")
	var is_wipe: bool = is_dual and (not is_lookup) and (speculum_mode == "wipe")
	_player_offset_x = 0.0 if (not is_dual or is_wipe or is_lookup) else DUAL_HALF_OFFSET
	_earth0_offset_x = 0.0 if is_wipe else -DUAL_HALF_OFFSET
	_player_root.position.x = lerpf(_player_root.position.x, _player_offset_x, clampf(delta * 7.5, 0.0, 1.0))
	_earth0_root.position.x = lerpf(_earth0_root.position.x, _earth0_offset_x, clampf(delta * 7.5, 0.0, 1.0))

	if ui_font != null:
		_dual_label_left.font = ui_font
		_dual_label_right.font = ui_font
		_speculum_stamp_label.font = ui_font
		if _earth0_motto_label != null:
			_earth0_motto_label.font = ui_font

	_dual_label_left.visible = is_dual and not is_lookup
	_dual_label_right.visible = is_dual and not is_lookup
	_dual_label_left.position = Vector3(-5.8, 4.7, 0.0) if is_wipe else Vector3(-DUAL_HALF_OFFSET, 5.7, 0.0)
	_dual_label_right.position = Vector3(5.8, 4.7, 0.0) if is_wipe else Vector3(DUAL_HALF_OFFSET, 5.2, 0.0)
	_earth0_root.visible = is_dual and not is_lookup
	_speculum_curtain.visible = is_dual and not is_lookup
	_speculum_anchors_root.visible = is_dual and not is_lookup

	var curtain_x: float = lerpf(-7.1, 7.1, clampf(speculum_wipe_ratio, 0.0, 1.0)) if is_wipe else 0.0
	_speculum_curtain.position.x = lerpf(_speculum_curtain.position.x, curtain_x, clampf(delta * 10.0, 0.0, 1.0))
	if is_dual:
		var stamp_text: String = str(speculum_metrics.get("headline_stamp", "镜像对照 · 0 号地球"))
		var mode_col: Color = Color("34d399") if str(speculum_metrics.get("verdict_mode", "")) == "breakthrough" else (Color("5eead4") if str(speculum_metrics.get("verdict_mode", "")) == "austere_defiance" else Color("fb7185"))
		_speculum_stamp_label.text = stamp_text
		_speculum_stamp_label.modulate = mode_col
		_dual_label_right.modulate = mode_col
		if _earth0_motto_label != null:
			_earth0_motto_label.text = "「%s」" % engine.player_motto
		_sync_speculum_anchors()

	if is_dual and not _earth0_built and earth0_engine != null:
		_build_earth0_static()

	_sync_player_tiles()
	_sync_player_citizens()
	_apply_speculum_wipe_visibility(is_wipe, curtain_x)
	_sync_hover_cursor()
	_update_crisis_pulse(delta)
	_update_snow(delta)
	_update_embers(delta)


func apply_scenario_atmosphere(sc: Dictionary) -> void:
	scenario_id = str(sc.get("id", scenario_id))
	_scenario_tint = Color(str(sc.get("structure_tint_hex", "ffffff")))
	_scenario_metalness = clampf(float(sc.get("metalness_bias", 0.0)), -0.35, 0.90)
	_scenario_accent = Color(str(sc.get("accent_hex", "d9b166")))
	if _sky_mat_ref != null:
		_sky_mat_ref.sky_top_color = Color(str(sc.get("sky_top", "050b1a")))
		_sky_mat_ref.sky_horizon_color = Color(str(sc.get("sky_horizon", "162640")))
	if _env_ref != null:
		_base_fog_color = Color(str(sc.get("fog_color", "0f1b2e")))
		_base_ambient_color = Color(str(sc.get("ambient_color", "43608c")))
		_env_ref.fog_light_color = _base_fog_color
		_env_ref.ambient_light_color = _base_ambient_color
	if _moon_light_ref != null:
		_base_moon_color = Color(str(sc.get("moon_color", "b9d3ff")))
		_moon_light_ref.light_color = _base_moon_color
	_player_struct_sigs.clear()


func trigger_crisis_pulse(kind: String) -> void:
	_crisis_pulse_kind = kind
	match kind:
		"kiln_out", "frost_death":
			_crisis_pulse_dur = 1.55
		"ancient_demolish":
			_crisis_pulse_dur = 0.85
		"mutation_d":
			_crisis_pulse_dur = 1.85
		"auto_purge":
			_crisis_pulse_dur = 1.15
		"curtain_drop":
			_crisis_pulse_dur = 1.65
		_:
			_crisis_pulse_dur = 0.90
	_crisis_pulse_left = _crisis_pulse_dur


func _update_crisis_pulse(delta: float) -> void:
	if _env_ref == null or _moon_light_ref == null:
		return
	if _crisis_pulse_left <= 0.0:
		_env_ref.ambient_light_color = _base_ambient_color
		_env_ref.ambient_light_energy = _base_ambient_energy
		_env_ref.fog_light_color = _base_fog_color
		_env_ref.fog_density = _base_fog_density
		_moon_light_ref.light_color = _base_moon_color
		return

	_crisis_pulse_left = maxf(0.0, _crisis_pulse_left - delta)
	var ratio: float = _crisis_pulse_left / maxf(_crisis_pulse_dur, 0.001)
	var env_w: float = pow(ratio, 1.25) * minf(1.0, (1.0 - ratio) * 7.5 + 0.15)
	if _crisis_pulse_left <= 0.001:
		env_w = 0.0

	var target_amb: Color = _base_ambient_color
	var target_fog: Color = _base_fog_color
	var target_moon: Color = _base_moon_color
	var target_amb_e: float = _base_ambient_energy
	var target_fog_d: float = _base_fog_density

	match _crisis_pulse_kind:
		"kiln_out", "frost_death":
			target_amb = Color("1f3a5f")
			target_fog = Color("0c1d33")
			target_moon = Color("7dd3fc")
			target_amb_e = _base_ambient_energy * 0.45
			target_fog_d = _base_fog_density + 0.014
		"ancient_demolish":
			target_amb = Color("993d33")
			target_fog = Color("471e1a")
			target_moon = Color("fca5a5")
			target_amb_e = _base_ambient_energy * 1.18
			target_fog_d = _base_fog_density + 0.010
		"mutation_d":
			target_amb = Color("10b981")
			target_fog = Color("064e3b")
			target_moon = Color("6ee7b7")
			target_amb_e = _base_ambient_energy * 1.38
			target_fog_d = _base_fog_density + 0.006
		"auto_purge":
			target_amb = Color("cbd5e1")
			target_fog = Color("64748b")
			target_moon = Color("f8fafc")
			target_amb_e = _base_ambient_energy * 1.32
			target_fog_d = _base_fog_density + 0.011
		"curtain_drop":
			target_amb = _scenario_accent.lerp(Color("f5c56b"), 0.65)
			target_fog = Color("2b2316")
			target_moon = Color("fde68a")
			target_amb_e = _base_ambient_energy * 1.45
			target_fog_d = _base_fog_density + 0.005
		_:
			target_amb = _scenario_accent
			target_amb_e = _base_ambient_energy * 1.12

	_env_ref.ambient_light_color = _base_ambient_color.lerp(target_amb, env_w * 0.78)
	_env_ref.ambient_light_energy = lerpf(_base_ambient_energy, target_amb_e, env_w)
	_env_ref.fog_light_color = _base_fog_color.lerp(target_fog, env_w * 0.72)
	_env_ref.fog_density = lerpf(_base_fog_density, target_fog_d, env_w)
	_moon_light_ref.light_color = _base_moon_color.lerp(target_moon, env_w * 0.65)


func _apply_scenario_material_tint(node: Node, strength: float = 0.52) -> void:
	if node == null or strength <= 0.001:
		return
	var nname: String = node.name.to_lower()
	if (
		nname.contains("ember")
		or nname.contains("fire")
		or nname.contains("beacon")
		or nname.contains("membrane")
		or nname.contains("spore")
		or nname.contains("glow")
	):
		return
	if node is MeshInstance3D:
		var mi := node as MeshInstance3D
		if mi.material_override != null:
			if mi.material_override == _membrane_mat:
				return
			if mi.material_override is StandardMaterial3D:
				var src_ov := mi.material_override as StandardMaterial3D
				if not (src_ov.emission_enabled and src_ov.emission_energy_multiplier > 0.65):
					var dup_ov := _tint_standard_material(src_ov, strength)
					mi.material_override = dup_ov
		elif mi.mesh != null:
			var scnt: int = mi.mesh.get_surface_count()
			for s_idx: int in range(scnt):
				var smat: Material = mi.get_surface_override_material(s_idx)
				if smat == null:
					smat = mi.mesh.surface_get_material(s_idx)
				if smat == _membrane_mat:
					continue
				if smat is StandardMaterial3D:
					var src_m := smat as StandardMaterial3D
					if src_m.emission_enabled and src_m.emission_energy_multiplier > 0.65:
						continue
					mi.set_surface_override_material(s_idx, _tint_standard_material(src_m, strength))
	for ch: Node in node.get_children():
		_apply_scenario_material_tint(ch, strength)


func _tint_standard_material(src: StandardMaterial3D, strength: float) -> StandardMaterial3D:
	var cloned: StandardMaterial3D = src.duplicate() as StandardMaterial3D
	var orig: Color = cloned.albedo_color
	var soft_tint: Color = _scenario_tint.lerp(Color.WHITE, 0.22)
	var multiplied := Color(
		clampf(orig.r * soft_tint.r, 0.0, 1.0),
		clampf(orig.g * soft_tint.g, 0.0, 1.0),
		clampf(orig.b * soft_tint.b, 0.0, 1.0),
		orig.a
	)
	var blended: Color = orig.lerp(multiplied, strength * 0.75).lerp(_scenario_tint, strength * 0.22)
	blended.a = orig.a
	cloned.albedo_color = blended
	cloned.metallic = clampf(cloned.metallic + _scenario_metalness, 0.0, 0.95)
	cloned.roughness = clampf(cloned.roughness - _scenario_metalness * 0.35, 0.14, 0.98)
	return cloned


func _build_ember_particles() -> void:
	var count: int = 36
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	var sp := SphereMesh.new()
	sp.radius = 0.032
	sp.height = 0.064
	sp.radial_segments = 5
	sp.rings = 3
	mm.mesh = sp
	mm.instance_count = count
	_ember_mesh = MultiMeshInstance3D.new()
	_ember_mesh.multimesh = mm
	_ember_mesh.material_override = _mat("kiln_ember_pt", Color("fde047"), 0.2, 0.0, Color("fb923c"), 2.4)
	add_child(_ember_mesh)
	var rng := RandomNumberGenerator.new()
	rng.seed = 9182
	for i: int in range(count):
		_ember_data.append({
			"angle": rng.randf_range(0.0, TAU),
			"rad": rng.randf_range(0.06, 0.34),
			"y": rng.randf_range(1.1, 3.8),
			"speed": rng.randf_range(0.55, 1.25),
		})


func _update_embers(delta: float) -> void:
	if _ember_mesh == null or _ember_mesh.multimesh == null or engine == null:
		return
	var mm: MultiMesh = _ember_mesh.multimesh
	var lit_now: bool = engine.kiln_lit and (engine.generation < 5 or speculum_phase != "sky_lookup")
	_ember_mesh.visible = lit_now
	if not lit_now:
		return
	var kiln_wp: Vector3 = OrbitCamera3D.grid_to_world(6.0, 6.0, 0.0, _player_offset_x) + Vector3(0.14, 0.0, -0.10)
	for i: int in range(_ember_data.size()):
		var p: Dictionary = _ember_data[i]
		p["y"] = float(p["y"]) + float(p["speed"]) * delta
		p["angle"] = float(p["angle"]) + 1.4 * delta
		if float(p["y"]) > 3.9:
			p["y"] = 1.15
		var yy: float = float(p["y"])
		var fade_s: float = clampf(1.0 - (yy - 1.15) / 2.75, 0.15, 1.0)
		var r: float = float(p["rad"]) * (1.0 + (yy - 1.15) * 0.45)
		var pos := kiln_wp + Vector3(cos(float(p["angle"])) * r, yy, sin(float(p["angle"])) * r)
		mm.set_instance_transform(i, Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * fade_s), pos))


func _sync_player_tiles() -> void:
	_ensure_ground_grid(_player_root, _player_ground_meshes, _player_ground_mats, true)

	for y: int in range(GRID_SIZE):
		for x: int in range(GRID_SIZE):
			var tile: Dictionary = engine.tiles[y][x]
			var temp: float = float(tile["temperature"])
			var kind: String = str(tile["kind"])
			var ancient: bool = bool(tile.get("ancient", false))
			var lit: bool = bool(tile.get("lit", engine.kiln_lit))
			var dormant: bool = bool(tile.get("dormant", false))

			# Thermal snow color via GL Compatibility Shader (or StandardMaterial3D fallback)
			var t_norm: float = clampf((temp + 24.0) / 44.0, 0.0, 1.0)
			var raw_mat: Material = _player_ground_mats[y][x]
			if raw_mat is ShaderMaterial:
				var smat := raw_mat as ShaderMaterial
				var mode: int = 0
				var pulse: float = 0.0
				if kind == "lime_washed":
					mode = 1
				elif kind == "clay_pit":
					mode = 2
				elif kind == "rot_spore":
					mode = 3
					pulse = 0.0 if dormant else 1.0
				elif kind == "moss_patch" and engine.moss_unlocked_mutation_d:
					mode = 4
					pulse = 1.0
				smat.set_shader_parameter("temp_norm", t_norm)
				smat.set_shader_parameter("tile_mode", mode)
				smat.set_shader_parameter("pulse_strength", pulse)
			else:
				var ground_mat := raw_mat as StandardMaterial3D
				var col: Color
				if kind == "lime_washed":
					col = Color("d8dee6")
				elif kind == "clay_pit":
					col = Color("5e3d28")
				elif kind == "rot_spore":
					col = Color("45364a") if dormant else Color("4a205c")
				elif t_norm > 0.52:
					col = Color("5e4535").lerp(Color("8f5f3c"), (t_norm - 0.52) / 0.48)
				else:
					col = Color("1b2a42").lerp(Color("344966"), t_norm / 0.52)
				ground_mat.albedo_color = col
				if kind == "rot_spore" and not dormant:
					ground_mat.emission_enabled = true
					ground_mat.emission = Color("a855f7")
					ground_mat.emission_energy_multiplier = 0.25 + sin(_time_sec * 3.5 + float(x)) * 0.14
				elif kind == "moss_patch" and engine.moss_unlocked_mutation_d:
					ground_mat.emission_enabled = true
					ground_mat.emission = Color("34d399")
					ground_mat.emission_energy_multiplier = 0.42 + sin(_time_sec * 3.0 + float(x + y)) * 0.16
				else:
					ground_mat.emission_enabled = false

			# Rebuild 3D structure only when tile state signature changes
			var key: String = "%d_%d" % [x, y]
			var sig: String = "%s_%s_%s_%s_%s" % [kind, str(ancient), str(lit), str(dormant), str(engine.moss_unlocked_mutation_d)]
			if _player_struct_sigs.get(key, "") != sig:
				_player_struct_sigs[key] = sig
				if _player_struct_nodes.has(key):
					var old_node: Node = _player_struct_nodes[key]
					old_node.queue_free()
					_player_struct_nodes.erase(key)
				var built: Node3D = _build_structure_3d(tile, engine.moss_unlocked_mutation_d)
				if built != null:
					built.position = OrbitCamera3D.grid_to_world(float(x), float(y), 0.0, 0.0)
					var target_scale: Vector3 = built.scale
					_player_root.add_child(built)
					_player_struct_nodes[key] = built
					if is_inside_tree() and _time_sec > 0.35 and (kind == "clay_vault" or kind == "kiln" or kind == "bio_leaf_dome" or kind == "sky_corridor" or kind == "segregation_wall"):
						built.scale = target_scale * Vector3(0.35, 0.12, 0.35)
						var tw := create_tween()
						tw.set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
						tw.tween_property(built, "scale", target_scale, 0.28)
			elif kind == "kiln" and lit and _player_struct_nodes.has(key):
				var kn: Node3D = _player_struct_nodes[key]
				var light: OmniLight3D = kn.get_node_or_null("FireLight")
				if light != null:
					light.light_energy = 3.1 + sin(_time_sec * 7.5 + float(x)) * 0.42
			elif kind == "a_prime_stake" and _player_struct_nodes.has(key):
				var sn: Node3D = _player_struct_nodes[key]
				var beacon: MeshInstance3D = sn.get_node_or_null("Beacon")
				if beacon != null:
					var bmat: StandardMaterial3D = beacon.material_override
					bmat.emission_energy_multiplier = 2.2 if sin(_time_sec * 6.0) > 0.0 else 0.35


func _build_earth0_static() -> void:
	_earth0_built = true
	_earth0_root.position.x = _earth0_offset_x
	_ensure_ground_grid(_earth0_root, _earth0_ground_meshes, _earth0_ground_mats)

	var rng := RandomNumberGenerator.new()
	rng.seed = 20260001
	var glass_mat := _mat("e0_glass_tower", Color("1e3a5f"), 0.14, 0.85, Color("38bdf8"), 0.35)
	var win_mat := _mat("e0_window_led", Color("dbeafe"), 0.2, 0.1, Color("93c5fd"), 1.65)
	var dark_wall_mat := _mat("e0_obsidian_wall", Color("0f172a"), 0.45, 0.65)
	var red_beacon_mat := _mat("e0_red_beacon", Color("ef4444"), 0.3, 0.0, Color("ef4444"), 2.4)
	var led_line_mat := _mat("e0_led_grid", Color("38bdf8"), 0.2, 0.0, Color("38bdf8"), 1.2)

	for y: int in range(GRID_SIZE):
		for x: int in range(GRID_SIZE):
			var tile: Dictionary = earth0_engine.tiles[y][x]
			var kind: String = str(tile["kind"])
			var mat: StandardMaterial3D = _earth0_ground_mats[y][x]
			var is_road: bool = (x == 6 or x == 7 or y == 6 or y == 7)
			if is_road:
				mat.albedo_color = Color("0b1220")
				mat.emission_enabled = true
				mat.emission = Color("0ea5e9")
				mat.emission_energy_multiplier = 0.22
			elif kind == "lime_washed":
				mat.albedo_color = Color("1f2c3f")
				mat.roughness = 0.48
			else:
				mat.albedo_color = Color("121d2f")

			var key: String = "%d_%d" % [x, y]
			var wp: Vector3 = OrbitCamera3D.grid_to_world(float(x), float(y), 0.0, 0.0)
			if kind == "a_prime_tower" or (x == 6 and y == 6):
				var tnode: Node3D = _instantiate_glb("res://assets/models/earth0_tower.glb")
				if tnode != null:
					tnode.position = wp
					var sc: float = 1.18 if (x == 6 and y == 6) else rng.randf_range(0.76, 1.04)
					tnode.scale = Vector3(sc, sc * rng.randf_range(0.95, 1.16), sc)
					_enable_shadow_recursive(tnode)
					_earth0_root.add_child(tnode)
					_earth0_struct_nodes[key] = tnode
				else:
					var tfallback := Node3D.new()
					tfallback.position = wp
					var h: float = 4.6 if (x == 6 and y == 6) else rng.randf_range(2.6, 4.1)
					var core := MeshInstance3D.new()
					var cm := BoxMesh.new()
					cm.size = Vector3(0.76, h, 0.76)
					core.mesh = cm
					core.position = Vector3(0.0, h * 0.5, 0.0)
					core.material_override = glass_mat
					tfallback.add_child(core)
					_earth0_root.add_child(tfallback)
					_earth0_struct_nodes[key] = tfallback
			elif kind == "segregation_wall":
				var wnode: Node3D = _instantiate_glb("res://assets/models/segregation_wall.glb")
				if wnode != null:
					wnode.position = wp
					wnode.scale = Vector3(1.0, 0.88, 1.0)
					var st_node: Node = wnode.find_child("WallStripe", true, false)
					if st_node is MeshInstance3D:
						(st_node as MeshInstance3D).material_override = led_line_mat
					_earth0_root.add_child(wnode)
					_earth0_struct_nodes[key] = wnode
				else:
					var wf := Node3D.new()
					wf.position = wp
					var wm := MeshInstance3D.new()
					var wbox := BoxMesh.new()
					wbox.size = Vector3(0.96, 1.35, 0.96)
					wm.mesh = wbox
					wm.position = Vector3(0.0, 0.67, 0.0)
					wm.material_override = dark_wall_mat
					wf.add_child(wm)
					_earth0_root.add_child(wf)
					_earth0_struct_nodes[key] = wf
			elif kind == "clay_vault":
				var bnode: Node3D = _instantiate_glb("res://assets/models/earth0_block.glb")
				if bnode != null:
					bnode.position = wp
					bnode.scale = Vector3(1.0, rng.randf_range(0.85, 1.32), 1.0)
					bnode.rotation_degrees.y = float(rng.randi_range(0, 3) * 90)
					_enable_shadow_recursive(bnode)
					_earth0_root.add_child(bnode)
					_earth0_struct_nodes[key] = bnode
				else:
					var bf := Node3D.new()
					bf.position = wp
					var block := MeshInstance3D.new()
					var bbox := BoxMesh.new()
					bbox.size = Vector3(0.72, 1.6, 0.72)
					block.mesh = bbox
					block.position = Vector3(0.0, 0.8, 0.0)
					block.material_override = _mat("e0_steel_mid", Color("263449"), 0.28, 0.72)
					bf.add_child(block)
					_earth0_root.add_child(bf)
					_earth0_struct_nodes[key] = bf

	# 冷白现代都市顶光，与玩家城邦暖光/叶膜绿光形成强烈冷暖撕裂
	var cold_light := OmniLight3D.new()
	cold_light.light_color = Color("93c5fd")
	cold_light.light_energy = 5.2
	cold_light.omni_range = 19.0
	cold_light.position = Vector3(0.0, 6.2, 2.5)
	_earth0_root.add_child(cold_light)

	# 0 号现实地球城门标语：直接刻上玩家第一代保命口头禅
	_earth0_motto_label = Label3D.new()
	_earth0_motto_label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	_earth0_motto_label.no_depth_test = true
	_earth0_motto_label.font_size = 24
	_earth0_motto_label.pixel_size = 0.014
	_earth0_motto_label.modulate = Color("93c5fd")
	_earth0_motto_label.outline_size = 5
	_earth0_motto_label.position = Vector3(0.0, 2.25, 4.4)
	_earth0_motto_label.text = "「%s」" % (engine.player_motto if engine != null else "先活过今晚再说")
	_earth0_root.add_child(_earth0_motto_label)


func _sync_speculum_anchors() -> void:
	var anchors: Array = speculum_metrics.get("anchor_diffs", [])
	var sig: String = str(anchors.size()) + "_" + str(speculum_mode) + "_" + str(engine.leaf_dome_count)
	if _speculum_anchor_sig == sig:
		return
	_speculum_anchor_sig = sig
	for ch: Node in _speculum_anchors_root.get_children():
		ch.queue_free()
	var off_x: float = 0.0 if speculum_mode == "wipe" else DUAL_HALF_OFFSET
	var heights: Array[float] = [3.0, 4.35, 3.65]
	var idx: int = 0
	for a: Dictionary in anchors:
		var pos: Vector2i = a.get("pos", Vector2i(6, 6))
		var col := Color(str(a.get("accent_hex", "fde68a")))
		var wp: Vector3 = OrbitCamera3D.grid_to_world(float(pos.x), float(pos.y), 0.0, off_x)
		var bh: float = heights[idx % heights.size()]
		idx += 1
		var beam := MeshInstance3D.new()
		var cyl := CylinderMesh.new()
		cyl.top_radius = 0.025
		cyl.bottom_radius = 0.055
		cyl.height = bh
		beam.mesh = cyl
		beam.position = wp + Vector3(0.0, bh * 0.5, 0.0)
		beam.material_override = _mat("anchor_beam_%s" % str(a.get("accent_hex", "fde68a")), col, 0.2, 0.0, col, 2.0, 0.68)
		_speculum_anchors_root.add_child(beam)

		var lbl := Label3D.new()
		lbl.text = "%s\n%s" % [str(a.get("title", "")), str(a.get("player_fate", "")).left(14)]
		lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		lbl.no_depth_test = true
		lbl.font_size = 16
		lbl.pixel_size = 0.0105
		lbl.modulate = col
		lbl.outline_size = 4
		if ui_font != null:
			lbl.font = ui_font
		lbl.position = wp + Vector3(0.0, bh + 0.42, 0.0)
		_speculum_anchors_root.add_child(lbl)


func _apply_speculum_wipe_visibility(is_wipe: bool, curtain_x: float) -> void:
	var half: float = (float(GRID_SIZE) - 1.0) * 0.5
	for y: int in range(GRID_SIZE):
		for x: int in range(GRID_SIZE):
			var wx: float = float(x) - half
			var show_player: bool = (not is_wipe) or (wx >= curtain_x)
			var show_earth0: bool = (not is_wipe) or (wx < curtain_x)
			if y < _player_ground_meshes.size() and x < (_player_ground_meshes[y] as Array).size():
				(_player_ground_meshes[y][x] as Node3D).visible = show_player
			var key: String = "%d_%d" % [x, y]
			if _player_struct_nodes.has(key):
				(_player_struct_nodes[key] as Node3D).visible = show_player
			if _earth0_built:
				if y < _earth0_ground_meshes.size() and x < (_earth0_ground_meshes[y] as Array).size():
					(_earth0_ground_meshes[y][x] as Node3D).visible = show_earth0
				if _earth0_struct_nodes.has(key):
					(_earth0_struct_nodes[key] as Node3D).visible = show_earth0
	if _earth0_motto_label != null:
		_earth0_motto_label.visible = (not is_wipe) or (curtain_x > -4.5)
	for cid: String in _player_citizen_nodes.keys():
		var cnode: Node3D = _player_citizen_nodes[cid]
		cnode.visible = (not is_wipe) or (cnode.position.x >= curtain_x)


func _build_structure_3d(tile: Dictionary, mutation_d: bool) -> Node3D:
	var kind: String = str(tile["kind"])
	var ancient: bool = bool(tile.get("ancient", false))
	var lit: bool = bool(tile.get("lit", engine.kiln_lit if engine != null else true))
	var dormant: bool = bool(tile.get("dormant", false))

	if kind == "snow" or kind == "lime_washed":
		return null

	var root := Node3D.new()

	match kind:
		"forest":
			var cluster: Node3D = _instantiate_glb("res://assets/models/pine_cluster.glb")
			if cluster != null:
				cluster.rotation_degrees.y = float((int(tile.get("x", 0)) * 73 + int(tile.get("y", 0)) * 37) % 360)
				_enable_shadow_recursive(cluster)
				root.add_child(cluster)
			else:
				var p1 := _make_pine_prop(0.92)
				p1.position = Vector3(-0.18, 0.0, -0.14)
				var p2 := _make_pine_prop(0.68)
				p2.position = Vector3(0.22, 0.0, 0.16)
				root.add_child(p1)
				root.add_child(p2)
		"clay_pit":
			var rim := MeshInstance3D.new()
			var rmesh := BoxMesh.new()
			rmesh.size = Vector3(0.84, 0.1, 0.84)
			rim.mesh = rmesh
			rim.position = Vector3(0.0, 0.02, 0.0)
			rim.material_override = _mat("clay_rim", Color("6b422a"), 0.96)
			root.add_child(rim)
			var puddle := MeshInstance3D.new()
			var pmesh := CylinderMesh.new()
			pmesh.top_radius = 0.25
			pmesh.bottom_radius = 0.25
			pmesh.height = 0.04
			puddle.mesh = pmesh
			puddle.position = Vector3(0.0, 0.06, 0.0)
			puddle.material_override = _mat("clay_water", Color("5ba1c9"), 0.15, 0.3, Color.BLACK, 0.0, 0.72)
			root.add_child(puddle)
		"kiln":
			var kglb: Node3D = _instantiate_glb("res://assets/models/kiln.glb")
			if kglb != null:
				_enable_shadow_recursive(kglb)
				if not lit:
					var ember_n: Node = kglb.find_child("KilnEmber", true, false)
					if ember_n is Node3D:
						(ember_n as Node3D).visible = false
				root.add_child(kglb)
			else:
				var base := MeshInstance3D.new()
				var bm := CylinderMesh.new()
				bm.top_radius = 0.36
				bm.bottom_radius = 0.45
				bm.height = 0.62
				base.mesh = bm
				base.position = Vector3(0.0, 0.31, 0.0)
				base.material_override = _mat(
					"kiln_body_%s_%s" % [str(ancient), str(lit)],
					Color("4d4f57") if not lit else (Color("8c4d32") if ancient else Color("c96030")),
					0.88
				)
				base.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				root.add_child(base)

			_apply_scenario_material_tint(root, 0.56)

			if lit:
				var light := OmniLight3D.new()
				light.name = "FireLight"
				light.light_color = Color("ff9438")
				light.light_energy = 3.2
				light.omni_range = 7.6
				light.position = Vector3(0.0, 1.05, 0.30)
				root.add_child(light)
		"clay_vault":
			var vglb: Node3D = _instantiate_glb("res://assets/models/clay_vault.glb")
			if vglb != null:
				vglb.scale = Vector3(1.0, 1.16 if ancient else 0.96, 1.0)
				_enable_shadow_recursive(vglb)
				root.add_child(vglb)
			else:
				var h: float = 0.98 if ancient else 0.82
				var body := MeshInstance3D.new()
				var bm2 := BoxMesh.new()
				bm2.size = Vector3(0.88, h, 0.88)
				body.mesh = bm2
				body.position = Vector3(0.0, h * 0.5, 0.0)
				body.material_override = _mat("vault_%s" % str(ancient), Color("664638") if ancient else Color("9e5b3c"), 0.92)
				root.add_child(body)
			_apply_scenario_material_tint(root, 0.62)
		"sky_corridor":
			var cglb: Node3D = _instantiate_glb("res://assets/models/sky_corridor.glb")
			if cglb != null:
				_enable_shadow_recursive(cglb)
				root.add_child(cglb)
			else:
				for ox: float in [-0.36, 0.36]:
					for oz: float in [-0.36, 0.36]:
						var pillar := MeshInstance3D.new()
						var pm := CylinderMesh.new()
						pm.top_radius = 0.045
						pm.bottom_radius = 0.055
						pm.height = 0.72
						pillar.mesh = pm
						pillar.position = Vector3(ox, 0.36, oz)
						pillar.material_override = _mat("corr_pillar", Color("e2e8f0"), 0.5)
						root.add_child(pillar)
			_apply_scenario_material_tint(root, 0.50)
			var cl := OmniLight3D.new()
			cl.light_color = Color("fde68a")
			cl.light_energy = 1.0
			cl.omni_range = 3.2
			cl.position = Vector3(0.0, 0.6, 0.0)
			root.add_child(cl)
		"segregation_wall":
			var wglb: Node3D = _instantiate_glb("res://assets/models/segregation_wall.glb")
			if wglb != null:
				_enable_shadow_recursive(wglb)
				root.add_child(wglb)
			else:
				var wall := MeshInstance3D.new()
				var wm := BoxMesh.new()
				wm.size = Vector3(0.92, 1.55, 0.92)
				wall.mesh = wm
				wall.position = Vector3(0.0, 0.775, 0.0)
				wall.material_override = _mat("seg_wall", Color("1e293b"), 0.78, 0.25)
				root.add_child(wall)
			_apply_scenario_material_tint(root, 0.64)
		"moss_patch":
			for i: int in range(5):
				var blob := MeshInstance3D.new()
				var blm := SphereMesh.new()
				blm.radius = 0.12 + float(i % 2) * 0.05
				blm.height = 0.12
				blob.mesh = blm
				var ang: float = float(i) * 1.26
				blob.position = Vector3(cos(ang) * 0.2, 0.04, sin(ang) * 0.2)
				blob.material_override = _mat(
					"moss_%s" % str(mutation_d),
					Color("34d399") if mutation_d else Color("2c5c3e"),
					0.75,
					0.0,
					Color("34d399"),
					1.4 if mutation_d else 0.0
				)
				root.add_child(blob)
			if mutation_d:
				var gl := OmniLight3D.new()
				gl.light_color = Color("34d399")
				gl.light_energy = 1.5
				gl.omni_range = 3.2
				gl.position = Vector3(0.0, 0.65, 0.0)
				root.add_child(gl)
		"bio_leaf_dome":
			var dglb: Node3D = _instantiate_glb("res://assets/models/bio_leaf_dome.glb")
			if dglb != null:
				_enable_shadow_recursive(dglb)
				if _membrane_mat != null:
					var shell_n: Node = dglb.find_child("MembraneShell", true, false)
					if shell_n is MeshInstance3D:
						(shell_n as MeshInstance3D).material_override = _membrane_mat
				root.add_child(dglb)
			else:
				var dome := MeshInstance3D.new()
				var dm := SphereMesh.new()
				dm.radius = 0.44
				dm.height = 0.88
				dm.is_hemisphere = true
				dome.mesh = dm
				dome.position = Vector3(0.0, 0.02, 0.0)
				dome.material_override = _membrane_mat if _membrane_mat != null else _mat("bio_dome", Color("34d399"), 0.25, 0.0, Color("10b981"), 1.3, 0.68)
				root.add_child(dome)
			_apply_scenario_material_tint(root, 0.36)
			var bl := OmniLight3D.new()
			bl.light_color = Color("34d399")
			bl.light_energy = 2.6
			bl.omni_range = 5.2
			bl.position = Vector3(0.0, 0.78, 0.0)
			root.add_child(bl)
		"rot_spore":
			for i: int in range(4):
				var sp := MeshInstance3D.new()
				var sm2 := SphereMesh.new()
				sm2.radius = 0.13 + float(i % 2) * 0.05
				sm2.height = 0.22
				sp.mesh = sm2
				var a2: float = float(i) * 1.57
				sp.position = Vector3(cos(a2) * 0.22, 0.08, sin(a2) * 0.22)
				sp.material_override = _mat(
					"rot_%s" % str(dormant),
					Color("64748b") if dormant else Color("a855f7"),
					0.6,
					0.0,
					Color("a855f7"),
					0.0 if dormant else 1.2
				)
				root.add_child(sp)
		"a_prime_stake":
			var pole := MeshInstance3D.new()
			var plm := CylinderMesh.new()
			plm.top_radius = 0.05
			plm.bottom_radius = 0.06
			plm.height = 1.4
			pole.mesh = plm
			pole.position = Vector3(0.0, 0.7, 0.0)
			pole.material_override = _mat("stake_pole", Color("fb7185"), 0.4, 0.3)
			root.add_child(pole)
			var beacon := MeshInstance3D.new()
			beacon.name = "Beacon"
			var bkm := SphereMesh.new()
			bkm.radius = 0.18
			bkm.height = 0.36
			beacon.mesh = bkm
			beacon.position = Vector3(0.0, 1.45, 0.0)
			beacon.material_override = _mat("stake_beacon", Color("fde047"), 0.2, 0.0, Color("fb7185"), 2.0)
			root.add_child(beacon)
		"a_prime_tower":
			var apglb: Node3D = _instantiate_glb("res://assets/models/earth0_tower.glb")
			if apglb != null:
				apglb.scale = Vector3(0.86, 0.72, 0.86)
				_enable_shadow_recursive(apglb)
				root.add_child(apglb)
			else:
				var tower := MeshInstance3D.new()
				var tm := BoxMesh.new()
				tm.size = Vector3(0.76, 2.35, 0.76)
				tower.mesh = tm
				tower.position = Vector3(0.0, 1.175, 0.0)
				tower.material_override = _mat("ap_tower", Color("0284c7"), 0.18, 0.65, Color("38bdf8"), 0.35)
				tower.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				root.add_child(tower)
			_apply_scenario_material_tint(root, 0.42)
		_:
			return null

	return root


func _make_pine_prop(scale_f: float) -> Node3D:
	var pglb: Node3D = _instantiate_glb("res://assets/models/pine_cluster.glb")
	if pglb != null:
		pglb.scale = Vector3.ONE * scale_f
		pglb.rotation_degrees.y = fmod(scale_f * 540.0, 360.0)
		_enable_shadow_recursive(pglb)
		return pglb
	var n := Node3D.new()
	var trunk := MeshInstance3D.new()
	var trm := CylinderMesh.new()
	trm.top_radius = 0.06
	trm.bottom_radius = 0.09
	trm.height = 0.42
	trunk.mesh = trm
	trunk.position = Vector3(0.0, 0.21, 0.0)
	trunk.material_override = _mat("pine_trunk", Color("4a3222"), 0.95)
	n.add_child(trunk)

	var c1 := MeshInstance3D.new()
	var cm1 := CylinderMesh.new()
	cm1.top_radius = 0.0
	cm1.bottom_radius = 0.34
	cm1.height = 0.75
	c1.mesh = cm1
	c1.position = Vector3(0.0, 0.62, 0.0)
	c1.material_override = _mat("pine_leaf1", Color("154236"), 0.9)
	c1.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	n.add_child(c1)

	var cap := MeshInstance3D.new()
	var cpm := CylinderMesh.new()
	cpm.top_radius = 0.0
	cpm.bottom_radius = 0.21
	cpm.height = 0.42
	cap.mesh = cpm
	cap.position = Vector3(0.0, 0.98, 0.0)
	cap.material_override = _mat("pine_snow", Color("cbd5e1"), 0.92)
	n.add_child(cap)

	n.scale = Vector3.ONE * scale_f
	return n


func _sync_player_citizens() -> void:
	var alive_ids: Dictionary = {}
	var selected_node_pos := Vector3.ZERO
	var selected_target_pos := Vector3.ZERO
	var has_selected: bool = false

	for c: Dictionary in engine.citizens:
		var cid: String = str(c["id"])
		alive_ids[cid] = true
		if not _player_citizen_nodes.has(cid):
			var cnode := _create_citizen_3d(c)
			_player_root.add_child(cnode)
			_player_citizen_nodes[cid] = cnode

		var root: Node3D = _player_citizen_nodes[cid]
		var gx: float = float(c["x"])
		var gy: float = float(c["y"])
		var phase: float = float(c["walk_phase"])
		var downed: bool = bool(c.get("downed", false))
		var frost: bool = bool(c.get("frostbitten", false))
		var protest: bool = bool(c.get("protesting", false))
		var carry: String = str(c.get("carry", "none"))
		var is_child: bool = bool(c.get("is_child", false))

		var bob: float = 0.0 if downed else absf(sin(phase)) * 0.08
		var shiver_x: float = sin(_time_sec * 32.0 + gx * 5.0) * 0.04 if (frost and not downed) else 0.0
		root.position = OrbitCamera3D.grid_to_world(gx, gy, bob, 0.0) + Vector3(shiver_x, 0.0, 0.0)

		var body_pivot: Node3D = root.get_node("BodyPivot")
		var s_f: float = 0.74 if is_child else 1.0
		body_pivot.scale = Vector3.ONE * s_f
		body_pivot.rotation_degrees = Vector3(0.0, 0.0, 90.0) if downed else Vector3.ZERO

		var wood_prop: Node3D = body_pivot.get_node("WoodProp")
		var clay_prop: Node3D = body_pivot.get_node("ClayProp")
		var protest_prop: Node3D = body_pivot.get_node("ProtestProp")
		wood_prop.visible = (carry == "wood" and not downed)
		clay_prop.visible = (carry == "clay" and not downed)
		protest_prop.visible = (protest and not downed)

		var frost_ring: MeshInstance3D = root.get_node("FrostRing")
		frost_ring.visible = frost or downed

		# Clean smart Label3D visibility: avoid text soup at overview distances!
		var badge_info: Dictionary = engine.get_citizen_action_badge(c)
		var action_lbl: Label3D = root.get_node("ActionLabel")
		var bubble_lbl: Label3D = root.get_node("BubbleLabel")
		var btxt: String = str(c.get("bubble_text", ""))
		var is_speaking: bool = (not btxt.is_empty() and engine.total_elapsed_sec < float(c.get("bubble_until_sec", 0.0)))
		var cam_node: Camera3D = get_viewport().get_camera_3d()
		var cam_dist: float = cam_node.global_position.distance_to(root.global_position) if cam_node != null else 16.0
		# 彻底消灭近景文字汤：仅选中、说话、冻伤、倒地或抗议时才显示头顶签！
		var show_action: bool = (
			engine.generation < 5
			and (
				cid == selected_citizen_id
				or is_speaking
				or frost
				or downed
				or protest
			)
		)
		if ui_font != null:
			action_lbl.font = ui_font
		action_lbl.visible = show_action
		action_lbl.text = "%s · %s" % [str(c["name"]), str(badge_info["label"])]
		action_lbl.modulate = badge_info["color"]

		if is_speaking and engine.generation < 5:
			if ui_font != null:
				bubble_lbl.font = ui_font
			bubble_lbl.text = "「%s」" % btxt
			bubble_lbl.visible = true
		else:
			bubble_lbl.visible = false

		if cid == selected_citizen_id:
			has_selected = true
			selected_node_pos = root.global_position
			selected_target_pos = OrbitCamera3D.grid_to_world(float(c["target_x"]), float(c["target_y"]), 0.08, _player_offset_x)

	# Clean up removed citizens (e.g., on rewind)
	var to_remove: Array[String] = []
	for cid_key: String in _player_citizen_nodes.keys():
		if not alive_ids.has(cid_key):
			to_remove.append(cid_key)
	for cid_key: String in to_remove:
		(_player_citizen_nodes[cid_key] as Node).queue_free()
		_player_citizen_nodes.erase(cid_key)

	# Update golden selection ring + destination path dots
	_selected_ring.visible = has_selected
	if has_selected:
		_selected_ring.global_position = Vector3(selected_node_pos.x, 0.06, selected_node_pos.z)
		var dist: float = Vector2(selected_node_pos.x - selected_target_pos.x, selected_node_pos.z - selected_target_pos.z).length()
		for i: int in range(_selected_path_group.get_child_count()):
			var dot: MeshInstance3D = _selected_path_group.get_child(i)
			if dist > 0.35:
				var t: float = float(i + 1) / float(_selected_path_group.get_child_count() + 1)
				dot.global_position = selected_node_pos.lerp(selected_target_pos, t) + Vector3(0.0, 0.14, 0.0)
				dot.visible = true
			else:
				dot.visible = false
	else:
		for i: int in range(_selected_path_group.get_child_count()):
			(_selected_path_group.get_child(i) as MeshInstance3D).visible = false


func _create_citizen_3d(c: Dictionary) -> Node3D:
	var root := Node3D.new()
	var pivot := Node3D.new()
	pivot.name = "BodyPivot"
	root.add_child(pivot)

	var raw_col: Variant = c["robe_color"]
	var robe_col: Color = raw_col if raw_col is Color else Color(str(raw_col))
	var is_child: bool = bool(c.get("is_child", false))
	var cglb: Node3D = _instantiate_glb("res://assets/models/citizen_child.glb" if is_child else "res://assets/models/citizen_adult.glb")
	if cglb != null:
		var cloak_node: Node = cglb.find_child("CloakMesh", true, false)
		if cloak_node is MeshInstance3D:
			var c_mi := cloak_node as MeshInstance3D
			var robe_mat := _mat("robe_%s" % robe_col.to_html(false), robe_col, 0.85)
			c_mi.material_override = robe_mat
		_enable_shadow_recursive(cglb)
		pivot.add_child(cglb)
	else:
		var torso := MeshInstance3D.new()
		var tmesh := CapsuleMesh.new()
		tmesh.radius = 0.16
		tmesh.height = 0.56
		torso.mesh = tmesh
		torso.position = Vector3(0.0, 0.32, 0.0)
		torso.material_override = _mat("robe_%s" % robe_col.to_html(false), robe_col, 0.85)
		torso.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		pivot.add_child(torso)

		var head := MeshInstance3D.new()
		var hmesh := SphereMesh.new()
		hmesh.radius = 0.13
		hmesh.height = 0.26
		head.mesh = hmesh
		head.position = Vector3(0.0, 0.68, 0.0)
		head.material_override = _mat("skin", Color("f4d0ae"), 0.78)
		pivot.add_child(head)

	# Carried wood bundle prop
	var wood_prop := Node3D.new()
	wood_prop.name = "WoodProp"
	var log_m := MeshInstance3D.new()
	var lm := CylinderMesh.new()
	lm.top_radius = 0.06
	lm.bottom_radius = 0.06
	lm.height = 0.44
	log_m.mesh = lm
	log_m.rotation_degrees = Vector3(0.0, 0.0, 90.0)
	log_m.position = Vector3(0.0, 0.46, 0.22)
	log_m.material_override = _mat("log_prop", Color("92400e"), 0.9)
	wood_prop.add_child(log_m)
	wood_prop.visible = false
	pivot.add_child(wood_prop)

	# Carried clay block prop
	var clay_prop := Node3D.new()
	clay_prop.name = "ClayProp"
	var brick := MeshInstance3D.new()
	var brm := BoxMesh.new()
	brm.size = Vector3(0.22, 0.2, 0.22)
	brick.mesh = brm
	brick.position = Vector3(0.0, 0.44, 0.22)
	brick.material_override = _mat("clay_prop", Color("d97742"), 0.9)
	clay_prop.add_child(brick)
	clay_prop.visible = false
	pivot.add_child(clay_prop)

	# Protest placard prop
	var protest_prop := Node3D.new()
	protest_prop.name = "ProtestProp"
	var stick := MeshInstance3D.new()
	var stm := CylinderMesh.new()
	stm.top_radius = 0.02
	stm.bottom_radius = 0.02
	stm.height = 0.85
	stick.mesh = stm
	stick.position = Vector3(0.22, 0.72, 0.0)
	stick.material_override = _mat("p_stick", Color("cbd5e1"), 0.8)
	protest_prop.add_child(stick)
	var sign_m := MeshInstance3D.new()
	var sgm := BoxMesh.new()
	sgm.size = Vector3(0.32, 0.2, 0.04)
	sign_m.mesh = sgm
	sign_m.position = Vector3(0.22, 1.08, 0.0)
	sign_m.material_override = _mat("p_sign", Color("fb7185"), 0.5, 0.0, Color("fb7185"), 0.9)
	protest_prop.add_child(sign_m)
	protest_prop.visible = false
	pivot.add_child(protest_prop)

	var frost_ring := MeshInstance3D.new()
	frost_ring.name = "FrostRing"
	var frt := TorusMesh.new()
	frt.inner_radius = 0.28
	frt.outer_radius = 0.36
	frost_ring.mesh = frt
	frost_ring.position = Vector3(0.0, 0.05, 0.0)
	frost_ring.scale = Vector3(1.0, 0.2, 1.0)
	frost_ring.material_override = _mat("frost_ring", Color("38bdf8"), 0.3, 0.0, Color("38bdf8"), 1.3, 0.85)
	frost_ring.visible = false
	root.add_child(frost_ring)

	var action_lbl := Label3D.new()
	action_lbl.name = "ActionLabel"
	action_lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	action_lbl.no_depth_test = true
	action_lbl.font_size = 18
	action_lbl.pixel_size = 0.0095
	action_lbl.outline_size = 4
	action_lbl.position = Vector3(0.0, 1.05, 0.0)
	root.add_child(action_lbl)

	var bubble_lbl := Label3D.new()
	bubble_lbl.name = "BubbleLabel"
	bubble_lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	bubble_lbl.no_depth_test = true
	bubble_lbl.font_size = 20
	bubble_lbl.pixel_size = 0.0105
	bubble_lbl.modulate = Color("fde68a")
	bubble_lbl.outline_size = 5
	bubble_lbl.position = Vector3(0.0, 1.38, 0.0)
	bubble_lbl.visible = false
	root.add_child(bubble_lbl)

	return root


func _sync_hover_cursor() -> void:
	if engine != null and engine.generation == 5:
		_hover_cursor.visible = false
		return
	if hover_tile.x < 0 or hover_tile.x >= GRID_SIZE or hover_tile.y < 0 or hover_tile.y >= GRID_SIZE:
		_hover_cursor.visible = false
		return
	_hover_cursor.visible = true
	_hover_cursor.position = OrbitCamera3D.grid_to_world(float(hover_tile.x), float(hover_tile.y), 0.0, _player_offset_x)

	var spec: Dictionary = engine.get_tool_spec(active_tool)
	var accent := Color(str(spec.get("accent_hex", "fde68a")))
	var gmat: StandardMaterial3D = _hover_ghost.material_override
	gmat.albedo_color = Color(accent.r, accent.g, accent.b, 0.34)
	gmat.emission = accent
	_hover_ghost.visible = (active_tool != "inspect" and active_tool != "demolish" and active_tool != "lime_brush")

	var rad: float = float(spec.get("heat_radius", 0.0))
	if rad > 0.1:
		_hover_ring.visible = true
		_hover_ring.scale = Vector3(rad, 0.15, rad)
		var rmat: StandardMaterial3D = _hover_ring.material_override
		rmat.albedo_color = Color(accent.r, accent.g, accent.b, 0.72)
		rmat.emission = accent
	else:
		_hover_ring.visible = false


func _update_snow(delta: float) -> void:
	if _snow_mesh == null or _snow_mesh.multimesh == null:
		return
	var mm: MultiMesh = _snow_mesh.multimesh
	var peak_mult: float = 0.14 if (engine != null and engine.generation == 5) else (1.0 + engine.cold_snap_progress * 1.4 if engine != null else 1.0)
	var cam_node: Camera3D = get_viewport().get_camera_3d()
	var cam_pos: Vector3 = cam_node.global_position if cam_node != null else Vector3(999, 999, 999)
	for i: int in range(_snow_data.size()):
		var p: Dictionary = _snow_data[i]
		p["y"] = float(p["y"]) - float(p["speed"]) * peak_mult * delta
		p["x"] = float(p["x"]) - 0.85 * peak_mult * delta
		if float(p["y"]) < 0.05:
			p["y"] = 10.5
			p["x"] = fmod(float(p["x"]) + 38.0, 38.0) - 19.0
		if float(p["x"]) < -19.0:
			p["x"] = 19.0
		var pos := Vector3(float(p["x"]), float(p["y"]), float(p["z"]))
		# Never let a snowflake drift right in front of the camera lens!
		if pos.distance_to(cam_pos) < 4.5:
			mm.set_instance_transform(i, Transform3D(Basis.IDENTITY.scaled(Vector3.ZERO), Vector3(0, -10, 0)))
		else:
			mm.set_instance_transform(i, Transform3D(Basis.IDENTITY, pos))
