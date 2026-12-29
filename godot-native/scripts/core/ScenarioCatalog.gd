class_name ScenarioCatalog
extends RefCounted

## 5 大强反差商业基因剧本目录（含 3D 光影氛围、UI 拟态曲率、物理倍率与中英双语）
## 零基因 ID 硬编码：一切玩法与视觉差异均由本表数据驱动。

const SCENARIOS: Array[Dictionary] = [
	{
		"id": "no_glass",
		"code": "NG",
		"title": "碗口大的天",
		"title_en": "Bowl-Sized Sky",
		"subtitle": "敲除「玻璃」· 首发核心剧本",
		"subtitle_en": "No Glass · Flagship Story",
		"badge": "推荐",
		"accent_hex": "d97742",
		"desc": "没有透明玻璃，-18°C 严冬迫使居民砌起厚壁无窗陶拱保命；暖气锁住了，天光与通风却成了最昂贵的奢侈。",
		"desc_en": "Without transparent glass, -18°C winters force thick windowless clay vaults. Warmth stays in, while daylight and fresh air grow scarce.",
		"initial_temp": -18.0,
		"initial_wood": 42.0,
		"initial_clay": 46.0,
		"initial_order": 52.0,
		"initial_cleanliness": 58.0,
		"supply_bias": 0.0,
		"rigidity_bias": 10.0,
		"stress_bias": 8.0,
		"cleanliness_bias": 4.0,
		"violence_bias": 2.0,
		"fuel_drain_mult": 1.0,
		"cold_damage_mult": 1.0,
		"ui_corner_radius": 10,
		"sky_top": "050b1a",
		"sky_horizon": "162640",
		"fog_color": "0f1b2e",
		"moon_color": "b9d3ff",
		"ambient_color": "43608c",
		"vault_name": "厚壁陶拱",
		"kiln_name": "红陶火窑",
		"moss_name": "墙缝湿苔",
		"dome_name": "发光叶膜穹顶",
		"tower_name": "玻璃硅片高塔",
		"corridor_name": "天窗连廊",
		"wall_name": "隔离高墙",
		"child_name": "小禾",
		"child_role": "7岁孩童",
		"child_question": "爹，外面的天，本来就只有碗口大吗？",
		"inspector_name": "洁净巡查官",
		"inspector_line": "生石灰车到巷口了！刷净墙缝湿苔，整洁又安稳。",
		"envoy_name": "A′ 商团总办",
		"envoy_line": "效率与规范胜过一切摸索，不如即刻竖起高塔。",
		"structure_tint_hex": "d97742",
		"metalness_bias": 0.05,
		"wood_yield_mult": 1.0,
	},
	{
		"id": "no_rubber",
		"code": "NR",
		"title": "冷钢蜂巢",
		"title_en": "Cold Steel Hive",
		"subtitle": "敲除「橡胶」· 高刚性高压",
		"subtitle_en": "No Rubber · Rigid Industrial",
		"badge": "硬核",
		"accent_hex": "64748b",
		"desc": "缺少弹性缓冲，-20°C 寒风下的管网、门缝与规章全都绷成 90° 冷钢直角；高纪律守住热量，也把每次震动放大成刺耳裂响。",
		"desc_en": "Without elastic seals, every pipe, joint, and rule locks into rigid 90-degree cold steel at -20°C. Discipline holds heat, yet every tremor rings brittle.",
		"initial_temp": -20.0,
		"initial_wood": 38.0,
		"initial_clay": 54.0,
		"initial_order": 68.0,
		"initial_cleanliness": 64.0,
		"supply_bias": -4.0,
		"rigidity_bias": 28.0,
		"stress_bias": 20.0,
		"cleanliness_bias": 12.0,
		"violence_bias": 14.0,
		"fuel_drain_mult": 1.18,
		"cold_damage_mult": 1.12,
		"ui_corner_radius": 0,
		"sky_top": "070c12",
		"sky_horizon": "1e293b",
		"fog_color": "111827",
		"moon_color": "cbd5e1",
		"ambient_color": "475569",
		"vault_name": "铆接钢舱",
		"kiln_name": "焦炭熔炉",
		"moss_name": "锈缝油苔",
		"dome_name": "柔韧菌丝膜穹",
		"tower_name": "冷钢调度塔",
		"corridor_name": "桁架采光廊",
		"wall_name": "防爆隔板墙",
		"child_name": "铁栓",
		"child_role": "8岁钳工学徒",
		"child_question": "师傅，为什么城里连一条会弯的缝都不许留？",
		"inspector_name": "公差稽查官",
		"inspector_line": "公差表不容软垢！立刻用石灰焊净锈缝里的软苔。",
		"envoy_name": "重工联合执事",
		"envoy_line": "零误差钢塔已经核准，别拿柔韧幻想耽误工期。",
		"structure_tint_hex": "64748b",
		"metalness_bias": 0.58,
		"wood_yield_mult": 0.90,
	},
	{
		"id": "no_gunpowder",
		"code": "NGP",
		"title": "发条钟楼城",
		"title_en": "Clockwork Belfry",
		"subtitle": "敲除「火药」· 慢工重甲行会",
		"subtitle_en": "No Gunpowder · Guild Bastion",
		"badge": "策略",
		"accent_hex": "d9b166",
		"desc": "没有火药爆破开山，城邦靠精巧发条、厚重石砖与行会章程缓慢御寒；燃料耗得极慢，可每道老规矩都沉得难以挪动。",
		"desc_en": "Without blasting powder, brass clockwork, thick masonry, and guild bylaws keep winter at bay. Fuel burns slowly, yet every old habit weighs like stone.",
		"initial_temp": -16.0,
		"initial_wood": 36.0,
		"initial_clay": 58.0,
		"initial_order": 62.0,
		"initial_cleanliness": 60.0,
		"supply_bias": 2.0,
		"rigidity_bias": 18.0,
		"stress_bias": -4.0,
		"cleanliness_bias": 6.0,
		"violence_bias": -6.0,
		"fuel_drain_mult": 0.86,
		"cold_damage_mult": 0.88,
		"ui_corner_radius": 6,
		"sky_top": "0b0907",
		"sky_horizon": "2a1f16",
		"fog_color": "1c1510",
		"moon_color": "fde68a",
		"ambient_color": "6b5539",
		"vault_name": "钟石拱窖",
		"kiln_name": "黄铜地暖炉",
		"moss_name": "石缝绒苔",
		"dome_name": "微光穹顶花棚",
		"tower_name": "星历报时塔",
		"corridor_name": "回廊采光阁",
		"wall_name": "行会界石墙",
		"child_name": "阿钟",
		"child_role": "7岁报时童",
		"child_question": "爷爷，齿轮转了一百年，怎么从来不往外开一扇窗？",
		"inspector_name": "司礼纠察官",
		"inspector_line": "先例已定，不得纵容墙缝杂苔破坏钟石体面。",
		"envoy_name": "钟表总行会代表",
		"envoy_line": "旧历刻着秩序与稳妥，照着建塔便无差错。",
		"structure_tint_hex": "d9b166",
		"metalness_bias": 0.38,
		"wood_yield_mult": 1.08,
	},
	{
		"id": "no_medicine",
		"code": "NM",
		"title": "灵肉苦修院",
		"title_en": "Somatic Cloister",
		"subtitle": "敲除「医药」· 严寒极限求生",
		"subtitle_en": "No Medicine · Extreme Cold",
		"badge": "极限",
		"accent_hex": "f97316",
		"desc": "缺少特效医药与镇痛手段，-22°C 酷寒下每一次失温都直接威胁性命；柴火烧得飞快，聚落不得不在硬撑与彼此照料间走钢丝。",
		"desc_en": "Without modern medicine, -22°C cold turns every chill into a life-or-death ordeal. Hearths burn fast as the settlement balances endurance with shared care.",
		"initial_temp": -22.0,
		"initial_wood": 44.0,
		"initial_clay": 44.0,
		"initial_order": 48.0,
		"initial_cleanliness": 46.0,
		"supply_bias": -8.0,
		"rigidity_bias": -2.0,
		"stress_bias": 24.0,
		"cleanliness_bias": -6.0,
		"violence_bias": 4.0,
		"fuel_drain_mult": 1.32,
		"cold_damage_mult": 1.42,
		"ui_corner_radius": 12,
		"sky_top": "12080d",
		"sky_horizon": "331a24",
		"fog_color": "24121b",
		"moon_color": "fdba74",
		"ambient_color": "7c4538",
		"vault_name": "灰石避寒窟",
		"kiln_name": "草药熏火灶",
		"moss_name": "温热苦苔",
		"dome_name": "呼吸菌膜暖亭",
		"tower_name": "隔离诊疗高塔",
		"corridor_name": "晒光长廊",
		"wall_name": "隔疫灰墙",
		"child_name": "阿苦",
		"child_role": "6岁采草童",
		"child_question": "娘，大家都在发抖，墙外面是不是真的什么活物都没有？",
		"inspector_name": "防寒净疫官",
		"inspector_line": "凡是不明青苔一律石灰封净，病寒不能进灶边！",
		"envoy_name": "白塔疗养总管",
		"envoy_line": "只有封锁与强力供热高塔，才救得下这群虚弱的人。",
		"structure_tint_hex": "b86b52",
		"metalness_bias": 0.08,
		"wood_yield_mult": 0.85,
	},
	{
		"id": "supercond_e2",
		"code": "SC",
		"title": "温室肃清者",
		"title_en": "Greenhouse Purgers",
		"subtitle": "注入「室温超导」· 极乐温室",
		"subtitle_en": "Room-Temp Superconductor · Warm Utopia",
		"badge": "奇点",
		"accent_hex": "c084fc",
		"desc": "零损耗能源让 -8°C 的雪夜像初春温室般温热，柴陶仓禀充盈；当寒冷不再逼人，整洁与秩序的标准正悄悄抬到前所未有的高度。",
		"desc_en": "Zero-loss energy turns -8°C snow nights into springlike greenhouses with full stores. Once frost stops threatening, standards of neatness and order climb higher than ever.",
		"initial_temp": -8.0,
		"initial_wood": 68.0,
		"initial_clay": 62.0,
		"initial_order": 76.0,
		"initial_cleanliness": 82.0,
		"supply_bias": 32.0,
		"rigidity_bias": 8.0,
		"stress_bias": -26.0,
		"cleanliness_bias": 26.0,
		"violence_bias": 16.0,
		"fuel_drain_mult": 0.62,
		"cold_damage_mult": 0.55,
		"ui_corner_radius": 14,
		"sky_top": "0c061d",
		"sky_horizon": "2a1850",
		"fog_color": "1b1038",
		"moon_color": "e9d5ff",
		"ambient_color": "6d4da8",
		"vault_name": "恒温琉璃舱",
		"kiln_name": "超导暖能桩",
		"moss_name": "无名微斑",
		"dome_name": "共生光膜穹",
		"tower_name": "晶格纯能塔",
		"corridor_name": "静风观景廊",
		"wall_name": "秩序隔离幕",
		"child_name": "微尘",
		"child_role": "7岁温室童",
		"child_question": "爸爸，屋子这么暖和，为什么一点不整齐的东西都要立刻擦掉？",
		"inspector_name": "纯白风纪官",
		"inspector_line": "温室内不容许一丝失控微斑，请即刻用石灰彻底抹平。",
		"envoy_name": "超导配额总执事",
		"envoy_line": "能量取之不竭，竖起纯能塔就能把一切不规整永远隔在外面。",
		"structure_tint_hex": "8b72b8",
		"metalness_bias": 0.45,
		"wood_yield_mult": 1.22,
	},
]


