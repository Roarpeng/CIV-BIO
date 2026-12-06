import imgAerobic from '../assets/images/wonder_aerobic_sanctuary_1796300696275.jpg';
import imgBlackbox from '../assets/images/wonder_blackbox_oligarch_1796300693624.jpg';
import imgColdHive from '../assets/images/wonder_cold_hive_rail_1796300698737.jpg';
import imgIronFossil from '../assets/images/wonder_iron_fossil_wall_1796300697574.jpg';
import imgPurification from '../assets/images/wonder_purification_spire_1796300700741.jpg';
import imgPredator from '../assets/images/wonder_predator_citadel_1796300757471.jpg';
import imgKintsugiReborn from '../assets/images/wonder_kintsugi_reborn_1796346835561.jpg';
import imgBioCeramicSpire from '../assets/images/wonder_bio_ceramic_spire_1796346836544.jpg';
import imgSomaticAscetic from '../assets/images/wonder_somatic_ascetic_1796352063251.jpg';
import imgCelestialInland from '../assets/images/wonder_celestial_inland_1796352065211.jpg';
import imgClockworkChivalry from '../assets/images/wonder_clockwork_chivalry_1796352066534.jpg';
import imgLacquerAlchemy from '../assets/images/wonder_lacquer_alchemy_1796352068103.jpg';
import imgPhotonicCrystal from '../assets/images/wonder_photonic_crystal_1796352068508.jpg';
import type { WonderVisualKey } from './narrativeTheatreModel';

export interface WonderArtworkAsset {
  src: string;
  alt: string;
  accentHex: string;
  filter?: string;
}

export const WONDER_ARTWORKS: Record<WonderVisualKey, WonderArtworkAsset> = {
  aerobic_sanctuary: {
    src: imgAerobic,
    alt: '有氧跃迁共生体终态奇观：阶梯砂岩与翡翠玻璃穹顶圣殿',
    accentHex: '#34D399',
  },
  blackbox_oligarch: {
    src: imgBlackbox,
    alt: '盲眼青铜听诊帝国奇观：无窗青铜阶梯金字塔与高压釜声学圣坛',
    accentHex: '#D49A42',
  },
  cold_hive_rail: {
    src: imgColdHive,
    alt: '零公差冷钢蚁巢奇观：纯正交银灰巨塔与刚性钢轨矩阵',
    accentHex: '#94A3B8',
  },
  iron_fossil_wall: {
    src: imgIronFossil,
    alt: '玄铁和平活化石奇观：封冻在低矮铅灰穹盖下的巨型无窗玄铁要塞',
    accentHex: '#64748B',
  },
  purification_spire: {
    src: imgPurification,
    alt: '象牙纯化神权体奇观：刺破暮空的纯白象牙尖塔与旋转圣环',
    accentHex: '#E9D5FF',
  },
  predator_citadel: {
    src: imgPredator,
    alt: '黑曜石铁腕捕食要塞奇观：刺穿水晶温室的猩红黑曜石战争尖刃',
    accentHex: '#F43F5E',
  },
  cancer_smokestack: {
    src: imgPredator,
    alt: '高燃癌变扩张体奇观：过热红黑风暴下的失控巨构',
    accentHex: '#FB7185',
    filter: 'saturate(1.18) contrast(1.06)',
  },
  fragile_garden: {
    src: imgAerobic,
    alt: '零阻悬浮温室智者奇观：零压强悬浮晶阁与柔和无防卫光幕',
    accentHex: '#7DD3FC',
    filter: 'brightness(1.08) hue-rotate(16deg) saturate(0.88)',
  },
  kintsugi_reborn: {
    src: imgKintsugiReborn,
    alt: '金缮重生圣殿奇观：裂痕处流淌液态黄金脉络与翡翠生物穹顶',
    accentHex: '#F59E0B',
  },
  bio_ceramic_spire: {
    src: imgBioCeramicSpire,
    alt: '白陶蜂窝张拉圣城奇观：虹彩白陶蜂窝尖塔与潮汐发酵塔',
    accentHex: '#E6DCC8',
  },
  somatic_ascetic: {
    src: imgSomaticAscetic,
    alt: '灵肉内观圣域奇观：云端高山阶梯禅院与古铜巨磬',
    accentHex: '#FDE68A',
  },
  celestial_inland: {
    src: imgCelestialInland,
    alt: '星象内陆观天城奇观：深陆红岩峡谷上的巨型青铜浑天观星塔与运河',
    accentHex: '#38BDF8',
  },
  clockwork_chivalry: {
    src: imgClockworkChivalry,
    alt: '发条重甲钟表联邦奇观：锻钢青铜要塞与巨型黄铜钟盘齿轮城邦',
    accentHex: '#F59E0B',
  },
  lacquer_alchemy: {
    src: imgLacquerAlchemy,
    alt: '生漆活体器物城奇观：朱红黑曜石生漆宝塔与琥珀树脂发酵穹顶',
    accentHex: '#FB7185',
  },
  photonic_crystal: {
    src: imgPhotonicCrystal,
    alt: '光子无铜光脑殿奇观：多面体透明棱镜水晶大教堂与青金导光纤维',
    accentHex: '#67E8F9',
  },
};
