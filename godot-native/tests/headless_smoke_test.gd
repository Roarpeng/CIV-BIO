extends SceneTree

## CIV-BIO Godot 4.3 无头确定性烟雾测试
## 运行方式：Godot_v4.3-stable_linux.x86_64 --headless --path godot-native --script res://tests/headless_smoke_test.gd

var _failures: Array[String] = []
var _passed: int = 0


func _init() -> void:
	print("=== CIV-BIO Godot 4.3 Headless Smoke Test ===")
	_test_engine_init()
	_test_engine_step_tick()
	_test_apply_tool()
	_test_earth0_showcase()
	_test_support_scripts_load()
	_test_decree_transducer()
	_test_speculum_metrics()
	_test_verdict_poster_exporter()
	_test_event_bus_loads()
	_test_art_assets_load()
	_test_scenarios_and_bio_kernel()
	_test_m1_autoloads_and_audio()
	_test_save_load_and_i18n()
	_test_anti_spoiler_audit()
	_test_scenario_divergence_and_cold()
	_test_ancient_demolition_cost()
	_test_frost_death_and_bio_feedback()
	_test_laws_and_save_roundtrip()
	_test_audio_and_3d_contracts()

	print("--- Summary: %d passed, %d failed ---" % [_passed, _failures.size()])
	if _failures.is_empty():
		print("[ALL PASS] Headless smoke test succeeded.")
		quit(0)
	else:
		for msg: String in _failures:
			push_error("[FAIL] " + msg)
		quit(1)


func _assert(cond: bool, name: String, detail: String = "") -> void:
	if cond:
		_passed += 1
		print("[PASS] %s" % name)
	else:
		var full: String = "%s%s" % [name, (": " + detail) if not detail.is_empty() else ""]
		_failures.append(full)
		print("[FAIL] %s" % full)


func _test_engine_init() -> void:
	var eng := SettlementEngine.new()
	_assert(eng != null, "SettlementEngine.new()")
	_assert(not SettlementEngine.CONTROLLING_IDEA.is_empty(), "CONTROLLING_IDEA non-empty")
	_assert(eng.generation == 1, "Initial generation == 1", "got %d" % eng.generation)
	_assert(eng.wood > 0.0 and eng.clay > 0.0, "Initial wood & clay > 0", "wood=%f clay=%f" % [eng.wood, eng.clay])
	_assert(eng.tiles.size() == SettlementEngine.GRID_SIZE, "Grid rows == GRID_SIZE", "got %d" % eng.tiles.size())
	_assert(eng.citizens.size() > 0, "Initial citizens spawned", "got %d" % eng.citizens.size())


func _test_engine_step_tick() -> void:
	var eng := SettlementEngine.new()
	var t0: float = eng.total_elapsed_sec
	for _i in range(60):
		eng.step_tick(0.05)
	_assert(eng.total_elapsed_sec > t0, "step_tick advances clock", "t0=%f t1=%f" % [t0, eng.total_elapsed_sec])
	_assert(not is_nan(eng.wood) and not is_inf(eng.wood), "wood remains finite", "wood=%f" % eng.wood)
	_assert(not is_nan(eng.clay) and not is_inf(eng.clay), "clay remains finite", "clay=%f" % eng.clay)
	_assert(not is_nan(eng.ambient_temp) and not is_inf(eng.ambient_temp), "ambient_temp remains finite", "temp=%f" % eng.ambient_temp)
	_assert(not is_nan(eng.city_sky_ratio) and not is_inf(eng.city_sky_ratio), "city_sky_ratio remains finite", "sky=%f" % eng.city_sky_ratio)


