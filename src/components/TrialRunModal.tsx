import { useState } from 'react';
import { Award, Check, Copy, Download, Flame, Gavel, Lock, Play, Share2, Star, Trophy, X } from 'lucide-react';
import { TRIAL_SCENARIOS, type TrialScenario } from '../game/trialRunEngine';
import {
  VERDICT_ENDINGS,
  type UnlockedEndingEntry,
} from '../game/verdictEndings';
import {
  decodeWorkshopShareCode,
  type WorkshopSharePayload,
} from '../game/workshopShareCode';

interface TrialRunModalProps {
  open: boolean;
  initialTab?: 'scenarios' | 'endings' | 'workshop';
  unlockedEndings: Record<string, UnlockedEndingEntry>;
  currentShareCode?: string;
  onStartScenario: (scenario: TrialScenario) => void;
  onImportSharePayload?: (payload: WorkshopSharePayload) => void;
  onClose: () => void;
}

export function TrialRunModal({
  open,
  initialTab = 'scenarios',
  unlockedEndings,
  currentShareCode = '',
  onStartScenario,
  onImportSharePayload,
  onClose,
}: TrialRunModalProps) {
  const [tab, setTab] = useState<'scenarios' | 'endings' | 'workshop'>(initialTab);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [copied, setCopied] = useState(false);
  if (!open) return null;

  const unlockedCount = Object.keys(unlockedEndings).length;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(currentShareCode);
    } catch {
      // Fallback silent
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleImport = () => {
    const decoded = decodeWorkshopShareCode(importText);
    if (!decoded) {
      setImportError('分享码格式无效（需以 SPECULUM1: 开头）');
      return;
    }
    setImportError('');
    setImportText('');
    onImportSharePayload?.(decoded);
  };

  return (
    <div
      data-testid="trial-run-modal"
      role="dialog"
      aria-modal="true"
      aria-label="镜像审判局 · 选剧本与结局成就墙"
      className="fixed inset-0 z-50 bg-[#04070E]/90 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-4xl bg-[#0B101B] border border-[#D9B166]/55 shadow-[0_32px_96px_rgba(0,0,0,0.88)] my-auto max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#101726] border-b border-[#D9B166]/24 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Gavel className="w-4 h-4 text-[#D9B166] shrink-0" />
            <span className="font-mono text-xs tracking-[0.16em] text-[#FDE68A] uppercase truncate">
              SPECULUM · 镜像审判局
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="trial-tab-scenarios"
              onClick={() => setTab('scenarios')}
              className={`px-3 py-1.5 text-xs font-medium cursor-pointer border transition-colors ${
                tab === 'scenarios'
                  ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-semibold'
                  : 'bg-[#0C121E] border-[#F4EFE3]/15 text-[#CBD5E1] hover:text-[#FAF6EC]'
              }`}
            >
              6 大诅咒剧本
            </button>
            <button
              type="button"
              data-testid="trial-tab-endings"
              onClick={() => setTab('endings')}
              className={`px-3 py-1.5 text-xs font-medium cursor-pointer border flex items-center gap-1.5 transition-colors ${
                tab === 'endings'
                  ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-semibold'
                  : 'bg-[#0C121E] border-[#F4EFE3]/15 text-[#CBD5E1] hover:text-[#FAF6EC]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>结局墙 {unlockedCount}/{VERDICT_ENDINGS.length}</span>
            </button>
            <button
              type="button"
              data-testid="trial-tab-workshop"
              onClick={() => setTab('workshop')}
              className={`px-3 py-1.5 text-xs font-medium cursor-pointer border flex items-center gap-1.5 transition-colors ${
                tab === 'workshop'
                  ? 'bg-[#5EEAD4] border-[#5EEAD4] text-[#071412] font-semibold'
                  : 'bg-[#0C121E] border-[#F4EFE3]/15 text-[#99F6E4] hover:text-[#FAF6EC]'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>工坊码</span>
            </button>
            <button
              type="button"
              data-testid="trial-modal-close"
              onClick={onClose}
              aria-label="关闭镜像审判局"
              className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === 'workshop' ? (
            <div data-testid="workshop-share-panel" className="space-y-5">
              <div className="p-4 bg-[#0F1625] border border-[#5EEAD4]/35 space-y-2.5">
                <div className="text-xs font-mono text-[#5EEAD4]">
                  导出当前世界为创意工坊挑战码（发给好友或直播间观众）
                </div>
                <textarea
                  id="workshop-export-code"
                  name="workshopExportCode"
                  readOnly
                  data-testid="workshop-export-textarea"
                  value={currentShareCode}
                  rows={3}
                  className="w-full p-2.5 bg-[#070B14] border border-[#D9B166]/24 font-mono text-[11px] text-[#E2E8F0] resize-none focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    data-testid="workshop-copy-btn"
                    onClick={handleCopyCode}
                    className="px-4 py-2 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? '已复制分享码！' : '一键复制挑战码'}</span>
                  </button>
                </div>
              </div>

              <div className="p-4 bg-[#0F1625] border border-[#D9B166]/35 space-y-2.5">
                <div className="text-xs font-mono text-[#FDE68A]">
                  导入好友 / 主播的挑战分享码（SPECULUM1:...）
                </div>
                <textarea
                  id="workshop-import-code"
                  name="workshopImportCode"
                  data-testid="workshop-import-textarea"
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    if (importError) setImportError('');
                  }}
                  placeholder="粘贴 SPECULUM1:... 挑战码"
                  rows={3}
                  className="w-full p-2.5 bg-[#070B14] border border-[#D9B166]/24 font-mono text-[11px] text-[#FAF6EC] resize-none focus:outline-none focus:border-[#D9B166]"
                />
                {importError && (
                  <p className="text-xs text-[#FCA5A5]">{importError}</p>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    data-testid="workshop-import-btn"
                    onClick={handleImport}
                    className="px-4 py-2 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>加载该平行世界</span>
                  </button>
                </div>
              </div>
            </div>
          ) : tab === 'scenarios' ? (
            <div className="space-y-4">
              <div className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed flex flex-wrap items-center gap-2">
                <Flame className="w-4 h-4 text-[#FB7185] shrink-0" />
                <span>
                  选一个开局诅咒，跨越 <strong className="text-[#FDE68A]">5 个纪元（每纪元拍板 1 张请愿牌，E2/E4 坠入凡人肉身）</strong>。终局敲响法槌，直面属于你的离谱判决书！
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {TRIAL_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    data-testid={`start-scenario-${sc.id}`}
                    onClick={() => onStartScenario(sc)}
                    className="group text-left p-4 bg-[#0F1625] hover:bg-[#172136] border border-[#D9B166]/24 hover:border-[#D9B166] transition-colors cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[10.5px] font-mono px-2 py-0.5 border"
                          style={{
                            borderColor: `${sc.accentHex}70`,
                            color: sc.accentHex,
                            backgroundColor: `${sc.accentHex}14`,
                          }}
                        >
                          {sc.curseTag}
                        </span>
                        <span className="flex items-center gap-0.5 text-[#D9B166]">
                          {Array.from({ length: sc.difficulty }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-[#D9B166]" />
                          ))}
                        </span>
                      </div>

                      <h3
                        className="mt-2.5 text-lg font-semibold text-[#FAF6EC] group-hover:text-[#FDE68A] transition-colors"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {sc.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#CBD5E1] leading-relaxed">
                        {sc.tagline}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#F4EFE3]/10 flex items-center justify-between text-[11px]">
                      <span className="text-[#94A3B8]">{sc.targetEndingHint}</span>
                      <span className="font-semibold text-[#FDE68A] flex items-center gap-1 shrink-0">
                        <Play className="w-3 h-3" />
                        开审
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-[#CBD5E1]">
                  已解锁 <strong className="text-[#FDE68A] font-mono">{unlockedCount} / {VERDICT_ENDINGS.length}</strong> 个离谱审判结局（保存在本地浏览器，可反复收集）
                </div>
                <div className="w-40 h-2 bg-[#162033] overflow-hidden">
                  <div
                    className="h-full bg-[#D9B166]"
                    style={{ width: `${Math.round((unlockedCount / VERDICT_ENDINGS.length) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {VERDICT_ENDINGS.map((end) => {
                  const unlocked = unlockedEndings[end.id];
                  return (
                    <div
                      key={end.id}
                      data-testid={`ending-card-${end.id}`}
                      className={`p-3.5 border flex flex-col justify-between gap-2 ${
                        unlocked
                          ? 'bg-[#101829] border-[#D9B166]/45'
                          : 'bg-[#090D16] border-[#F4EFE3]/10 opacity-75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-[10px] font-mono px-1.5 py-0.5 font-bold"
                            style={{
                              backgroundColor: unlocked ? end.accentHex : '#1E293B',
                              color: unlocked ? '#070B14' : '#94A3B8',
                            }}
                          >
                            {end.rarity}
                          </span>
                          {unlocked ? (
                            <Award className="w-3.5 h-3.5 text-[#D9B166]" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-[#64748B]" />
                          )}
                        </div>
                        <div
                          className="mt-2 text-sm font-semibold text-[#FAF6EC]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {unlocked ? end.title : '？？？ · 未解锁结局'}
                        </div>
                        <p className="mt-1 text-[11px] text-[#94A3B8] leading-snug">
                          {unlocked ? end.savageHeadline : `解锁线索：${end.unlockHint}`}
                        </p>
                      </div>
                      {unlocked && (
                        <div className="text-[10px] font-mono text-[#5EEAD4] pt-2 border-t border-[#F4EFE3]/10">
                          {unlocked.civilizationName} · 偏离 {Math.round(unlocked.earthDivergence)}%
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
