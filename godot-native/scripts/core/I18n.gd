class_name I18n
extends RefCounted

## 轻量级中 / 英双语词典（解锁 Steam 国区 ¥52 + 美区 $14.99 全球市场）
## 严格反剧透：仅描述当下寒冬生存、制度与日常口令，不提前暗示后续剧本走向。

static var lang: String = "zh" # "zh" | "en"

const TEXT: Dictionary = {
	"title_sub": {"zh": "选择你的基因敲除剧本（5 选 1）", "en": "Choose a Gene-Knockout Scenario (5)"},
	"title_intro": {"zh": "把人放进严冬，看每一句权宜之计如何把天砌窄。", "en": "Drop humanity into winter. Watch every pragmatic rule narrow the sky."},
	"cta_start": {"zh": "点燃第一座窑火 · 进入第 1 代 ▶", "en": "Light the First Kiln · Enter Gen 1 ▶"},
	"cta_continue": {"zh": "继续第 %d 代进度 · %s", "en": "Continue Gen %d · %s"},
	"name_ph": {"zh": "掌事姓名", "en": "Founder name"},
	"role_ph": {"zh": "身份职责", "en": "Role"},
	"motto_ph": {"zh": "你的第一代口头禅（例：先活过今晚再说）", "en": "Gen-1 motto (e.g. survive tonight first)"},
	"btn_decree": {"zh": "口令", "en": "Decree"},
	"btn_law": {"zh": "祖训", "en": "Laws"},
	"btn_send": {"zh": "发送", "en": "Send"},
	"btn_dossier": {"zh": "档案", "en": "Dossier"},
	"btn_menu": {"zh": "主菜单", "en": "Menu"},
	"btn_gear": {"zh": "菜单", "en": "Menu"},
	"btn_restart": {"zh": "重开本局", "en": "Restart Run"},
	"btn_sfx_on": {"zh": "音效开", "en": "SFX On"},
	"btn_sfx_off": {"zh": "静音", "en": "Muted"},
	"btn_lang": {"zh": "EN", "en": "中"},
	"btn_pause": {"zh": "暂停", "en": "Pause"},
	"btn_resume": {"zh": "继续", "en": "Resume"},
	"btn_cam_close": {"zh": "贴近", "en": "Close"},
	"btn_cam_std": {"zh": "标准", "en": "Std"},
	"btn_cam_over": {"zh": "俯瞰", "en": "Over"},
	"btn_next_gen": {"zh": "熬过寒夜 → 30年后", "en": "Survive → +30 yrs"},
	"btn_to_dual": {"zh": "双岛照见 · 120年后", "en": "Speculum · +120 yrs"},
	"btn_export_poster": {"zh": "导出镜像判决书 PNG", "en": "Export Verdict PNG"},
	"btn_copy_seed": {"zh": "复制挑战种子码", "en": "Copy Seed Code"},
	"dossier_title": {"zh": "呈堂证供 · 基因与成就档案", "en": "Dossier · Bio-State & Achievements"},
	"dossier_close": {"zh": "收起", "en": "Close"},
	"dossier_laws": {"zh": "生效中的祖训", "en": "Active Household Laws"},
	"dossier_bio_effects": {"zh": "生理 / 熵债实时法则", "en": "Active Bio & Entropy Rules"},
	"dossier_fallen": {"zh": "寒夜逝者名录", "en": "Fallen Citizens"},
	"dossier_fallen_empty": {"zh": "尚无居民冻毙于寒夜。", "en": "No citizen has perished in the frost yet."},
	"dossier_decrees": {"zh": "呈堂证供 · 自由口令记录", "en": "Record · Decree History"},
	"dossier_ancient_demolished": {"zh": "拆除老城砖次数", "en": "Ancient Bricks Demolished"},
	"law_hint": {"zh": "每道祖训将写入城规，持续影响耗柴、采集、清扫倾向与人心（保留最近 4 条）。", "en": "Each decree becomes lasting law affecting fuel, gathering, purging, and morale (last 4 active)."},
	"law_empty": {"zh": "尚未立下祖训——居民暂时按寒夜惯例行事。", "en": "No household law yet—citizens act on winter habit."},
	"menu_title": {"zh": "聚落菜单", "en": "Settlement Menu"},
	"menu_close": {"zh": "返回聚落", "en": "Return"},
	"seed_ph": {"zh": "可选：粘贴 SPECULUM1:... 挑战种子码复现同局", "en": "Optional: Paste SPECULUM1:... challenge seed"},
	"decree_ph": {"zh": "颁布祖训：加厚窑壁 / 匀柴暖外巷 / 严控火份…", "en": "Issue law: thicken kilns / share wood / tighten rations…"},
}


static func toggle_lang() -> String:
	lang = "en" if lang == "zh" else "zh"
	return lang


static func t(key: String) -> String:
	if not TEXT.has(key):
		return key
	var entry: Dictionary = TEXT[key]
	return str(entry.get(lang, entry.get("zh", key)))
