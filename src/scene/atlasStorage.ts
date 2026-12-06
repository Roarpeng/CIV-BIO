import type { ArchStyleId } from './archStyleResolver';
import type { WonderVisualKey } from './narrativeTheatreModel';

export interface DiscoveredCivEntry {
  archStyleId: ArchStyleId;
  civilizationName: string;
  archLabel: string;
  socialLabel: string;
  wonderKey: WonderVisualKey;
  peakDivergence: number;
  testimonyQuote: string;
  discoveredAt: number;
}

export interface AtlasCatalogSlot {
  archStyleId: ArchStyleId;
  title: string;
  crypticHint: string;
  wonderKey: WonderVisualKey;
}

const STORAGE_KEY = 'civ_bio_heretic_atlas_v2';

export const ATLAS_CATALOG_SLOTS: AtlasCatalogSlot[] = [
  { archStyleId: 'earth_e1_kiln_settlement', title: '红陶古典聚落', crypticHint: '在 E1 观察完整人类火种', wonderKey: 'aerobic_sanctuary' },
  { archStyleId: 'earth_e2_maritime_guild', title: '大航海贸易港城', crypticHint: '在 E2 见证远洋帆船与钟楼', wonderKey: 'aerobic_sanctuary' },
  { archStyleId: 'earth_e3_steam_foundry', title: '蒸汽电气都会', crypticHint: '在 E3 经历烟囱与电网交汇', wonderKey: 'aerobic_sanctuary' },
  { archStyleId: 'earth_e4_glass_metropolis', title: '硅基宇航都会', crypticHint: '在 E4 仰望航天与芯片之城', wonderKey: 'aerobic_sanctuary' },
  { archStyleId: 'earth_e5_quantum_garden', title: '有氧跃迁量子圣殿', crypticHint: '走完 0 号地球完整五纪元', wonderKey: 'aerobic_sanctuary' },
  { archStyleId: 'bronze_acoustic_labyrinth', title: '盲眼青铜听诊帝国', crypticHint: '试着从历史中抹去“玻璃”', wonderKey: 'blackbox_oligarch' },
  { archStyleId: 'cold_steel_honeycomb', title: '零公差冷钢蚁巢', crypticHint: '试着夺走世界的“橡胶”弹性', wonderKey: 'cold_hive_rail' },
  { archStyleId: 'martial_zen_pagoda', title: '灵肉内观苦修圣域', crypticHint: '夺走“柳树叶”或“医药”止痛之源', wonderKey: 'somatic_ascetic' },
  { archStyleId: 'canal_astral_dome', title: '星象内陆观天城', crypticHint: '拔除“指南针”，让大海沦为迷雾', wonderKey: 'celestial_inland' },
  { archStyleId: 'clockwork_gothic_castle', title: '发条重甲钟表城邦', crypticHint: '让炼丹师从未点燃“火药”', wonderKey: 'clockwork_chivalry' },
  { archStyleId: 'lacquer_organic_sanctuary', title: '生漆活体器物城', crypticHint: '跳过“陶器”，改由植物汁液筑器', wonderKey: 'lacquer_alchemy' },
  { archStyleId: 'photonic_crystal_citadel', title: '光子无铜棱镜圣堂', crypticHint: '拔除“铜缆”，逼出纯光导文明', wonderKey: 'photonic_crystal' },
  { archStyleId: 'white_ceramic_tensile', title: '白陶蜂窝张拉圣城', crypticHint: '从工业骨架中抽走“钢铁”', wonderKey: 'bio_ceramic_spire' },
  { archStyleId: 'oral_megalith_amphitheater', title: '巨石声律口述联邦', crypticHint: '抹去“文字”，靠回声保存千年史诗', wonderKey: 'celestial_inland' },
  { archStyleId: 'nomadic_steppe_yurts', title: '逐草穹帐游牧联邦', crypticHint: '拔除“农耕”，拒绝被土地固定', wonderKey: 'bio_ceramic_spire' },
  { archStyleId: 'terraced_step_ziggurat', title: '阶梯运河水网城邦', crypticHint: '拔除“轮轴”，以水路与阶梯筑城', wonderKey: 'celestial_inland' },
  { archStyleId: 'aeolian_hydro_timber', title: '风帆潮汐低耗慢城', crypticHint: '拒绝“蒸汽机”或“煤油”化石暴燃', wonderKey: 'bio_ceramic_spire' },
  { archStyleId: 'heliostat_brass_pneumatic', title: '定日镜黄铜气动城', crypticHint: '拔除“电网”或“冷链”，走纯光热气动', wonderKey: 'clockwork_chivalry' },
  { archStyleId: 'eco_mycelium_haven', title: '活体菌丝生态穹城', crypticHint: '走入低耗蛰伏与生物算力共生路线', wonderKey: 'kintsugi_reborn' },
  { archStyleId: 'classical_humanist_atelier', title: '古典人文工坊圣城', crypticHint: '拔除现代算力或人工智能，重归人文尺标', wonderKey: 'kintsugi_reborn' },
  { archStyleId: 'supercond_levitation_utopia', title: '零阻悬浮温室智者', crypticHint: '提前注入“室温超导”并在 E2 观察', wonderKey: 'fragile_garden' },
  { archStyleId: 'moral_theocracy_sanctum', title: '象牙纯化神权体', crypticHint: '见证零压强温室触发道德清洗相变', wonderKey: 'purification_spire' },
  { archStyleId: 'iron_obsidian_fortress', title: '玄铁和平活化石', crypticHint: '注入“绝对武力”或在危机中选铁血锁死', wonderKey: 'iron_fossil_wall' },
  { archStyleId: 'predator_usurper_hive', title: '黑曜石铁腕捕食要塞', crypticHint: '赐下“上帝材料”或在危机中押注掠夺跃迁', wonderKey: 'predator_citadel' },
];

export function loadDiscoveredAtlas(): Record<string, DiscoveredCivEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function recordDiscovery(
  current: Record<string, DiscoveredCivEntry>,
  entry: Omit<DiscoveredCivEntry, 'discoveredAt'>,
): { next: Record<string, DiscoveredCivEntry>; isNew: boolean } {
  const existing = current[entry.archStyleId];
  const isNew = !existing;
  const nextEntry: DiscoveredCivEntry = {
    ...entry,
    peakDivergence: existing
      ? Math.max(existing.peakDivergence, entry.peakDivergence)
      : entry.peakDivergence,
    discoveredAt: existing?.discoveredAt ?? Date.now(),
  };
  const next = { ...current, [entry.archStyleId]: nextEntry };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return { next, isNew };
}
