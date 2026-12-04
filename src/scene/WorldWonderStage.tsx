import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonumentArchetype } from './scrollChoreographer';
import type { WonderPresentation } from './morphogenesisTreeModel';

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
import type { UnifiedWonderArtworkKey } from './morphogenesisTreeModel';

interface WorldWonderStageProps {
  wonder: WonderPresentation;
  onOpenCodex: () => void;
}

interface WonderArtSpec {
  src: string;
  alt: string;
  filter?: string;
  imgClass?: string;
}

const WONDER_IMAGE_MAP: Record<MonumentArchetype, WonderArtSpec> = {
  aerobic_sanctuary: {
    src: imgAerobic,
    alt: '有氧跃迁共生体终态奇观：阶梯砂岩与翡翠玻璃穹顶圣殿，笼罩在呼吸的负熵极光护盾之下',
  },
  blackbox_oligarch: {
    src: imgBlackbox,
    alt: '黑盒寡头文明终态奇观：无窗青铜阶梯金字塔与铜制高压釜，顶端架设垄断星空的金色抛物面镜',
  },
  cold_hive_rail: {
    src: imgColdHive,
    alt: '精密冷血蚁巢终态奇观：零曲线纯正交银灰巨塔与多层刚性钢轨高架矩阵',
  },
  iron_fossil_wall: {
    src: imgIronFossil,
    alt: '铁幕和平活化石终态奇观：封冻在低矮铅灰穹盖下的巨型无窗玄铁要塞',
  },
  purification_spire: {
    src: imgPurification,
    alt: '道德清洗神权体终态奇观：刺破暮紫夜空的纯白象牙尖塔与旋转圣环',
  },
  predator_citadel: {
    src: imgPredator,
    alt: '铁腕捕食要塞终态奇观：刺穿碎裂水晶温室的猩红黑曜石战争尖刃',
  },
  cancer_smokestack: {
    src: imgPredator,
    alt: '高燃癌变扩张体终态奇观：在过热红黑风暴下濒临裂解的失控巨构',
    filter: 'saturate(1.2) contrast(1.06)',
  },
  fragile_garden: {
    src: imgAerobic,
    alt: '脆弱温室智者终态奇观：零压强悬浮晶阁与柔和无防卫光幕',
    filter: 'brightness(1.08) hue-rotate(16deg) saturate(0.85)',
  },
};

const OVERRIDE_ARTWORKS: Record<NonNullable<UnifiedWonderArtworkKey>, WonderArtSpec> = {
  kintsugi_reborn: {
    src: imgKintsugiReborn,
    alt: '金缮重生文明奇观：青铜黑曜石巨构在裂痕处流淌液态黄金金缮脉络，顶冠盛开半透明翡翠生物树脂穹顶与青铜听诊抛物镜',
  },
  bio_ceramic_spire: {
    src: imgBioCeramicSpire,
    alt: '异质陶骨奇观：无钢铁无化石燃料文明演化出的虹彩白陶蜂窝尖塔、水晶张拉帆与发光翡翠潮汐发酵塔',
    imgClass: 'scale-[1.14] object-[50%_78%] -translate-y-[8%]',
  },
  somatic_ascetic: {
    src: imgSomaticAscetic,
    alt: '灵肉内观圣域奇观：云端高山阶梯砂岩禅院、悬垂古铜巨磬与圣殿之巅同心金色经脉光环',
    imgClass: 'object-[50%_38%]',
  },
  celestial_inland: {
    src: imgCelestialInland,
    alt: '星象内陆观天城奇观：深陆红岩峡谷之上的巨型青铜浑天观星塔、发光青绿地下运河与星图金环',
    imgClass: 'object-[50%_40%]',
  },
  clockwork_chivalry: {
    src: imgClockworkChivalry,
    alt: '发条钟表重甲联邦奇观：锻钢青铜阶梯要塞与镶嵌巨型黄铜钟盘的精密扭簧齿轮城邦',
    imgClass: 'scale-[1.08] object-[50%_62%] -translate-y-[8%]',
  },
  lacquer_alchemy: {
    src: imgLacquerAlchemy,
    alt: '生漆活体器物城奇观：朱红黑曜石生漆层叠宝塔、暖金镶边与发光琥珀树脂发酵穹顶',
    imgClass: 'scale-[1.16] object-[50%_100%] -translate-y-[18%]',
  },
  photonic_crystal: {
    src: imgPhotonicCrystal,
    alt: '光子无铜光脑殿奇观：多面体透明棱镜水晶大教堂、青金导光神经纤维与悬浮菱形光学中继塔',
    imgClass: 'object-[50%_38%]',
  },
};

