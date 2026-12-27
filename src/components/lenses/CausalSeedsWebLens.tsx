import { useMemo, useState } from 'react';
import {
  Biohazard,
  Droplets,
  Flame,
  GitFork,
  HeartHandshake,
  ShieldCheck,
  Skull,
  Sprout,
  Undo2,
  Zap,
} from 'lucide-react';
import {
  getSeedCounts,
  type LivingEventSeed,
  type SeedStage,
} from '../../engine/livingSeedEngine';
import type { MirrorWorldWebState } from '../../engine/mirrorWebEngine';

interface CausalSeedsWebLensProps {
  seeds: LivingEventSeed[];
  mirrorWeb: MirrorWorldWebState;
  onInteractSeed: (seedId: string, action: 'detonate' | 'nourish' | 'quarantine') => void;
  onOpenParticipantForge: () => void;
}

const STAGE_VISUAL: Record<
  SeedStage,
  { color: string; bg: string; label: string }
> = {
  dormant: { color: '#94A3B8', bg: '#151E30', label: '休眠待唤醒' },
  sprouting: { color: '#5EEAD4', bg: '#0B2422', label: '抽芽生长中' },
  mutated: { color: '#C084FC', bg: '#1E1033', label: '随机突变 D' },
  bloomed: { color: '#FDE68A', bg: '#2B200B', label: '已开花结果' },
  fossilized: { color: '#64748B', bg: '#10141C', label: '永久化石休眠' },
  rotting: { color: '#EF4444', bg: '#2D1014', label: '腐败传染中' },
};

