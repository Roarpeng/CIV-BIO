import React from 'react';
import type { EpochNumber, EpochSnapshot, TrilemmaPoint } from '../engine/types';

interface TernaryCompassProps {
  epochs: EpochSnapshot[];
  baselineEpochs: EpochSnapshot[];
  selectedEpoch: EpochNumber;
  showBaseline: boolean;
  onSelectEpoch: (epoch: EpochNumber) => void;
}

// 等边三角形三顶点坐标（SVG viewBox 0 0 340 286）
const TOP = { x: 170, y: 34 };       // 存续 Survival
const LEFT = { x: 46, y: 244 };      // 表达 Expression
const RIGHT = { x: 294, y: 244 };    // 共生 Symbiosis

function toXY(p: TrilemmaPoint): { x: number; y: number } {
  const s = p.sur / 100;
  const e = p.exp / 100;
  const y = p.sym / 100;
  return {
    x: s * TOP.x + e * LEFT.x + y * RIGHT.x,
    y: s * TOP.y + e * LEFT.y + y * RIGHT.y,
  };
}

/**
 * 存在三难动态轨迹罗盘（Ternary Existence Compass）
 * 展示文明从 E1→E5 在「存续—表达—共生」三角中的真实迁移路径与中央健康稳态区
 */
export const TernaryCompass: React.FC<TernaryCompassProps> = ({
  epochs,
  baselineEpochs,
  selectedEpoch,
  showBaseline,
  onSelectEpoch,
}) => {
  const current = epochs.find((e) => e.epoch === selectedEpoch) ?? epochs[epochs.length - 1];
  const currentBaseline =
    baselineEpochs.find((e) => e.epoch === selectedEpoch) ??
    baselineEpochs[baselineEpochs.length - 1];

  // 健康螺旋稳态区六边形（三项均位于 26%~40%）
  const safeVertices: TrilemmaPoint[] = [
    { sur: 40, exp: 34, sym: 26 },
    { sur: 40, exp: 26, sym: 34 },
    { sur: 34, exp: 26, sym: 40 },
    { sur: 26, exp: 34, sym: 40 },
    { sur: 26, exp: 40, sym: 34 },
    { sur: 34, exp: 40, sym: 26 },
  ];
  const safePoly = safeVertices
    .map((pt) => {
      const xy = toXY(pt);
      return `${xy.x.toFixed(1)},${xy.y.toFixed(1)}`;
    })
    .join(' ');

  const userPts = epochs.map((ep) => ({ epoch: ep.epoch, ...toXY(ep.trilemma) }));
  const basePts = baselineEpochs
    .slice(0, epochs.length)
    .map((ep) => ({ epoch: ep.epoch, ...toXY(ep.trilemma) }));

  const userPath = userPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const basePath = basePts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const activePt = userPts.find((p) => p.epoch === current.epoch) ?? userPts[userPts.length - 1];

  const inSafeZone =
    current.trilemma.sur >= 26 &&
    current.trilemma.sur <= 41 &&
    current.trilemma.exp >= 26 &&
    current.trilemma.exp <= 41 &&
    current.trilemma.sym >= 26 &&
    current.trilemma.sym <= 41;

  return (
    <div className="atlas-frame rounded-lg overflow-hidden flex flex-col h-full">
      <div className="px-4 py-2.5 border-b border-[#CFD5CE] bg-[#ECEEE8] flex items-center justify-between gap-2">
        <h2 className="font-display-serif text-sm font-bold text-[#171D1E] whitespace-nowrap">
          存在三难轨迹罗盘
        </h2>
        <span
          className={`text-xs font-medium whitespace-nowrap ${
            inSafeZone ? 'text-[#0F766E]' : 'text-[#B45309]'
          }`}
        >
          {inSafeZone ? '位于稳态螺旋区' : '偏离均衡稳态'}
        </span>
      </div>

      <div className="p-3 flex-1 flex flex-col justify-between">
        <svg
          viewBox="0 0 340 286"
          className="w-full max-w-[330px] mx-auto h-auto select-none"
          role="img"
          aria-label={`存在三难轨迹罗盘：当前 E${current.epoch} 存续 ${current.trilemma.sur}%，表达 ${current.trilemma.exp}%，共生 ${current.trilemma.sym}%`}
        >
          <defs>
            <pattern
              id="safeHatch"
              width="6"
              height="6"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line x1="0" y1="0" x2="0" y2="6" stroke="#0F766E" strokeWidth="1" strokeOpacity="0.25" />
            </pattern>
          </defs>

          {/* 外框三角 */}
          <polygon
            points={`${TOP.x},${TOP.y} ${LEFT.x},${LEFT.y} ${RIGHT.x},${RIGHT.y}`}
            fill="#FAFBF8"
            stroke="#171D1E"
            strokeWidth="1.4"
          />

          {/* 内部等距辅助网格线（25% / 50% / 75%） */}
          {[25, 50, 75].map((pct) => {
            const p1 = toXY({ sur: pct, exp: 100 - pct, sym: 0 });
            const p2 = toXY({ sur: pct, exp: 0, sym: 100 - pct });
            const p3 = toXY({ sur: 0, exp: pct, sym: 100 - pct });
            const p4 = toXY({ sur: 100 - pct, exp: pct, sym: 0 });
            const p5 = toXY({ sur: 0, exp: 100 - pct, sym: pct });
            const p6 = toXY({ sur: 100 - pct, exp: 0, sym: pct });
            return (
              <g key={pct} stroke="#CFD5CE" strokeWidth="0.8" strokeDasharray="2 3">
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />
                <line x1={p3.x} y1={p3.y} x2={p4.x} y2={p4.y} />
                <line x1={p5.x} y1={p5.y} x2={p6.x} y2={p6.y} />
              </g>
            );
          })}

          {/* 健康稳态六边形 */}
          <polygon
            points={safePoly}
            fill="url(#safeHatch)"
            stroke="#0F766E"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />

          {/* 人类基准幽灵轨迹 */}
          {showBaseline && basePts.length > 1 && (
            <g opacity="0.55">
              <polyline
                points={basePath}
                fill="none"
                stroke="#556063"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              {basePts.map((pt) => (
                <circle
                  key={`b-${pt.epoch}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={pt.epoch === current.epoch ? 4.5 : 2.5}
                  fill="#FAFBF8"
                  stroke="#556063"
                  strokeWidth="1.3"
                />
              ))}
            </g>
          )}

          {/* 当前沙盘演化轨迹 */}
          {userPts.length > 1 && (
            <polyline
              points={userPath}
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          )}

          {/* 可点击的 E1–E5 纪元轨迹点（仅在起点 E1 与当前选中点输出无碰撞引线标注） */}
          {userPts.map((pt) => {
            const isSel = pt.epoch === current.epoch;
            const isStart = pt.epoch === 1 && !isSel;
            const distFromSel = Math.hypot(pt.x - activePt.x, pt.y - activePt.y);
            const showStartLabel = isStart && distFromSel > 20;

            // 向远离三角中心的方向偏移标签，避免落入轨迹密集区
            const dx = pt.x - 170;
            const dy = pt.y - 174;
            const len = Math.hypot(dx, dy) || 1;
            const labelOffsetX = (dx / len) * 20;
            const labelOffsetY = (dy / len) * 18;
            const lx = isSel ? pt.x + (Math.abs(dx) < 6 ? 18 : labelOffsetX) : pt.x - 14;
            const ly = isSel ? pt.y + (Math.abs(dy) < 6 ? -14 : labelOffsetY) : pt.y + 13;

            return (
              <g
                key={pt.epoch}
                className="cursor-pointer"
                onClick={() => onSelectEpoch(pt.epoch)}
              >
                <title>{`点击切换至 E${pt.epoch}`}</title>
                {isSel && (
                  <>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="9"
                      fill="rgba(29,78,216,0.14)"
                      stroke="#1D4ED8"
                      strokeWidth="1"
                    />
                    <line
                      x1={pt.x}
                      y1={pt.y}
                      x2={lx}
                      y2={ly}
                      stroke="#1D4ED8"
                      strokeWidth="0.9"
                      strokeDasharray="2 1"
                    />
                    <rect
                      x={lx - 13}
                      y={ly - 9}
                      width="26"
                      height="14"
                      rx="2"
                      fill="#1D4ED8"
                    />
                    <text
                      x={lx}
                      y={ly + 1.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                      fill="#FAFBF8"
                    >
                      E{pt.epoch}
                    </text>
                  </>
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSel ? 4.8 : 3.5}
                  fill={isSel ? '#1D4ED8' : '#FAFBF8'}
                  stroke="#1D4ED8"
                  strokeWidth="1.8"
                />
                {showStartLabel && (
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                    fill="#556063"
                  >
                    E1
                  </text>
                )}
              </g>
            );
          })}

          {/* 三顶点标签与极端病理说明 */}
          <circle cx={TOP.x} cy={TOP.y} r="3.5" fill="#171D1E" />
          <text x={TOP.x} y="15" textAnchor="middle" fontSize="11" fontWeight="700" fill="#171D1E">
            存续 SURVIVAL
          </text>
          <text x={TOP.x} y="27" textAnchor="middle" fontSize="9" fill="#556063">
            极端：铁幕僵死
          </text>

          <circle cx={LEFT.x} cy={LEFT.y} r="3.5" fill="#B91C1C" />
          <text x="12" y="263" textAnchor="start" fontSize="11" fontWeight="700" fill="#B91C1C">
            表达 EXPRESSION
          </text>
          <text x="12" y="276" textAnchor="start" fontSize="9" fill="#556063">
            极端：高燃癌变毒爆
          </text>

          <circle cx={RIGHT.x} cy={RIGHT.y} r="3.5" fill="#0F766E" />
          <text x="328" y="263" textAnchor="end" fontSize="11" fontWeight="700" fill="#0F766E">
            共生 SYMBIOSIS
          </text>
          <text x="328" y="276" textAnchor="end" fontSize="9" fill="#556063">
            极端：无防卫溶解
          </text>
        </svg>

        {/* 图例说明条（替代居中压字） */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[#556063] pb-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#1D4ED8] inline-block" />
            <span>当前 E1–E{epochs.length} 轨迹</span>
          </span>
          {showBaseline && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 border-t border-dashed border-[#556063] inline-block" />
              <span>人类基准线</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 border border-dashed border-[#0F766E] bg-[#0F766E]/10 inline-block" />
            <span>中央稳态区 (26–40%)</span>
          </span>
        </div>

        {/* 三难数值读数条（等宽数字对齐，含基准差值） */}
        <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-[#CFD5CE] text-xs font-mono tabular-nums">
          <div>
            <div className="text-[#556063] text-[11px] font-sans">存续权重</div>
            <div className="font-bold text-[#171D1E] text-sm">
              {current.trilemma.sur.toFixed(1)}%
              {showBaseline && currentBaseline && (
                <span className="ml-1 text-[10px] font-normal text-[#556063]">
                  ({current.trilemma.sur - currentBaseline.trilemma.sur >= 0 ? '+' : ''}
                  {(current.trilemma.sur - currentBaseline.trilemma.sur).toFixed(1)})
                </span>
              )}
            </div>
          </div>
          <div>
            <div className="text-[#B91C1C] text-[11px] font-sans">表达权重</div>
            <div className="font-bold text-[#171D1E] text-sm">
              {current.trilemma.exp.toFixed(1)}%
              {showBaseline && currentBaseline && (
                <span className="ml-1 text-[10px] font-normal text-[#556063]">
                  ({current.trilemma.exp - currentBaseline.trilemma.exp >= 0 ? '+' : ''}
                  {(current.trilemma.exp - currentBaseline.trilemma.exp).toFixed(1)})
                </span>
              )}
            </div>
          </div>
          <div>
            <div className="text-[#0F766E] text-[11px] font-sans">共生权重</div>
            <div className="font-bold text-[#171D1E] text-sm">
              {current.trilemma.sym.toFixed(1)}%
              {showBaseline && currentBaseline && (
                <span className="ml-1 text-[10px] font-normal text-[#556063]">
                  ({current.trilemma.sym - currentBaseline.trilemma.sym >= 0 ? '+' : ''}
                  {(current.trilemma.sym - currentBaseline.trilemma.sym).toFixed(1)})
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
