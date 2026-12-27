import { useState } from 'react';
import { Compass, Flame, ShieldAlert, Sparkles, UserCheck, X, Zap } from 'lucide-react';
import {
  CORE_VALUE_OPTIONS,
  PARADIGM_TRACK_LIST,
  PROFESSION_PRESETS,
  synthesizeParticipantPersona,
  type ParadigmTrackId,
  type ParticipantPersona,
} from '../engine/livingSeedEngine';

interface ParticipantForgeModalProps {
  open: boolean;
  currentPersona?: ParticipantPersona | null;
  activeParadigmId?: ParadigmTrackId;
  onConfirm: (persona: ParticipantPersona, applyOverrides: boolean) => void;
  onClose: () => void;
}

export function ParticipantForgeModal({
  open,
  currentPersona,
  activeParadigmId = 'chemical_wetware',
  onConfirm,
  onClose,
}: ParticipantForgeModalProps) {
  const [name, setName] = useState(currentPersona?.name ?? '');
  const [profession, setProfession] = useState(
    currentPersona?.profession ?? PROFESSION_PRESETS[0].label,
  );
  const [coreValue, setCoreValue] = useState<string>(
    currentPersona?.coreValue ?? CORE_VALUE_OPTIONS[0],
  );
  const [motto, setMotto] = useState(
    currentPersona?.motto ?? '今天省下的代价，希望别落在下一代身上。',
  );
  const [paradigm, setParadigm] = useState<ParadigmTrackId>(
    currentPersona?.paradigm ?? activeParadigmId,
  );
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const selectedTrack =
    PARADIGM_TRACK_LIST.find((t) => t.id === paradigm) ?? PARADIGM_TRACK_LIST[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    let persona = synthesizeParticipantPersona({
      name: name.trim() || '林远舟',
      profession,
      coreValue,
      motto,
      paradigm,
    });

    try {
      const resp = await fetch('/api/synthesize-participant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: persona.name,
          profession: persona.profession,
          coreValue: persona.coreValue,
          motto: persona.motto,
          paradigm: persona.paradigm,
          paradigmName: selectedTrack.name,
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          mode?: string;
          persona?: {
            openingPerspective?: string;
            blindspotTitle?: string;
            blindspotExpose?: string;
            voiceTone?: string;
          } | null;
        };
        if (data.mode === 'llm_live' && data.persona?.openingPerspective) {
          persona = {
            ...persona,
            openingPerspective: data.persona.openingPerspective,
            blindspotTitle: data.persona.blindspotTitle || persona.blindspotTitle,
            blindspotExpose: data.persona.blindspotExpose || persona.blindspotExpose,
            voiceTone: data.persona.voiceTone || persona.voiceTone,
            aiSynthesized: true,
          };
        }
      }
    } catch {
      // Offline / local fallback already ready
    } finally {
      setSubmitting(false);
    }

    onConfirm(persona, true);
  };

  return (
    <div
      data-testid="participant-forge-modal"
      role="dialog"
      aria-modal="true"
      aria-label="以我之名入局 · 全史平行范式"
      className="fixed inset-0 z-50 bg-[#04070E]/92 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-5xl bg-[#0B101B] border border-[#D9B166]/55 shadow-[0_28px_84px_rgba(0,0,0,0.86)] my-auto max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#101726] border-b border-[#D9B166]/25 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[#D9B166]">
            <UserCheck className="w-4 h-4" />
            <span className="font-mono tracking-[0.14em] uppercase">
              以我之名入局 · 5 大历史跃迁轴 & 五代血脉
            </span>
          </div>
          <button
            type="button"
            data-testid="participant-forge-close-btn"
            onClick={onClose}
            aria-label="关闭参与者铸造"
            className="p-1 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
            输入你的名字、身份与信念——系统将生成你的<strong className="text-[#FDE68A]">入局视角与认知盲区</strong>，并在沙盘中种下会生长、会永久化石化、会腐败传染，还会<strong className="text-[#C084FC]">随机突变出 D 并反扑找回 A&apos;</strong> 的活体事件种子。
          </p>

          {/* Identity row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="participant-name-input"
                className="block text-[11px] font-mono text-[#D9B166]"
              >
                你的称呼（用于五代同姓血脉）
              </label>
              <input
                id="participant-name-input"
                name="participantName"
                data-testid="participant-name-input"
                type="text"
                maxLength={18}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：林远舟 / 小陈 / Alex"
                className="w-full px-3 py-2 bg-[#070B14] border border-[#D9B166]/35 text-sm text-[#FAF6EC] placeholder-[#64748B] focus:outline-none focus:border-[#D9B166]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="participant-profession-input"
                className="block text-[11px] font-mono text-[#D9B166]"
              >
                你的职业 / 角色（可手填）
              </label>
              <input
                id="participant-profession-input"
                name="participantProfession"
                data-testid="participant-profession-input"
                type="text"
                maxLength={24}
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                className="w-full px-3 py-2 bg-[#070B14] border border-[#D9B166]/35 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#D9B166]"
              />
            </div>
          </div>

          {/* 6 profession presets */}
          <div className="flex flex-wrap gap-1.5">
            {PROFESSION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setProfession(preset.label)}
                className={`px-2.5 py-1 text-[11px] border transition-colors cursor-pointer ${
                  profession === preset.label
                    ? 'bg-[#D9B166]/20 border-[#D9B166] text-[#FDE68A]'
                    : 'bg-[#080C15] border-[#F4EFE3]/12 text-[#94A3B8] hover:text-[#FAF6EC]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Core values + motto */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6 space-y-1.5">
              <div className="text-[11px] font-mono text-[#D9B166]">
                核心信念（会决定你的隐藏认知盲区）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CORE_VALUE_OPTIONS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    data-testid={`value-chip-${val}`}
                    onClick={() => setCoreValue(val)}
                    className={`px-2.5 py-1 text-[11px] border transition-colors cursor-pointer ${
                      coreValue === val
                        ? 'bg-[#5EEAD4]/20 border-[#5EEAD4] text-[#99F6E4]'
                        : 'bg-[#080C15] border-[#F4EFE3]/12 text-[#CBD5E1] hover:text-[#FAF6EC]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-6 space-y-1.5">
              <label
                htmlFor="participant-motto-input"
                className="block text-[11px] font-mono text-[#D9B166]"
              >
                入局座右铭（将刻在五代碑文与判决书上）
              </label>
              <input
                id="participant-motto-input"
                name="participantMotto"
                data-testid="participant-motto-input"
                type="text"
                maxLength={60}
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                className="w-full px-3 py-2 bg-[#070B14] border border-[#D9B166]/35 text-xs sm:text-sm text-[#FAF6EC] focus:outline-none focus:border-[#D9B166]"
              />
            </div>
          </div>

          {/* 5 History Axes / 7 Parallel Paradigm Tracks */}
          <div className="space-y-2.5 pt-2 border-t border-[#F4EFE3]/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-mono text-[#5EEAD4]">
                <Compass className="w-3.5 h-3.5" />
                <span>打破单轨狭隘：改写人类 5 大历史跃迁轴之一</span>
              </div>
              <span className="text-[10.5px] text-[#94A3B8]">
                每条异轨具备真实物理规则差异，且随时可能突变出 D 反扑找回 A&apos;
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {PARADIGM_TRACK_LIST.map((track) => {
                const active = track.id === paradigm;
                const isBaseline = track.id === 'earth0_baseline';
                return (
                  <button
                    key={track.id}
                    type="button"
                    data-testid={`paradigm-card-${track.id}`}
                    onClick={() => setParadigm(track.id)}
                    className={`text-left p-3 border transition-colors cursor-pointer space-y-1.5 flex flex-col justify-between ${
                      isBaseline ? 'sm:col-span-2 lg:col-span-3' : ''
                    } ${
                      active
                        ? 'bg-[#121D33] border-[#D9B166]'
                        : 'bg-[#080C15] border-[#F4EFE3]/12 hover:border-[#D9B166]/45'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5 text-[10px] font-mono">
                        <span style={{ color: track.accentHex }}>{track.axisLabel}</span>
                        <span className="text-[#94A3B8]">{track.eraTag}</span>
                      </div>
                      <div
                        className="text-sm font-semibold"
                        style={{ color: active ? track.accentHex : '#FAF6EC' }}
                      >
                        {track.shortName}
                      </div>
                      <p className="text-[10.5px] text-[#CBD5E1] leading-snug line-clamp-2">
                        {track.physicsPrinciple}
                      </p>
                    </div>
                    <div className="pt-1.5 border-t border-[#F4EFE3]/8 text-[10px] font-mono text-[#FDE68A]">
                      {track.physicsBadge}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Real science-history card + mutation backlash warning */}
            <div className="p-3.5 bg-[#090F1B] border border-[#5EEAD4]/28 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-[#FDE68A]">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" />
                  <span>真实科学史档案 · {selectedTrack.name}</span>
                </span>
                <span className="text-[#99F6E4]">规则：{selectedTrack.physicsBadge}</span>
              </div>
              <p className="text-[#E2E8F0] leading-relaxed">{selectedTrack.realScienceFact}</p>
              <div className="p-2 bg-[#1A1026] border border-[#C084FC]/40 text-[11px] text-[#E9D5FF] flex items-start gap-1.5">
                <Zap className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#C084FC]" />
                <span>
                  非线性突变预警：绕开「{selectedTrack.bypassedGeneName}」培育「{selectedTrack.shortName}」时，可能随机突变出
                  <strong className="text-[#FDE68A]">「{selectedTrack.mutationProfile.mutantDTitle}」</strong>
                  并最终反扑找回
                  <strong className="text-[#FDA4AF]">「{selectedTrack.mutationProfile.backlashATitle}」</strong>！
                </span>
              </div>
              <p className="text-[#FDA4AF] text-[11px] flex items-start gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>致命短板：{selectedTrack.fatalFlaw}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#080C14] border-t border-[#D9B166]/24 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-[#94A3B8]">
            本地第一性原理引擎 + 可选 AI 深度增强双模驱动（离线零报错）
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs text-[#CBD5E1] hover:text-[#FAF6EC] border border-[#F4EFE3]/18 cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              data-testid="participant-forge-submit-btn"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{submitting ? '正在生成视角...' : '以我之名引爆文明'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
