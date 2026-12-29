class_name CivBioKernel
extends RefCounted

## CIV-BIO L1 宏观第一性原理文明生物学内核（纯 RefCounted，零场景树耦合）
## 铁律：零基因 ID 特判硬编码！一切激素、熵债、变构酶与表型均从物理属性与聚落状态自然涌现。

const HEALTHY_MIN: float = 35.0
const HEALTHY_MAX: float = 75.0


static func _soft_sat(raw: float) -> float:
	# 平滑软饱和曲线映射到 [0.0, 100.0]，保留 1 位小数，避免数值僵硬顶格
	var centered: float = (raw - 50.0) / 36.0
	var s: float = 50.0 + 49.0 * tanh(centered)
	return roundf(clampf(s, 0.0, 100.0) * 10.0) / 10.0


static func _clamp_debt(v: float) -> float:
	return roundf(clampf(v, 0.0, 100.0) * 10.0) / 10.0


static func evaluate(eng: SettlementEngine, scenario: Dictionary) -> Dictionary:
	if eng == null:
		var empty_fx: Array[String] = []
		return {
			"hormones": {"dop": 50.0, "oxy": 50.0, "cor": 50.0, "adr": 50.0, "ser": 50.0, "mel": 50.0},
			"debts": {"eco": 10.0, "ali": 10.0, "cog": 10.0, "vio": 10.0},
			"enzymes": [],
			"active_effects": empty_fx,
			"phenotype_label": "未初始化",
			"summary_line": "等待初始化",
		}

	var supply_bias: float = float(scenario.get("supply_bias", 0.0))
	var rigidity_bias: float = float(scenario.get("rigidity_bias", 0.0))
	var stress_bias: float = float(scenario.get("stress_bias", 0.0))
	var clean_bias: float = float(scenario.get("cleanliness_bias", 0.0))
	var vio_bias: float = float(scenario.get("violence_bias", 0.0))

	var sky_pct: float = clampf(eng.city_sky_ratio, 0.0, 1.0)
	var resource_surplus: float = clampf((eng.wood + eng.clay) / 160.0, 0.0, 1.5)
	var vault_density: float = float(eng.vault_count) * 3.8
	var wall_pressure: float = float(eng.wall_count) * 6.5
	var dome_bonus: float = float(eng.leaf_dome_count) * 9.5
	var lime_rigidity: float = float(eng.lime_count) * 2.2
	var rot_pressure: float = float(eng.rot_count) * 6.0
	var frost_ratio: float = float(eng.frostbitten_count + eng.downed_count) / maxf(1.0, float(eng.citizens.size()))
	var protest_ratio: float = float(eng.protesting_count) / maxf(1.0, float(eng.citizens.size()))

	# 6 维内分泌激素（软饱和方程）
	var dop_raw: float = 48.0 + resource_surplus * 20.0 + supply_bias * 0.65 + dome_bonus * 0.8 + (8.0 if eng.a_prime_accepted else 0.0)
	var oxy_raw: float = 52.0 + sky_pct * 20.0 + dome_bonus * 1.1 - wall_pressure * 0.9 - protest_ratio * 32.0 - rigidity_bias * 0.35
	var cor_raw: float = 34.0 + stress_bias * 0.7 + frost_ratio * 42.0 + rot_pressure * 1.2 + wall_pressure * 0.8 + rigidity_bias * 0.45 - dome_bonus * 0.6
	var adr_raw: float = 38.0 + frost_ratio * 36.0 + protest_ratio * 34.0 + (10.0 if not eng.kiln_lit else 0.0) + maxf(0.0, stress_bias) * 0.5
	var ser_raw: float = 46.0 + eng.order_score * 0.25 + eng.cleanliness_score * 0.16 + clean_bias * 0.3 - rot_pressure * 1.4 - (12.0 if eng.a_prime_stake_placed and not eng.a_prime_demolished else 0.0)
	var mel_raw: float = 50.0 + (1.0 - sky_pct) * 22.0 + vault_density * 0.7 - dome_bonus * 0.9

	var hormones: Dictionary = {
		"dop": _soft_sat(dop_raw),
		"oxy": _soft_sat(oxy_raw),
		"cor": _soft_sat(cor_raw),
		"adr": _soft_sat(adr_raw),
		"ser": _soft_sat(ser_raw),
		"mel": _soft_sat(mel_raw),
	}

	# 4 维热力学熵债
	var eco_debt: float = _clamp_debt(18.0 + float(eng.kiln_count) * 8.0 + vault_density * 0.9 + lime_rigidity - dome_bonus * 1.4 + maxf(0.0, supply_bias) * 0.25)
	var ali_debt: float = _clamp_debt(14.0 + wall_pressure * 1.5 + protest_ratio * 48.0 + rigidity_bias * 0.75 + (18.0 if eng.a_prime_accepted else 0.0) - float(eng.corridor_count) * 5.0)
	var cog_debt: float = _clamp_debt(12.0 + (1.0 - sky_pct) * 48.0 + (14.0 if eng.moss_ever_purged_all else 0.0) - dome_bonus * 1.2)
	var vio_debt: float = _clamp_debt(10.0 + wall_pressure * 1.1 + rot_pressure * 1.3 + vio_bias * 0.9 + protest_ratio * 35.0)

	var debts: Dictionary = {
		"eco": eco_debt,
		"ali": ali_debt,
		"cog": cog_debt,
		"vio": vio_debt,
	}

	# 4 种非线性变构酶（纯阈值物理涌现，绝无基因 ID 判断）
	var enzymes: Array[String] = []
	if float(hormones["cor"]) < 38.0 and (eng.cleanliness_score + clean_bias * 0.5) >= 78.0 and (supply_bias >= 20.0 or resource_surplus >= 1.15):
		enzymes.append("purification_purge")
	if vio_debt >= 52.0 and rigidity_bias >= 18.0:
		enzymes.append("iron_unifier")
	if supply_bias >= 24.0 and eng.a_prime_accepted:
		enzymes.append("predator_usurper")
	if (eng.moss_unlocked_mutation_d or eng.corridor_count >= 2) and float(hormones["oxy"]) >= 56.0 and not eng.a_prime_accepted:
		enzymes.append("enlightenment_breaker")

	# 双向反噬规则影响短句（供 HUD 与仿真层透出；前期避免剧透终局词）
	var is_early_gen: bool = (eng.generation < 3)
	var active_effects: Array[String] = []
	if float(hormones["cor"]) >= 68.0:
		active_effects.append("高压皮质醇 (COR≥68)：采集×0.75，易焦虑抗议并滋生孢子")
	if eco_debt >= 62.0:
		active_effects.append("生态枯竭债 (≥62)：采集产出×0.65，需减耗护林")
	if enzymes.has("purification_purge"):
		var blocked_purge: bool = false
		for law: Dictionary in eng.active_laws:
			if bool(law.get("block_auto_purge", false)):
				blocked_purge = true
				break
		if blocked_purge:
			active_effects.append(("严苛洁净律受制：" if is_early_gen else "纯化倾向受制：") + "祖训已禁止擅自石灰刷净")
		else:
			var prefix: String = "严苛洁净律倾向：" if is_early_gen else "纯化自动抹除："
			active_effects.append("%s每 16s 自行刷净一格%s" % [prefix, str(scenario.get("moss_name", "墙缝湿苔"))])
	if enzymes.has("enlightenment_breaker"):
		active_effects.append("共生协同：采集与回暖×1.15，居民心情缓升")
	if enzymes.has("iron_unifier"):
		active_effects.append("刚性筑垒：隔离壁垒锁定，墙外怨气加剧")
	if enzymes.has("predator_usurper"):
		active_effects.append("过剩扩张：高塔增产加速生态熵债攀升")
	if not eng.active_laws.is_empty():
		active_effects.append("生效祖训：%d 条（已叠算燃耗/采集/士气）" % eng.active_laws.size())

	# 表型诊断（第 1–2 代采用中性早期表型词，防止剧透后期走向）
	var phenotype: String = "张力演进过渡体"
	if enzymes.has("purification_purge"):
		phenotype = "极洁恒温温室体" if is_early_gen else "道德清洗神权体"
	elif enzymes.has("predator_usurper"):
		phenotype = "能源扩张巨构体" if is_early_gen else "黑金掠夺巨构体"
	elif enzymes.has("iron_unifier"):
		phenotype = "严律刚性筑垒体" if is_early_gen else "铁幕和平活化石"
	elif enzymes.has("enlightenment_breaker") and eng.leaf_dome_count > 0:
		phenotype = "有氧跃迁共生体"
	elif float(hormones["cor"]) >= 66.0:
		phenotype = "高压冷钢紧绷体"
	elif float(hormones["oxy"]) >= 60.0 and sky_pct >= 0.72:
		phenotype = "敞亮公地共生体"

	var summary: String = "%s · DOP %.0f / OXY %.0f / COR %.0f" % [
		phenotype,
		float(hormones["dop"]),
		float(hormones["oxy"]),
		float(hormones["cor"]),
	]

	return {
		"hormones": hormones,
		"debts": debts,
		"enzymes": enzymes,
		"active_effects": active_effects,
		"phenotype_label": phenotype,
		"summary_line": summary,
	}
