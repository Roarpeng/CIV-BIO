import React from 'react';
import { BODY_META, DEBT_META, HORMONE_META } from '../engine/geneCatalog';
import type { BodyKey, DebtKey, EpochSnapshot, HormoneKey } from '../engine/types';

interface DualTrackVitalsProps {
  snapshot: EpochSnapshot;
  baselineSnapshot?: EpochSnapshot;
  showBaseline: boolean;
}

const HORMONE_ORDER: HormoneKey[] = ['dop', 'oxy', 'cor', 'adr', 'ser', 'mel'];
const BODY_ORDER: BodyKey[] = ['metabolism', 'precision', 'reach', 'cognition', 'deterrence'];
const DEBT_ORDER: DebtKey[] = ['eco', 'ali', 'cog', 'vio'];

function formatDelta(curr: number, base?: number): string {
  if (base === undefined) return '';
  const diff = Math.round((curr - base) * 10) / 10;
  if (Math.abs(diff) < 0.2) return '0';
  return diff > 0 ? `+${diff}` : `${diff}`;
}

export const DualTrackVitals: React.FC<DualTrackVitalsProps> = ({
  snapshot,
  baselineSnapshot,
  showBaseline,
}) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* 左 7 列：六大文明内分泌激素（双极病理刻度谱） */}
      <section className="xl:col-span-7 atlas-frame rounded-lg overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-[#CFD5CE] bg-[#ECEEE8] flex items-center justify-between gap-2">
          <h3 className="font-display-serif text-sm font-bold text-[#171D1E]">
            文明内分泌激素谱 · 双极病理监测
          </h3>
          <span className="text-[11px] font-mono text-[#556063] whitespace-nowrap">
            缺乏 &lt;35 · 健康 35–75 · 亢进 &gt;75
          </span>
        </div>

        <div className="p-4 space-y-3.5 flex-1">
          {HORMONE_ORDER.map((hk) => {
            const meta = HORMONE_META[hk];
            const val = snapshot.hormones[hk];
            const baseVal = baselineSnapshot?.hormones[hk];
            const isLow = val < 35;
            const isHigh = val > 75;
            const stateText = isLow
              ? `缺乏 · ${meta.lowLabel}`
              : isHigh
                ? `亢进 · ${meta.highLabel}`
                : '健康稳态';
            const stateColor = isHigh
              ? 'text-[#B91C1C]'
              : isLow
                ? 'text-[#B45309]'
                : 'text-[#0F766E]';
            const markerColor = isHigh ? '#B91C1C' : isLow ? '#B45309' : '#0F766E';

            return (
              <div key={hk} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-semibold text-[#171D1E] whitespace-nowrap">
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-[#556063] truncate">
                      {meta.neuro}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 shrink-0 font-mono tabular-nums">
                    <span className={`text-[11px] font-sans font-medium ${stateColor}`}>
                      {stateText}
                    </span>
                    <span className="font-bold text-[#171D1E] w-9 text-right">
                      {val.toFixed(1)}
                    </span>
                    {showBaseline && baseVal !== undefined && (
                      <span className="text-[10px] text-[#556063] w-11 text-right">
                        ({formatDelta(val, baseVal)})
                      </span>
                    )}
                  </div>
                </div>

                {/* 双极病理刻度轨道 */}
                <div className="relative h-4 rounded-xs overflow-hidden border border-[#CFD5CE] bg-[#ECEEE8]">
                  {/* 左侧缺乏病理区 0–35 */}
                  <div
                    className="absolute inset-y-0 left-0 bg-[#B45309]/12 border-r border-dashed border-[#B45309]/50"
                    style={{ width: '35%' }}
                  />
                  {/* 中央健康区 35–75 */}
                  <div
                    className="absolute inset-y-0 bg-[#0F766E]/10"
                    style={{ left: '35%', width: '40%' }}
                  />
                  {/* 右侧亢进病理区 75–100 */}
                  <div
                    className="absolute inset-y-0 right-0 bg-[#B91C1C]/12 border-l border-dashed border-[#B91C1C]/50"
                    style={{ width: '25%' }}
                  />

                  {/* 基准幽灵菱形标记 */}
                  {showBaseline && baseVal !== undefined && (
                    <div
                      title={`人类基准线：${baseVal.toFixed(1)}`}
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 border border-[#556063] bg-[#FAFBF8] z-10"
                      style={{ left: `${baseVal}%` }}
                    />
                  )}

                  {/* 当前值精密指针 */}
                  <div
                    className="absolute inset-y-0 -translate-x-1/2 w-1.5 z-20 transition-transform duration-200"
                    style={{ left: `${val}%`, backgroundColor: markerColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 右 5 列：上-社会躯体 5 维硬件 / 下-4 类大氧化熵债毒槽 */}
      <div className="xl:col-span-5 flex flex-col gap-4">
        {/* 5 维社会躯体硬件 */}
        <section className="atlas-frame rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#CFD5CE] bg-[#ECEEE8] flex items-center justify-between gap-2">
            <h3 className="font-display-serif text-sm font-bold text-[#171D1E]">
              社会躯体硬件 B(t)
            </h3>
            <span className="text-[11px] text-[#556063]">骨骼与物理肌肉</span>
          </div>
          <div className="p-4 space-y-2.5">
            {BODY_ORDER.map((bk) => {
              const meta = BODY_META[bk];
              const val = snapshot.body[bk];
              const baseVal = baselineSnapshot?.body[bk];
              return (
                <div key={bk} className="space-y-1">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-[#171D1E]" title={meta.desc}>
                      {meta.label}
                    </span>
                    <span className="font-mono tabular-nums text-[#171D1E] font-semibold">
                      {val.toFixed(1)}
                      {showBaseline && baseVal !== undefined && (
                        <span className="ml-1.5 text-[10px] font-normal text-[#556063]">
                          ({formatDelta(val, baseVal)})
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="relative h-2 bg-[#ECEEE8] border border-[#CFD5CE] rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-[#171D1E] transition-all duration-200"
                      style={{ width: `${val}%` }}
                    />
                    {showBaseline && baseVal !== undefined && (
                      <div
                        className="absolute inset-y-0 w-0.5 bg-[#1D4ED8]"
                        style={{ left: `${baseVal}%` }}
                        title={`基准：${baseVal.toFixed(1)}`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4 类大氧化熵债槽 */}
        <section className="atlas-frame rounded-lg overflow-hidden flex-1">
          <div className="px-4 py-2.5 border-b border-[#CFD5CE] bg-[#ECEEE8] flex items-center justify-between gap-2">
            <h3 className="font-display-serif text-sm font-bold text-[#171D1E]">
              大氧化代谢熵债池 E(t)
            </h3>
            <span className="text-[11px] font-mono text-[#B91C1C]">危机红线 80</span>
          </div>
          <div className="p-4 space-y-2.5">
            {DEBT_ORDER.map((dk) => {
              const meta = DEBT_META[dk];
              const val = snapshot.debts[dk];
              const oxEvent = snapshot.oxidationEvents.find((e) => e.debt === dk);
              const danger = val >= 65;
              return (
                <div key={dk} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-medium text-[#171D1E] whitespace-nowrap">
                        {meta.label}
                      </span>
                      {oxEvent && (
                        <span
                          className={`text-[10px] font-semibold truncate ${
                            oxEvent.fork === 'aerobic_leap'
                              ? 'text-[#0F766E]'
                              : oxEvent.fork === 'external_control'
                                ? 'text-[#B45309]'
                                : 'text-[#B91C1C]'
                          }`}
                        >
                          {oxEvent.fork === 'aerobic_leap'
                            ? '有氧跃迁'
                            : oxEvent.fork === 'external_control'
                              ? '强控转嫁'
                              : '毒化崩溃'}
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-mono tabular-nums font-semibold ${
                        danger ? 'text-[#B91C1C]' : 'text-[#171D1E]'
                      }`}
                    >
                      {val.toFixed(1)}
                    </span>
                  </div>
                  <div className="relative h-2.5 bg-[#ECEEE8] border border-[#CFD5CE] rounded-xs overflow-hidden">
                    <div
                      className="h-full transition-all duration-200"
                      style={{
                        width: `${val}%`,
                        backgroundColor:
                          val >= 75 ? '#B91C1C' : val >= 55 ? '#B45309' : '#556063',
                      }}
                    />
                    {/* 80 危机红线刻度 */}
                    <div
                      className="absolute inset-y-0 border-l border-dashed border-[#B91C1C]"
                      style={{ left: '80%' }}
                      title="80 分触发大氧化三选一分叉"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