export function CausalSeedsWebLens({
  seeds,
  mirrorWeb,
  onInteractSeed,
  onOpenParticipantForge,
}: CausalSeedsWebLensProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const counts = getSeedCounts(seeds);

  const activeSeed =
    seeds.find((s) => s.id === selectedId) ??
    seeds.find((s) => s.stage === 'rotting') ??
    seeds.find((s) => s.isMutantOffspring) ??
    seeds[0] ??
    null;

  // Astrolabe radial layout for living seeds + outer ring for mirror web pixel nodes
  const graph = useMemo(() => {
    const W = 820;
    const H = 560;
    const cx = W / 2;
    const cy = H / 2;

    const posMap = new Map<string, { x: number; y: number }>();
    const mainSeeds = seeds.filter((s) => !s.isMutantOffspring);
    const mutants = seeds.filter((s) => s.isMutantOffspring);

    mainSeeds.forEach((s, idx) => {
      const ang = -Math.PI / 2 + (idx * Math.PI * 2) / Math.max(1, mainSeeds.length);
      const r = mainSeeds.length <= 4 ? 132 : 158;
      posMap.set(s.id, {
        x: cx + Math.cos(ang) * r,
        y: cy + Math.sin(ang) * r,
      });
    });

    mutants.forEach((m, idx) => {
      const parentPos = m.parentSeedId ? posMap.get(m.parentSeedId) : null;
      if (parentPos) {
        const dx = parentPos.x - cx;
        const dy = parentPos.y - cy;
        const baseAng = Math.atan2(dy, dx) + (idx % 2 === 0 ? 0.34 : -0.34);
        posMap.set(m.id, {
          x: cx + Math.cos(baseAng) * 238,
          y: cy + Math.sin(baseAng) * 212,
        });
      } else {
        const ang = (idx * Math.PI * 2) / Math.max(1, mutants.length);
        posMap.set(m.id, {
          x: cx + Math.cos(ang) * 238,
          y: cy + Math.sin(ang) * 212,
        });
      }
    });

    const edges: Array<{
      id: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      kind: 'normal' | 'rot' | 'mutation' | 'backlash';
    }> = [];
    const seen = new Set<string>();

    for (const s of seeds) {
      const p1 = posMap.get(s.id);
      if (!p1) continue;
      for (const nId of s.neighborIds) {
        const key = [s.id, nId].sort().join('::');
        if (seen.has(key)) continue;
        seen.add(key);
        const p2 = posMap.get(nId);
        const neighbor = seeds.find((x) => x.id === nId);
        if (!p2 || !neighbor) continue;

        let kind: 'normal' | 'rot' | 'mutation' | 'backlash' = 'normal';
        if (s.stage === 'rotting' || neighbor.stage === 'rotting') kind = 'rot';
        else if (s.backlashTriggered || neighbor.backlashTriggered) kind = 'backlash';
        else if (s.isMutantOffspring || neighbor.isMutantOffspring) kind = 'mutation';

        edges.push({ id: key, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, kind });
      }
    }

    const outerMemories = mirrorWeb.nodes.slice(-10).map((n, idx, arr) => {
      const ang = -Math.PI / 2 + (idx * Math.PI * 2) / Math.max(1, arr.length);
      return {
        node: n,
        x: cx + Math.cos(ang) * 258,
        y: cy + Math.sin(ang) * 246,
      };
    });

    return { W, H, cx, cy, posMap, edges, outerMemories };
  }, [seeds, mirrorWeb.nodes]);

  return (
    <div
      data-testid="lens-view-web"
      className="absolute inset-0 bg-[#080C16]/96 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden z-10"
    >
      {/* Left 70%: Full-Screen Interactive Astrolabe Causal Canvas */}
      <div className="flex-1 min-h-[380px] lg:min-h-0 flex flex-col p-3 sm:p-4 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 shrink-0">
          <div className="flex items-center gap-2 text-xs font-mono">
            <Sprout className="w-4 h-4 text-[#5EEAD4]" />
            <span className="text-[#FAF6EC] font-semibold">活体种子 · 非线性因果星盘</span>
            <span className="text-[#94A3B8]">
              ({counts.total} 种子 · {mirrorWeb.nodes.length} 像素记忆)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
            <span className="flex items-center gap-1 text-[#99F6E4]">
              <span className="w-2 h-2 rounded-full bg-[#5EEAD4]" />抽芽
            </span>
            <span className="flex items-center gap-1 text-[#E9D5FF]">
              <span className="w-2 h-2 rounded-full bg-[#C084FC]" />突变D
            </span>
            <span className="flex items-center gap-1 text-[#FDE68A]">
              <span className="w-2 h-2 rounded-full bg-[#FDE68A]" />开花/反扑A′
            </span>
            <span className="flex items-center gap-1 text-[#FCA5A5]">
              <span className="w-2 h-2 rounded-full bg-[#EF4444]" />腐败传染
            </span>
            <span className="flex items-center gap-1 text-[#94A3B8]">
              <span className="w-2 h-2 rounded-full bg-[#64748B]" />化石
            </span>
          </div>
        </div>

        <div className="flex-1 min-h-0 bg-[#060A13] border border-[#D9B166]/24 relative flex items-center justify-center overflow-hidden">
          <svg
            data-testid="causal-seeds-svg"
            viewBox={`0 0 ${graph.W} ${graph.H}`}
            className="w-full h-full max-h-full select-none"
            aria-label="活体事件种子与非线性突变因果网络"
          >
            {/* Astrolabe Concentric Rings */}
            {[86, 152, 224, 260].map((r, i) => (
              <circle
                key={r}
                cx={graph.cx}
                cy={graph.cy}
                r={r}
                fill="none"
                stroke={i === 3 ? 'rgba(94,234,212,0.12)' : 'rgba(217,177,102,0.13)'}
                strokeDasharray={i === 2 ? '5 6' : undefined}
                strokeWidth={1}
              />
            ))}

            {/* Crosshairs */}
            <line
              x1={graph.cx - 280}
              y1={graph.cy}
              x2={graph.cx + 280}
              y2={graph.cy}
              stroke="rgba(217,177,102,0.08)"
            />
            <line
              x1={graph.cx}
              y1={graph.cy - 260}
              x2={graph.cx}
              y2={graph.cy + 260}
              stroke="rgba(217,177,102,0.08)"
            />

            {/* Edges */}
            {graph.edges.map((e) => {
              const mx = (e.x1 + e.x2) / 2;
              const my = (e.y1 + e.y2) / 2 - 18;
              const stroke =
                e.kind === 'rot'
                  ? '#EF4444'
                  : e.kind === 'backlash'
                    ? '#FBBF24'
                    : e.kind === 'mutation'
                      ? '#C084FC'
                      : 'rgba(148,163,184,0.34)';
              return (
                <path
                  key={e.id}
                  d={`M ${e.x1} ${e.y1} Q ${mx} ${my} ${e.x2} ${e.y2}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={e.kind === 'normal' ? 1.4 : 2.6}
                  strokeDasharray={e.kind === 'mutation' ? '6 4' : e.kind === 'rot' ? '4 3' : undefined}
                />
              );
            })}

            {/* Outer Pixel / Kindness / Trauma Memory Nodes */}
            {graph.outerMemories.map((m) => {
              const fill =
                m.node.kind === 'kindness'
                  ? '#5EEAD4'
                  : m.node.kind === 'velvet_noose'
                    ? '#FB7185'
                    : m.node.kind === 'trauma'
                      ? '#F97316'
                      : '#D9B166';
              return (
                <g key={m.node.id} opacity={0.82}>
                  <circle cx={m.x} cy={m.y} r={5} fill={fill} />
                  <title>{`${m.node.label}：${m.node.detail}`}</title>
                </g>
              );
            })}

            {/* Living Seed Nodes */}
            {seeds.map((seed) => {
              const pos = graph.posMap.get(seed.id);
              if (!pos) return null;
              const vis = STAGE_VISUAL[seed.stage];
              const isSelected = activeSeed?.id === seed.id;
              const r = seed.isMutantOffspring ? 26 : 30;
              return (
                <g
                  key={seed.id}
                  data-testid={`web-seed-node-${seed.id}`}
                  onClick={() => setSelectedId(seed.id)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={r + 9}
                      fill="none"
                      stroke="#FDE68A"
                      strokeWidth={2}
                      strokeDasharray="4 3"
                    />
                  )}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r}
                    fill={vis.bg}
                    stroke={vis.color}
                    strokeWidth={seed.stage === 'rotting' || seed.isMutantOffspring ? 3 : 2}
                  />
                  {/* Nutrition arc hint */}
                  <text
                    x={pos.x}
                    y={pos.y - 3}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={vis.color}
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {seed.stage === 'rotting'
                      ? '腐'
                      : seed.backlashTriggered
                        ? '↩A′'
                        : seed.isMutantOffspring
                          ? '⚡D'
                          : seed.stage === 'fossilized'
                            ? '化'
                            : seed.stage === 'bloomed'
                              ? '花'
                              : `${seed.nutrition}%`}
                  </text>
                  <text
                    x={pos.x}
                    y={pos.y + 13}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    E{seed.plantedEpoch}
                  </text>
                  <rect
                    x={pos.x - 58}
                    y={pos.y + r + 5}
                    width={116}
                    height={19}
                    fill="#090E1A"
                    stroke="rgba(217,177,102,0.22)"
                    strokeWidth={0.8}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + r + 15}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#FAF6EC"
                    fontSize="10.5"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {seed.title.slice(0, 9)}
                  </text>
                </g>
              );
            })}

            {/* Center Core */}
            <circle cx={graph.cx} cy={graph.cy} r={22} fill="#101829" stroke="#D9B166" strokeWidth={1.5} />
            <text
              x={graph.cx}
              y={graph.cy + 1}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#FDE68A"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              因果核
            </text>
          </svg>

          {/* Bottom Dual Kindness Indicator inside Canvas */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[#090E1A]/94 border border-[#F4EFE3]/12 text-[10.5px] font-mono">
            <span className="text-[#5EEAD4] flex items-center gap-1.5">
              <HeartHandshake className="w-3.5 h-3.5" />
              真友善韧带 {mirrorWeb.authenticKindness}/100
              {mirrorWeb.kintsugiActivated && '（全岛金缮已激活）'}
            </span>
            <span className="text-[#FB7185] flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" />
              伪友善绞索 {mirrorWeb.performativeKindness}/100
              {mirrorWeb.velvetBacklashActive && '（丝绒反噬爆发）'}
            </span>
          </div>
        </div>
      </div>

      {/* Right 30%: Selected Seed Deep Inspector & Direct Action Console */}
      <aside className="w-full lg:w-[340px] xl:w-[360px] shrink-0 bg-[#0B101B] border-t lg:border-t-0 lg:border-l border-[#D9B166]/24 flex flex-col lg:overflow-hidden">
        {activeSeed ? (
          <div className="p-4 space-y-3.5 overflow-y-auto flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="text-[10px] font-mono px-1.5 py-0.5 font-bold text-[#070B14]"
                    style={{ backgroundColor: STAGE_VISUAL[activeSeed.stage].color }}
                  >
                    {STAGE_VISUAL[activeSeed.stage].label}
                  </span>
                  {activeSeed.backlashTriggered && (
                    <span className="text-[10px] font-mono text-[#FDE68A] border border-[#FBBF24]/50 px-1 inline-flex items-center gap-0.5">
                      <Undo2 className="w-2.5 h-2.5" />
                      反扑 A′
                    </span>
                  )}
                </div>
                <h2
                  className="mt-1.5 text-lg font-semibold text-[#FAF6EC]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {activeSeed.title}
                </h2>
                <div className="text-[11px] font-mono text-[#94A3B8]">
                  种于 E{activeSeed.plantedEpoch} · 已存活 {activeSeed.generationAge} 代
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenParticipantForge}
                className="px-2 py-1 text-[10.5px] bg-[#121A2B] border border-[#D9B166]/35 text-[#FDE68A] cursor-pointer shrink-0"
              >
                改身份
              </button>
            </div>

            {activeSeed.lineageChain && (
              <div className="p-2.5 bg-[#070B14] border border-[#C084FC]/35 text-[11px] font-mono flex flex-wrap items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-[#C084FC] shrink-0" />
                {activeSeed.lineageChain.missingA && (
                  <>
                    <span className="text-[#94A3B8] line-through">缺{activeSeed.lineageChain.missingA}</span>
                    <span className="text-[#64748B]">→</span>
                  </>
                )}
                <span className="text-[#99F6E4]">养{activeSeed.lineageChain.pathB}</span>
                {activeSeed.lineageChain.mutantD && (
                  <>
                    <span className="text-[#C084FC]">⚡</span>
                    <span className="text-[#E9D5FF]">{activeSeed.lineageChain.mutantD}</span>
                  </>
                )}
                {activeSeed.lineageChain.backlashA && (
                  <>
                    <span className="text-[#FBBF24]">↩</span>
                    <span className="text-[#FDE68A]">{activeSeed.lineageChain.backlashA}</span>
                  </>
                )}
              </div>
            )}

            {activeSeed.infectedFromId && activeSeed.stage !== 'fossilized' && (
              <div className="p-2.5 bg-[#450A0A]/80 border border-[#EF4444]/65 text-[11px] text-[#FECACA] flex items-center gap-2">
                <Biohazard className="w-4 h-4 text-[#F87171] shrink-0" />
                <span>{activeSeed.lastEventNote || '正在被相邻腐败种子传染！'}</span>
              </div>
            )}

            {/* 3 Telemetry Bars */}
            <div className="grid grid-cols-3 gap-2 text-[10.5px] font-mono">
              <div className="p-2 bg-[#080C15] border border-[#5EEAD4]/25">
                <div className="text-[#99F6E4]">滋养</div>
                <div className="text-sm font-bold text-[#FAF6EC] tabular-nums">{activeSeed.nutrition}%</div>
                <div className="h-1 bg-[#12192A] mt-1">
                  <div className="h-full bg-[#5EEAD4]" style={{ width: `${activeSeed.nutrition}%` }} />
                </div>
              </div>
              <div className="p-2 bg-[#080C15] border border-[#EF4444]/25">
                <div className="text-[#FCA5A5]">腐败</div>
                <div className="text-sm font-bold text-[#FAF6EC] tabular-nums">{activeSeed.decay}%</div>
                <div className="h-1 bg-[#12192A] mt-1">
                  <div className="h-full bg-[#EF4444]" style={{ width: `${activeSeed.decay}%` }} />
                </div>
              </div>
              <div className="p-2 bg-[#080C15] border border-[#C084FC]/25">
                <div className="text-[#E9D5FF]">突变熵</div>
                <div className="text-sm font-bold text-[#FAF6EC] tabular-nums">{activeSeed.mutationCharge}%</div>
                <div className="h-1 bg-[#12192A] mt-1">
                  <div className="h-full bg-[#C084FC]" style={{ width: `${activeSeed.mutationCharge}%` }} />
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs leading-relaxed">
              <div className="p-2.5 bg-[#0E1525] border border-[#F4EFE3]/10">
                <div className="text-[10px] font-mono text-[#5EEAD4] mb-0.5">当年种因</div>
                <div className="text-[#E2E8F0]">{activeSeed.originChoice}</div>
              </div>
              <div className="p-2.5 bg-[#1B1214] border border-[#D9533F]/35">
                <div className="text-[10px] font-mono text-[#FDA4AF] mb-0.5">
                  可能结出的果 · {activeSeed.futureFruitTitle}
                </div>
                <div className="text-[#E2E8F0]">{activeSeed.futureFruitDetail}</div>
              </div>
              <div className="p-2.5 bg-[#101624] border border-[#D9B166]/20 text-[11.5px] text-[#CBD5E1]">
                <span className="font-mono text-[#D9B166] mr-1">[历史回声]</span>
                {activeSeed.historicalEcho}
              </div>
            </div>

            {/* Active Action Controls */}
            {activeSeed.stage !== 'fossilized' && activeSeed.stage !== 'bloomed' ? (
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  data-testid={`seed-detonate-${activeSeed.id}`}
                  onClick={() => onInteractSeed(activeSeed.id, 'detonate')}
                  className="py-2.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>{activeSeed.isMutantOffspring ? '引爆反扑' : '引爆'}</span>
                </button>
                <button
                  type="button"
                  data-testid={`seed-nourish-${activeSeed.id}`}
                  onClick={() => onInteractSeed(activeSeed.id, 'nourish')}
                  className="py-2.5 bg-[#0F2C2A] hover:bg-[#17433F] border border-[#5EEAD4]/55 text-[#99F6E4] text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>浇灌</span>
                </button>
                <button
                  type="button"
                  data-testid={`seed-quarantine-${activeSeed.id}`}
                  onClick={() => onInteractSeed(activeSeed.id, 'quarantine')}
                  className="py-2.5 bg-[#12192A] hover:bg-[#1D2842] border border-[#F4EFE3]/20 text-[#E2E8F0] text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6EE7B7]" />
                  <span>隔离</span>
                </button>
              </div>
            ) : activeSeed.stage === 'fossilized' ? (
              <div className="p-2.5 bg-[#11151E] border border-[#475569]/45 text-[11px] text-[#94A3B8] flex items-center gap-2">
                <Skull className="w-4 h-4 shrink-0" />
                <span>长期忽视已彻底化石化，无法再次唤醒。</span>
              </div>
            ) : (
              <div className="p-2.5 bg-[#241C0C] border border-[#D9B166]/45 text-[11px] text-[#FDE68A] flex items-center gap-2">
                <GitFork className="w-4 h-4 shrink-0" />
                <span>{activeSeed.backlashTriggered ? '已触发演化反扑 A′，旧物杀回基因盘！' : '已开花结算。'}</span>
              </div>
            )}

            {/* Quick Seed Switcher List */}
            <div className="pt-2 border-t border-[#F4EFE3]/10 space-y-1.5">
              <div className="text-[10px] font-mono text-[#94A3B8]">切换查看全部活体种子</div>
              <div className="flex flex-wrap gap-1.5">
                {seeds.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-testid={`seed-card-${s.id}`}
                    onClick={() => setSelectedId(s.id)}
                    className={`px-2 py-1 text-[10.5px] border cursor-pointer transition-colors ${
                      activeSeed.id === s.id
                        ? 'bg-[#1D2842] border-[#D9B166] text-[#FDE68A]'
                        : 'bg-[#080C15] border-[#F4EFE3]/12 text-[#CBD5E1]'
                    }`}
                  >
                    {s.isMutantOffspring ? '⚡' : ''}
                    {s.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
