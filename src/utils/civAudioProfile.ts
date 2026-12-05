import type { ArchStyleId } from '../scene/archStyleResolver';
import type { EpochNumber } from '../engine/types';

export type CivAudioProfileId =
  | 'neolithic_kiln'
  | 'maritime_guild'
  | 'zen_pagoda'
  | 'bronze_acoustic'
  | 'cold_steel_hive'
  | 'clockwork_guild'
  | 'steam_foundry'
  | 'iron_curtain'
  | 'supercond_utopia'
  | 'moral_theocracy'
  | 'predator_usurper'
  | 'canal_astral'
  | 'eco_mycelium'
  | 'steppe_nomad'
  | 'megalith_chant'
  | 'quantum_cyber';

export interface CivAudioProfileSpec {
  id: CivAudioProfileId;
  label: string;
  instrumentTag: string;
  /** Fundamental scale frequencies in Hz used for interactive stingers & generative accents */
  scaleHz: number[];
  /** Low ambient drone root Hz */
  droneHz: number;
  /** Secondary ambient interval ratio (e.g. 1.5 = perfect fifth, 1.414 = tritone tension) */
  droneInterval: number;
  /** Primary oscillator flavor */
  wave: OscillatorType;
  /** Filter cutoff brightness (Hz) */
  filterHz: number;
  /** Ambient pulse interval in ms */
  pulseMs: number;
  /** Toggle click foley style */
  foleyKind: 'clay' | 'wood' | 'bronze' | 'steel' | 'brass' | 'steam' | 'crystal' | 'organ' | 'synth';
}

export const CIV_AUDIO_PROFILES: Record<CivAudioProfileId, CivAudioProfileSpec> = {
  neolithic_kiln: {
    id: 'neolithic_kiln',
    label: '泥陶窑火声景',
    instrumentTag: '陶埙五声 · 篝火噼啪',
    scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    droneHz: 130.81,
    droneInterval: 1.5,
    wave: 'sine',
    filterHz: 780,
    pulseMs: 4200,
    foleyKind: 'clay',
  },
  maritime_guild: {
    id: 'maritime_guild',
    label: '海港行会声景',
    instrumentTag: '鲁特拨弦 · 港湾船铃',
    scaleHz: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33],
    droneHz: 146.83,
    droneInterval: 1.5,
    wave: 'triangle',
    filterHz: 1350,
    pulseMs: 3600,
    foleyKind: 'wood',
  },
  zen_pagoda: {
    id: 'zen_pagoda',
    label: '雪峰禅院声景',
    instrumentTag: '铜钵泛音 · 木鱼清磬',
    scaleHz: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
    droneHz: 146.83,
    droneInterval: 1.5,
    wave: 'sine',
    filterHz: 960,
    pulseMs: 4800,
    foleyKind: 'wood',
  },
  bronze_acoustic: {
    id: 'bronze_acoustic',
    label: '黑铜声呐声景',
    instrumentTag: '青铜鸣钟 · 暗室回声',
    scaleHz: [196.0, 233.08, 261.63, 293.66, 349.23, 392.0],
    droneHz: 98.0,
    droneInterval: 1.498,
    wave: 'triangle',
    filterHz: 1120,
    pulseMs: 3800,
    foleyKind: 'bronze',
  },
  cold_steel_hive: {
    id: 'cold_steel_hive',
    label: '冷钢齿轨声景',
    instrumentTag: '正交继电器 · 钢轨脉冲',
    scaleHz: [220.0, 246.94, 261.63, 329.63, 349.23, 440.0],
    droneHz: 110.0,
    droneInterval: 1.5,
    wave: 'square',
    filterHz: 680,
    pulseMs: 2400,
    foleyKind: 'steel',
  },
  clockwork_guild: {
    id: 'clockwork_guild',
    label: '发条钟楼声景',
    instrumentTag: '黄铜擒纵 · 钟塔报时',
    scaleHz: [329.63, 369.99, 392.0, 493.88, 523.25, 659.25],
    droneHz: 164.81,
    droneInterval: 1.5,
    wave: 'triangle',
    filterHz: 1650,
    pulseMs: 2600,
    foleyKind: 'brass',
  },
  steam_foundry: {
    id: 'steam_foundry',
    label: '红砖蒸汽声景',
    instrumentTag: '汽笛五度 · 活塞吞吐',
    scaleHz: [174.61, 220.0, 261.63, 293.66, 349.23, 440.0],
    droneHz: 87.31,
    droneInterval: 1.5,
    wave: 'sawtooth',
    filterHz: 560,
    pulseMs: 2800,
    foleyKind: 'steam',
  },
  iron_curtain: {
    id: 'iron_curtain',
    label: '铁幕壁垒声景',
    instrumentTag: '低音铜号 · 铁砧定音鼓',
    scaleHz: [146.83, 155.56, 196.0, 220.0, 233.08, 293.66],
    droneHz: 73.42,
    droneInterval: 1.414,
    wave: 'sawtooth',
    filterHz: 420,
    pulseMs: 3900,
    foleyKind: 'steel',
  },
  supercond_utopia: {
    id: 'supercond_utopia',
    label: '超导浮环声景',
    instrumentTag: '利底亚晶琴 · 磁浮谐振',
    scaleHz: [349.23, 392.0, 440.0, 493.88, 523.25, 659.25, 783.99],
    droneHz: 174.61,
    droneInterval: 1.5,
    wave: 'sine',
    filterHz: 2200,
    pulseMs: 3400,
    foleyKind: 'crystal',
  },
  moral_theocracy: {
    id: 'moral_theocracy',
    label: '白玉神权声景',
    instrumentTag: '管风琴圣咏 · 圣殿大钟',
    scaleHz: [261.63, 329.63, 392.0, 523.25, 659.25],
    droneHz: 130.81,
    droneInterval: 1.5,
    wave: 'triangle',
    filterHz: 1050,
    pulseMs: 4400,
    foleyKind: 'organ',
  },
  predator_usurper: {
    id: 'predator_usurper',
    label: '掠夺尖塔声景',
    instrumentTag: '减五度警啸 · 金属利刃',
    scaleHz: [185.0, 207.65, 220.0, 261.63, 277.18, 369.99],
    droneHz: 92.5,
    droneInterval: 1.414,
    wave: 'sawtooth',
    filterHz: 720,
    pulseMs: 2900,
    foleyKind: 'steel',
  },
  canal_astral: {
    id: 'canal_astral',
    label: '运河观星声景',
    instrumentTag: '古琴泛音 · 水波星钟',
    scaleHz: [261.63, 293.66, 349.23, 392.0, 440.0, 523.25],
    droneHz: 130.81,
    droneInterval: 1.333,
    wave: 'sine',
    filterHz: 1400,
    pulseMs: 4000,
    foleyKind: 'bronze',
  },
  eco_mycelium: {
    id: 'eco_mycelium',
    label: '菌丝生态声景',
    instrumentTag: '风铃木琴 · 森林呼吸',
    scaleHz: [329.63, 392.0, 440.0, 493.88, 587.33, 659.25],
    droneHz: 164.81,
    droneInterval: 1.5,
    wave: 'sine',
    filterHz: 1450,
    pulseMs: 4300,
    foleyKind: 'wood',
  },
  steppe_nomad: {
    id: 'steppe_nomad',
    label: '草原游牧声景',
    instrumentTag: '马头琴泛音 · 骨笛与皮鼓',
    scaleHz: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0],
    droneHz: 110.0,
    droneInterval: 1.5,
    wave: 'triangle',
    filterHz: 1020,
    pulseMs: 3700,
    foleyKind: 'clay',
  },
  megalith_chant: {
    id: 'megalith_chant',
    label: '巨石圣咏声景',
    instrumentTag: '石阵回响 · 铭碑铜钟',
    scaleHz: [196.0, 220.0, 261.63, 293.66, 329.63, 392.0],
    droneHz: 98.0,
    droneInterval: 1.5,
    wave: 'sine',
    filterHz: 880,
    pulseMs: 4500,
    foleyKind: 'bronze',
  },
  quantum_cyber: {
    id: 'quantum_cyber',
    label: '量子相干声景',
    instrumentTag: '脉冲晶振 · 相干和声',
    scaleHz: [329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99],
    droneHz: 164.81,
    droneInterval: 1.5,
    wave: 'triangle',
    filterHz: 2400,
    pulseMs: 3100,
    foleyKind: 'synth',
  },
};