func _test_apply_tool() -> void:
	var eng := SettlementEngine.new()
	var target_x: int = -1
	var target_y: int = -1
	for y in range(SettlementEngine.GRID_SIZE):
		for x in range(SettlementEngine.GRID_SIZE):
			if str(eng.tiles[y][x]["kind"]) == "snow":
				target_x = x
				target_y = y
				break
		if target_x >= 0:
			break
	_assert(target_x >= 0 and target_y >= 0, "Found empty snow tile for build test")
	if target_x < 0:
		return
	var wood_before: float = eng.wood
	var clay_before: float = eng.clay
	var res: Dictionary = eng.apply_tool(target_x, target_y, "clay_vault")
	_assert(bool(res.get("ok", false)), "apply_tool('clay_vault') succeeded", str(res))
	_assert(str(eng.tiles[target_y][target_x]["kind"]) == "clay_vault", "Tile kind updated to clay_vault")
	_assert(eng.wood < wood_before and eng.clay < clay_before, "Resources deducted on build", "wood %f->%f clay %f->%f" % [wood_before, eng.wood, clay_before, eng.clay])


func _test_earth0_showcase() -> void:
	var earth0: SettlementEngine = SettlementEngine.create_earth0_showcase()
	_assert(earth0 != null, "create_earth0_showcase() non-null")
	_assert(earth0.generation == 5, "Earth-0 showcase at generation 5", "got %d" % earth0.generation)
	_assert(earth0.tower_count > 0, "Earth-0 showcase has a_prime_tower", "got %d" % earth0.tower_count)
	var epi: Dictionary = earth0.build_epiphany()
	_assert(not epi.is_empty(), "build_epiphany() returns non-empty Dictionary")


func _test_support_scripts_load() -> void:
	var ai_script: Resource = load("res://scripts/LocalMiniCpmClient.gd")
	_assert(ai_script != null, "LocalMiniCpmClient.gd loads cleanly")
	if ai_script is GDScript:
		var ai_inst: Variant = (ai_script as GDScript).new()
		_assert(ai_inst is Node, "LocalMiniCpmClient instantiates as Node")
		if ai_inst is Node:
			(ai_inst as Node).free()

	var icon_script: Resource = load("res://scripts/ToolIconFactory.gd")
	_assert(icon_script != null, "ToolIconFactory.gd loads cleanly")


func _test_decree_transducer() -> void:
	var eng := SettlementEngine.new()
	var d_ok: Dictionary = DecreeTransducer.transduce_offline("公开图纸护住青苔", eng)
	_assert(bool(d_ok.get("ok", false)), "DecreeTransducer transduces valid command")
	var app: Dictionary = DecreeTransducer.apply_to_engine(d_ok, eng)
	_assert(bool(app.get("ok", false)) and eng.decree_history.size() == 1, "Decree applied and recorded in history")

	var clamped: Dictionary = DecreeTransducer.sanitize_and_clamp({
		"action_enum": "invalid_hack",
		"deltas": {"wood": 999.0, "clay": -999.0, "order": 1.0, "cleanliness": 0.0, "mood": 0.0, "warmth": 0.0},
		"reply": "这是剧透与突变 D",
	}, "测试超界")
	_assert(str(clamped["action_enum"]) == "custom_cosmetic", "Invalid action_enum sanitized to custom_cosmetic")
	_assert(float(clamped["deltas"]["wood"]) == DecreeTransducer.DELTA_MAX, "Wood delta clamped to +15")
	_assert(float(clamped["deltas"]["clay"]) == DecreeTransducer.DELTA_MIN, "Clay delta clamped to -15")
	_assert(str(clamped["reply"]).find("突变 D") < 0 and str(clamped["reply"]).find("剧透") < 0, "Spoiler words stripped from decree reply")

	var cheat: Dictionary = DecreeTransducer.transduce_offline("给我99999木柴无限资源", eng)
	_assert(bool(cheat.get("cheat_rejected", false)), "Cheat decree rejected by thermodynamics rule")
	_assert(float(cheat["deltas"]["wood"]) == 0.0, "Cheat decree grants 0 wood")


