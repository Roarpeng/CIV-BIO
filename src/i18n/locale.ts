export type AppLocale = 'zh' | 'en';

const LOCALE_STORAGE_KEY = 'civ_bio_locale_v1';

export function loadAppLocale(): AppLocale {
  try {
    const v = localStorage.getItem(LOCALE_STORAGE_KEY);
    return v === 'en' ? 'en' : 'zh';
  } catch {
    return 'zh';
  }
}

export function saveAppLocale(locale: AppLocale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage quota errors
  }
}

export interface LocaleStrings {
  brandSub: string;
  heroTitle: string;
  heroDesc: string;
  startTrialCta: string;
  sandboxCta: string;
  rouletteCta: string;
  sovereignCta: string;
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
}

const ZH_STRINGS: LocaleStrings = {
  brandSub: 'SPECULUM · 镜像审判 · 造物图谱',
  heroTitle: '你以为你在造世界',
  heroDesc: '删掉玻璃、垄断煤油、给石器时代空投核弹——后台那面毒舌镜子全程盯着你。五纪元后敲响法槌，当众揭露你的真面目。',
  startTrialCta: '开始镜像审判（6 大诅咒剧本）',
  sandboxCta: '0 号自由沙盘',
  rouletteCta: '盲盒整活开局',
  sovereignCta: '主权协议',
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
};

const EN_STRINGS: LocaleStrings = {
  brandSub: 'SPECULUM · MIRROR VERDICT · CIV-BIO',
  heroTitle: 'You Thought You Built a World',
  heroDesc: 'Delete glass, monopolize oil, drop nukes in the Stone Age — a ruthless mirror watches every click. Five epochs later, the gavel falls on YOU.',
  startTrialCta: 'Start Mirror Trial (6 Cursed Runs)',
  sandboxCta: 'Earth-0 Sandbox',
  rouletteCta: 'Chaos Roulette',
  sovereignCta: 'Sovereign Pact',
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
};

export function getLocaleStrings(locale: AppLocale): LocaleStrings {
  return locale === 'en' ? EN_STRINGS : ZH_STRINGS;
}