static func list_scenarios() -> Array[Dictionary]:
	return SCENARIOS.duplicate(true)


static func get_scenario(scenario_id: String) -> Dictionary:
	var key: String = scenario_id.strip_edges().to_lower()
	for sc: Dictionary in SCENARIOS:
		if str(sc["id"]) == key or str(sc["code"]).to_lower() == key:
			return sc.duplicate(true)
	return SCENARIOS[0].duplicate(true)


static func encode_seed_code(scenario_id: String, seed_val: int, mode_tag: String = "RUN") -> String:
	var sc: Dictionary = get_scenario(scenario_id)
	var clean_seed: int = absi(seed_val)
	if clean_seed == 0:
		clean_seed = 4821
	var clean_tag: String = mode_tag.strip_edges().to_upper().left(6)
	if clean_tag.is_empty():
		clean_tag = "RUN"
	return "SPECULUM1:%s:%d:%s" % [str(sc["code"]), clean_seed, clean_tag]


static func decode_seed_code(code: String) -> Dictionary:
	var raw: String = code.strip_edges().to_upper()
	if not raw.begins_with("SPECULUM1:"):
		return {"ok": false, "reason": "需以 SPECULUM1: 开头"}
	var parts: PackedStringArray = raw.split(":")
	if parts.size() < 3:
		return {"ok": false, "reason": "挑战码格式不完整"}
	var code_token: String = parts[1].strip_edges()
	var seed_token: String = parts[2].strip_edges()
	if not seed_token.is_valid_int():
		return {"ok": false, "reason": "种子数字无效"}
	var found_id: String = ""
	for sc: Dictionary in SCENARIOS:
		if str(sc["code"]).to_upper() == code_token or str(sc["id"]).to_upper() == code_token:
			found_id = str(sc["id"])
			break
	if found_id.is_empty():
		return {"ok": false, "reason": "未知剧本代号: %s" % code_token}
	return {
		"ok": true,
		"scenario_id": found_id,
		"seed_val": maxi(1, int(seed_token)),
		"mode_tag": parts[3] if parts.size() >= 4 else "RUN",
	}
