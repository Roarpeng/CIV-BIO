export type AppLocale = 'zh' | 'en';

const LOCALE_STORAGE_KEY = 'civ_bio_locale_v1';

export function loadAppLocale(): AppLocale {
  try {
    if (typeof localStorage === 'undefined') return 'zh';
    const v = localStorage.getItem(LOCALE_STORAGE_KEY);
    return v === 'en' ? 'en' : 'zh';
  } catch {
    return 'zh';
  }
}

export function saveAppLocale(locale: AppLocale): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export interface LocaleStrings {
  brandSub: string;
  heroTitle: string;
  heroDesc: string;
  startTrialCta: string;
  participantCta: string;
  continueRunCta: string;
  sandboxCta: string;
  rouletteCta: string;
  sovereignCta: string;
  settingsLabel: string;
  demoBadge: string;
  wishlistCta: string;
  navTrial: string;
  navWeb: string;
  navCodex: string;
  navForge: string;
  navAtlas: string;
  navSovereign: string;
  navVerdict: string;
  funRoulette: string;
  funDispatch: string;
  funAlchemy: string;
  verdictTitle: string;
  verdictExport: string;
  expNextGen: string;
  expFinalGavel: string;
  expMeterOrder: string;
  expMeterHeart: string;
  expMeterMut: string;
  expMirrorBtn: string;
  expGodModeBtn: string;
  expPetriTitle: string;
  expPetriHint: string;
  expPromptLabel: string;
  expPromptPlaceholder: string;
  expPromptSubmit: string;
  expSurpriseBtn: string;
  expReadyBanner: string;
  expToolObserve: string;
  expToolMeteor: string;
  expToolBless: string;
  expToolWhisper: string;
}

const ZH_STRINGS: LocaleStrings = {
  brandSub: 'SPECULUM · 镜像审判 · 造物图谱',
  heroTitle: '你以为你在造世界',
  heroDesc: '删掉玻璃、垄断煤油、给石器时代空投核弹——后台那面毒舌镜子全程盯着你。五纪元后敲响法槌，当众揭露你的真面目。',
  startTrialCta: '开始镜像审判（6 大诅咒剧本）',
  participantCta: '以我之名入局',
  continueRunCta: '继续上一局',
  sandboxCta: '0 号自由沙盘',
  rouletteCta: '盲盒整活开局',
  sovereignCta: '主权协议',
  settingsLabel: '设置',
  demoBadge: 'STEAM 新品节免费试玩版 DEMO',
  wishlistCta: '加入 Steam 愿望单',
  navTrial: '审判局',
  navWeb: '因果网',
  navCodex: '神明账本',
  navForge: '造物工坊',
  navAtlas: '图鉴',
  navSovereign: '主权协议',
  navVerdict: '翻转镜面',
  funRoulette: '随机整活',
  funDispatch: '文明急件',
  funAlchemy: '配方悬赏',
  verdictTitle: 'SPECULUM · 终局镜像庭审',
  verdictExport: '导出高清审判海报 PNG',
  expNextGen: '下一代',
  expFinalGavel: '终局宣判',
  expMeterOrder: '秩序',
  expMeterHeart: '人心',
  expMeterMut: '异变',
  expMirrorBtn: '掀镜子',
  expGodModeBtn: '上帝后台',
  expPetriTitle: '活体种子培养皿',
  expPetriHint: '点胶囊操作',
  expPromptLabel: '直接告诉世界你想干嘛（CIV-LM 实时响应）',
  expPromptPlaceholder: '例如：废掉硅片，改用发酵池算账…',
  expPromptSubmit: '执行',
  expSurpriseBtn: '突发状况',
  expReadyBanner: '自研 CIV-LM 神经引擎就绪 · 点 3D 建筑、拍抉择牌，或在下方直接打字改变世界',
  expToolObserve: '走近看人',
  expToolMeteor: '降下铁腕',
  expToolBless: '施以微光',
  expToolWhisper: '听全城议论',
};

const EN_STRINGS: LocaleStrings = {
  brandSub: 'SPECULUM · MIRROR VERDICT · CIV-BIO',
  heroTitle: 'You Thought You Built a World',
  heroDesc: 'Delete glass, monopolize oil, drop nukes in the Stone Age — a ruthless mirror watches every click. Five epochs later, the gavel falls on YOU.',
  startTrialCta: 'Start Mirror Trial (6 Runs)',
  participantCta: 'Enter as Myself',
  continueRunCta: 'Continue Run',
  sandboxCta: 'Earth-0 Sandbox',
  rouletteCta: 'Chaos Roulette',
  sovereignCta: 'Sovereign Pact',
  settingsLabel: 'Settings',
  demoBadge: 'STEAM NEXT FEST DEMO',
  wishlistCta: 'Wishlist on Steam',
  navTrial: 'Trials',
  navWeb: 'Web',
  navCodex: 'Codex',
  navForge: 'Forge',
  navAtlas: 'Atlas',
  navSovereign: 'Pact',
  navVerdict: 'Verdict',
  funRoulette: 'Spin Chaos',
  funDispatch: 'Dispatches',
  funAlchemy: 'Recipes',
  verdictTitle: 'SPECULUM · FINAL VERDICT COURT',
  verdictExport: 'Export Verdict Poster PNG',
  expNextGen: 'Next Gen',
  expFinalGavel: 'Final Verdict',
  expMeterOrder: 'Order',
  expMeterHeart: 'Empathy',
  expMeterMut: 'Mutate',
  expMirrorBtn: 'Mirror',
  expGodModeBtn: 'God Console',
  expPetriTitle: 'Living Seeds Dish',
  expPetriHint: 'Tap capsule',
  expPromptLabel: 'Tell the world what you want (CIV-LM live)',
  expPromptPlaceholder: 'e.g. Ban silicon, use bio-fermentation…',
  expPromptSubmit: 'Run',
  expSurpriseBtn: 'Twist',
  expReadyBanner: 'CIV-LM causal Transformer ready · Click buildings, pick choices, or type any decree below',
  expToolObserve: 'Inspect',
  expToolMeteor: 'Crackdown',
  expToolBless: 'Bless',
  expToolWhisper: 'Listen',
};

export function getLocaleStrings(locale: AppLocale): LocaleStrings {
  return locale === 'en' ? EN_STRINGS : ZH_STRINGS;
}