/**
 * Maps an active architectural identity & epoch to its bespoke Civilization Audio Profile.
 */
export function resolveCivAudioProfile(
  archStyleId: ArchStyleId,
  epoch: EpochNumber,
): CivAudioProfileSpec {
  switch (archStyleId) {
    case 'iron_obsidian_fortress':
      return CIV_AUDIO_PROFILES.iron_curtain;
    case 'moral_theocracy_sanctum':
      return CIV_AUDIO_PROFILES.moral_theocracy;
    case 'predator_usurper_hive':
      return CIV_AUDIO_PROFILES.predator_usurper;
    case 'supercond_levitation_utopia':
    case 'photonic_crystal_citadel':
      return CIV_AUDIO_PROFILES.supercond_utopia;
    case 'bronze_acoustic_labyrinth':
      return CIV_AUDIO_PROFILES.bronze_acoustic;
    case 'cold_steel_honeycomb':
      return CIV_AUDIO_PROFILES.cold_steel_hive;
    case 'martial_zen_pagoda':
    case 'lacquer_organic_sanctuary':
      return CIV_AUDIO_PROFILES.zen_pagoda;
    case 'canal_astral_dome':
      return CIV_AUDIO_PROFILES.canal_astral;
    case 'clockwork_gothic_castle':
    case 'heliostat_brass_pneumatic':
      return CIV_AUDIO_PROFILES.clockwork_guild;
    case 'eco_mycelium_haven':
    case 'aeolian_hydro_timber':
      return CIV_AUDIO_PROFILES.eco_mycelium;
    case 'nomadic_steppe_yurts':
    case 'terraced_step_ziggurat':
      return CIV_AUDIO_PROFILES.steppe_nomad;
    case 'oral_megalith_amphitheater':
    case 'white_ceramic_tensile':
      return CIV_AUDIO_PROFILES.megalith_chant;
    case 'classical_humanist_atelier':
    case 'earth_e2_maritime_guild':
      return CIV_AUDIO_PROFILES.maritime_guild;
    case 'earth_e1_kiln_settlement':
      return CIV_AUDIO_PROFILES.neolithic_kiln;
    case 'earth_e3_steam_foundry':
      return CIV_AUDIO_PROFILES.steam_foundry;
    case 'earth_e4_glass_metropolis':
    case 'earth_e5_quantum_garden':
      return CIV_AUDIO_PROFILES.quantum_cyber;
    default:
      return epoch <= 1
        ? CIV_AUDIO_PROFILES.neolithic_kiln
        : epoch === 2
          ? CIV_AUDIO_PROFILES.maritime_guild
          : epoch === 3
            ? CIV_AUDIO_PROFILES.steam_foundry
            : CIV_AUDIO_PROFILES.quantum_cyber;
  }
}