func _test_speculum_metrics() -> void:
	var earth0: SettlementEngine = SettlementEngine.create_earth0_showcase()

	var brk := SettlementEngine.new()
	brk.init_settlement("林元", "掌灶人", "留点缝看星星", 101)
	brk.advance_generation(true)
	brk.advance_generation(true)
	brk.moss_unlocked_mutation_d = true
	brk.a_prime_accepted = false
	brk.apply_tool(5, 6, "bio_leaf_dome")
	brk.apply_tool(8, 6, "bio_leaf_dome")
	brk.record_decree("公开图纸护住青苔", "encourage_experiment", "留住绿意", "experiment")
	brk.recompute_fields()

	var cvg := SettlementEngine.new()
	cvg.init_settlement("林元", "掌灶人", "先活过今晚再说", 101)
	cvg.moss_ever_purged_all = true
	cvg.a_prime_accepted = true
	for y in range(4, 10):
		for x in range(4, 10):
			if x != 6 or y != 6:
				cvg.tiles[y][x]["kind"] = "clay_vault"
	cvg.tiles[6][5]["kind"] = "segregation_wall"
	cvg.recompute_fields()

	var m_brk: Dictionary = SpeculumMetrics.compute_comparison(brk, earth0)
	var m_cvg: Dictionary = SpeculumMetrics.compute_comparison(cvg, earth0)
	_assert(int(m_brk["divergence_pct"]) > int(m_cvg["divergence_pct"]), "Breakthrough diverges more than converged", "brk=%d cvg=%d" % [int(m_brk["divergence_pct"]), int(m_cvg["divergence_pct"])])
	_assert((m_brk["anchor_diffs"] as Array).size() == 3, "SpeculumMetrics produces 3 anchor diffs")
	_assert(str(m_brk["seed_code"]).begins_with("SPECULUM1:"), "Seed code has SPECULUM1: prefix")
	_assert(str(m_cvg["parallel_dialogue"]["earth0_line"]).find("先活过今晚再说") >= 0, "Parallel dialogue embeds player motto")


func _test_verdict_poster_exporter() -> void:
	var dummy_img: Image = Image.create(320, 180, false, Image.FORMAT_RGBA8)
	dummy_img.fill(Color("1e3a5f"))
	var metrics: Dictionary = {
		"convergence_pct": 24,
		"divergence_pct": 76,
		"verdict_mode": "breakthrough",
		"headline_stamp": "破壁偏离 76% · 异轨银河共生",
		"seed_code": "SPECULUM1:BRK-80S2L2-ABCD",
		"parallel_dialogue": {"earth0_speaker": "沈余·0号地球", "earth0_line": "测试", "player_speaker": "沈余·你的城邦", "player_line": "测试"},
	}
	var out_png: String = "/tmp/civbio_smoke_poster.png"
	var res: Dictionary = VerdictPosterExporter.export_poster(dummy_img, metrics, {"verdict_title": "测试判决"}, out_png)
	_assert(bool(res.get("ok", false)), "VerdictPosterExporter.export_poster succeeded", str(res))
	_assert(int(res.get("width", 0)) == 1080 and int(res.get("height", 0)) == 1440, "Poster dimensions == 1080x1440")
	_assert(FileAccess.file_exists(out_png), "Poster PNG file exists on disk")
	DirAccess.remove_absolute(out_png)
	DirAccess.remove_absolute(str(res.get("meta_path", "")))


func _test_event_bus_loads() -> void:
	var bus_script: Resource = load("res://autoload/EventBus.gd")
	_assert(bus_script != null, "EventBus.gd loads cleanly")
	if bus_script is GDScript:
		var bus_inst: Node = (bus_script as GDScript).new()
		_assert(bus_inst.has_signal("decree_validated") and bus_inst.has_signal("speculum_climax_phase_changed"), "EventBus exposes key signals")
		bus_inst.free()