export function WorldWonderStage({ wonder, onOpenCodex }: WorldWonderStageProps) {
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const { repairProfile, culturalEvolution, chaosMirror } = wonder;
  const art = wonder.wonderArtworkKey
    ? OVERRIDE_ARTWORKS[wonder.wonderArtworkKey]
    : WONDER_IMAGE_MAP[wonder.archetype];
  const showFallback = Boolean(imgFailed[art.src]);

  const scoreTone = chaosMirror.antiEntropyTrack.color;

  const isWoundVisible =
    repairProfile.stage === 'wounded' || repairProfile.stage === 'compensating';
  const isKintsugiActive =
    repairProfile.stage === 'healing' || repairProfile.stage === 'kintsugi_reborn';

  return (
    <aside
      data-testid="world-wonder-stage"
      data-repair-stage={repairProfile.stage}
      data-cultural-ethos={culturalEvolution.ethosId}
      data-anti-entropy-track={chaosMirror.antiEntropyTrack.id}
      data-artwork-key={wonder.wonderArtworkKey ?? wonder.archetype}
      className="relative h-full w-full overflow-hidden bg-[#070B12] border-l border-[#D4B06A]/22 flex flex-col justify-between"
    >
      {/* Background High-Fidelity Civilization Wonder Illustration */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Styled fallback gradient container (Zero-Broken-Image Policy) */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 30%, ${wonder.accentColor}26, #090E17 72%)`,
          }}
        />

        {!showFallback && (
          <img
            key={art.src}
            src={art.src}
            alt={art.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed((prev) => ({ ...prev, [art.src]: true }))}
            style={{ filter: art.filter }}
            className={`w-full h-full object-cover object-center transition-opacity duration-500 ${art.imgClass ?? ''}`}
          />
        )}

        {/* Top subtle sky scrim for legibility */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#070B12]/85 via-[#070B12]/35 to-transparent pointer-events-none" />

        {/* Live Architectural Metamorphosis SVG Layer: Dome + Wound Fissures + Compensatory Prosthesis + Liquid-Gold Kintsugi Veins */}
        <svg
          viewBox="0 0 420 380"
          className="absolute inset-x-0 top-0 w-full h-[54%] pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wonderKintsugiSeam" x1="0" y1="1" x2="0.5" y2="0">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#FDE68A" stopOpacity="1" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          {/* Art-Deco brass corner brackets */}
          <path
            d="M 16 32 L 16 14 L 40 14 M 404 32 L 404 14 L 380 14"
            fill="none"
            stroke="#D4B06A"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />

          {/* 1. Anti-Entropy Horizon Dome Overlay */}
          {wonder.domeStyle === 'breathing_sanctuary' && (
            <g>
              <path
                d="M 36 185 A 174 140 0 0 1 384 185"
                fill="none"
                stroke="#6EE7B7"
                strokeOpacity="0.6"
                strokeWidth="1.4"
              />
              <path
                d="M 54 185 A 156 124 0 0 1 366 185"
                fill="none"
                stroke="#FDE68A"
                strokeOpacity="0.35"
                strokeDasharray="4 6"
                strokeWidth="1"
              />
            </g>
          )}

          {wonder.domeStyle === 'iron_ceiling' && (
            <g>
              <line x1="20" y1="74" x2="400" y2="74" stroke="#94A3B8" strokeWidth="2.4" strokeOpacity="0.8" />
              <line x1="20" y1="80" x2="400" y2="80" stroke="#475569" strokeWidth="1" strokeOpacity="0.6" />
            </g>
          )}

          {wonder.domeStyle === 'cracked_overheat' && (
            <g>
              <path
                d="M 36 180 A 174 135 0 0 1 196 48 M 226 48 A 174 135 0 0 1 384 180"
                fill="none"
                stroke="#FB7185"
                strokeOpacity="0.7"
                strokeWidth="1.6"
              />
              <path
                d="M 206 28 L 216 50 L 204 68 L 218 88"
                fill="none"
                stroke="#FDA4AF"
                strokeWidth="2"
              />
            </g>
          )}

          {wonder.domeStyle === 'rigid_grid' && (
            <g stroke="#38BDF8" strokeOpacity="0.32" strokeWidth="0.9">
              <rect x="26" y="42" width="368" height="142" fill="none" />
              <line x1="118" y1="42" x2="118" y2="184" />
              <line x1="210" y1="42" x2="210" y2="184" />
              <line x1="302" y1="42" x2="302" y2="184" />
              <line x1="26" y1="112" x2="394" y2="112" />
            </g>
          )}

          {wonder.domeStyle === 'zealot_halo' && (
            <g fill="none" stroke="#E9D5FF">
              <circle cx="210" cy="110" r="64" strokeOpacity="0.5" strokeWidth="1.2" />
              <circle cx="210" cy="110" r="92" strokeOpacity="0.25" strokeDasharray="3 5" strokeWidth="1" />
            </g>
          )}

          {wonder.domeStyle === 'skewed_bronze' && (
            <path
              d="M 30 184 C 95 110, 220 32, 392 146"
              fill="none"
              stroke="#FBBF24"
              strokeOpacity="0.65"
              strokeWidth="1.6"
            />
          )}

          {wonder.domeStyle === 'fragile_bubble' && (
            <path
              d="M 48 182 A 162 128 0 0 1 372 182"
              fill="none"
              stroke="#BAE6FD"
              strokeOpacity="0.6"
              strokeDasharray="6 5"
              strokeWidth="1.3"
            />
          )}

          {/* 2. Living Material Wound Fracture Fissures (during wounded/compensating stage) */}
          {isWoundVisible && (
            <g className="civ-wound-pulse">
              <path
                d="M 118 330 L 136 276 L 124 234 L 154 188 L 146 154"
                fill="none"
                stroke="#F43F5E"
                strokeOpacity="0.32"
                strokeWidth="5"
              />
              <path
                d="M 118 330 L 136 276 L 124 234 L 154 188 L 146 154"
                fill="none"
                stroke="#FDA4AF"
                strokeOpacity="0.82"
                strokeWidth="1.4"
              />
              <path
                d="M 304 326 L 288 272 L 298 228 L 274 186"
                fill="none"
                stroke="#FB7185"
                strokeOpacity="0.72"
                strokeWidth="1.2"
              />
            </g>
          )}

          {/* 3. Imaginative Compensatory Prosthesis Geometry */}
          {repairProfile.prosthesisKind === 'acoustic_dishes' && (
            <g fill="none" stroke="#FBBF24" strokeOpacity="0.52">
              <path d="M 142 156 A 48 48 0 0 1 178 112" strokeWidth="1.2" className="civ-flow-comp" />
              <path d="M 124 146 A 68 68 0 0 1 182 94" strokeWidth="0.9" strokeDasharray="3 5" />
              <path d="M 278 156 A 48 48 0 0 0 242 112" strokeWidth="1.2" className="civ-flow-comp" />
              <path d="M 296 146 A 68 68 0 0 0 238 94" strokeWidth="0.9" strokeDasharray="3 5" />
            </g>
          )}

          {repairProfile.prosthesisKind === 'exoskeleton_truss' && (
            <g fill="none" stroke="#38BDF8" strokeOpacity="0.48" strokeWidth="1">
              <path d="M 62 320 L 92 210 L 62 150 M 92 210 L 126 240" />
              <path d="M 358 320 L 328 210 L 358 150 M 328 210 L 294 240" />
              <line x1="76" y1="264" x2="112" y2="264" className="civ-flow-comp" />
              <line x1="344" y1="264" x2="308" y2="264" className="civ-flow-comp" />
            </g>
          )}

          {repairProfile.prosthesisKind === 'ceramic_lattice' && (
            <g fill="none" stroke="#FDE68A" strokeOpacity="0.45" strokeWidth="1">
              <polygon points="88,220 102,212 116,220 116,236 102,244 88,236" />
              <polygon points="304,220 318,212 332,220 332,236 318,244 304,236" />
              <path d="M 102 212 L 210 112 L 318 212" strokeDasharray="4 4" className="civ-flow-comp" />
            </g>
          )}

          {repairProfile.prosthesisKind === 'photonic_fibers' && (
            <g fill="none" stroke="#6EE7B7" strokeOpacity="0.52">
              <path d="M 48 310 C 110 210, 150 150, 210 96" strokeWidth="1.2" className="civ-flow-comp" />
              <path d="M 372 310 C 310 210, 270 150, 210 96" strokeWidth="1.2" className="civ-flow-comp" />
            </g>
          )}

          {repairProfile.prosthesisKind === 'tidal_spires' && (
            <g fill="none" stroke="#34D399" strokeOpacity="0.46">
              <ellipse cx="210" cy="316" rx="112" ry="18" strokeWidth="1.1" className="civ-flow-comp" />
              <ellipse cx="210" cy="316" rx="146" ry="26" strokeWidth="0.8" strokeDasharray="4 6" />
            </g>
          )}

          {/* 4. Liquid-Gold & Emerald Kintsugi Suture Veins (when healing or kintsugi_reborn!) */}
          {isKintsugiActive && (
            <g data-testid="wonder-kintsugi-overlay">
              {/* Left & right gold-emerald fracture weld seams */}
              <path
                d="M 118 334 L 136 278 L 124 236 L 154 190 L 176 154 L 210 124"
                fill="none"
                stroke="#F59E0B"
                strokeOpacity="0.28"
                strokeWidth="6"
              />
              <path
                d="M 118 334 L 136 278 L 124 236 L 154 190 L 176 154 L 210 124"
                fill="none"
                stroke="url(#wonderKintsugiSeam)"
                strokeWidth="1.9"
              />
              <path
                d="M 118 334 L 136 278 L 124 236 L 154 190 L 176 154 L 210 124"
                fill="none"
                stroke="#FEF3C7"
                strokeWidth="1.3"
                className="civ-flow-kintsugi"
              />

              <path
                d="M 304 330 L 286 274 L 298 232 L 270 186 L 246 152 L 210 124"
                fill="none"
                stroke="#34D399"
                strokeOpacity="0.24"
                strokeWidth="6"
              />
              <path
                d="M 304 330 L 286 274 L 298 232 L 270 186 L 246 152 L 210 124"
                fill="none"
                stroke="url(#wonderKintsugiSeam)"
                strokeWidth="1.7"
              />
              <path
                d="M 304 330 L 286 274 L 298 232 L 270 186 L 246 152 L 210 124"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.85"
                strokeWidth="1.1"
                className="civ-flow-kintsugi"
              />

              {/* Summit Kintsugi Star Weld */}
              <polygon
                points="210,116 213,122 219,124 213,126 210,132 207,126 201,124 207,122"
                fill="#FEF3C7"
              />
            </g>
          )}

          {/* 5. Dynamic Cultural Symbolic Overlays (5 distinct visual signatures for cultural branches) */}
          {wonder.culturalOverlay === 'qi_meridian_rings' && (
            <g fill="none" stroke="#FDE68A" data-testid="cultural-overlay-qi">
              <circle cx="210" cy="112" r="46" strokeOpacity="0.45" strokeWidth="1.1" className="civ-flow-comp" />
              <circle cx="210" cy="112" r="74" strokeOpacity="0.28" strokeDasharray="3 5" strokeWidth="0.9" />
              <line x1="210" y1="48" x2="210" y2="176" strokeOpacity="0.24" strokeDasharray="2 4" />
            </g>
          )}

          {wonder.culturalOverlay === 'armillary_star_rings' && (
            <g fill="none" stroke="#38BDF8" data-testid="cultural-overlay-armillary">
              <ellipse cx="210" cy="118" rx="88" ry="28" transform="rotate(-18 210 118)" strokeOpacity="0.5" strokeWidth="1.1" className="civ-flow-comp" />
              <ellipse cx="210" cy="118" rx="88" ry="28" transform="rotate(24 210 118)" stroke="#FDE68A" strokeOpacity="0.38" strokeWidth="0.9" strokeDasharray="4 4" />
              <circle cx="134" cy="90" r="2.2" fill="#FDE68A" />
              <circle cx="288" cy="144" r="2.2" fill="#38BDF8" />
            </g>
          )}

          {wonder.culturalOverlay === 'clockwork_gears' && (
            <g fill="none" stroke="#F59E0B" data-testid="cultural-overlay-clockwork">
              <circle cx="96" cy="126" r="32" strokeOpacity="0.42" strokeWidth="1.1" strokeDasharray="5 3" className="civ-flow-comp" />
              <circle cx="96" cy="126" r="14" strokeOpacity="0.35" strokeWidth="0.9" />
              <circle cx="324" cy="126" r="32" strokeOpacity="0.42" strokeWidth="1.1" strokeDasharray="5 3" className="civ-flow-comp" />
              <circle cx="324" cy="126" r="14" strokeOpacity="0.35" strokeWidth="0.9" />
            </g>
          )}

          {wonder.culturalOverlay === 'lacquer_waves' && (
            <g fill="none" stroke="#FB7185" data-testid="cultural-overlay-lacquer">
              <path d="M 48 164 Q 128 134 210 164 T 372 164" strokeOpacity="0.46" strokeWidth="1.2" className="civ-flow-comp" />
              <path d="M 64 144 Q 138 118 210 144 T 356 144" stroke="#FDE68A" strokeOpacity="0.36" strokeWidth="0.9" strokeDasharray="4 5" />
            </g>
          )}

          {wonder.culturalOverlay === 'prism_beams' && (
            <g fill="none" data-testid="cultural-overlay-prism">
              <path d="M 210 56 L 78 210 M 210 56 L 342 210" stroke="#38BDF8" strokeOpacity="0.44" strokeWidth="1.1" className="civ-flow-comp" />
              <path d="M 210 56 L 136 220 M 210 56 L 284 220" stroke="#FDE68A" strokeOpacity="0.34" strokeWidth="0.9" strokeDasharray="3 4" />
            </g>
          )}
        </svg>

        {/* Bottom measured contrast scrim for museum-grade legibility */}
        <div className="absolute inset-x-0 bottom-0 h-[65%] bg-gradient-to-t from-[#070B12] via-[#070B12]/94 to-transparent pointer-events-none" />
      </div>

      {/* Top Unboxed Wonder Header: Epoch + Equal Anti-Entropy Track + Earth 0 Divergence */}
      <div className="relative z-10 px-5 pt-4 flex items-center justify-between gap-2 text-[11px]">
        <span
          data-testid="wonder-epoch-header"
          className="text-[#D4B06A] tracking-[0.12em] font-medium truncate"
        >
          E{wonder.epoch} {wonder.isFinale ? '镜像终态' : '演进中'} ·{' '}
          <span style={{ color: chaosMirror.antiEntropyTrack.color }}>
            {chaosMirror.antiEntropyTrack.name}
          </span>
        </span>
        <span
          data-testid="wonder-earth-divergence"
          className="font-mono tabular-nums text-[#7DD3FC] shrink-0"
        >
          地球偏离 {chaosMirror.metrics.earthDivergence}%
        </span>
      </div>

      {/* Bottom Editorial Wonder Plaque (Amoral Cosmic Observatory: Zero Pills, Zero Thick Left Borders) */}
      <div className="relative z-10 px-5 pb-3 pt-2 flex flex-col gap-1.5">
        {/* 1. Civilization Morphology Title + 4 Amoral Cosmic Observatory Metrics */}
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <h2
              data-testid="wonder-phenotype-title"
              className="text-xl xl:text-[22px] font-semibold tracking-[0.05em] text-[#FAF7F0] leading-tight truncate"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {wonder.displayCivilizationName}
            </h2>
            <div className="shrink-0 text-right font-mono tabular-nums">
              <span className="text-[10.5px] text-[#94A3B8] mr-1">净抗熵</span>
              <span
                data-testid="wonder-negentropy-score"
                className="text-lg font-semibold"
                style={{ color: scoreTone }}
              >
                {chaosMirror.metrics.negentropyScore}
              </span>
            </div>
          </div>

          {/* 4 Pure Neutral Cosmic Observatory Readouts */}
          <div
            data-testid="wonder-cosmic-metrics"
            className="mt-1 grid grid-cols-4 gap-2 pt-1 border-t border-[#D4B06A]/22 font-mono tabular-nums text-[10px]"
          >
            <div>
              <div className="text-[#94A3B8]">抗熵赛道</div>
              <div className="font-semibold truncate" style={{ color: chaosMirror.antiEntropyTrack.color }}>
                {chaosMirror.antiEntropyTrack.shortTag}
              </div>
            </div>
            <div>
              <div className="text-[#94A3B8]">结构复杂度</div>
              <div className="text-[#FAF7F0] font-semibold">
                {chaosMirror.metrics.morphologicalDepth}
              </div>
            </div>
            <div>
              <div className="text-[#94A3B8]">形态可塑性</div>
              <div className="text-[#E2E8F0] font-semibold">
                {chaosMirror.metrics.plasticityIndex}
              </div>
            </div>
            <div>
              <div className="text-[#94A3B8]">0号地球偏离</div>
              <div className="text-[#7DD3FC] font-semibold">
                {chaosMirror.metrics.earthDivergence}%
              </div>
            </div>
          </div>
        </div>

        {/* 2. 0号地球镜像对照碑文 (Earth 0 Mirror Epitaph) */}
        <div
          data-testid="earth-mirror-epitaph"
          className="pt-1.5 border-t border-white/10 flex flex-col gap-0.5 text-[10.5px] leading-snug"
        >
          <p className="text-[#CBD5E1]/88 line-clamp-1">
            <span className="font-mono text-[#7DD3FC] mr-1.5">0号地球</span>
            {chaosMirror.mirrorEpitaph.earthLine.replace(/^0号地球[：:]\s*/, '')}
          </p>
          <p className="text-[#FAF7F0]/92 line-clamp-1">
            <span className="font-mono text-[#FDE68A] mr-1.5">
              {chaosMirror.mirrorEpitaph.source === 'qwen_live' ? '镜像·AI' : '本镜像'}
            </span>
            {chaosMirror.mirrorEpitaph.mirrorLine.replace(/^本镜像[：:]\s*/, '')}
          </p>
        </div>

        {/* 3. Cultural Ethos + Latest Chaos Structure (6-Axis Amoral Traits) */}
        <div
          data-testid="wonder-cultural-ethos"
          className="pt-1.5 border-t border-white/10 flex flex-col gap-0.5"
        >
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
            <span className="truncate font-semibold" style={{ color: culturalEvolution.accentColor }}>
              文化 · {culturalEvolution.ethosName}
            </span>
            <span className="shrink-0 text-[#CBD5E1]/90">
              {chaosMirror.latestEvent
                ? `${chaosMirror.latestEvent.operatorLabel} · ${chaosMirror.latestEvent.shortName}`
                : `异构 · ${culturalEvolution.activeEvent.heteromorphOrg}`}
            </span>
          </div>
          <p className="text-[10.5px] text-[#CBD5E1]/84 leading-snug line-clamp-1">
            {chaosMirror.latestEvent
              ? `${chaosMirror.latestEvent.traits.topology.label} / ${chaosMirror.latestEvent.traits.metabolism.label} / ${chaosMirror.latestEvent.traits.medium.label}${chaosMirror.latestEvent.traits.wildcard ? ` · ✦${chaosMirror.latestEvent.traits.wildcard.label}` : ''} — ${chaosMirror.latestEvent.mechanism}`
              : `《${culturalEvolution.activeEvent.eventTitle}》— ${culturalEvolution.activeEvent.culturalShift}`}
          </p>
        </div>

        {/* 4. Compact 3-Act Metabolic Triad when a Material Wound/Repair Arc is active */}
        {repairProfile.primaryArc && (
          <div
            data-testid="wonder-repair-triad"
            className="pt-1.5 border-t border-white/10 flex flex-col gap-1"
          >
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono tabular-nums">
              <span className="text-[#FDE68A] font-semibold">
                {repairProfile.stageLabel}
              </span>
              <span className="text-[#94A3B8]">
                代偿重构 {repairProfile.overallHealing}%
              </span>
            </div>

            <div className="h-[2.5px] w-full bg-white/10 overflow-hidden">
              <div
                style={{
                  width: `${repairProfile.overallHealing}%`,
                  background: isKintsugiActive
                    ? 'linear-gradient(90deg, #F59E0B, #FDE68A, #34D399)'
                    : 'linear-gradient(90deg, #FB7185, #F59E0B)',
                }}
                className="h-full transition-all duration-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-[10px] leading-tight">
              <div className="min-w-0">
                <div className="text-[#FDA4AF] font-semibold">缺失断口</div>
                <div className="text-[#CBD5E1]/90 truncate">
                  {repairProfile.primaryArc.lostOrgan}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-[#FDE68A] font-semibold">代偿异构</div>
                <div className="text-[#CBD5E1]/90 truncate">
                  {repairProfile.primaryArc.organShortName}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-[#6EE7B7] font-semibold">
                  {repairProfile.primaryArc.isRepairedAtCurrentEpoch ? '金缮愈合' : '重构源'}
                </div>
                <div className="text-[#CBD5E1]/90 truncate">
                  {repairProfile.primaryArc.isRepairedAtCurrentEpoch
                    ? repairProfile.primaryArc.repairShortName
                    : repairProfile.primaryArc.repairEpoch
                      ? `E${repairProfile.primaryArc.repairEpoch} ${repairProfile.primaryArc.healerShortName}`
                      : '演化重构中'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. Live Recharts Anti-Entropy Thermodynamic Chart */}
        {(() => {
          const activePoint =
            wonder.thermodynamicSeries[wonder.epoch - 1] ?? wonder.thermodynamicSeries[0];
          const compVal = activePoint?.compensationNet ?? 0;
          const debtVal = activePoint?.oxidationDebt ?? 0;
          const repairVal = activePoint?.repairPower ?? 0;
          const margin = activePoint?.netMargin ?? 0;
          return (
            <div
              data-testid="wonder-anti-entropy-chart"
              className="pt-1.5 border-t border-white/10"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono tabular-nums mb-1">
                <div className="flex items-center gap-2.5">
                  <span className="flex items-center gap-1 text-[#6EE7B7]">
                    <span className="w-1.5 h-1.5 inline-block bg-[#34D399]" />
                    代偿 {compVal}
                  </span>
                  <span className="flex items-center gap-1 text-[#FDE68A]">
                    <span className="w-1.5 h-1.5 inline-block bg-[#F59E0B]" />
                    重构 {repairVal}
                  </span>
                  <span className="flex items-center gap-1 text-[#FDA4AF]">
                    <span className="w-1.5 h-1.5 inline-block bg-[#FB7185]" />
                    熵债 {debtVal}
                  </span>
                </div>
                <span
                  data-testid="wonder-thermodynamic-margin"
                  className={margin >= 0 ? 'text-[#6EE7B7] font-semibold' : 'text-[#FDA4AF] font-semibold'}
                >
                  {margin >= 0 ? `负熵 +${margin}` : `熵压 ${margin}`}
                </span>
              </div>

              <div className="w-full h-[86px] bg-[#080D16]/75 border border-[#D4B06A]/18 px-1 pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={wonder.thermodynamicSeries}
                    margin={{ top: 6, right: 6, left: -24, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="wonderCompNetGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#34D399" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#34D399" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="wonderOxDebtGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FB7185" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#FB7185" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      stroke="rgba(212,176,106,0.1)"
                      strokeDasharray="2 4"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="epochLabel"
                      tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      ticks={[0, 40, 80]}
                      tick={{ fill: '#64748B', fontSize: 9, fontFamily: 'var(--font-mono)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <ReferenceLine
                      y={80}
                      stroke="#F43F5E"
                      strokeOpacity={0.7}
                      strokeDasharray="3 3"
                      label={{
                        value: '80 大氧化阈值',
                        position: 'insideTopLeft',
                        fill: '#FDA4AF',
                        fontSize: 9,
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(9, 14, 23, 0.96)',
                        border: '1px solid rgba(212, 176, 106, 0.35)',
                        borderRadius: '0px',
                        fontSize: '11px',
                        color: '#FAF7F0',
                        padding: '6px 10px',
                      }}
                      labelStyle={{ color: '#FDE68A', fontFamily: 'var(--font-mono)', marginBottom: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="compensationNet"
                      name="文明代偿净值"
                      stroke="#34D399"
                      strokeWidth={2}
                      fill="url(#wonderCompNetGrad)"
                      dot={{ r: 2.5, fill: '#34D399', stroke: '#070B12', strokeWidth: 1.2 }}
                      activeDot={{ r: 4, fill: '#6EE7B7' }}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="repairPower"
                      name="重构修复力"
                      stroke="#FDE68A"
                      strokeWidth={1.6}
                      strokeDasharray="4 2"
                      fill="none"
                      dot={{ r: 2.2, fill: '#FDE68A', stroke: '#070B12', strokeWidth: 1 }}
                      activeDot={{ r: 4, fill: '#FEF3C7' }}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="oxidationDebt"
                      name="热力学熵债"
                      stroke="#FB7185"
                      strokeWidth={1.8}
                      fill="url(#wonderOxDebtGrad)"
                      dot={{ r: 2.5, fill: '#FB7185', stroke: '#070B12', strokeWidth: 1.2 }}
                      activeDot={{ r: 4, fill: '#FDA4AF' }}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          );
        })()}

        {/* 6. Bottom Neutral Force Vector Summary + Codex Action */}
        <div className="pt-1 border-t border-white/10 flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono tabular-nums text-[#94A3B8] truncate">
            {chaosMirror.culturalVector.inwardOutward < 0 ? '向内修持' : '向外扩张'} ·{' '}
            {chaosMirror.culturalVector.empiricalEsoteric < 0 ? '密室秘传' : '开放实证'} ·{' '}
            {chaosMirror.culturalVector.burnRhythm < 0 ? '低熵节律' : '高燃耗散'}
          </span>
          <button
            type="button"
            data-testid="wonder-open-codex-btn"
            onClick={onOpenCodex}
            className="text-xs font-medium text-[#E9DCC3] hover:text-white flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>完整编年史</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
