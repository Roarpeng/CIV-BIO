import { useMemo, useState } from 'react';
import { FastForward, Globe, Pause, Play, RefreshCw, Rewind, Shuffle, SkipForward } from 'lucide-react';
import { ENZYME_META } from '../engine/geneCatalog';
import type {
  EnzymeId,
  EpochNumber,
  GeneControlState,
  GeneNode,
  GodIntervention,
} from '../engine/types';
import type {
  CanopyEraNode,
  CausalConduit,
  MaterialTreeNode,
  MorphogenesisTreeModel,
  StructuralTreeNode,
} from './morphogenesisTreeModel';
import type { MonumentArchetype } from './scrollChoreographer';

interface LivingTechTreeAtlasProps {
  tree: MorphogenesisTreeModel;
  allGenes: GeneNode[];
  overrides: Record<string, GeneControlState>;
  selectedEpoch: EpochNumber;
  revealedEpoch: EpochNumber;
  timelineCursor: number;
  evolutionYear: number;
  playbackSpeed: 0.5 | 1 | 2;
  isPlayingTimeline: boolean;
  stochasticEnabled: boolean;
  showEarthGhost: boolean;
  llmLiveActive: boolean;
  worldlineSeed: number;
  interventions: GodIntervention[];
  pulseKey: number;
  onSelectEpoch: (epoch: EpochNumber) => void;
  onPluckOrDropGene: (gene: GeneNode) => void;
  onDropEnzyme: (enzymeId: EnzymeId) => void;
  onTogglePlayTimeline: () => void;
  onStepEpoch: () => void;
  onRewindTimeline: () => void;
  onJumpToEnd: () => void;
  onChangePlaybackSpeed: (speed: 0.5 | 1 | 2) => void;
  onToggleStochastic: () => void;
  onToggleEarthGhost: () => void;
  onRerollWorldline: () => void;
}

interface HoverInfo {
  nodeId: string;
  x: number;
  y: number;
  title: string;
  detail: string;
  accent: string;
}

// Fixed SVG coordinate system (1020 x 680) for razor-sharp Civ-inspired Tech Tree layout
const SVG_W = 1020;
const SVG_H = 680;
const COL_X: Record<EpochNumber, number> = {
  1: 126,
  2: 312,
  3: 498,
  4: 684,
  5: 874,
};
const COL_BOUNDS: Record<EpochNumber, [number, number]> = {
  1: [34, 218],
  2: [218, 404],
  3: [404, 590],
  4: [590, 776],
  5: [776, 988],
};

const CANOPY_Y = 104;
const CULTURAL_Y = 164;
const STOCHASTIC_Y = 198;
const STRUCT_Y = 260;
const EMERGENT_Y = 316;
const MAT_LANE_Y = [416, 476, 536, 596];

const MAT_W = 148;
const MAT_H = 44;
const STRUCT_W = 152;
const STRUCT_H = 48;
const CANOPY_W = 156;
const CANOPY_H = 66;

const ENZYME_ORDER: EnzymeId[] = [
  'iron_unifier',
  'predator_usurper',
  'purification_purge',
  'enlightenment_breaker',
];

const SECONDARY_FOUNDATION_IDS = ['willow', 'compass', 'ceramic', 'gunpowder', 'nitrogen', 'coldchain', 'antibiotics', 'biocompute'];
const SINGULARITY_MUTATION_IDS = ['superconductor', 'abs_weapon'];

// Bespoke minimalist Civilization-style SVG material glyph (16x16 centered at 0,0)
function MaterialGlyph({ geneId, color, broken }: { geneId: string; color: string; broken: boolean }) {
  const stroke = broken ? '#F87171' : color;
  return (
    <g stroke={stroke} strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {geneId === 'glass' && (
        <>
          <polygon points="0,-7 6,0 0,7 -6,0" />
          <line x1="-2" y1="-2" x2="2" y2="-4" strokeOpacity="0.7" />
        </>
      )}
      {geneId === 'rubber' && (
        <>
          <circle cx="0" cy="0" r="6" />
          <circle cx="0" cy="0" r="2.5" />
        </>
      )}
      {geneId === 'steel' && (
        <>
          <path d="M -6,-5 L 6,-5 M -6,5 L 6,5 M 0,-5 L 0,5" />
        </>
      )}
      {geneId === 'copper' && (
        <>
          <path d="M -6,3 C -6,-4 -1,-4 -1,0 C -1,4 4,4 4,-3" />
          <circle cx="5.5" cy="-4.5" r="1.2" fill={stroke} />
        </>
      )}
      {geneId === 'paper' && (
        <>
          <rect x="-5" y="-6" width="10" height="12" rx="1" />
          <line x1="-2.5" y1="-2" x2="2.5" y2="-2" />
          <line x1="-2.5" y1="1.5" x2="2.5" y2="1.5" />
        </>
      )}
      {geneId === 'fossil' && (
        <path d="M 0,-7 C 4,-2 6,2 3.5,5.5 C 1.5,7.5 -2.5,7 -4,4.5 C -5.5,1.5 -2,-2 0,-7 Z" />
      )}
      {geneId === 'silicon' && (
        <>
          <rect x="-4" y="-4" width="8" height="8" />
          <path d="M -7,-2 L -4,-2 M -7,2 L -4,2 M 4,-2 L 7,-2 M 4,2 L 7,2 M -2,-7 L -2,-4 M 2,-7 L 2,-4 M -2,4 L -2,7 M 2,4 L 2,7" />
        </>
      )}
      {geneId === 'polymer' && (
        <polygon points="0,-6.5 5.5,-3.2 5.5,3.2 0,6.5 -5.5,3.2 -5.5,-3.2" />
      )}
      {geneId === 'superconductor' && (
        <>
          <ellipse cx="0" cy="0" rx="7" ry="3.2" />
          <ellipse cx="0" cy="0" rx="3.2" ry="7" />
        </>
      )}
      {geneId === 'abs_weapon' && (
        <>
          <polygon points="0,-7 6,4 -6,4" />
          <circle cx="0" cy="1" r="1.5" fill={stroke} />
        </>
      )}
      {geneId === 'willow' && (
        <>
          <path d="M -5,6 C -5,-2 0,-6 6,-6 C 5,1 1,6 -5,6 Z" />
          <path d="M -5,6 L 2,-1" strokeOpacity="0.8" />
        </>
      )}
      {geneId === 'compass' && (
        <>
          <circle cx="0" cy="0" r="6" />
          <polygon points="0,-5 2,0 0,5 -2,0" fill={stroke} fillOpacity="0.35" />
        </>
      )}
      {geneId === 'ceramic' && (
        <>
          <path d="M -3,-6 L 3,-6 L 2,-3 C 5,-1 5,4 3,6 L -3,6 C -5,4 -5,-1 -2,-3 Z" />
        </>
      )}
      {geneId === 'gunpowder' && (
        <>
          <circle cx="-1" cy="2" r="4.5" />
          <path d="M 2.5,-1.5 L 5,-4.5 M 4,-6 L 6.5,-5.5 M 5,-3 L 7,-2" />
        </>
      )}
      {geneId === 'nitrogen' && (
        <>
          <path d="M 0,6 L 0,-3 M 0,1 C -4,0 -5,-3 -3,-5 C -1,-5 0,-3 0,-1 M 0,-1 C 4,-2 5,-5 3,-6 C 1,-6 0,-4 0,-1" />
        </>
      )}
      {geneId === 'biocompute' && (
        <>
          <path d="M -4,-6 C 4,-3 -4,3 4,6 M 4,-6 C -4,-3 4,3 -4,6" />
        </>
      )}
      {!['glass', 'rubber', 'steel', 'copper', 'paper', 'fossil', 'silicon', 'polymer', 'superconductor', 'abs_weapon', 'willow', 'compass', 'ceramic', 'gunpowder', 'nitrogen', 'biocompute'].includes(geneId) && (
        <>
          <polygon points="0,-6.5 6,-1 3.5,6 -3.5,6 -6,-1" />
          <circle cx="0" cy="0" r="1.6" fill={stroke} />
        </>
      )}
      {broken && <line x1="-7" y1="-7" x2="7" y2="7" stroke="#F87171" strokeWidth="1.6" />}
    </g>
  );
}

// Mini Architectural Crest Emblem inside each Era Canopy Node
function EraArchitectureGlyph({ archetype, color }: { archetype: MonumentArchetype; color: string }) {
  return (
    <g stroke={color} strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {archetype === 'aerobic_sanctuary' && (
        <>
          <path d="M -11,8 L 11,8" />
          <path d="M -7,8 A 7,7 0 0 1 7,8" fill={color} fillOpacity="0.18" />
          <line x1="0" y1="1" x2="0" y2="-7" />
          <ellipse cx="0" cy="-9" rx="6" ry="1.8" strokeOpacity="0.8" />
        </>
      )}
      {archetype === 'blackbox_oligarch' && (
        <>
          <rect x="-10" y="2" width="20" height="6" fill={color} fillOpacity="0.16" />
          <rect x="-7" y="-3" width="14" height="5" fill={color} fillOpacity="0.22" />
          <path d="M -5,-7 A 6,6 0 0 0 5,-7" strokeWidth="1.6" />
        </>
      )}
      {archetype === 'cold_hive_rail' && (
        <>
          <rect x="-9" y="-6" width="5" height="14" fill={color} fillOpacity="0.15" />
          <rect x="-2.5" y="-9" width="5" height="17" fill={color} fillOpacity="0.22" />
          <rect x="4" y="-6" width="5" height="14" fill={color} fillOpacity="0.15" />
          <line x1="-12" y1="0" x2="12" y2="0" strokeWidth="1.4" />
        </>
      )}
      {archetype === 'iron_fossil_wall' && (
        <>
          <rect x="-11" y="-2" width="22" height="10" fill={color} fillOpacity="0.2" />
          <rect x="-5" y="-7" width="10" height="5" fill={color} fillOpacity="0.25" />
          <line x1="-12" y1="-10" x2="12" y2="-10" strokeWidth="1.5" />
        </>
      )}
      {archetype === 'purification_spire' && (
        <>
          <polygon points="0,-10 3.5,8 -3.5,8" fill={color} fillOpacity="0.25" />
          <polygon points="-7,-3 -4.5,8 -9.5,8" fill={color} fillOpacity="0.14" />
          <polygon points="7,-3 9.5,8 4.5,8" fill={color} fillOpacity="0.14" />
          <circle cx="0" cy="-5" r="5.5" strokeOpacity="0.7" />
        </>
      )}
      {archetype === 'predator_citadel' && (
        <>
          <polygon points="-9,8 -4,-7 0,8" fill={color} fillOpacity="0.2" />
          <polygon points="-1,8 6,-10 9,8" fill={color} fillOpacity="0.3" />
        </>
      )}
      {archetype === 'fragile_garden' && (
        <>
          <line x1="-6" y1="8" x2="-6" y2="2" />
          <line x1="6" y1="8" x2="6" y2="2" />
          <line x1="-9" y1="2" x2="9" y2="2" />
          <polygon points="0,-9 4.5,-3 0,1 -4.5,-3" fill={color} fillOpacity="0.22" />
        </>
      )}
      {archetype === 'cancer_smokestack' && (
        <>
          <rect x="-9" y="-3" width="4.5" height="11" fill={color} fillOpacity="0.2" />
          <rect x="-2" y="-7" width="4.5" height="15" fill={color} fillOpacity="0.28" />
          <rect x="5" y="-1" width="4.5" height="9" fill={color} fillOpacity="0.2" />
          <path d="M -7,-6 L -4,-10 M 0,-10 L 3,-13" />
        </>
      )}
    </g>
  );
}