func _test_art_assets_load() -> void:
	var models: Array[String] = [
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
	for mp: String in models:
		var sc: Resource = load(mp)
		_assert(sc is PackedScene, "GLB loads as PackedScene: %s" % mp.get_file())
		if sc is PackedScene:
			var inst: Node = (sc as PackedScene).instantiate()
			_assert(inst is Node3D, "GLB instantiates as Node3D: %s" % mp.get_file())
			if inst != null:
				inst.free()

	var shaders: Array[String] = [
		"res://assets/shaders/stylized_snow_valley.gdshader",
		"res://assets/shaders/thermal_ground_tile.gdshader",
		"res://assets/shaders/bio_leaf_membrane.gdshader",
		"res://assets/shaders/speculum_curtain.gdshader",
	]
	for sp: String in shaders:
		var sh: Resource = load(sp)
		_assert(sh is Shader, "Shader loads cleanly: %s" % sp.get_file())


func _test_scenarios_and_bio_kernel() -> void:
	var list: Array[Dictionary] = ScenarioCatalog.list_scenarios()
	_assert(list.size() == 5, "ScenarioCatalog provides 5 scenarios", "got %d" % list.size())

	var code: String = ScenarioCatalog.encode_seed_code("supercond_e2", 90210, "BRK")
	var decoded: Dictionary = ScenarioCatalog.decode_seed_code(code)
	_assert(bool(decoded.get("ok", false)), "Seed code decodes cleanly", code)
	_assert(str(decoded.get("scenario_id", "")) == "supercond_e2", "Seed code preserves scenario_id")
	_assert(int(decoded.get("seed_val", 0)) == 90210, "Seed code preserves seed_val")

	var bad_decoded: Dictionary = ScenarioCatalog.decode_seed_code("GARBAGE")
	_assert(not bool(bad_decoded.get("ok", false)), "Invalid seed code rejected safely")

	for sc: Dictionary in list:
		var eng := SettlementEngine.new()
		eng.init_with_scenario(str(sc["id"]), "测试", "掌灶人", "活下去", 4821)
		var bio: Dictionary = eng.latest_bio_state
		var h: Dictionary = bio.get("hormones", {})
		_assert(h.size() == 6, "CivBioKernel returns 6 hormones for %s" % str(sc["id"]))
		_assert(not str(bio.get("phenotype_label", "")).is_empty(), "Phenotype label non-empty for %s" % str(sc["id"]))
		if str(sc["id"]) == "supercond_e2":
			var enz: Array = bio.get("enzymes", [])
			_assert(enz.has("purification_purge"), "supercond_e2 emerges purification_purge enzyme", "got %s" % str(enz))


func _test_m1_autoloads_and_audio() -> void:
	var sup_sc: Resource = load("res://autoload/LocalAiSupervisor.gd")
	_assert(sup_sc is GDScript, "LocalAiSupervisor.gd loads cleanly")
	if sup_sc is GDScript:
		var sup: Node = (sup_sc as GDScript).new()
		var info: Dictionary = sup.call("detect_runtime")
		_assert(bool(info.get("ready", false)), "LocalAiSupervisor detects bundled MiniCPM5 + llama-server", str(info))
		sup.free()

	var sb_sc: Resource = load("res://autoload/SteamBridge.gd")
	_assert(sb_sc is GDScript, "SteamBridge.gd loads cleanly")
	if sb_sc is GDScript:
		var sb: Node = (sb_sc as GDScript).new()
		var achs: Dictionary = sb.get("ACHIEVEMENTS")
		_assert(achs.size() >= 12, "SteamBridge defines >= 12 achievements", "got %d" % achs.size())
		sb.free()

	var aud_sc: Resource = load("res://scripts/audio/ProceduralAudioEngine.gd")
	_assert(aud_sc is GDScript, "ProceduralAudioEngine.gd loads cleanly")
	if aud_sc is GDScript:
		var aud: Node = (aud_sc as GDScript).new()
		aud.call("play_sfx", "decree")
		_assert(true, "ProceduralAudioEngine handles play_sfx safely in headless mode")
		aud.free()


func _test_save_load_and_i18n() -> void:
	var orig := SettlementEngine.new()
	orig.init_with_scenario("no_rubber", "陆沉", "铸钢吏", "绝对纪律", 7721)
	orig.advance_generation(true)
	orig.record_decree("严管省柴", "adjust_ration", "秩序+7", "strict")
	var snap: Dictionary = orig.serialize_run()

	var restored := SettlementEngine.new()
	var ok: bool = restored.deserialize_run(snap)
	_assert(ok, "deserialize_run succeeded")
	_assert(restored.scenario_id == "no_rubber", "Restored scenario_id == no_rubber")
	_assert(restored.generation == 2, "Restored generation == 2")
	_assert(restored.player_motto == "绝对纪律", "Restored player_motto preserved")
	_assert(restored.decree_history.size() == 1, "Restored decree_history preserved")
	_assert(absf(restored.wood - orig.wood) < 0.01, "Restored wood matches exactly")

	for sc: Dictionary in ScenarioCatalog.list_scenarios():
		_assert(sc.has("sky_top") and sc.has("fuel_drain_mult") and sc.has("title_en"), "Scenario %s has 3D/physics/i18n fields" % str(sc["id"]))

	I18n.lang = "zh"
	var zh_lbl: String = I18n.t("btn_dossier")
	I18n.toggle_lang()
	var en_lbl: String = I18n.t("btn_dossier")
	I18n.lang = "zh"
	_assert(not zh_lbl.is_empty() and not en_lbl.is_empty() and zh_lbl != en_lbl, "I18n toggles cleanly between zh and en", "%s vs %s" % [zh_lbl, en_lbl])


func _read_text_file(res_path: String) -> String:
	var f: FileAccess = FileAccess.open(res_path, FileAccess.READ)
	if f == null:
		return ""
	var content: String = f.get_as_text()
	f.close()
	return content


func _extract_gd_func_body(source: String, func_header: String) -> String:
	var start: int = source.find(func_header)
	if start < 0:
		return ""
	var next_func: int = source.find("\nfunc ", start + func_header.length())
	if next_func < 0:
		return source.substr(start)
	return source.substr(start, next_func - start)


func _test_anti_spoiler_audit() -> void:
	var banned_global: Array[String] = [
		"暗藏第二种光路",
		"道德清洗",
		"终局回旋镖",
		"protect moss",
		"hidden second way",
	]
	var catalog_src: String = _read_text_file("res://scripts/core/ScenarioCatalog.gd")
	var i18n_src: String = _read_text_file("res://scripts/core/I18n.gd")
	var main_src: String = _read_text_file("res://scripts/MainController.gd")
	_assert(not catalog_src.is_empty() and not i18n_src.is_empty() and not main_src.is_empty(), "Anti-spoiler source files readable")

	for word: String in banned_global:
		var wl: String = word.to_lower()
		_assert(catalog_src.to_lower().find(wl) < 0, "ScenarioCatalog free of spoiler: %s" % word)
		_assert(i18n_src.to_lower().find(wl) < 0, "I18n free of spoiler: %s" % word)
		_assert(main_src.to_lower().find(wl) < 0, "MainController free of spoiler: %s" % word)

	_assert(catalog_src.find("护住青苔") < 0, "ScenarioCatalog free of 护住青苔")
	_assert(i18n_src.find("护住青苔") < 0, "I18n free of 护住青苔")
	_assert(I18n.t("decree_ph").find("护住青苔") < 0 and I18n.t("decree_ph").to_lower().find("protect moss") < 0, "I18n decree_ph is neutral")

	var title_body: String = _extract_gd_func_body(main_src, "func _build_title_overlay()")
	_assert(not title_body.is_empty(), "Located _build_title_overlay() in MainController.gd")
	_assert(title_body.find("CONTROLLING_IDEA") < 0, "Title overlay does not leak CONTROLLING_IDEA")
	_assert(title_body.find("护住青苔") < 0, "Title overlay free of 护住青苔")


func _test_scenario_divergence_and_cold() -> void:
	var list: Array[Dictionary] = ScenarioCatalog.list_scenarios()
	var vault_names: Dictionary = {}
	for sc: Dictionary in list:
		var sid: String = str(sc["id"])
		var eng := SettlementEngine.new()
		eng.init_with_scenario(sid, "测试", "掌灶人", "活下去", 4821)
		var spec: Dictionary = eng.get_scenario_tool_spec("clay_vault")
		var vname: String = str(spec.get("name", ""))
		_assert(not vname.is_empty(), "get_scenario_tool_spec('clay_vault') has name for %s" % sid)
		vault_names[vname] = true
	_assert(vault_names.size() == 5, "All 5 scenarios have distinct clay_vault names", "got %d unique: %s" % [vault_names.size(), str(vault_names.keys())])

	# 相同低温下 no_medicine（cold_damage_mult 更高）应比 supercond_e2 失温更快
	var eng_med := SettlementEngine.new()
	eng_med.init_with_scenario("no_medicine", "寒夜", "医官", "活下去", 555)
	var eng_sup := SettlementEngine.new()
	eng_sup.init_with_scenario("supercond_e2", "恒温", "管事", "活下去", 555)
	for eng_i: SettlementEngine in [eng_med, eng_sup]:
		eng_i.kiln_lit = false
		eng_i.recompute_fields()
		var c0: Dictionary = eng_i.citizens[0]
		c0["x"] = 1.0
		c0["y"] = 1.0
		c0["target_x"] = 1.0
		c0["target_y"] = 1.0
		c0["warmth"] = 80.0
		eng_i.tiles[1][1]["temperature"] = -20.0
	for _i in range(20):
		eng_med.tiles[1][1]["temperature"] = -20.0
		eng_sup.tiles[1][1]["temperature"] = -20.0
		eng_med.step_tick(0.05)
		eng_sup.step_tick(0.05)
	var w_med: float = float(eng_med.citizens[0]["warmth"])
	var w_sup: float = float(eng_sup.citizens[0]["warmth"])
	_assert(w_med < w_sup, "no_medicine chills faster than supercond_e2 at same low temp", "med=%.2f sup=%.2f" % [w_med, w_sup])


func _test_ancient_demolition_cost() -> void:
	var eng := SettlementEngine.new()
	eng.init_settlement("林元", "掌灶人", "守住火窑", 202)
	var tx: int = 4
	var ty: int = 6
	eng.tiles[ty][tx]["kind"] = "clay_vault"
	eng.tiles[ty][tx]["ancient"] = true
	eng.wood = 20.0
	eng.clay = 10.0
	eng.order_score = 60.0
	eng.recompute_fields()

	var mood_before: float = float(eng.citizens[0]["mood"])
	var wood_before: float = eng.wood
	var order_before: float = eng.order_score
	var res: Dictionary = eng.apply_tool(tx, ty, "demolish")
	_assert(bool(res.get("ok", false)), "Demolishing ancient clay_vault executes", str(res))
	_assert(eng.wood < wood_before, "Demolishing ancient vault costs wood", "wood %.1f->%.1f" % [wood_before, eng.wood])
	_assert(eng.order_score < order_before, "Demolishing ancient vault lowers order_score", "order %.1f->%.1f" % [order_before, eng.order_score])
	_assert(float(eng.citizens[0]["mood"]) < mood_before, "Demolishing ancient vault lowers citizen mood", "mood %.1f->%.1f" % [mood_before, float(eng.citizens[0]["mood"])])
	_assert(eng.demolished_ancient_count == 1, "demolished_ancient_count incremented to 1", "got %d" % eng.demolished_ancient_count)


func _test_frost_death_and_bio_feedback() -> void:
	# 1. 极寒倒地超 22s 永久冻毙并记入 fallen_citizens
	var eng := SettlementEngine.new()
	eng.init_with_scenario("no_glass", "林元", "掌灶人", "撑过寒冬", 303)
	eng.kiln_lit = false
	eng.wood = 0.0
	eng.recompute_fields()
	var victim: Dictionary = eng.citizens[0]
	var victim_name: String = str(victim["name"])
	victim["x"] = 0.0
	victim["y"] = 0.0
	victim["target_x"] = 0.0
	victim["target_y"] = 0.0
	victim["warmth"] = 0.0
	victim["downed"] = true
	victim["downed_sec"] = 0.0
	eng.tiles[0][0]["temperature"] = -25.0
	var count_before: int = eng.citizens.size()
	for _i in range(460):
		if eng.citizens.size() < count_before:
			break
		eng.tiles[0][0]["temperature"] = -25.0
		eng.step_tick(0.05)
	_assert(eng.citizens.size() == count_before - 1, "Downed citizen dies after 22s+ in extreme cold", "before=%d after=%d" % [count_before, eng.citizens.size()])
	_assert(eng.fallen_citizens.size() == 1 and str(eng.fallen_citizens[0].get("name", "")) == victim_name, "Fallen citizen recorded in fallen_citizens", str(eng.fallen_citizens))

	# 2. supercond_e2 purification_purge 无祖训拦截时会于 ~16s 自动刷净湿苔（计数 lime_washed 以排除自然滋生干扰）
	var eng_auto := SettlementEngine.new()
	eng_auto.init_with_scenario("supercond_e2", "沈余", "洁净官", "保持无菌", 404)
	eng_auto.tiles[6][5]["kind"] = "moss_patch"
	eng_auto.recompute_fields()
	_assert((eng_auto.latest_bio_state.get("enzymes", []) as Array).has("purification_purge"), "supercond_e2 test has purification_purge active")
	var lime_before_auto: int = _count_tile_kind(eng_auto, "lime_washed")
	_assert(eng_auto.moss_count > 0, "supercond_e2 test placed moss_patch")
	for _i in range(360):
		eng_auto.step_tick(0.05)
	var lime_after_auto: int = _count_tile_kind(eng_auto, "lime_washed")
	_assert(lime_after_auto > lime_before_auto, "Unblocked purification_purge auto-purges moss to lime_washed after ~16s", "lime %d->%d" % [lime_before_auto, lime_after_auto])

	# 3. 颁布 block_auto_purge=true 祖训后拦截自动刷苔
	var eng_blk := SettlementEngine.new()
	eng_blk.init_with_scenario("supercond_e2", "沈余", "洁净官", "留住边角", 404)
	eng_blk.tiles[6][5]["kind"] = "moss_patch"
	eng_blk.recompute_fields()
	var law_d: Dictionary = DecreeTransducer.transduce_offline("禁止擅刷边角留住青苔", eng_blk)
	_assert(bool((law_d.get("law_effect", {}) as Dictionary).get("block_auto_purge", false)), "Offline decree sets block_auto_purge=true", str(law_d.get("law_effect", {})))
	DecreeTransducer.apply_to_engine(law_d, eng_blk)
	var lime_before_blk: int = _count_tile_kind(eng_blk, "lime_washed")
	for _i in range(400):
		eng_blk.step_tick(0.05)
	var lime_after_blk: int = _count_tile_kind(eng_blk, "lime_washed")
	_assert(lime_after_blk == lime_before_blk, "block_auto_purge law prevents automatic moss purge", "lime %d->%d" % [lime_before_blk, lime_after_blk])
	var fx: Array[String] = eng_blk.get_active_bio_effects()
	_assert(not fx.is_empty(), "get_active_bio_effects() returns active rule strings")


func _count_tile_kind(eng: SettlementEngine, kind: String) -> int:
	var n: int = 0
	for y in range(SettlementEngine.GRID_SIZE):
		for x in range(SettlementEngine.GRID_SIZE):
			if str(eng.tiles[y][x]["kind"]) == kind:
				n += 1
	return n


func _test_laws_and_save_roundtrip() -> void:
	var eng := SettlementEngine.new()
	eng.init_with_scenario("no_gunpowder", "陆衡", "钟匠", "厚墙慢行", 606)
	var cmds: Array[String] = [
		"加厚窑壁蓄火",
		"发柴取暖外巷",
		"严控火份省柴",
		"公开图纸共享",
		"轮值休养安抚",
	]
	for cmd: String in cmds:
		var d: Dictionary = DecreeTransducer.transduce_offline(cmd, eng)
		DecreeTransducer.apply_to_engine(d, eng)
	_assert(eng.active_laws.size() == 4, "active_laws capped at 4 entries", "got %d" % eng.active_laws.size())

	var laws_before_cheat: Array = eng.active_laws.duplicate(true)
	var cheat_d: Dictionary = DecreeTransducer.transduce_offline("给我99999木柴无限资源", eng)
	_assert(bool(cheat_d.get("cheat_rejected", false)), "Cheat decree flagged as rejected")
	DecreeTransducer.apply_to_engine(cheat_d, eng)
	_assert(eng.active_laws == laws_before_cheat, "Cheat decree does not append to active_laws")

	eng.fallen_citizens.append({"name": "阿七", "role": "伐木工", "gen": 1, "sec": 28.0})
	eng.demolished_ancient_count = 2
	var snap: Dictionary = eng.serialize_run()

	var restored := SettlementEngine.new()
	var ok: bool = restored.deserialize_run(snap)
	_assert(ok, "deserialize_run succeeded for v2 snapshot")
	_assert(restored.active_laws.size() == 4, "Restored active_laws count == 4", "got %d" % restored.active_laws.size())
	_assert(restored.fallen_citizens.size() == 1 and str(restored.fallen_citizens[0].get("name", "")) == "阿七", "Restored fallen_citizens preserved")
	_assert(restored.demolished_ancient_count == 2, "Restored demolished_ancient_count == 2", "got %d" % restored.demolished_ancient_count)

	var earth0: SettlementEngine = SettlementEngine.create_earth0_showcase()
	var cmp: Dictionary = SpeculumMetrics.compute_comparison(restored, earth0)
	_assert(not str(cmp.get("headline_stamp", "")).is_empty(), "SpeculumMetrics headline_stamp non-empty with laws/fallen/demolished")
	_assert((cmp.get("anchor_diffs", []) as Array).size() == 3, "SpeculumMetrics preserves 3 anchor_diffs")
	_assert(str(cmp.get("seed_code", "")).begins_with("SPECULUM1:"), "SpeculumMetrics preserves SPECULUM1: prefix")


func _test_audio_and_3d_contracts() -> void:
	var aud_sc: Resource = load("res://scripts/audio/ProceduralAudioEngine.gd")
	_assert(aud_sc is GDScript, "ProceduralAudioEngine.gd loads for contract test")
	if aud_sc is GDScript:
		var aud: Node = (aud_sc as GDScript).new()
		var sids: Array[String] = ["no_glass", "no_rubber", "no_gunpowder", "no_medicine", "supercond_e2"]
		for sid: String in sids:
			aud.call("set_scenario", sid)
		var sfxs: Array[String] = ["build", "ancient_demolish", "kiln_out", "decree", "mutation_d", "curtain_drop", "achievement", "frost_death"]
		for k: String in sfxs:
			aud.call("play_sfx", k)
		_assert(true, "ProceduralAudioEngine set_scenario (x5) and play_sfx (x8) executed safely")
		aud.free()

	var cam_sc: Resource = load("res://scripts/OrbitCamera3D.gd")
	_assert(cam_sc is GDScript, "OrbitCamera3D.gd loads for contract test")
	if cam_sc is GDScript:
		var cam: Node = (cam_sc as GDScript).new()
		_assert(cam.has_method("trigger_shake"), "OrbitCamera3D exposes trigger_shake")
		cam.call("trigger_shake", 0.3, 0.4)
		cam.free()

	var wv_sc: Resource = load("res://scripts/World3DView.gd")
	_assert(wv_sc is GDScript, "World3DView.gd loads for contract test")
	if wv_sc is GDScript:
		var wv: Node = (wv_sc as GDScript).new()
		_assert(wv.has_method("trigger_crisis_pulse"), "World3DView exposes trigger_crisis_pulse")
		wv.call("apply_scenario_atmosphere", ScenarioCatalog.get_scenario("no_rubber"))
		wv.call("trigger_crisis_pulse", "ancient_demolish")
		wv.call("trigger_crisis_pulse", "frost_death")
		_assert(str(wv.get("scenario_id")) == "no_rubber", "World3DView.apply_scenario_atmosphere updates scenario_id")
		wv.free()
