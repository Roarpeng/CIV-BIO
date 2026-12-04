import React, { useState } from 'react';
import { BookOpen, Copy, Check, Loader2, RefreshCw } from 'lucide-react';
import { DEBT_META, HORMONE_META } from '../engine/geneCatalog';
import type { DebtKey, GeneControlState, GeneNode, SimulationRun } from '../engine/types';

interface HistorianViewProps {
  simulation: SimulationRun;
  baseline: SimulationRun;
  genes: GeneNode[];
  overrides: Record<string, GeneControlState>;
  presetName: string;
}

interface ChronicleSections {
  headline: string;
  physicalCompensation: string;
  mindAndHormones: string;
  nonlinearTurningPoints: string;
  philosophicalVerdict: string;
}

export const HistorianView: React.FC<HistorianViewProps> = ({
  simulation,
  baseline,
  genes,
  overrides,
  presetName,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [chronicle, setChronicle] = useState<ChronicleSections | null>(null);
  const [copied, setCopied] = useState(false);

  const finalEp = simulation.finalEpoch;
  const baseFinal = baseline.finalEpoch;

  const knockedOutNames = genes
    .filter((g) => overrides[g.id]?.mode === 'knocked_out' && g.category === 'base')
    .map((g) => g.name);
  const injectedNames = genes
    .filter((g) => overrides[g.id]?.mode === 'injected')
    .map((g) => {
      const ov = overrides[g.id];
      return `${g.name}（E${ov.mode === 'injected' ? ov.epoch : g.origin_epoch}注入）`;
    });

  const handleGenerateChronicle = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        presetName,
        knockedOutNames,
        injectedNames,
        finalPhenotype: finalEp.phenotype,
        finalTrilemma: finalEp.trilemma,
        baselineFinalTrilemma: baseFinal.trilemma,
        epochs: simulation.epochs.map((ep) => ({
          epoch: ep.epoch,
          epochName: ep.epochName,
          phenotype: ep.phenotype.name,
          meanGap: ep.meanGap,
          trilemma: ep.trilemma,
          crafts: ep.crafts,
          body: ep.body,
          hormones: ep.hormones,
          debts: ep.debts,
          newlyUnlocked: ep.newlyUnlockedIds
            .map((id) => genes.find((g) => g.id === id)?.name)
            .filter(Boolean),
          silenced: ep.silencedGeneIds
            .map((id) => genes.find((g) => g.id === id)?.name)
            .filter(Boolean),
          oxidationEvents: ep.oxidationEvents.map((e) => `${e.title}：${e.summary}`),
          enzymeEvents: ep.enzymeEvents.map((e) => `${e.name}（${e.polarityShift}）：${e.summary}`),
          pathologies: ep.pathologies.map((p) => p.label),
        })),
      };

      const res = await fetch('/api/chronicle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `请求失败（HTTP ${res.status}）`);
      }
      setChronicle(data.chronicle);
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成文明史官解读时发生网络异常');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyReport = () => {
    const lines = [
      `【CIV-BIO 文明发育诊断书】实验：${presetName}`,
      `终局表型：${finalEp.phenotype.name}（${finalEp.phenotype.subtitle}）`,
      `存在三难：存续 ${finalEp.trilemma.sur}% / 表达 ${finalEp.trilemma.exp}% / 共生 ${finalEp.trilemma.sym}%`,
      `基因改动：敲除 [${knockedOutNames.join('、') || '无'}] · 注入 [${injectedNames.join('、') || '无'}]`,
      '',
      ...simulation.epochs.map(
        (ep) =>
          `E${ep.epoch} ${ep.epochName}：${ep.phenotype.name} | ${ep.causalHeadline}`,
      ),
    ];
    if (chronicle) {
      lines.push(
        '',
        `=== AI 文明史官深度解读：${chronicle.headline} ===`,
        `1. 物理代偿与躯体变异：${chronicle.physicalCompensation}`,
        `2. 集体心智与激素病理：${chronicle.mindAndHormones}`,
        `3. 非线性拐点与相变：${chronicle.nonlinearTurningPoints}`,
        `4. 存在三难终局判词：${chronicle.philosophicalVerdict}`,
      );
    }
    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="space-y-5">
      {/* 1. 确定性文明人格终局诊断书 */}
      <section className="atlas-frame rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#CFD5CE]">
          <div>
            <div className="text-xs text-[#556063] flex items-center gap-2">
              <span>确定性引擎终局诊断书</span>
              <span aria-hidden="true">·</span>
              <span>E{finalEp.epoch} {finalEp.epochName}</span>
              <span aria-hidden="true">·</span>
              <span>实验：{presetName}</span>
            </div>
            <h2
              className={`font-display-serif text-2xl font-bold mt-1 ${
                finalEp.phenotype.severity === 'critical'
                  ? 'text-[#B91C1C]'
                  : finalEp.phenotype.severity === 'warning'
                    ? 'text-[#B45309]'
                    : 'text-[#0F766E]'
              }`}
            >
              {finalEp.phenotype.name} — {finalEp.phenotype.subtitle}
            </h2>
            <p className="text-sm text-[#171D1E] mt-1.5 max-w-3xl leading-relaxed">
              {finalEp.phenotype.summary}
            </p>
            <div className="text-xs font-mono text-[#556063] mt-1.5">
              判定依据：{finalEp.phenotype.triggerRule}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyReport}
            className="px-3 py-1.5 rounded-sm text-xs font-medium border border-[#CFD5CE] bg-[#F4F5F1] text-[#171D1E] hover:bg-[#ECEEE8] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#0F766E]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? '已复制诊断摘要' : '复制诊断书'}</span>
          </button>
        </div>

        {/* 基因实验条件 + 病理告警汇总 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE]">
            <div className="font-semibold text-[#171D1E] mb-1">物质 DNA 干预记录</div>
            <div className="text-[#556063] space-y-1">
              <div>敲除缺失：{knockedOutNames.length > 0 ? knockedOutNames.join('、') : '无'}</div>
              <div>奇点注入：{injectedNames.length > 0 ? injectedNames.join('、') : '无'}</div>
              <div className="font-mono tabular-nums pt-1">
                大氧化危机 {simulation.totalOxidationEvents} 次 · 变构酶反转 {simulation.totalEnzymeFlips} 次
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE]">
            <div className="font-semibold text-[#171D1E] mb-1">终局激素病理告警</div>
            {finalEp.pathologies.length === 0 ? (
              <p className="text-[#0F766E]">全部 6 维文明激素均处于 35–75 健康稳态区间。</p>
            ) : (
              <ul className="space-y-1 text-[#556063]">
                {finalEp.pathologies.map((p) => (
                  <li key={p.hormone}>
                    <span className={p.state === 'high' ? 'text-[#B91C1C] font-semibold' : 'text-[#B45309] font-semibold'}>
                      {p.label}（{p.value.toFixed(1)}）
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-3.5 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE]">
            <div className="font-semibold text-[#171D1E] mb-1">终局熵债负载概览</div>
            <div className="grid grid-cols-2 gap-1.5 font-mono tabular-nums">
              {(['eco', 'ali', 'cog', 'vio'] as DebtKey[]).map((dk) => (
                <div key={dk} className="flex justify-between">
                  <span className="font-sans text-[#556063]">{DEBT_META[dk].short}</span>
                  <span className={finalEp.debts[dk] >= 65 ? 'text-[#B91C1C] font-bold' : 'text-[#171D1E]'}>
                    {finalEp.debts[dk].toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 可选 AI 文明史官深度叙事面板（服务端 Gemini 代理） */}
      <section className="atlas-frame rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#CFD5CE]">
          <div>
            <h3 className="font-display-serif text-base font-bold text-[#171D1E] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#1D4ED8]" />
              <span>AI 文明史官深度叙事解读（可选增强）</span>
            </h3>
            <p className="text-xs text-[#556063] mt-0.5">
              严格基于上方确定性数学引擎产出的真实演化数据，生成结构化文明解剖编年史（绝不篡改数值）
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateChronicle}
            disabled={loading}
            className="px-4 py-2 rounded-sm text-xs font-semibold bg-[#1D4ED8] text-[#FAFBF8] hover:bg-[#1E40AF] disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>史官撰稿中…</span>
              </>
            ) : chronicle ? (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>基于当前状态重新撰稿</span>
              </>
            ) : (
              <span>生成 AI 文明史官编年史</span>
            )}
          </button>
        </div>

        {error && (
          <div role="alert" className="p-3.5 rounded-sm bg-[#B91C1C]/[0.06] border border-[#B91C1C]/40 text-xs text-[#B91C1C]">
            生成失败：{error}。你可以继续阅读下方 100% 确定性编年史，或稍后重试。
          </div>
        )}

        {chronicle ? (
          <div className="space-y-4">
            <h4 className="font-display-serif text-lg font-bold text-[#171D1E]">
              《{chronicle.headline}》
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm leading-relaxed">
              <div className="p-4 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE]">
                <div className="font-semibold text-[#1D4ED8] mb-1.5">01. 物理代偿与躯体变异</div>
                <p className="text-[#171D1E]">{chronicle.physicalCompensation}</p>
              </div>
              <div className="p-4 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE]">
                <div className="font-semibold text-[#0F766E] mb-1.5">02. 集体心智与激素病理</div>
                <p className="text-[#171D1E]">{chronicle.mindAndHormones}</p>
              </div>
              <div className="p-4 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE]">
                <div className="font-semibold text-[#B45309] mb-1.5">03. 非线性拐点与相变机制</div>
                <p className="text-[#171D1E]">{chronicle.nonlinearTurningPoints}</p>
              </div>
              <div className="p-4 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE]">
                <div className="font-semibold text-[#B91C1C] mb-1.5">04. 存在三难终局判词</div>
                <p className="text-[#171D1E]">{chronicle.philosophicalVerdict}</p>
              </div>
            </div>
          </div>
        ) : (
          !loading && (
            <p className="text-xs text-[#556063] leading-relaxed">
              点击右侧按钮，将当前 5 纪元推演快照提交至 AI 文明史官，获取针对本次反事实基因变异的深度历史与生物学评述。
            </p>
          )
        )}
      </section>

      {/* 3. 确定性 E1–E5 全纪元发育编年史 */}
      <section className="atlas-frame rounded-lg p-5">
        <h3 className="font-display-serif text-base font-bold text-[#171D1E] pb-3 border-b border-[#CFD5CE]">
          确定性五纪元演化档案（E1 – E{finalEp.epoch}）
        </h3>
        <div className="mt-4 divide-y divide-[#CFD5CE]">
          {simulation.epochs.map((ep) => (
            <div key={ep.epoch} className="py-3.5 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
              <div className="md:col-span-3">
                <div className="font-mono font-bold text-[#171D1E]">
                  E{ep.epoch} · {ep.epochName}
                </div>
                <div className="text-[#556063] mt-0.5">{ep.phenotype.name}</div>
                <div className="font-mono tabular-nums text-[11px] text-[#7E888B] mt-0.5">
                  存{ep.trilemma.sur}% · 表{ep.trilemma.exp}% · 共{ep.trilemma.sym}%
                </div>
              </div>
              <div className="md:col-span-9 space-y-1.5">
                <div className="font-semibold text-[#171D1E]">{ep.causalHeadline}</div>
                {ep.enzymeEvents.map((ev, i) => (
                  <p key={i} className="text-[#B45309]">
                    变构酶相变「{ev.name}」：{ev.summary} {ev.epigeneticAftermath}
                  </p>
                ))}
                {ep.oxidationEvents.map((ev, i) => (
                  <p key={i} className="text-[#B91C1C]">
                    大氧化分叉「{ev.title}」：{ev.summary}
                  </p>
                ))}
                {ep.pathologies.length > 0 && (
                  <p className="text-[#556063]">
                    激素异常：
                    {ep.pathologies
                      .map((p) => `${HORMONE_META[p.hormone].label} ${p.value.toFixed(1)}`)
                      .join(' · ')}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