export function LivingTechTreeAtlas({
  tree,
  allGenes,
  overrides,
  selectedEpoch,
  revealedEpoch,
  timelineCursor,
  evolutionYear,
  playbackSpeed,
  isPlayingTimeline,
  stochasticEnabled,
  showEarthGhost,
  llmLiveActive,
  worldlineSeed,
  interventions,
  pulseKey,
  onSelectEpoch,
  onPluckOrDropGene,
  onDropEnzyme,
  onTogglePlayTimeline,
  onStepEpoch,
  onRewindTimeline,
  onJumpToEnd,
  onChangePlaybackSpeed,
  onToggleStochastic,
  onToggleEarthGhost,
  onRerollWorldline,
}: LivingTechTreeAtlasProps) {
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);

  // 3-phase progressive emergence within each epoch as timelineCursor glides from 0 -> 5
  const getEpochPhase = (ep: EpochNumber): 0 | 1 | 2 | 3 => {
    if (timelineCursor >= ep - 0.001) return 3;
    if (timelineCursor <= ep - 1 + 0.001) return 0;
    const frac = timelineCursor - (ep - 1);
    if (frac < 0.34) return 1; // Material roots awakening
    if (frac < 0.68) return 2; // Structural hub + emergent random structure crystallizing
    return 3; // Stochastic event + canopy + enzyme cleave solidifying
  };

  // Continuous horizontal X position of the Golden Time Frontier Playhead
  const playheadX = useMemo(() => {
    if (timelineCursor >= 5) return COL_BOUNDS[5][1];
    const ep = Math.min(5, Math.max(1, Math.ceil(Math.max(0.001, timelineCursor)))) as EpochNumber;
    const frac = Math.max(0, Math.min(1, timelineCursor - (ep - 1)));
    const [x0, x1] = COL_BOUNDS[ep];
    return x0 + (x1 - x0) * frac;
  }, [timelineCursor]);

  // Compute anchor coordinates for every node ID so conduits wire seamlessly
  const anchors = useMemo(() => {
    const map = new Map<string, { cx: number; cy: number; topY: number; bottomY: number; leftX: number; rightX: number }>();

    for (const c of tree.canopyNodes) {
      const cx = COL_X[c.epoch];
      map.set(c.id, {
        cx,
        cy: CANOPY_Y,
        topY: CANOPY_Y - CANOPY_H / 2,
        bottomY: CANOPY_Y + CANOPY_H / 2,
        leftX: cx - CANOPY_W / 2,
        rightX: cx + CANOPY_W / 2,
      });
    }

    for (const s of tree.structuralNodes) {
      const cx = COL_X[s.epoch];
      map.set(s.id, {
        cx,
        cy: STRUCT_Y,
        topY: STRUCT_Y - STRUCT_H / 2,
        bottomY: STRUCT_Y + STRUCT_H / 2,
        leftX: cx - STRUCT_W / 2,
        rightX: cx + STRUCT_W / 2,
      });
    }

    for (const m of tree.materialNodes) {
      const cx = COL_X[m.epoch];
      const cy = MAT_LANE_Y[m.lane] ?? MAT_LANE_Y[3];
      map.set(m.id, {
        cx,
        cy,
        topY: cy - MAT_H / 2,
        bottomY: cy + MAT_H / 2,
        leftX: cx - MAT_W / 2,
        rightX: cx + MAT_W / 2,
      });
    }

    return map;
  }, [tree]);

  // Set of node & conduit IDs connected to currently hovered node (for instant causal lineage highlight)
  const highlightedIds = useMemo(() => {
    if (!hoverInfo) return null;
    const set = new Set<string>([hoverInfo.nodeId]);
    // 2-hop upstream + downstream propagation so hovering Glass illuminates Structural Hub + Canopy!
    for (let pass = 0; pass < 2; pass++) {
      for (const cd of tree.conduits) {
        if (set.has(cd.fromId) || set.has(cd.toId)) {
          set.add(cd.id);
          set.add(cd.fromId);
          set.add(cd.toId);
        }
      }
    }
    return set;
  }, [hoverInfo, tree.conduits]);

  const activeIntervention = interventions.find((iv) => iv.epoch === selectedEpoch);
  const secondaryFoundationGenes = useMemo(
    () =>
      SECONDARY_FOUNDATION_IDS.map((id) => allGenes.find((g) => g.id === id)).filter(
        (g): g is GeneNode => Boolean(g),
      ),
    [allGenes],
  );
  const singularityMutationGenes = useMemo(
    () =>
      allGenes.filter(
        (g) => SINGULARITY_MUTATION_IDS.includes(g.id) || g.category === 'custom',
      ),
    [allGenes],
  );

  const buildConduitPath = (cd: CausalConduit): { d: string; midX: number; midY: number } | null => {
    const a = anchors.get(cd.fromId);
    const b = anchors.get(cd.toId);
    if (!a || !b) return null;

    // Horizontal era-to-era progression (spine or structural chain)
    if (Math.abs(a.cy - b.cy) < 12) {
      const x1 = a.rightX;
      const y1 = a.cy;
      const x2 = b.leftX;
      const y2 = b.cy;
      const dx = (x2 - x1) * 0.5;
      return {
        d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
        midX: (x1 + x2) / 2,
        midY: (y1 + y2) / 2,
      };
    }

    // Epigenetic silencing iron chain: canopy down to material node
    if (cd.kind === 'silencing_chain') {
      const x1 = a.cx;
      const y1 = a.bottomY;
      const x2 = b.cx + MAT_W * 0.28;
      const y2 = b.topY;
      const my = (y1 + y2) / 2;
      return {
        d: `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`,
        midX: (x1 + x2) / 2,
        midY: my,
      };
    }

    // Cross-Epoch Kintsugi Repair Bridge: luminous liquid-gold suture sweeping from healer node back to the wounded hub!
    if (cd.kind === 'kintsugi_repair') {
      const x1 = a.cx;
      const y1 = a.topY;
      const x2 = b.cx + STRUCT_W * 0.18;
      const y2 = b.bottomY;
      const sameCol = Math.abs(x1 - x2) < 16;
      if (sameCol) {
        const bulge = -46;
        return {
          d: `M ${x1} ${y1} C ${x1 + bulge} ${y1 - 45}, ${x2 + bulge} ${y2 + 45}, ${x2} ${y2}`,
          midX: x1 + bulge * 0.72,
          midY: (y1 + y2) / 2,
        };
      }
      const arcApexY = Math.min(y1, y2) + 86;
      const midX = (x1 + x2) / 2;
      return {
        d: `M ${x1} ${y1} C ${x1} ${arcApexY}, ${x2 + 28} ${arcApexY}, ${x2} ${y2}`,
        midX,
        midY: arcApexY - 12,
      };
    }

    // Upward vertical / diagonal causal conduit (Material -> Structural or Structural -> Canopy)
    const x1 = a.cx;
    const y1 = a.topY;
    const x2 = b.cx;
    const y2 = b.bottomY;

    // If broken conduit, snap in mid-air with a jagged crimson fracture lightning stub!
    if (cd.kind === 'broken') {
      const stopY = y1 + (y2 - y1) * 0.56;
      const zigY1 = y1 + (stopY - y1) * 0.36;
      const zigY2 = y1 + (stopY - y1) * 0.72;
      return {
        d: `M ${x1} ${y1} L ${x1 - 5} ${zigY1} L ${x1 + 6} ${zigY2} L ${x1 - 2} ${stopY}`,
        midX: x1 - 2,
        midY: stopY,
      };
    }

    // Compensatory bypass arcs bulge outward organically like living vascular roots detouring around a wound
    if (cd.kind === 'compensatory') {
      const bulge = Math.abs(x2 - x1) < 10 ? 44 : 20;
      const cy1 = y1 - (y1 - y2) * 0.48;
      const cy2 = y2 + (y1 - y2) * 0.34;
      const rawMidY = (y1 + y2) / 2 - 4;
      // Keep the compensatory callout plaque in the open channel below EMERGENT_Y (324) and above MAT_LANE_Y[0] (416)
      const safeMidY = Math.min(MAT_LANE_Y[0] - MAT_H / 2 - 14, Math.max(EMERGENT_Y + 26, rawMidY));
      return {
        d: `M ${x1} ${y1} C ${x1 + bulge} ${cy1}, ${x2 + bulge * 0.65} ${cy2}, ${x2} ${y2}`,
        midX: (x1 + x2) / 2 + bulge * 0.62,
        midY: safeMidY,
      };
    }

    const my = (y1 + y2) / 2;
    return {
      d: `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`,
      midX: (x1 + x2) / 2,
      midY: my,
    };
  };

  const handleNodeHover = (
    e: React.MouseEvent,
    nodeId: string,
    title: string,
    detail: string,
    accent: string,
  ) => {
    setHoverInfo({
      nodeId,
      x: e.clientX,
      y: e.clientY,
      title,
      detail,
      accent,
    });
  };

  return (
    <section
      data-testid="living-tech-tree-atlas"
      className="relative flex-1 h-full flex flex-col overflow-hidden bg-[#0A0F18]"
    >
      {/* Subtle Celestial Cartography Grid & Brass Ambient Background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 82% 24%, rgba(212,176,106,0.12), transparent 46%), radial-gradient(circle at 18% 78%, rgba(56,189,248,0.08), transparent 42%)',
        }}
      />

      {/* Main Interactive SVG Living Tech-Morphogenesis Tree */}
      <div className="relative flex-1 w-full min-h-0 flex items-center justify-center px-2 pt-1 pb-1">
        <svg
          key={pulseKey > 0 ? 'atlas-svg' : 'atlas-svg'}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full max-h-full select-none"
          role="img"
          aria-label="文明生命发育科技树图谱：从左至右五纪元物质根系、异常结构代偿与社会演进冠层"
        >
          <defs>
            {/* Subtle glow filter for active compensatory bypass & phase-flip blades */}
            <filter id="brassGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <linearGradient id="wonderExitGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={tree.wonder.accentColor} stopOpacity="0.9" />
              <stop offset="100%" stopColor="#D4B06A" stopOpacity="0.2" />
            </linearGradient>

            <linearGradient id="kintsugiVeinGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.98" />
              <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0.98" />
            </linearGradient>
          </defs>

          {/* 1. FIVE ERA COLUMNS & ANTIQUE BRASS MERIDIAN RULERS */}
          {tree.canopyNodes.map((era) => {
            const [x0, x1] = COL_BOUNDS[era.epoch];
            const isSel = era.epoch === selectedEpoch;
            const isRev = era.isRevealed;
            return (
              <g key={`col-${era.epoch}`}>
                {/* Subtle selected era cartographic wash */}
                {isSel && isRev && (
                  <rect
                    x={x0 + 2}
                    y={18}
                    width={x1 - x0 - 4}
                    height={SVG_H - 30}
                    fill={era.accentColor}
                    fillOpacity="0.05"
                  />
                )}
                {/* Vertical Era Boundary Brass Hairline */}
                {era.epoch > 1 && (
                  <line
                    x1={x0}
                    y1={24}
                    x2={x0}
                    y2={SVG_H - 16}
                    stroke="#D4B06A"
                    strokeOpacity={isRev ? '0.16' : '0.07'}
                    strokeWidth="1"
                  />
                )}
                {/* Era Column Top Header (Civilization-style Epoch Title) */}
                <g
                  className="cursor-pointer"
                  onClick={() => onSelectEpoch(era.epoch)}
                  opacity={isRev ? 1 : 0.42}
                >
                  <text
                    x={(x0 + x1) / 2}
                    y={26}
                    textAnchor="middle"
                    fill={isSel && isRev ? '#FDE68A' : isRev ? '#D4B06A' : '#94A3B8'}
                    fillOpacity={isSel ? 1 : 0.78}
                    fontSize="11.5"
                    fontWeight={isSel ? '700' : '500'}
                    letterSpacing="1.6"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    E{era.epoch} · {era.epochName}
                  </text>
                  <text
                    x={(x0 + x1) / 2}
                    y={39}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fillOpacity="0.65"
                    fontSize="9.2"
                  >
                    {isRev ? era.eraSpan : '时间迷雾 · 待演化'}
                  </text>
                  {/* Chaos Dynamical System Regime Pulse Hairline cleanly separated at y=49 */}
                  {(() => {
                    const cEp = tree.chaosMirror.epochs[era.epoch - 1];
                    if (!cEp || !isRev) return null;
                    const midX = (x0 + x1) / 2;
                    const isCascade = cEp.regime === 'chaotic_cascade';
                    const isEdge = cEp.regime === 'edge_of_chaos';
                    const waveColor = isCascade
                      ? '#FB923C'
                      : isEdge
                        ? '#FDE68A'
                        : '#64748B';
                    const wavePath = isCascade
                      ? `M ${midX - 54} 49 L ${midX - 42} 45 L ${midX - 30} 53 L ${midX - 18} 44 L ${midX - 6} 53 L ${midX + 6} 45 L ${midX + 18} 52 L ${midX + 30} 46 L ${midX + 42} 51 L ${midX + 54} 49`
                      : isEdge
                        ? `M ${midX - 54} 49 Q ${midX - 27} 45, ${midX} 49 T ${midX + 54} 49`
                        : `M ${midX - 50} 49 L ${midX + 50} 49`;
                    return (
                      <g
                        data-testid={`chaos-regime-e${era.epoch}`}
                        data-regime={cEp.regime}
                        onMouseMove={(e) =>
                          handleNodeHover(
                            e,
                            `struct:e${era.epoch}`,
                            `E${era.epoch} 混沌动力学 · ${cEp.regimeLabel}（指数 ${cEp.chaosIndex}）`,
                            `SOC 沙堆张力 ${cEp.sandpileTension}/100。${
                              cEp.events.length === 0
                                ? '本纪元处于层流锁定期，0 次结构异变，既有秩序缓慢结晶。'
                                : `本纪元触发 ${cEp.events.length} 次结构重构：${cEp.events.map((ev) => `${ev.operatorLabel}「${ev.shortName}」`).join(' → ')}。`
                            }`,
                            waveColor,
                          )
                        }
                        onMouseLeave={() => setHoverInfo(null)}
                      >
                        <path
                          d={wavePath}
                          fill="none"
                          stroke={waveColor}
                          strokeOpacity={isCascade ? 0.92 : isEdge ? 0.72 : 0.42}
                          strokeWidth={isCascade ? '1.5' : '1.1'}
                        />
                        {cEp.events.length >= 2 && (
                          <text
                            x={midX + 60}
                            y={52}
                            textAnchor="start"
                            fill="#FB923C"
                            fontSize="8.5"
                            fontWeight="700"
                            style={{ fontFamily: 'var(--font-mono)' }}
                          >
                            ×{cEp.events.length}
                          </text>
                        )}
                      </g>
                    );
                  })()}
                </g>
              </g>
            );
          })}

          {/* 1.5 OPTIONAL 0号地球叠影 (EARTH GHOST REFERENCE RAIL IN OPEN BOTTOM CARTOGRAPHIC BAND y=648) */}
          {showEarthGhost && (
            <g data-testid="earth-ghost-overlay" pointerEvents="none">
              <rect
                x="34"
                y="632"
                width={SVG_W - 48}
                height="36"
                fill="#071522"
                fillOpacity="0.82"
                stroke="#38BDF8"
                strokeOpacity="0.32"
                strokeWidth="1"
              />
              <path
                d={`M ${COL_X[1]} 646 L ${COL_X[5]} 646`}
                fill="none"
                stroke="#38BDF8"
                strokeOpacity="0.55"
                strokeWidth="1.4"
                strokeDasharray="6 4"
              />
              {([1, 2, 3, 4, 5] as EpochNumber[]).map((ep) => {
                const earthEraTag: Record<EpochNumber, string> = {
                  1: '0号地球 · 玻璃实证',
                  2: '0号地球 · 煤钢蒸汽',
                  3: '0号地球 · 铜网医药',
                  4: '0号地球 · 硅基互联',
                  5: '0号地球 · 碳中和转型',
                };
                const isDivPoint = tree.chaosMirror.metrics.divergenceEpoch === ep;
                return (
                  <g key={`earth-ghost-${ep}`}>
                    <circle
                      cx={COL_X[ep]}
                      cy={646}
                      r={isDivPoint ? '4.5' : '3'}
                      fill={isDivPoint ? '#FDE68A' : '#38BDF8'}
                      fillOpacity={isDivPoint ? 0.95 : 0.65}
                    />
                    <text
                      x={COL_X[ep]}
                      y={661}
                      textAnchor="middle"
                      fill={isDivPoint ? '#FDE68A' : '#7DD3FC'}
                      fillOpacity={isDivPoint ? 1 : 0.85}
                      fontSize="9"
                      fontWeight={isDivPoint ? '600' : '400'}
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {isDivPoint
                        ? `✦ 分岔点 E${ep} · 偏离 ${tree.chaosMirror.metrics.earthDivergence}%`
                        : earthEraTag[ep]}
                    </text>
                  </g>
                );
              })}
              {/* Vertical Divergence Needle rising from Earth 0 Rail to Canopy */}
              {tree.chaosMirror.metrics.divergenceEpoch && (
                <line
                  x1={COL_X[tree.chaosMirror.metrics.divergenceEpoch]}
                  y1={72}
                  x2={COL_X[tree.chaosMirror.metrics.divergenceEpoch]}
                  y2={642}
                  stroke="#38BDF8"
                  strokeOpacity="0.34"
                  strokeWidth="1.3"
                  strokeDasharray="4 4"
                />
              )}
            </g>
          )}

          {/* 2. HORIZONTAL STRATA SEPARATORS & LEFT VERTICAL STRATUM LABELS */}
          <g fill="#94A3B8" fillOpacity="0.65" fontSize="10" fontWeight="500">
            <line x1="34" y1="224" x2={SVG_W - 14} y2="224" stroke="#D4B06A" strokeOpacity="0.1" strokeDasharray="3 5" />
            <line x1="34" y1="368" x2={SVG_W - 14} y2="368" stroke="#D4B06A" strokeOpacity="0.12" strokeDasharray="3 5" />

            <text x="16" y={CANOPY_Y + 12} textAnchor="middle" transform={`rotate(-90 16 ${CANOPY_Y + 12})`} letterSpacing="2">
              冠层文化
            </text>
            <text x="16" y={STRUCT_Y + 26} textAnchor="middle" transform={`rotate(-90 16 ${STRUCT_Y + 26})`} letterSpacing="2">
              结构异构
            </text>
            <text x="16" y={508} textAnchor="middle" transform={`rotate(-90 16 508)`} letterSpacing="2">
              物质基因
            </text>
          </g>

          {/* 3. CAUSAL CONDUITS (Normal, Broken Crimson, Gold Compensatory Bypass, Iron Silencing Chain, Evolutionary Spine) */}
          <g>
            {tree.conduits.map((cd) => {
              const geom = buildConduitPath(cd);
              if (!geom) return null;
              const isConduitRevealed =
                cd.fromEpoch <= revealedEpoch && cd.toEpoch <= revealedEpoch;
              const dimmed = highlightedIds && !highlightedIds.has(cd.id);
              const isFocus = highlightedIds?.has(cd.id);

              if (!isConduitRevealed) {
                return (
                  <path
                    key={cd.id}
                    d={geom.d}
                    fill="none"
                    stroke="#64748B"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />
                );
              }

              if (cd.kind === 'broken') {
                return (
                  <g key={cd.id} opacity={dimmed ? 0.2 : 0.96} data-testid={`conduit-broken-${cd.fromId}`}>
                    <path
                      d={geom.d}
                      fill="none"
                      stroke="#F43F5E"
                      strokeOpacity="0.28"
                      strokeWidth="6"
                    />
                    <path
                      d={geom.d}
                      fill="none"
                      stroke="#FB7185"
                      strokeWidth="1.8"
                      strokeDasharray="5 3"
                    />
                    {/* Bleeding crimson wound fracture crest */}
                    <g transform={`translate(${geom.midX}, ${geom.midY})`}>
                      <circle r="9" fill="none" stroke="#F43F5E" strokeOpacity="0.45" strokeWidth="1" className="civ-wound-pulse" />
                      <line x1="-5" y1="-5" x2="5" y2="5" stroke="#FDA4AF" strokeWidth="1.8" />
                      <line x1="5" y1="-5" x2="-5" y2="5" stroke="#FDA4AF" strokeWidth="1.8" />
                    </g>
                  </g>
                );
              }

              if (cd.kind === 'compensatory') {
                const labelW = cd.label ? Math.min(118, cd.label.length * 10 + 18) : 0;
                return (
                  <g key={cd.id} opacity={dimmed ? 0.2 : 1} data-testid={cd.label ? `conduit-comp-label-${cd.fromId}` : undefined}>
                    {/* Outer glowing hypertrophic vascular sheath */}
                    <path
                      d={geom.d}
                      fill="none"
                      stroke="#F59E0B"
                      strokeOpacity="0.24"
                      strokeWidth="7.5"
                    />
                    {/* Solid amber core */}
                    <path
                      d={geom.d}
                      fill="none"
                      stroke="#F59E0B"
                      strokeOpacity="0.72"
                      strokeWidth={isFocus ? '2.6' : '2'}
                      filter="url(#brassGlow)"
                    />
                    {/* Live flowing nutrient pulse climbing the compensatory detour */}
                    <path
                      d={geom.d}
                      fill="none"
                      stroke="#FEF3C7"
                      strokeWidth="1.4"
                      className="civ-flow-comp"
                    />
                    {/* Imaginative Compensatory Organ Callout Plaque right on the bypass tendril */}
                    {cd.label && (
                      <g transform={`translate(${geom.midX}, ${geom.midY})`}>
                        <polygon
                          points={`${-labelW / 2 + 4},-9 ${labelW / 2 - 4},-9 ${labelW / 2},0 ${labelW / 2 - 4},9 ${-labelW / 2 + 4},9 ${-labelW / 2},0`}
                          fill="#1F160A"
                          stroke="#FBBF24"
                          strokeOpacity="0.88"
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="3.2"
                          textAnchor="middle"
                          fill="#FDE68A"
                          fontSize="9"
                          fontWeight="600"
                        >
                          {cd.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              }

              if (cd.kind === 'kintsugi_repair') {
                const labelW = cd.label ? Math.min(132, cd.label.length * 9.5 + 22) : 0;
                const matchingArc = tree.repairProfile.arcs.find(
                  (a) => `c:kintsugi:${a.missingGeneId}:${a.repairEpoch}` === cd.id,
                );
                return (
                  <g
                    key={cd.id}
                    opacity={dimmed ? 0.25 : 1}
                    data-testid={`conduit-kintsugi-${cd.fromEpoch}-to-${cd.toEpoch}`}
                    className="cursor-pointer"
                    onMouseMove={(e) => {
                      if (matchingArc) {
                        handleNodeHover(
                          e,
                          cd.fromId,
                          `跨纪元金缮修复 · ${matchingArc.repairShortName}`,
                          `${matchingArc.repairStory}（由 E${matchingArc.repairEpoch}「${matchingArc.healerShortName}」缝合 E${matchingArc.woundEpoch}「${matchingArc.missingGeneName}」断口，当前愈合 ${matchingArc.healingProgress}%）`,
                          '#FDE68A',
                        );
                      }
                    }}
                    onMouseLeave={() => setHoverInfo(null)}
                  >
                    {/* Radiant liquid-gold Kintsugi aura */}
                    <path
                      d={geom.d}
                      fill="none"
                      stroke="url(#kintsugiVeinGrad)"
                      strokeOpacity="0.28"
                      strokeWidth="9"
                    />
                    {/* Solid Kintsugi gold-emerald filament */}
                    <path
                      d={geom.d}
                      fill="none"
                      stroke="url(#kintsugiVeinGrad)"
                      strokeWidth="2.4"
                      filter="url(#brassGlow)"
                    />
                    {/* Sweeping luminous gold healing particles */}
                    <path
                      d={geom.d}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.9"
                      strokeWidth="1.5"
                      className="civ-flow-kintsugi"
                    />
                    {/* Floating Kintsugi Repair Crest on the bridge apex */}
                    {cd.label && (
                      <g transform={`translate(${geom.midX}, ${geom.midY})`}>
                        <polygon
                          points={`${-labelW / 2 + 6},-10 ${labelW / 2 - 6},-10 ${labelW / 2},0 ${labelW / 2 - 6},10 ${-labelW / 2 + 6},10 ${-labelW / 2},0`}
                          fill="#0D1F1B"
                          stroke="#FDE68A"
                          strokeWidth="1.2"
                        />
                        <text
                          x="0"
                          y="3.3"
                          textAnchor="middle"
                          fill="#FEF3C7"
                          fontSize="9.2"
                          fontWeight="700"
                        >
                          ✦ {cd.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              }

              if (cd.kind === 'silencing_chain') {
                return (
                  <g key={cd.id} opacity={dimmed ? 0.18 : 0.78}>
                    <path
                      d={geom.d}
                      fill="none"
                      stroke="#94A3B8"
                      strokeWidth="1.4"
                      strokeDasharray="3 3"
                    />
                    <rect
                      x={geom.midX - 3}
                      y={geom.midY - 3}
                      width="6"
                      height="6"
                      fill="#94A3B8"
                    />
                  </g>
                );
              }

              if (cd.kind === 'spine') {
                return (
                  <g key={cd.id} opacity={dimmed ? 0.28 : 0.95}>
                    <path
                      d={geom.d}
                      fill="none"
                      stroke={cd.color}
                      strokeOpacity="0.24"
                      strokeWidth="6"
                    />
                    <path
                      d={geom.d}
                      fill="none"
                      stroke={cd.color}
                      strokeWidth="2.2"
                    />
                  </g>
                );
              }

              return (
                <path
                  key={cd.id}
                  d={geom.d}
                  fill="none"
                  stroke={cd.color}
                  strokeOpacity={dimmed ? 0.12 : cd.kind === 'mutation_surge' || cd.kind === 'early_shift' ? 0.9 : 0.36}
                  strokeWidth={isFocus ? '2.2' : cd.kind === 'mutation_surge' ? '2.1' : '1.3'}
                />
              );
            })}

            {/* Rightward Grand Conduit exiting E5 Canopy straight into the World Wonder Stage */}
            <path
              d={`M ${COL_X[5] + CANOPY_W / 2} ${CANOPY_Y} L ${SVG_W} ${CANOPY_Y}`}
              fill="none"
              stroke={revealedEpoch === 5 ? 'url(#wonderExitGrad)' : '#64748B'}
              strokeOpacity={revealedEpoch === 5 ? 1 : 0.25}
              strokeWidth={revealedEpoch === 5 ? '2.6' : '1.2'}
              strokeDasharray={revealedEpoch === 5 ? undefined : '4 4'}
            />
            <polygon
              points={`${SVG_W - 8},${CANOPY_Y - 5} ${SVG_W},${CANOPY_Y} ${SVG_W - 8},${CANOPY_Y + 5}`}
              fill={revealedEpoch === 5 ? '#D4B06A' : '#475569'}
            />

            {/* Early-Unlock Time-Shift Ghost Slot & Glowing Arc (only visible once revealedEpoch reaches early epoch) */}
            {tree.materialNodes
              .filter((m) => m.isRevealed && m.status === 'early_shift' && m.baselineEpoch)
              .map((m) => {
                const cur = anchors.get(m.id);
                if (!cur || !m.baselineEpoch) return null;
                const ghostCx = COL_X[m.baselineEpoch];
                const ghostCy = MAT_LANE_Y[1];
                return (
                  <g key={`ghost-${m.id}`}>
                    <rect
                      x={ghostCx - MAT_W / 2}
                      y={ghostCy - MAT_H / 2}
                      width={MAT_W}
                      height={MAT_H}
                      rx="2"
                      fill="none"
                      stroke="#34D399"
                      strokeOpacity="0.4"
                      strokeDasharray="4 4"
                      strokeWidth="1.2"
                    />
                    <text
                      x={ghostCx}
                      y={ghostCy + 3}
                      textAnchor="middle"
                      fill="#6EE7B7"
                      fillOpacity="0.58"
                      fontSize="10"
                    >
                      原 E{m.baselineEpoch} {m.shortName}
                    </text>
                    <path
                      d={`M ${ghostCx - MAT_W / 2} ${ghostCy} C ${ghostCx - 100} ${ghostCy + 42}, ${cur.rightX + 80} ${cur.cy + 42}, ${cur.rightX + 4} ${cur.cy}`}
                      fill="none"
                      stroke="#34D399"
                      strokeWidth="1.6"
                      strokeDasharray="5 3"
                    />
                    <polygon
                      points={`${cur.rightX + 10},${cur.cy - 4} ${cur.rightX + 2},${cur.cy} ${cur.rightX + 10},${cur.cy + 4}`}
                      fill="#34D399"
                    />
                  </g>
                );
              })}
          </g>

          {/* 4. VERTICAL ALLOSTERIC ENZYME PHASE-FLIP CLEAVE BLADES (Drop at phase 3 of each epoch) */}
          {tree.canopyNodes
            .filter((c) => getEpochPhase(c.epoch) >= 3 && c.enzymeFlip)
            .map((c) => {
              const flip = c.enzymeFlip!;
              const cleaveX = c.epoch === 1 ? COL_BOUNDS[1][0] + 6 : COL_BOUNDS[c.epoch][0];
              return (
                <g
                  key={`cleave-${c.epoch}`}
                  className="cursor-pointer"
                  onMouseMove={(e) =>
                    handleNodeHover(
                      e,
                      c.id,
                      `E${c.epoch} 相变断层 · ${flip.name}（${flip.polarity}）`,
                      flip.summary,
                      flip.color,
                    )
                  }
                  onMouseLeave={() => setHoverInfo(null)}
                  onClick={() => onSelectEpoch(c.epoch)}
                >
                  <line
                    x1={cleaveX}
                    y1={56}
                    x2={cleaveX}
                    y2={SVG_H - 18}
                    stroke={flip.color}
                    strokeOpacity="0.22"
                    strokeWidth="8"
                  />
                  <line
                    x1={cleaveX}
                    y1={56}
                    x2={cleaveX}
                    y2={SVG_H - 18}
                    stroke={flip.color}
                    strokeWidth="1.8"
                  />
                  <polygon
                    points={`${cleaveX},55 ${cleaveX + 5},61 ${cleaveX},67 ${cleaveX - 5},61`}
                    fill={flip.color}
                  />
                  <text
                    x={cleaveX + 8}
                    y={64}
                    fill={flip.color}
                    fontSize="10"
                    fontWeight="600"
                  >
                    {flip.shortTag}
                  </text>
                </g>
              );
            })}

          {/* 4.3 CULTURAL FISSION EVENT CRESTS (Material -> Cultural Ethos -> Internal Heteromorphic Org) */}
          {tree.canopyNodes
            .filter((c) => getEpochPhase(c.epoch) >= 3 && c.culturalEvent)
            .map((c) => {
              const cev = c.culturalEvent;
              const cx = COL_X[c.epoch];
              const cy = CULTURAL_Y;
              const bw = 132;
              const bh = 20;
              const isDiverged = cev.ethosId !== 'balanced_humanism';
              return (
                <g
                  key={`cult-${c.epoch}-${cev.ethosId}`}
                  data-testid={`cultural-crest-e${c.epoch}`}
                  className="cursor-pointer"
                  onClick={() => onSelectEpoch(c.epoch)}
                  onMouseMove={(e) =>
                    handleNodeHover(
                      e,
                      c.id,
                      `E${c.epoch} 文化裂变 · 《${cev.eventTitle}》`,
                      `${cev.culturalShift} 催生内部异构组织：「${cev.heteromorphOrg}」。`,
                      cev.accentColor,
                    )
                  }
                  onMouseLeave={() => setHoverInfo(null)}
                >
                  <polygon
                    points={`${cx - bw / 2 + 5},${cy - bh / 2} ${cx + bw / 2 - 5},${cy - bh / 2} ${cx + bw / 2},${cy} ${cx + bw / 2 - 5},${cy + bh / 2} ${cx - bw / 2 + 5},${cy + bh / 2} ${cx - bw / 2},${cy}`}
                    fill={isDiverged ? '#1B1510' : '#0E1722'}
                    stroke={cev.accentColor}
                    strokeOpacity={isDiverged ? 0.92 : 0.45}
                    strokeWidth={isDiverged ? '1.2' : '0.95'}
                  />
                  <circle cx={cx - bw / 2 + 12} cy={cy} r="2.3" fill={cev.accentColor} />
                  <text
                    x={cx + 4}
                    y={cy + 3.4}
                    textAnchor="middle"
                    fill={isDiverged ? '#FEF3C7' : '#CBD5E1'}
                    fontSize="9.5"
                    fontWeight={isDiverged ? '600' : '500'}
                  >
                    文 · {cev.shortCrest}
                  </text>
                </g>
              );
            })}

          {/* 4.5 STOCHASTIC HISTORICAL FATE EVENT CRESTS (Sitting cleanly at y=198 below Cultural Crest) */}
          {tree.canopyNodes
            .filter((c) => getEpochPhase(c.epoch) >= 3 && c.stochasticEvent)
            .map((c) => {
              const ev = c.stochasticEvent!;
              const cx = COL_X[c.epoch];
              const cy = STOCHASTIC_Y;
              const bw = 114;
              const bh = 20;
              const evColor =
                ev.category === 'breakthrough'
                  ? '#34D399'
                  : ev.category === 'crisis'
                    ? '#FB7185'
                    : '#FBBF24';
              const evBg =
                ev.category === 'breakthrough'
                  ? '#0C241E'
                  : ev.category === 'crisis'
                    ? '#271018'
                    : '#241B0D';

              return (
                <g
                  key={`stoch-${c.epoch}-${ev.id}`}
                  data-testid={`stochastic-crest-e${c.epoch}`}
                  className="cursor-pointer"
                  onClick={() => onSelectEpoch(c.epoch)}
                  onMouseMove={(e) =>
                    handleNodeHover(
                      e,
                      c.id,
                      `E${c.epoch} 随机事件 · ${ev.name}（${ev.impactTag}）`,
                      ev.summary,
                      evColor,
                    )
                  }
                  onMouseLeave={() => setHoverInfo(null)}
                >
                  <polygon
                    points={`${cx - bw / 2 + 6},${cy - bh / 2} ${cx + bw / 2 - 6},${cy - bh / 2} ${cx + bw / 2},${cy} ${cx + bw / 2 - 6},${cy + bh / 2} ${cx - bw / 2 + 6},${cy + bh / 2} ${cx - bw / 2},${cy}`}
                    fill={evBg}
                    stroke={evColor}
                    strokeOpacity="0.88"
                    strokeWidth="1.2"
                  />
                  {/* Fate Spark Diamond */}
                  <polygon
                    points={`${cx - bw / 2 + 13},${cy - 4} ${cx - bw / 2 + 17},${cy} ${cx - bw / 2 + 13},${cy + 4} ${cx - bw / 2 + 9},${cy}`}
                    fill={evColor}
                  />
                  <text
                    x={cx + 5}
                    y={cy + 3.5}
                    textAnchor="middle"
                    fill="#FAF7F0"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {ev.shortTag}
                  </text>
                </g>
              );
            })}

          {/* 5. TOP STRATUM — FIVE ERA CIVILIZATION CANOPY CREST NODES */}
          {tree.canopyNodes.map((c: CanopyEraNode) => {
            const cx = COL_X[c.epoch];
            const x = cx - CANOPY_W / 2;
            const y = CANOPY_Y - CANOPY_H / 2;
            const isSel = c.epoch === selectedEpoch;
            const phase = getEpochPhase(c.epoch);
            const dimmed = highlightedIds && !highlightedIds.has(c.id);

            if (phase < 3) {
              const isEvolvingNow = phase > 0;
              return (
                <g
                  key={c.id}
                  opacity={isEvolvingNow ? 0.62 : 0.34}
                  className="cursor-pointer"
                  data-testid={`canopy-node-e${c.epoch}`}
                  onClick={() => onSelectEpoch(c.epoch)}
                >
                  <polygon
                    points={`${x + 8},${y} ${x + CANOPY_W - 8},${y} ${x + CANOPY_W},${y + 8} ${x + CANOPY_W},${y + CANOPY_H - 8} ${x + CANOPY_W - 8},${y + CANOPY_H} ${x + 8},${y + CANOPY_H} ${x},${y + CANOPY_H - 8} ${x},${y + 8}`}
                    fill="#0A101B"
                    stroke={isEvolvingNow ? '#FDE68A' : '#64748B'}
                    strokeOpacity={isEvolvingNow ? 0.65 : 0.45}
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                  <text
                    x={cx}
                    y={CANOPY_Y - 2}
                    textAnchor="middle"
                    fill={isEvolvingNow ? '#FDE68A' : '#94A3B8'}
                    fontSize="11"
                    letterSpacing="2"
                  >
                    {isEvolvingNow ? '冠层凝结中' : '未抵达纪元'}
                  </text>
                  <text
                    x={cx}
                    y={CANOPY_Y + 15}
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="9.5"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {isEvolvingNow ? `E${c.epoch} 演进推演中…` : `点击推进至 E${c.epoch}`}
                  </text>
                </g>
              );
            }

            return (
              <g
                key={c.id}
                opacity={dimmed ? 0.35 : 1}
                className="cursor-pointer transition-opacity duration-200"
                data-testid={`canopy-node-e${c.epoch}`}
                onClick={() => onSelectEpoch(c.epoch)}
                onMouseMove={(e) =>
                  handleNodeHover(e, c.id, c.hoverTitle, c.hoverDetail, c.accentColor)
                }
                onMouseLeave={() => setHoverInfo(null)}
              >
                {/* Oxidation Halo Badge above Canopy Node */}
                {c.oxidationTag && (
                  <text
                    x={cx}
                    y={y - 8}
                    textAnchor="middle"
                    fill={c.oxidationFork === 'aerobic_leap' ? '#6EE7B7' : '#FDA4AF'}
                    fontSize="10.5"
                    fontWeight="600"
                  >
                    {c.oxidationTag}
                  </text>
                )}

                {/* Chamfered Civilization Era Plaque */}
                <polygon
                  points={`${x + 8},${y} ${x + CANOPY_W - 8},${y} ${x + CANOPY_W},${y + 8} ${x + CANOPY_W},${y + CANOPY_H - 8} ${x + CANOPY_W - 8},${y + CANOPY_H} ${x + 8},${y + CANOPY_H} ${x},${y + CANOPY_H - 8} ${x},${y + 8}`}
                  fill="#101826"
                  stroke={isSel ? '#FDE68A' : c.accentColor}
                  strokeOpacity={isSel ? 0.95 : 0.55}
                  strokeWidth={isSel ? '1.8' : '1.2'}
                />

                {/* Mini Era Architecture Emblem */}
                <g transform={`translate(${x + 24}, ${CANOPY_Y})`}>
                  <EraArchitectureGlyph archetype={c.archetype} color={c.accentColor} />
                </g>

                {/* Social Topology & Phenotype Label */}
                <text
                  x={x + 44}
                  y={CANOPY_Y - 10}
                  fill="#FAF7F0"
                  fontSize="12"
                  fontWeight="600"
                >
                  {c.socialTitle}
                </text>
                <text
                  x={x + 44}
                  y={CANOPY_Y + 7}
                  fill={c.accentColor}
                  fontSize="10"
                >
                  {c.phenotypeName.slice(0, 8)}
                </text>
                <text
                  x={x + 44}
                  y={CANOPY_Y + 23}
                  fill="#94A3B8"
                  fontSize="9.5"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  抗熵 {c.antiEntropyIndex}
                </text>
              </g>
            );
          })}

          {/* 6. MIDDLE STRATUM — STRUCTURAL & COMPENSATORY CRAFT HUB NODES + EMERGENT RANDOM STRUCTURES */}
          {tree.structuralNodes.map((s: StructuralTreeNode) => {
            const cx = COL_X[s.epoch];
            const x = cx - STRUCT_W / 2;
            const y = STRUCT_Y - STRUCT_H / 2;
            const phase = getEpochPhase(s.epoch);
            const dimmed = highlightedIds && !highlightedIds.has(s.id);
            const isAbnormal = s.state !== 'healthy';

            if (phase < 2) {
              const isCrystallizing = phase === 1;
              return (
                <g
                  key={s.id}
                  opacity={isCrystallizing ? 0.56 : 0.3}
                  className="cursor-pointer"
                  data-testid={`struct-node-e${s.epoch}`}
                  onClick={() => onSelectEpoch(s.epoch)}
                >
                  <rect
                    x={x}
                    y={y}
                    width={STRUCT_W}
                    height={STRUCT_H}
                    rx="2"
                    fill="#0A101B"
                    stroke={isCrystallizing ? '#FDE68A' : '#64748B'}
                    strokeOpacity={isCrystallizing ? 0.65 : 0.4}
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                  <text
                    x={cx}
                    y={STRUCT_Y + 4}
                    textAnchor="middle"
                    fill={isCrystallizing ? '#FDE68A' : '#64748B'}
                    fontSize="10"
                    letterSpacing="2"
                  >
                    {isCrystallizing ? '结构代偿生成中…' : '待演化结构'}
                  </text>
                </g>
              );
            }

            const em = s.emergentStructure;
            const emColor =
              em?.traitKind === 'organic'
                ? '#34D399'
                : em?.traitKind === 'mechanical'
                  ? '#F59E0B'
                  : em?.traitKind === 'mystic'
                    ? '#C084FC'
                    : '#38BDF8';
            const emBg =
              em?.traitKind === 'organic'
                ? '#0A221C'
                : em?.traitKind === 'mechanical'
                  ? '#241A0B'
                  : em?.traitKind === 'mystic'
                    ? '#1E112A'
                    : '#0D1E2E';
            const emW = 136;
            const emH = 24;

            return (
              <g key={s.id}>
                <g
                  opacity={dimmed ? 0.35 : 1}
                  className="cursor-pointer transition-opacity duration-200"
                  data-testid={`struct-node-e${s.epoch}`}
                  onClick={() => onSelectEpoch(s.epoch)}
                  onMouseMove={(e) =>
                    handleNodeHover(e, s.id, s.hoverTitle, s.hoverDetail, s.accentColor)
                  }
                  onMouseLeave={() => setHoverInfo(null)}
                >
                  <rect
                    x={x}
                    y={y}
                    width={STRUCT_W}
                    height={STRUCT_H}
                    rx="2"
                    fill={
                      s.repairState === 'repaired'
                        ? '#111E1D'
                        : isAbnormal
                          ? '#16141B'
                          : '#0E1724'
                    }
                    stroke={s.repairState === 'repaired' ? '#FDE68A' : s.accentColor}
                    strokeOpacity={isAbnormal || s.repairState === 'repaired' ? 0.9 : 0.45}
                    strokeWidth={s.repairState === 'repaired' ? '1.6' : isAbnormal ? '1.5' : '1.1'}
                  />
                  {/* Exoskeleton Prosthetic Wing-Ribs when actively compensating a wound */}
                  {s.repairState === 'compensating' && (
                    <g stroke="#F59E0B" strokeOpacity="0.82" strokeWidth="1.3" fill="none">
                      <path d={`M ${x - 6} ${y + 8} L ${x - 2} ${y + 12} L ${x - 2} ${y + STRUCT_H - 12} L ${x - 6} ${y + STRUCT_H - 8}`} />
                      <path d={`M ${x + STRUCT_W + 6} ${y + 8} L ${x + STRUCT_W + 2} ${y + 12} L ${x + STRUCT_W + 2} ${y + STRUCT_H - 12} L ${x + STRUCT_W + 6} ${y + STRUCT_H - 8}`} />
                    </g>
                  )}
                  {/* Crimson Fracture Scar Seam when wounded */}
                  {s.repairState === 'wounded' && (
                    <path
                      d={`M ${x + 12} ${y} L ${x + 22} ${y + 14} L ${x + 16} ${y + 28} L ${x + 28} ${y + STRUCT_H}`}
                      fill="none"
                      stroke="#FB7185"
                      strokeOpacity="0.72"
                      strokeWidth="1.4"
                    />
                  )}
                  {/* Liquid-Gold & Emerald Kintsugi Filigree Weld Seams when repaired! */}
                  {s.repairState === 'repaired' && (
                    <g pointerEvents="none">
                      <path
                        d={`M ${x + 10} ${y + STRUCT_H} L ${x + 20} ${y + 32} L ${x + 15} ${y + 16} L ${x + 24} ${y}`}
                        fill="none"
                        stroke="#FDE68A"
                        strokeOpacity="0.75"
                        strokeWidth="1.3"
                      />
                      <path
                        d={`M ${x + STRUCT_W - 14} ${y + STRUCT_H} L ${x + STRUCT_W - 22} ${y + 28} L ${x + STRUCT_W - 16} ${y + 12} L ${x + STRUCT_W - 24} ${y}`}
                        fill="none"
                        stroke="#34D399"
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                      />
                      {/* Bottom Kintsugi Healing Progress Hairline */}
                      <rect
                        x={x + 1}
                        y={y + STRUCT_H - 3}
                        width={((STRUCT_W - 2) * s.healingProgress) / 100}
                        height="2.5"
                        fill="url(#kintsugiVeinGrad)"
                      />
                    </g>
                  )}
                  {/* Top brass/accent hairline highlight */}
                  <line
                    x1={x + 1}
                    y1={y + 1}
                    x2={x + STRUCT_W - 1}
                    y2={y + 1}
                    stroke={s.repairState === 'repaired' ? '#FDE68A' : s.accentColor}
                    strokeOpacity={isAbnormal || s.repairState === 'repaired' ? 0.95 : 0.5}
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y={STRUCT_Y - 4}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="11.5"
                    fontWeight="600"
                  >
                    {s.title}
                  </text>
                  <text
                    x={cx}
                    y={STRUCT_Y + 13}
                    textAnchor="middle"
                    fill={
                      s.repairState === 'repaired'
                        ? '#6EE7B7'
                        : isAbnormal
                          ? s.accentColor
                          : '#94A3B8'
                    }
                    fontSize="9.5"
                  >
                    {s.subtitle}
                  </text>
                </g>

                {/* Chaos Dynamical System Structural Reconfiguration Spurs (0 in Laminar, 1 in Edge, 2-3 in Cascade!) */}
                {(() => {
                  const cEvents = s.chaosEpoch?.events ?? [];
                  // Fallback to legacy emergent structure if chaos disabled but legacy present
                  if (cEvents.length === 0) {
                    if (stochasticEnabled && s.chaosEpoch?.regime === 'laminar_stasis') {
                      return (
                        <g
                          data-testid={`laminar-stasis-e${s.epoch}`}
                          opacity="0.6"
                          className="cursor-pointer"
                          onClick={() => onSelectEpoch(s.epoch)}
                          onMouseMove={(e) =>
                            handleNodeHover(
                              e,
                              s.id,
                              `E${s.epoch} 层流稳态 · 零结构异变`,
                              `当前混沌指数 ${s.chaosEpoch.chaosIndex}（沙堆张力 ${s.chaosEpoch.sandpileTension}）。系统维持数百年层流稳态，既有结构缓慢结晶，同时暗中蓄积未来相变张力。`,
                              '#94A3B8',
                            )
                          }
                          onMouseLeave={() => setHoverInfo(null)}
                        >
                          <line
                            x1={cx - 32}
                            y1={EMERGENT_Y - 4}
                            x2={cx + 32}
                            y2={EMERGENT_Y - 4}
                            stroke="#64748B"
                            strokeOpacity="0.45"
                            strokeDasharray="2 3"
                          />
                          <text
                            x={cx}
                            y={EMERGENT_Y + 8}
                            textAnchor="middle"
                            fill="#64748B"
                            fontSize="8.8"
                            style={{ fontFamily: 'var(--font-mono)' }}
                          >
                            层流稳态 · 0异变
                          </text>
                        </g>
                      );
                    }
                    if (!em) return null;
                    return (
                      <g
                        data-testid={`emergent-struct-e${s.epoch}`}
                        className="cursor-pointer"
                        onClick={() => onSelectEpoch(s.epoch)}
                        onMouseMove={(e) =>
                          handleNodeHover(
                            e,
                            s.id,
                            `E${s.epoch} 异构涌现 · ${em.name}（${em.impactTag}）`,
                            `${em.triggerReason}。${em.summary} ${em.persistNote}`,
                            emColor,
                          )
                        }
                        onMouseLeave={() => setHoverInfo(null)}
                      >
                        <line
                          x1={cx}
                          y1={STRUCT_Y + STRUCT_H / 2}
                          x2={cx}
                          y2={EMERGENT_Y - emH / 2}
                          stroke={emColor}
                          strokeWidth="1.6"
                          strokeDasharray="3 2"
                        />
                        <polygon
                          points={`${cx - emW / 2 + 5},${EMERGENT_Y - emH / 2} ${cx + emW / 2 - 5},${EMERGENT_Y - emH / 2} ${cx + emW / 2},${EMERGENT_Y - emH / 2 + 5} ${cx + emW / 2},${EMERGENT_Y + emH / 2 - 5} ${cx + emW / 2 - 5},${EMERGENT_Y + emH / 2} ${cx - emW / 2 + 5},${EMERGENT_Y + emH / 2} ${cx - emW / 2},${EMERGENT_Y + emH / 2 - 5} ${cx - emW / 2},${EMERGENT_Y - emH / 2 + 5}`}
                          fill={emBg}
                          stroke={emColor}
                          strokeOpacity="0.9"
                          strokeWidth="1.25"
                        />
                        <text
                          x={cx}
                          y={EMERGENT_Y + 3.5}
                          textAnchor="middle"
                          fill="#FAF7F0"
                          fontSize="10"
                          fontWeight="600"
                        >
                          异构 · {em.shortName}
                        </text>
                      </g>
                    );
                  }

                  const primaryEv = cEvents[0];
                  const secondaryEv = cEvents[1] ?? null;
                  const extraCount = cEvents.length > 2 ? cEvents.length - 2 : 0;
                  const formatTraits = (ev: typeof primaryEv) =>
                    `六维特质：${ev.traits.topology.label} · ${ev.traits.metabolism.label} · ${ev.traits.medium.label} · ${ev.traits.membrane.label} · ${ev.traits.rhythm.label}${ev.traits.wildcard ? ` · ✦${ev.traits.wildcard.label}` : ''}。${ev.mechanism}（抗熵 ${ev.effectDsl.negentropyDelta >= 0 ? '+' : ''}${ev.effectDsl.negentropyDelta} / 可塑性 ${ev.effectDsl.plasticityDelta >= 0 ? '+' : ''}${ev.effectDsl.plasticityDelta}）`;

                  return (
                    <g data-testid={`emergent-struct-e${s.epoch}`}>
                      {/* Collision-Fusion & Atavism Cross-Epoch Lineage Arcs */}
                      {cEvents.flatMap((ev) =>
                        ev.sourceEpochs
                          .filter((srcEp) => srcEp < s.epoch && getEpochPhase(srcEp) >= 2)
                          .map((srcEp, idx) => {
                            const sx = COL_X[srcEp];
                            const isAtavism = ev.operator === 'atavism';
                            const arcColor = isAtavism ? '#C084FC' : '#FDE68A';
                            const sagY = isAtavism ? EMERGENT_Y + 38 : EMERGENT_Y + 26;
                            return (
                              <path
                                key={`chaos-arc-${ev.id}-${srcEp}-${idx}`}
                                d={`M ${sx} ${EMERGENT_Y + 11} Q ${(sx + cx) / 2} ${sagY}, ${cx - 12} ${EMERGENT_Y + 11}`}
                                fill="none"
                                stroke={arcColor}
                                strokeOpacity="0.65"
                                strokeWidth={isAtavism ? '1.3' : '1.5'}
                                strokeDasharray={isAtavism ? '4 3' : 'none'}
                              />
                            );
                          }),
                      )}

                      {/* Vertical tether into Structural Hub */}
                      <line
                        x1={cx}
                        y1={STRUCT_Y + STRUCT_H / 2}
                        x2={cx}
                        y2={EMERGENT_Y - emH / 2}
                        stroke={primaryEv.accentColor}
                        strokeWidth="1.5"
                        strokeDasharray="3 2"
                      />

                      {/* Primary Chaos Structure Plaque */}
                      <g
                        className="cursor-pointer"
                        onClick={() => onSelectEpoch(s.epoch)}
                        onMouseMove={(e) =>
                          handleNodeHover(
                            e,
                            s.id,
                            `E${s.epoch} ${primaryEv.operatorLabel} · ${primaryEv.name}${primaryEv.enrichedByLlm ? ' [Qwen]' : ''}`,
                            formatTraits(primaryEv),
                            primaryEv.accentColor,
                          )
                        }
                        onMouseLeave={() => setHoverInfo(null)}
                      >
                        <polygon
                          points={`${cx - emW / 2 + 5},${EMERGENT_Y - emH / 2} ${cx + emW / 2 - 5},${EMERGENT_Y - emH / 2} ${cx + emW / 2},${EMERGENT_Y - emH / 2 + 5} ${cx + emW / 2},${EMERGENT_Y + emH / 2 - 5} ${cx + emW / 2 - 5},${EMERGENT_Y + emH / 2} ${cx - emW / 2 + 5},${EMERGENT_Y + emH / 2} ${cx - emW / 2},${EMERGENT_Y + emH / 2 - 5} ${cx - emW / 2},${EMERGENT_Y - emH / 2 + 5}`}
                          fill="#111824"
                          stroke={primaryEv.accentColor}
                          strokeOpacity="0.92"
                          strokeWidth="1.25"
                        />
                        <path
                          d={`M ${cx - emW / 2 + 12} ${EMERGENT_Y - 4.5} L ${cx - emW / 2 + 13.5} ${EMERGENT_Y - 1.3} L ${cx - emW / 2 + 16.5} ${EMERGENT_Y} L ${cx - emW / 2 + 13.5} ${EMERGENT_Y + 1.3} L ${cx - emW / 2 + 12} ${EMERGENT_Y + 4.5} L ${cx - emW / 2 + 10.5} ${EMERGENT_Y + 1.3} L ${cx - emW / 2 + 7.5} ${EMERGENT_Y} L ${cx - emW / 2 + 10.5} ${EMERGENT_Y - 1.3} Z`}
                          fill={primaryEv.accentColor}
                        />
                        <text
                          x={cx + 6}
                          y={EMERGENT_Y + 3.4}
                          textAnchor="middle"
                          fill="#FAF7F0"
                          fontSize="9.6"
                          fontWeight="600"
                        >
                          {primaryEv.operatorLabel.slice(0, 2)} · {primaryEv.shortName}
                        </text>
                      </g>

                      {/* Secondary Stacked Chaos Cascade Plaque (when 2-3 rapid reconfigurations erupt in one epoch!) */}
                      {secondaryEv && (
                        <g
                          data-testid={`chaos-cascade-sub-e${s.epoch}`}
                          className="cursor-pointer"
                          onClick={() => onSelectEpoch(s.epoch)}
                          onMouseMove={(e) =>
                            handleNodeHover(
                              e,
                              s.id,
                              `E${s.epoch} 雪崩连环 · ${secondaryEv.operatorLabel}「${secondaryEv.name}」${extraCount > 0 ? ` (+${extraCount})` : ''}`,
                              formatTraits(secondaryEv),
                              secondaryEv.accentColor,
                            )
                          }
                          onMouseLeave={() => setHoverInfo(null)}
                        >
                          <line
                            x1={cx}
                            y1={EMERGENT_Y + emH / 2}
                            x2={cx}
                            y2={EMERGENT_Y + 21}
                            stroke={secondaryEv.accentColor}
                            strokeWidth="1.2"
                          />
                          <rect
                            x={cx - 62}
                            y={EMERGENT_Y + 21}
                            width="124"
                            height="18"
                            rx="1"
                            fill="#1A1318"
                            stroke={secondaryEv.accentColor}
                            strokeOpacity="0.85"
                            strokeWidth="1"
                          />
                          <text
                            x={cx}
                            y={EMERGENT_Y + 33}
                            textAnchor="middle"
                            fill="#FDE68A"
                            fontSize="8.8"
                            fontWeight="600"
                          >
                            ⚡ {secondaryEv.operatorLabel.slice(0, 2)} · {secondaryEv.shortName}
                            {extraCount > 0 ? ` +${extraCount}` : ''}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })()}
              </g>
            );
          })}

          {/* 7. BOTTOM STRATUM — INTERACTIVE CIVILIZATION MATERIAL GENE TECH PLAQUES */}
          {tree.materialNodes.map((m: MaterialTreeNode) => {
            const cx = COL_X[m.epoch];
            const cy = MAT_LANE_Y[m.lane] ?? MAT_LANE_Y[3];
            const x = cx - MAT_W / 2;
            const y = cy - MAT_H / 2;
            const dimmed = highlightedIds && !highlightedIds.has(m.id);

            const isBroken = m.status === 'knocked_out';
            const isComp = m.status === 'compensated';
            const isEarly = m.status === 'early_shift';
            const isSilenced = m.status === 'silenced';
            const isInjected = m.status === 'injected';

            const bgFill = isBroken
              ? '#241015'
              : isComp
                ? '#221A0E'
                : isEarly
                  ? '#0D211B'
                  : isInjected
                    ? '#11212B'
                    : isSilenced
                      ? '#151921'
                      : '#111927';

            return (
              <g
                key={m.id}
                opacity={
                  !m.isRevealed
                    ? 0.4
                    : dimmed
                      ? 0.3
                      : m.status === 'locked'
                        ? 0.48
                        : 1
                }
                className="cursor-pointer transition-opacity duration-200"
                data-testid={`tree-gene-${m.gene.id}`}
                onClick={() => {
                  setHoverInfo(null);
                  onPluckOrDropGene(m.gene);
                }}
                onMouseMove={(e) =>
                  handleNodeHover(e, m.id, m.hoverTitle, m.hoverDetail, m.accentColor)
                }
                onMouseLeave={() => setHoverInfo(null)}
              >
                {/* Shattered Void Fissure Halo for Knocked-Out Material Wound */}
                {isBroken && m.isRevealed && (
                  <g pointerEvents="none">
                    <rect
                      x={x - 3}
                      y={y - 3}
                      width={MAT_W + 6}
                      height={MAT_H + 6}
                      fill="none"
                      stroke="#F43F5E"
                      strokeOpacity="0.45"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                      className="civ-wound-pulse"
                    />
                  </g>
                )}

                {/* Hypertrophic Living Organ Growth Halo for Compensating Material */}
                {isComp && m.isRevealed && (
                  <g pointerEvents="none" className="civ-hypertrophy-halo">
                    <polygon
                      points={`${x - 3},${y - 3} ${x + MAT_W - 5},${y - 3} ${x + MAT_W + 3},${y + 5} ${x + MAT_W + 3},${y + MAT_H + 3} ${x - 3},${y + MAT_H + 3}`}
                      fill="none"
                      stroke="#FBBF24"
                      strokeOpacity="0.6"
                      strokeWidth="1.3"
                    />
                  </g>
                )}

                {/* Civilization-style Notched Tech Card Plaque */}
                <polygon
                  points={`${x},${y} ${x + MAT_W - 8},${y} ${x + MAT_W},${y + 8} ${x + MAT_W},${y + MAT_H} ${x},${y + MAT_H}`}
                  fill={bgFill}
                  stroke={m.accentColor}
                  strokeOpacity={isBroken || isComp || isInjected || isEarly ? 0.94 : 0.42}
                  strokeWidth={isComp || isInjected || isEarly ? '1.6' : '1.1'}
                  strokeDasharray={isBroken ? '4 3' : undefined}
                />

                {/* Fracture crack diagonal scar on knocked-out plaque */}
                {isBroken && (
                  <path
                    d={`M ${x + MAT_W - 28} ${y} L ${x + MAT_W - 36} ${y + 18} L ${x + MAT_W - 26} ${y + 30} L ${x + MAT_W - 34} ${y + MAT_H}`}
                    fill="none"
                    stroke="#FB7185"
                    strokeOpacity="0.55"
                    strokeWidth="1.2"
                  />
                )}

                {/* Left Icon Medallion (swells slightly with golden ring when compensating!) */}
                <circle
                  cx={x + 22}
                  cy={cy}
                  r={isComp ? '14.5' : '13'}
                  fill="#0A0F18"
                  stroke={m.accentColor}
                  strokeOpacity={isBroken ? 0.7 : isComp ? 0.95 : 0.45}
                  strokeWidth={isComp ? '1.5' : '1'}
                />
                <g transform={`translate(${x + 22}, ${cy})`}>
                  <MaterialGlyph geneId={m.gene.id} color={m.accentColor} broken={isBroken} />
                </g>

                {/* Gene Short Name */}
                <text
                  x={x + 42}
                  y={cy - 3}
                  fill={isBroken ? '#FCA5A5' : isSilenced ? '#94A3B8' : '#F8FAFC'}
                  fontSize="12"
                  fontWeight="600"
                  textDecoration={isBroken ? 'line-through' : undefined}
                >
                  {m.shortName}
                </text>

                {/* Concise Explicit Non-Hue Status Text */}
                <text
                  x={x + 42}
                  y={cy + 13}
                  fill={isBroken ? '#F87171' : isComp ? '#FBBF24' : isEarly ? '#6EE7B7' : isInjected ? m.accentColor : '#94A3B8'}
                  fontSize="9.5"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {m.statusLabel}
                </text>

                {/* Epigenetic Silencing Lock Square */}
                {isSilenced && (
                  <g transform={`translate(${x + MAT_W - 14}, ${cy})`}>
                    <rect x="-4.5" y="-2" width="9" height="7" fill="none" stroke="#94A3B8" strokeWidth="1.2" />
                    <path d="M -2.5,-2 L -2.5,-4.5 A 2.5,2.5 0 0 1 2.5,-4.5 L 2.5,-2" fill="none" stroke="#94A3B8" strokeWidth="1.2" />
                  </g>
                )}
              </g>
            );
          })}

          {/* 8. CARTOGRAPHIC FOG OF HISTORY VEIL & SMOOTH GLIDING GOLDEN TIME FRONTIER PLAYHEAD */}
          {timelineCursor < 4.995 && (
            <g className="pointer-events-none" data-testid="temporal-playhead">
              {/* Subtle Fog Veil over future unreached time */}
              <rect
                x={playheadX}
                y={16}
                width={Math.max(0, SVG_W - playheadX - 6)}
                height={SVG_H - 28}
                fill="#060A11"
                fillOpacity="0.34"
              />
              {/* Glowing Brass Time Frontier Line */}
              <line
                x1={playheadX}
                y1={20}
                x2={playheadX}
                y2={SVG_H - 14}
                stroke="#FDE68A"
                strokeOpacity="0.22"
                strokeWidth="7"
              />
              <line
                x1={playheadX}
                y1={20}
                x2={playheadX}
                y2={SVG_H - 14}
                stroke="#FDE68A"
                strokeWidth="1.8"
              />
              <polygon
                points={`${playheadX},14 ${playheadX + 6},22 ${playheadX},30 ${playheadX - 6},22`}
                fill="#FDE68A"
              />
              <text
                x={Math.min(SVG_W - 44, playheadX + 10)}
                y={24}
                fill="#FDE68A"
                fontSize="10"
                fontWeight="600"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {evolutionYear}年
              </text>
            </g>
          )}
        </svg>

        {/* Single Crisp Cartographic Hover Tooltip */}
        {hoverInfo && (
          <div
            data-testid="tree-hover-tooltip"
            style={{
              left: Math.min(Math.max(16, hoverInfo.x + 14), window.innerWidth - 340),
              top: Math.max(60, hoverInfo.y - 74),
            }}
            className="fixed z-40 pointer-events-none max-w-[310px] px-3.5 py-2.5 bg-[#090E17]/95 border border-[#D4B06A]/35 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FAF7F0]">
              <span className="w-1.5 h-1.5 shrink-0" style={{ backgroundColor: hoverInfo.accent }} />
              <span>{hoverInfo.title}</span>
            </div>
            <p className="mt-1 text-[11.5px] text-[#CBD5E1] leading-relaxed">{hoverInfo.detail}</p>
          </div>
        )}
      </div>

      {/* Bottom Dual-Row Temporal Evolution & God Intervention Deck */}
      <div
        data-testid="tech-tree-intervention-bar"
        className="shrink-0 border-t border-[#D4B06A]/22 bg-[#080C14]/96 flex flex-col"
      >
        {/* Row 1: Continuous 1000-Year Temporal Playback + Pace + Stochastic Worldline Controls */}
        <div className="px-4 py-1.5 border-b border-white/8 flex items-center justify-between gap-3 overflow-x-auto">
          {/* Left: Temporal Process Controls */}
          <div className="flex items-center gap-1.5 min-w-max">
            <span
              data-testid="evolution-year-label"
              className="text-[11px] font-mono tabular-nums text-[#FDE68A] tracking-[0.06em] mr-1 whitespace-nowrap min-w-[104px]"
            >
              演进 {evolutionYear}年 · E{revealedEpoch}
            </span>

            <button
              type="button"
              data-testid="rewind-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onRewindTimeline();
              }}
              aria-label="回溯至 E1"
              title="回溯至第 0 年从头推演"
              className="p-1.5 border border-white/12 text-[#CBD5E1] hover:border-[#D4B06A]/65 hover:text-white transition-colors cursor-pointer"
            >
              <Rewind className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              data-testid="play-pause-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onTogglePlayTimeline();
              }}
              className="px-2.5 py-1 bg-[#D4B06A]/18 border border-[#D4B06A]/60 text-[#FAF7F0] hover:bg-[#D4B06A]/30 text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              title="播放/暂停千年演化进程 [Space]"
            >
              {isPlayingTimeline ? (
                <>
                  <Pause className="w-3 h-3 text-[#FDE68A]" />
                  <span>暂停</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-[#FDE68A]" />
                  <span>{timelineCursor >= 4.995 ? '重播' : '推演'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="step-epoch-btn"
              disabled={timelineCursor >= 4.995}
              onClick={(e) => {
                e.currentTarget.blur();
                onStepEpoch();
              }}
              className="px-2 py-1 border border-white/12 text-[#CBD5E1] hover:border-[#D4B06A]/60 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed text-[11px] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              title="单步推演至下一纪元"
            >
              <SkipForward className="w-3 h-3" />
              <span>+1 纪元</span>
            </button>

            <button
              type="button"
              data-testid="jump-e5-btn"
              disabled={timelineCursor >= 4.995}
              onClick={(e) => {
                e.currentTarget.blur();
                onJumpToEnd();
              }}
              className="px-2 py-1 border border-white/12 text-[#94A3B8] hover:border-[#D4B06A]/60 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed text-[11px] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              title="直达第 1000 年终态奇观"
            >
              <FastForward className="w-3 h-3" />
              <span>直达 E5</span>
            </button>

            {/* Evolution Pace Selector (0.5x Slow / 1x Normal / 2x Fast) */}
            <div className="flex items-center border border-white/12 ml-1" aria-label="演化流速">
              {([0.5, 1, 2] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  data-testid={`speed-btn-${spd}`}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onChangePlaybackSpeed(spd);
                  }}
                  title={
                    spd === 0.5
                      ? '0.5× 慢速观察（约34秒千年演化）'
                      : spd === 1
                        ? '1× 常规节奏（约17秒千年演化）'
                        : '2× 加速推演（约8.5秒）'
                  }
                  className={`px-1.5 py-0.5 text-[10px] font-mono transition-colors cursor-pointer ${
                    playbackSpeed === spd
                      ? 'bg-[#D4B06A]/28 text-[#FDE68A] font-semibold'
                      : 'text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {spd}×
                </button>
              ))}
            </div>

            {/* Hairline 5-Epoch Progress Track */}
            <div className="hidden xl:flex items-center gap-1 ml-1" aria-label="演化纪元进度">
              {([1, 2, 3, 4, 5] as EpochNumber[]).map((ep) => {
                const reached = ep <= revealedEpoch;
                const active = ep === selectedEpoch;
                return (
                  <button
                    key={ep}
                    type="button"
                    onClick={() => onSelectEpoch(ep)}
                    className={`px-1.5 py-0.5 text-[10px] font-mono border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#FDE68A] bg-[#D4B06A]/24 text-[#FDE68A] font-semibold'
                        : reached
                          ? 'border-[#D4B06A]/35 text-[#CBD5E1] hover:text-white'
                          : 'border-white/10 text-[#64748B] hover:text-[#CBD5E1]'
                    }`}
                  >
                    E{ep}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Earth Ghost Overlay + Chaos Dynamical System Controls */}
          <div className="flex items-center gap-2 min-w-max">
            <button
              type="button"
              data-testid="toggle-earth-ghost-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleEarthGhost();
              }}
              className={`px-2 py-1 text-[11px] border flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                showEarthGhost
                  ? 'bg-[#0C2538]/80 border-[#38BDF8]/80 text-[#7DD3FC] font-semibold'
                  : 'bg-transparent border-white/15 text-[#94A3B8] hover:text-white'
              }`}
              title="在科技树上叠加「0号现实地球」基准轨迹与首次分岔点"
            >
              <Globe className="w-3 h-3" />
              <span>地球叠影</span>
            </button>

            <button
              type="button"
              data-testid="toggle-stochastic-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleStochastic();
              }}
              className={`px-2.5 py-1 text-[11px] border flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                stochasticEnabled
                  ? 'bg-[#78350F]/35 border-[#FBBF24]/70 text-[#FDE68A] font-semibold'
                  : 'bg-transparent border-white/15 text-[#94A3B8] hover:text-white'
              }`}
              title="开关混沌动力学与沙堆临界雪崩（层流稳态 vs 混沌雪崩）"
            >
              <Shuffle className="w-3 h-3" />
              <span>
                混沌演化：{stochasticEnabled ? (llmLiveActive ? 'Qwen涌现' : '开启') : '关闭'}
              </span>
            </button>

            <span
              data-testid="worldline-seed-label"
              className={`text-[11px] font-mono tabular-nums whitespace-nowrap ${
                stochasticEnabled ? 'text-[#CBD5E1]' : 'text-[#64748B]'
              }`}
            >
              #{worldlineSeed}
            </span>

            <button
              type="button"
              data-testid="reroll-seed-btn"
              disabled={!stochasticEnabled}
              onClick={(e) => {
                e.currentTarget.blur();
                onRerollWorldline();
              }}
              className="px-2.5 py-1 border border-[#D4B06A]/45 text-[#E9DCC3] hover:bg-[#D4B06A]/18 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed text-[11px] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              title="保持物质不变，重掷混沌初值，观察蝴蝶效应引发的新层流与雪崩"
            >
              <RefreshCw className="w-3 h-3" />
              <span>重掷世界线</span>
            </button>
          </div>
        </div>

        {/* Row 2: Secondary Historical Foundation Genes (on-demand knockout/expand) + Singularity Mutations + Allosteric Enzymes */}
        <div className="px-4 py-1.5 flex items-center justify-between gap-3 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            <span className="text-[11px] text-[#94A3B8] mr-0.5 whitespace-nowrap">
              次轨基石
            </span>
            {secondaryFoundationGenes.map((g) => {
              const ov = overrides[g.id] ?? { mode: 'default' };
              const isOut = ov.mode === 'knocked_out';
              return (
                <button
                  key={g.id}
                  type="button"
                  data-testid={`secondary-gene-${g.id}`}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onPluckOrDropGene(g);
                  }}
                  title={`${g.name}（点击${isOut ? '恢复接通' : '敲除并在主图谱展开代偿与文化异变'}）`}
                  className={`px-1.5 py-0.5 text-[11px] border transition-colors cursor-pointer whitespace-nowrap ${
                    isOut
                      ? 'bg-[#3F121D]/70 border-[#FB7185]/85 text-[#FDA4AF] font-semibold line-through'
                      : 'bg-transparent border-white/12 text-[#CBD5E1] hover:border-[#D4B06A]/65 hover:text-white'
                  }`}
                >
                  {g.shortName}
                </button>
              );
            })}

            <span className="text-white/15 mx-1">|</span>

            <span className="text-[11px] text-[#5EEAD4]/80 mr-0.5 whitespace-nowrap">
              突变 E{selectedEpoch <= 2 ? selectedEpoch : 2}
            </span>
            {singularityMutationGenes.map((g) => {
              const ov = overrides[g.id] ?? { mode: 'default' };
              const isInjected =
                ov.mode === 'injected' || (g.category === 'custom' && ov.mode !== 'knocked_out');
              return (
                <button
                  key={g.id}
                  type="button"
                  data-testid={`extra-gene-${g.id}`}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onPluckOrDropGene(g);
                  }}
                  className={`px-1.5 py-0.5 text-[11px] border transition-colors cursor-pointer whitespace-nowrap ${
                    isInjected
                      ? 'bg-[#0F766E]/35 border-[#5EEAD4]/80 text-[#A7F3D0] font-semibold'
                      : 'bg-transparent border-white/12 text-[#CBD5E1] hover:border-[#5EEAD4]/60 hover:text-white'
                  }`}
                >
                  {g.shortName}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 min-w-max">
            <span className="text-[11px] text-[#D4B06A]/85 mr-0.5 whitespace-nowrap">
              E{selectedEpoch} 变构酶
            </span>
            {ENZYME_ORDER.map((ezId) => {
              const meta = ENZYME_META[ezId];
              const isActive = activeIntervention?.enzymeId === ezId;
              return (
                <button
                  key={ezId}
                  type="button"
                  data-testid={`enzyme-btn-${ezId}`}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onDropEnzyme(ezId);
                  }}
                  title={`${meta.name}：${meta.polarity}`}
                  className={`px-1.5 py-0.5 text-[11px] border transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#D4B06A]/22 border-[#FDE68A] text-white font-semibold'
                      : 'bg-transparent border-white/12 text-[#CBD5E1] hover:border-[#D4B06A]/60 hover:text-white'
                  }`}
                >
                  {meta.name.replace('酶', '')}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
