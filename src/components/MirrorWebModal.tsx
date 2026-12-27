import { useMemo, useState } from 'react';
import { Flame, GitBranch, HeartHandshake, Sparkles, X } from 'lucide-react';
import {
  getKindnessRegime,
  type MirrorWebNode,
  type MirrorWorldWebState,
  type WebNodeKind,
} from '../engine/mirrorWebEngine';

interface MirrorWebModalProps {
  open: boolean;
  web: MirrorWorldWebState;
  onClose: () => void;
}

const NODE_STYLE: Record<WebNodeKind, { color: string; bg: string; label: string }> = {
  mutation: { color: '#D9B166', bg: '#211B0E', label: '突变' },
  kindness: { color: '#5EEAD4', bg: '#0B2422', label: '真友善' },
  velvet_noose: { color: '#FB7185', bg: '#2A0F17', label: '丝绒绞索' },
  trauma: { color: '#F97316', bg: '#29150B', label: '铁腕伤疤' },
  mortal: { color: '#93C5FD', bg: '#0E1C33', label: '凡人记忆' },
};

export function MirrorWebModal({ open, web, onClose }: MirrorWebModalProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const layout = useMemo(() => {
    const W = 860;
    const H = 360;
    const cols: Record<number, MirrorWebNode[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    for (const n of web.nodes) {
      cols[n.epoch] = cols[n.epoch] || [];
      cols[n.epoch].push(n);
    }
    const posMap = new Map<string, { x: number; y: number }>();
    for (let ep = 1; ep <= 5; ep++) {
      const list = cols[ep];
      const cx = 96 + (ep - 1) * 167;
      list.forEach((n, idx) => {
        const span = Math.min(250, Math.max(0, (list.length - 1) * 56));
        const topY = H / 2 - span / 2;
        const cy = list.length === 1 ? H / 2 : topY + (idx * span) / (list.length - 1);
        posMap.set(n.id, { x: cx, y: cy });
      });
    }
    return { W, H, posMap };
  }, [web.nodes]);

  if (!open) return null;

  const regime = getKindnessRegime(web);
  const selectedNode =
    web.nodes.find((n) => n.id === selectedId) ??
    web.nodes[web.nodes.length - 1] ??
    null;

  const connectedEdges = selectedNode
    ? web.edges.filter((e) => e.fromId === selectedNode.id || e.toId === selectedNode.id)
    : [];

  return (
    <div
      data-testid="mirror-web-modal"
      role="dialog"
      aria-modal="true"
      aria-label="镜像因果交织网络"
      className="fixed inset-0 z-50 bg-[#04070E]/92 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-5xl bg-[#0B101B] border border-[#D9B166]/55 shadow-[0_32px_96px_rgba(0,0,0,0.88)] my-auto max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#101726] border-b border-[#D9B166]/24 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <GitBranch className="w-4 h-4 text-[#5EEAD4] shrink-0" />
            <span className="font-mono text-xs tracking-[0.14em] text-[#FAF6EC] uppercase truncate">
              镜像因果交织网 · {web.nodes.length} 节点 · {web.edges.length} 因果边 · {web.memories.length} 像素记忆
            </span>
          </div>
          <button
            type="button"
            data-testid="mirror-web-close-btn"
            onClick={onClose}
            aria-label="关闭镜像因果网"
            className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dual Kindness Track Bars */}
        <div className="px-5 py-3.5 bg-[#0E1524] border-b border-[#F4EFE3]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-[#5EEAD4] font-medium">
                <HeartHandshake className="w-3.5 h-3.5" />
                真友善韧带（护人 · 平权 · 像素扶助）
              </span>
              <span className="font-mono text-[#99F6E4] tabular-nums">
                {web.authenticKindness}/100 {web.kintsugiActivated ? '· 全岛金缮已激活' : '· 75 触发金缮'}
              </span>
            </div>
            <div className="h-2 bg-[#162033] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#2E9B87] to-[#FBBF24] transition-all"
                style={{ width: `${web.authenticKindness}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-[#FB7185] font-medium">
                <Flame className="w-3.5 h-3.5" />
                伪友善丝绒绞索（先砸再哄 · 强制共情）
              </span>
              <span className="font-mono text-[#FDA4AF] tabular-nums">
                {web.performativeKindness}/100 {web.velvetBacklashActive ? '· 道德反噬已爆发' : '· 55 触发反噬'}
              </span>
            </div>
            <div className="h-2 bg-[#162033] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#F59E0B] to-[#FB7185] transition-all"
                style={{ width: `${web.performativeKindness}%` }}
              />
            </div>
          </div>
        </div>

        {/* Interactive SVG Causality Web */}
        <div className="p-4 flex-1 overflow-auto bg-[#070B14]">
          {web.nodes.length === 0 ? (
            <div className="h-[260px] flex flex-col items-center justify-center text-center gap-2 text-xs text-[#94A3B8] border border-dashed border-[#D9B166]/24">
              <Sparkles className="w-6 h-6 text-[#D9B166]/70" />
              <p>因果网还是空白的——去孤岛点一栋建筑「暗中扶一把」，或删掉一项基因试试！</p>
            </div>
          ) : (
            <svg
              data-testid="mirror-web-svg"
              viewBox={`0 0 ${layout.W} ${layout.H}`}
              className="w-full h-auto min-w-[680px] select-none"
            >
              {/* Epoch vertical guides */}
              {[1, 2, 3, 4, 5].map((ep) => {
                const x = 96 + (ep - 1) * 167;
                return (
                  <g key={ep}>
                    <line
                      x1={x}
                      y1={28}
                      x2={x}
                      y2={layout.H - 18}
                      stroke="rgba(217, 177, 102, 0.12)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={x}
                      y={20}
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      E{ep} 纪元
                    </text>
                  </g>
                );
              })}

              {/* Edges */}
              {web.edges.map((e) => {
                const a = layout.posMap.get(e.fromId);
                const b = layout.posMap.get(e.toId);
                if (!a || !b) return null;
                const mx = (a.x + b.x) / 2;
                const stroke =
                  e.kind === 'heals'
                    ? '#5EEAD4'
                    : e.kind === 'backfires'
                      ? '#FB7185'
                      : 'rgba(217, 177, 102, 0.55)';
                const active =
                  selectedNode && (e.fromId === selectedNode.id || e.toId === selectedNode.id);
                return (
                  <path
                    key={e.id}
                    d={`M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={active ? 2.6 : 1.4}
                    strokeDasharray={e.kind === 'triggers' ? '5 4' : undefined}
                    opacity={selectedNode && !active ? 0.25 : 0.9}
                  />
                );
              })}

              {/* Nodes */}
              {web.nodes.map((n) => {
                const pos = layout.posMap.get(n.id);
                if (!pos) return null;
                const st = NODE_STYLE[n.kind];
                const isSel = selectedNode?.id === n.id;
                return (
                  <g
                    key={n.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedId(n.id)}
                  >
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isSel ? 18 : 13}
                      fill={st.bg}
                      stroke={isSel ? '#FAF6EC' : st.color}
                      strokeWidth={isSel ? 2.6 : 1.8}
                    />
                    <text
                      x={pos.x}
                      y={pos.y + 4}
                      textAnchor="middle"
                      fill={st.color}
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {st.label.slice(0, 2)}
                    </text>
                    <text
                      x={pos.x}
                      y={pos.y + 28}
                      textAnchor="middle"
                      fill="#E2E8F0"
                      fontSize="10.5"
                    >
                      {n.label.length > 9 ? `${n.label.slice(0, 8)}…` : n.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        {/* Selected Node Inspector */}
        <div className="px-5 py-3.5 bg-[#0E1422] border-t border-[#D9B166]/22 flex flex-wrap items-center justify-between gap-3 text-xs">
          {selectedNode ? (
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
                <span style={{ color: NODE_STYLE[selectedNode.kind].color }}>
                  [{NODE_STYLE[selectedNode.kind].label}]
                </span>
                <span className="text-[#D9B166]">E{selectedNode.epoch}</span>
                <span className="text-[#FAF6EC] font-semibold">{selectedNode.label}</span>
                {selectedNode.worldPos && (
                  <span className="text-[#64748B]">
                    坐标 ({selectedNode.worldPos.x.toFixed(1)}, {selectedNode.worldPos.z.toFixed(1)})
                  </span>
                )}
              </div>
              <p className="text-[#CBD5E1]">{selectedNode.detail}</p>
              {connectedEdges.length > 0 && (
                <div className="text-[11px] text-[#99F6E4]">
                  关联因果：{connectedEdges.slice(0, 2).map((ce) => ce.note).join(' · ')}
                </div>
              )}
            </div>
          ) : (
            <div className="text-[#94A3B8]">
              当前网络状态：
              <strong className="ml-1 text-[#FDE68A]">
                {regime === 'kintsugi'
                  ? '全岛金缮愈合态'
                  : regime === 'velvet_backlash'
                    ? '丝绒绞索反噬态'
                    : '张力累积中'}
              </strong>
            </div>
          )}

          <div className="text-[11px] font-mono text-[#94A3B8] shrink-0">
            记住的市民：{web.savedCitizens.length > 0 ? web.savedCitizens.slice(-3).join('、') : '暂无'}
          </div>
        </div>
      </div>
    </div>
  );
}
