class_name SpeculumMetrics
extends RefCounted

## 第 5 代 Speculum Climax 镜像地球对比指标与平行后人隔镜对质生成器
## 计算宿命重合度 / 破壁偏离度、3 处关键历史坐标锚点与 SPECULUM1: 种子挑战码。
## 融合当前剧本、祖训习惯法、老城砖拆除记忆与寒夜逝者数量。


static func _classify_kind(kind: String) -> String:
	match kind:
		"bio_leaf_dome", "sky_corridor", "moss_patch":
			return "open"
		"clay_vault", "segregation_wall", "a_prime_tower", "lime_washed":
			return "closed"
		"forest", "clay_pit":
			return "nature"
		_:
			return "neutral"


static func compute_comparison(player_eng: SettlementEngine, earth0_eng: SettlementEngine) -> Dictionary:
	var closed_overlap: float = 0.0
	var total_built: float = 0.0
	var player_open: int = 0
	var player_closed: int = 0

	for y: int in range(SettlementEngine.GRID_SIZE):
		for x: int in range(SettlementEngine.GRID_SIZE):
			var pk: String = str(player_eng.tiles[y][x]["kind"])
			var ek: String = str(earth0_eng.tiles[y][x]["kind"])
			var pc: String = _classify_kind(pk)
			var ec: String = _classify_kind(ek)
			if pc == "open":
				player_open += 1
			elif pc == "closed":
				player_closed += 1
			if pc != "neutral" and pc != "nature":
				total_built += 1.0
				if pc == ec or (pc == "closed" and ec == "closed"):
					closed_overlap += 1.0

	# 安全读取剧本与扩展生存记录（兼容新旧 SettlementEngine）
	var sc: Dictionary = ScenarioCatalog.get_scenario(player_eng.scenario_id)
	var sc_title: String = str(sc.get("title", "碗口大的天"))

	var raw_fallen: Variant = player_eng.get("fallen_citizens") if "fallen_citizens" in player_eng else []
	var fallen_count: int = (raw_fallen as Array).size() if raw_fallen is Array else 0

	var raw_laws: Variant = player_eng.get("active_laws") if "active_laws" in player_eng else []
	var active_laws: Array = (raw_laws as Array) if raw_laws is Array else []
	var active_law_titles: Array[String] = []
	var has_purge_block_law: bool = false
	for item: Variant in active_laws:
		if item is Dictionary:
			var ld: Dictionary = item as Dictionary
			var lt: String = str(ld.get("law_title", "")).strip_edges()
			if not lt.is_empty() and lt != "随俗惯例":
				active_law_titles.append(lt)
			if bool(ld.get("block_auto_purge", false)):
				has_purge_block_law = true
	var latest_law_title: String = active_law_titles[active_law_titles.size() - 1] if not active_law_titles.is_empty() else ""

	var demolished_ancient: int = int(player_eng.get("demolished_ancient_count")) if "demolished_ancient_count" in player_eng else 0

	# 综合网格收敛率、天空开放度与是否接受 A′ / 解锁发光叶膜
	var tile_conv: float = (closed_overlap / maxf(1.0, total_built)) * 100.0
	var sky_penalty: float = (1.0 - clampf(player_eng.city_sky_ratio, 0.0, 1.0)) * 55.0
	var conv_raw: float = tile_conv * 0.45 + sky_penalty * 0.72 + (14.0 if player_eng.a_prime_accepted else -10.0)
	if player_eng.leaf_dome_count > 0:
		conv_raw -= clampf(float(player_eng.leaf_dome_count) * 14.0, 14.0, 42.0)
	if player_eng.moss_unlocked_mutation_d:
		conv_raw -= 18.0
	if player_eng.moss_ever_purged_all:
		conv_raw += 14.0
	if player_closed > player_open * 3 and player_open < 3:
		conv_raw += 16.0

	var convergence_pct: int = int(clampf(roundf(conv_raw), 6.0, 96.0))
	var divergence_pct: int = 100 - convergence_pct

	var verdict_mode: String = "converged"
	var headline_stamp: String = ""
	if player_eng.moss_unlocked_mutation_d and not player_eng.a_prime_accepted:
		verdict_mode = "breakthrough"
		headline_stamp = "破壁偏离 %d%% · %s异轨共生" % [divergence_pct, sc_title]
	elif player_eng.moss_ever_purged_all and not player_eng.a_prime_accepted:
		verdict_mode = "austere_defiance"
		headline_stamp = "清冷破壁 %d%% · %s无捷径守天" % [divergence_pct, sc_title]
	else:
		verdict_mode = "converged"
		headline_stamp = "宿命重合 %d%% · %s碗口闭环" % [convergence_pct, sc_title]

	# 3 处高冲击历史坐标对照锚点（融入剧本、祖训、拆老砖与逝者记忆）
	var sky_pct: int = roundi(player_eng.city_sky_ratio * 100.0)
	var kiln_extra: PackedStringArray = PackedStringArray()
	if demolished_ancient > 0:
		kiln_extra.append("拆老砖 %d 格" % demolished_ancient)
	if fallen_count > 0:
		kiln_extra.append("寒夜逝 %d 人" % fallen_count)
	var kiln_extra_str: String = (" · " + " / ".join(kiln_extra)) if not kiln_extra.is_empty() else ""

	var moss_tile: Dictionary = player_eng.get_tile(7, 7)
	var moss_kind: String = str(moss_tile.get("kind", "snow"))
	var moss_fate: String = "发光叶膜穹顶 · 银河穿透" if player_eng.leaf_dome_count > 0 or moss_kind == "bio_leaf_dome" else ("生石灰烧净 · 永失裂缝" if player_eng.moss_ever_purged_all else "暗绿湿苔 · 仍在等目光")
	if has_purge_block_law:
		moss_fate += "（祖训护住未擅刷）"

	var outer_fate: String = "开放天窗与共地连廊" if player_eng.corridor_count > 0 else ("隔离高墙 %d 段" % player_eng.wall_count if player_eng.wall_count > 0 else "低矮雪坡 · 尚未封死")
	if not latest_law_title.is_empty():
		outer_fate += " · 行「%s」" % latest_law_title

	var anchor_diffs: Array[Dictionary] = [
		{
			"pos": Vector2i(6, 6),
			"title": "中心火窑原址 · %s" % sc_title,
			"earth0_fate": "冷白玻璃钢中央总塔 · 恒温配给",
			"player_fate": ("发光叶膜拱心" if player_eng.leaf_dome_count > 0 else "红陶火窑与厚壁拱群（天光 %d%%）" % sky_pct) + kiln_extra_str,
			"accent_hex": "34d399" if player_eng.leaf_dome_count > 0 else "fb923c",
		},
		{
			"pos": Vector2i(7, 7),
			"title": "排水缝湿苔原址",
			"earth0_fate": "被水泥与生石灰永久抹平",
			"player_fate": moss_fate,
			"accent_hex": "5eead4" if player_eng.moss_unlocked_mutation_d else "fb7185",
		},
		{
			"pos": Vector2i(10, 6),
			"title": "外环隔离带",
			"earth0_fate": "黑曜玻璃环墙 · 内外分治",
			"player_fate": outer_fate,
			"accent_hex": "d9b166" if player_eng.wall_count == 0 else "ef4444",
		},
	]

	# 提取最新自由口令 / 祖训 / 拆砖与逝者记忆，注入平行后人隔镜对质
	var latest_decree_cmd: String = ""
	if not player_eng.decree_history.is_empty():
		latest_decree_cmd = str(player_eng.decree_history[player_eng.decree_history.size() - 1].get("command", ""))
	var decree_clause: String = ""
	if not latest_law_title.is_empty() and not latest_decree_cmd.is_empty():
		decree_clause = "你立下「%s」（%s）——" % [latest_law_title, latest_decree_cmd.left(14)]
	elif not latest_law_title.is_empty():
		decree_clause = "你立下祖训「%s」——" % latest_law_title
	elif not latest_decree_cmd.is_empty():
		decree_clause = "你连「%s」都喊出口了——" % latest_decree_cmd.left(16)

	var scar_notes: PackedStringArray = PackedStringArray()
	if fallen_count > 0:
		scar_notes.append("熬死了 %d 位同胞" % fallen_count)
	if demolished_ancient > 0:
		scar_notes.append("撬开了 %d 格老城砖" % demolished_ancient)
	var scar_clause: String = ("我们%s，" % "、".join(scar_notes)) if not scar_notes.is_empty() else ""

	var earth0_speaker: String = "%s余 · 0号现实地球（%s）" % [player_eng.surname, sc_title]
	var player_speaker: String = "%s余 · 你的五代城邦（%s）" % [player_eng.surname, sc_title]
	var earth0_line: String = ""
	var player_line: String = ""

	if verdict_mode == "breakthrough":
		earth0_line = "在「%s」的寒冬里，我们把玻璃钢砌到 80 层，连城门都刻着你当年那句「%s」。你那边漏着光，真不怕崩盘吗？" % [sc_title, player_eng.player_motto]
		player_line = "%s%s可你们把天切进了方框，只剩下灯海。我们头顶有 %d%% 的真银河，墙缝里长出了第二种活法。" % [decree_clause, scar_clause, sky_pct]
	elif verdict_mode == "austere_defiance":
		earth0_line = "同样走出「%s」，你们当年嫌那撮苔脏，用生石灰烧干净了。如今冷又费柴，何苦不接受我们的高塔？" % sc_title
		player_line = "%s%s是冷了点，也没长出奇迹。但至少我抬起头，还能看见 %d%% 没被专利围起来的真天。" % [decree_clause, scar_clause, sky_pct]
	else:
		earth0_line = "别装惊讶了。在「%s」里你一百二十年前说「%s」，我们只是帮你把这句话造得更高效、更整齐了。" % [sc_title, player_eng.player_motto]
		player_line = "%s%s……原来镜子两边几乎一模一样。最怕的不是坏人，是我们每一代都做了最省事的决定。" % [decree_clause, scar_clause]

	# 生成确定性可导入复现挑战种子码
	var tag_short: String = "BRK" if verdict_mode == "breakthrough" else ("DEF" if verdict_mode == "austere_defiance" else "CVG")
	var seed_code: String = ScenarioCatalog.encode_seed_code(player_eng.scenario_id, player_eng.seed_value, tag_short)

	return {
		"convergence_pct": convergence_pct,
		"divergence_pct": divergence_pct,
		"verdict_mode": verdict_mode,
		"headline_stamp": headline_stamp,
		"anchor_diffs": anchor_diffs,
		"parallel_dialogue": {
			"earth0_speaker": earth0_speaker,
			"earth0_line": earth0_line,
			"player_speaker": player_speaker,
			"player_line": player_line,
		},
		"seed_code": seed_code,
		"bio_state": player_eng.latest_bio_state,
		"scenario_id": player_eng.scenario_id,
		"scenario_title": sc_title,
		"fallen_count": fallen_count,
		"demolished_ancient_count": demolished_ancient,
		"active_law_titles": active_law_titles,
		"player_sky_pct": sky_pct,
		"earth0_sky_pct": roundi(earth0_eng.city_sky_ratio * 100.0),
	}
