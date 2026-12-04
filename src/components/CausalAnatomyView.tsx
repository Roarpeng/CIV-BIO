import React from 'react';
import { CRAFT_META, DEMAND_META } from '../engine/geneCatalog';
import type { CraftKey, EpochSnapshot } from '../engine/types';

interface CausalAnatomyViewProps {
  snapshot: EpochSnapshot;
  baselineSnapshot?: EpochSnapshot;
  showBaseline: boolean;
}

const CRAFT_LIST: CraftKey[] = [
  'metallurgy',
  'chemistry',
  'sensing',
  'electromagnetics',
  'coding',
  'bioenergy',
];

export const CausalAnatomyView: React.FC<CausalAnatomyViewProps> = ({
  snapshot,
  baselineSnapshot,
  showBaseline,
}) => {
  return (
    <div className="space-y-5">
      {/* 顶部纪元因果摘要 */}
      <div className="atlas-frame rounded-lg p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#CFD5CE]">
          <div>
            <h2 className="font-display-serif text-lg font-bold text-[#171D1E]">
              E{snapshot.epoch} {snapshot.epochName} · 需求竞标与工艺代偿解剖
            </h2>
            <p className="text-xs text-[#556063] mt-0.5">
              挤出指数 γ = 2.5 · 平均缺口压强 {snapshot.meanGap} · 最大缺口：{DEMAND_META[snapshot.maxGap.demand].label}（{snapshot.maxGap.value}）
            </p>
          </div>
          <div className="text-xs font-medium text-[#1D4ED8]">{snapshot.causalHeadline}</div>
        </div>

        {/* 8 项刚性物理需求竞标明细 */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#CFD5CE] text-[#556063] font-mono">
                <th className="py-2 pr-3 font-medium">刚性物理需求</th>
                <th className="py-2 pr-3 font-medium">需求 / 满足</th>
                <th className="py-2 pr-3 font-medium">缺口压强 G(k)</th>
                <th className="py-2 font-medium">竞标胜者与挤出份额（Top 3）</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#CFD5CE]/60">
              {snapshot.demands.map((d) => {
                const highGap = d.gap >= 30;
                return (
                  <tr key={d.demand}>
                    <td className="py-2.5 pr-3 font-semibold text-[#171D1E] whitespace-nowrap">
                      {DEMAND_META[d.demand].label}
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums whitespace-nowrap">
                      <span className="text-[#171D1E] font-semibold">{d.satisfied.toFixed(1)}</span>
                      <span className="text-[#7E888B]"> / {d.required}</span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums whitespace-nowrap">
                      <span
                        className={
                          highGap
                            ? 'text-[#B91C1C] font-bold'
                            : d.gap > 10
                              ? 'text-[#B45309] font-semibold'
                              : 'text-[#0F766E]'
                        }
                      >
                        {d.gap.toFixed(1)}
                      </span>
                      {highGap && (
                        <span className="ml-1.5 font-sans text-[11px] text-[#B91C1C]">
                          高压代偿
                        </span>
                      )}
                    </td>
                    <td className="py-2.5">
                      {d.shares.length === 0 ? (
                        <span className="text-[#B91C1C]">无可用供给物质（真空缺口）</span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums">
                          {d.shares.slice(0, 3).map((s, idx) => (
                            <span
                              key={s.geneId}
                              className={idx === 0 ? 'text-[#171D1E] font-semibold' : 'text-[#556063]'}
                            >
                              {s.geneName} {s.share.toFixed(0)}%
                              {s.ceilingHit && (
                                <span className="ml-1 font-sans text-[10px] text-[#B91C1C]">
                                  [撞墙]
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 下排双栏：6 维底层工艺代偿对照 + 表观遗传与相变日志 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="atlas-frame rounded-lg p-5">
          <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#CFD5CE]">
            <h3 className="font-display-serif text-sm font-bold text-[#171D1E]">
              6 维底层工艺等级 C(t) 与代偿肥大
            </h3>
            <span className="text-[11px] text-[#556063]">
              {showBaseline ? '含 vs 人类基准线差值' : '当前纪元累计等级'}
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {CRAFT_LIST.map((ck) => {
              const val = snapshot.crafts[ck];
              const delta = snapshot.craftDeltas[ck];
              const baseVal = baselineSnapshot?.crafts[ck];
              const diffBase = baseVal !== undefined ? Math.round((val - baseVal) * 10) / 10 : 0;
              return (
                <div key={ck} className="space-y-1">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-[#171D1E]">{CRAFT_META[ck].label}</span>
                    <div className="font-mono tabular-nums flex items-baseline gap-2">
                      <span className="text-[#0F766E] text-[11px]">本纪元 +{delta.toFixed(1)}</span>
                      <span className="font-bold text-[#171D1E] w-10 text-right">
                        {val.toFixed(1)}
                      </span>
                      {showBaseline && baseVal !== undefined && (
                        <span
                          className={`text-[11px] whitespace-nowrap min-w-[4.5rem] text-right ${
                            diffBase > 3
                              ? 'text-[#1D4ED8] font-semibold'
                              : diffBase < -3
                                ? 'text-[#B91C1C]'
                                : 'text-[#556063]'
                          }`}
                        >
                          {diffBase >= 0 ? `+${diffBase}` : diffBase} 基准
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="relative h-2 bg-[#ECEEE8] border border-[#CFD5CE] rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-[#1D4ED8]"
                      style={{ width: `${val}%` }}
                    />
                    {showBaseline && baseVal !== undefined && (
                      <div
                        className="absolute inset-y-0 w-0.5 bg-[#171D1E]"
                        style={{ left: `${baseVal}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="atlas-frame rounded-lg p-5 space-y-4">
          <div className="pb-3 border-b border-[#CFD5CE]">
            <h3 className="font-display-serif text-sm font-bold text-[#171D1E]">
              本纪元表观遗传门控与非线性相变记录
            </h3>
          </div>

          {snapshot.epigeneticEvents.length === 0 &&
          snapshot.oxidationEvents.length === 0 &&
          snapshot.enzymeEvents.length === 0 ? (
            <p className="text-xs text-[#556063] leading-relaxed">
              E{snapshot.epoch} 未触发高压表观沉默、大氧化危机或历史变构酶极性反转，物质 DNA 按常规工艺门槛自然表达。
            </p>
          ) : (
            <div className="space-y-3 text-xs">
              {snapshot.epigeneticEvents.map((ev, i) => (
                <div key={`epi-${i}`} className="p-3 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE]">
                  <div className="font-semibold text-[#171D1E]">{ev.title}</div>
                  <p className="text-[#556063] mt-1 leading-relaxed">{ev.detail}</p>
                </div>
              ))}
              {snapshot.oxidationEvents.map((ev, i) => (
                <div key={`ox-${i}`} className="p-3 rounded-sm bg-[#B91C1C]/[0.05] border border-[#B91C1C]/35">
                  <div className="font-semibold text-[#B91C1C]">
                    {ev.title}（峰值 {ev.peakLevel.toFixed(1)}）
                  </div>
                  <p className="text-[#171D1E] mt-1 leading-relaxed">{ev.summary}</p>
                </div>
              ))}
              {snapshot.enzymeEvents.map((ev, i) => (
                <div key={`enz-${i}`} className="p-3 rounded-sm bg-[#B45309]/[0.06] border border-[#B45309]/40">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#B45309]">
                      {ev.name} · {ev.polarityShift}
                    </span>
                    <span className="text-[11px] font-mono text-[#556063]">
                      {ev.manual ? '上帝空投' : '势能自发触发'}
                    </span>
                  </div>
                  <p className="text-[#171D1E] mt-1 leading-relaxed">{ev.summary}</p>
                  <p className="text-[#556063] mt-1">后遗症：{ev.epigeneticAftermath}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
