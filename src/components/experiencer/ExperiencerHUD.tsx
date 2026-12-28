import { useState } from 'react';
import {
  ArrowRight,
  Brain,
  Building2,
  ChevronDown,
  ChevronUp,
  Dices,
  Droplets,
  Eye,
  Flame,
  Heart,
  Radio,
  Send,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Telescope,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { getLocaleStrings, type AppLocale } from '../../i18n/locale';
import {
  OUTCOME_META,
  type CivLmInferenceResult,
  type CompiledSituationChoice,
} from '../../engine/civLmEngine';
import type {
  LineageGeneration,
  LivingEventSeed,
  ParticipantPersona,
} from '../../engine/livingSeedEngine';
import type { CulturalTectonicState } from '../../engine/storyLogicEngine';
import type { GodHandToolId } from '../../scene/livingWorldLoop';

export type ExperiencerChoice = CompiledSituationChoice & { proposer?: string };

interface ExperiencerHUDProps {
  participant: ParticipantPersona | null;
  currentGen: LineageGeneration;
  epoch: number;
  orderScore: number;
  heartScore: number;
  mutationScore: number;
  orderDelta: number;
  heartDelta: number;
  mutationDelta: number;
  situation: {
    headline: string;
    narrative: string;
    choices: ExperiencerChoice[];
  };
  lastInference: CivLmInferenceResult | null;
  tectonicState?: CulturalTectonicState;
  bowlSkyBanner?: {
    actCode: string;
    actTitle: string;
    protagonistName: string;
    mossTag: string;
    mossStatus: 'intact' | 'trimmed' | 'purged' | 'mutated_d';
    chekhovHint: string;
    deadEndAlert?: boolean;
  } | null;
  storyModeActive?: boolean;
  seeds: LivingEventSeed[];
  godHandTool: GodHandToolId;
  promptBusy: boolean;
  localDirectorStatus?: 'idle' | 'thinking' | 'live';
  controlsLockedByCyano?: boolean;
  locale?: AppLocale;
  onSubmitPrompt: (prompt: string) => void;
  onPickChoice: (choice: ExperiencerChoice) => void;
  onRollSurprise: () => void;
  onInteractSeed: (seedId: string, action: 'detonate' | 'nourish' | 'quarantine') => void;
  onSelectGodTool: (tool: GodHandToolId) => void;
  onAdvanceGeneration: () => void;
  onOpenParticipantForge: () => void;
  onOpenMirrorVerdict: () => void;
  onEnterGodMode: () => void;
  onOpenSettings?: () => void;
}

const PROMPT_CHIPS = [
  '废掉硅片改用发酵池算账',
  '烧掉造纸厂刻在发光水晶上',
  '把图纸公开贴满菜市场',
  '铁腕镇压所有反对的声音',
];

const BODY_TOOLS: Array<{ id: GodHandToolId; label: string; icon: typeof Eye }> = [
  { id: 'observe', label: '走近看人', icon: Eye },
  { id: 'meteor', label: '降下铁腕', icon: Flame },
  { id: 'bless', label: '施以微光', icon: Sparkles },
  { id: 'whisper', label: '听全城议论', icon: Radio },
];

export function ExperiencerHUD({
  participant,
  currentGen,
  epoch,
  orderScore,
  heartScore,
  mutationScore,
  orderDelta,
  heartDelta,
  mutationDelta,
  situation,
  lastInference,
  tectonicState,
  bowlSkyBanner,
  storyModeActive = false,
  seeds,
  godHandTool,
  promptBusy,
  localDirectorStatus = 'idle',
  controlsLockedByCyano,
  locale = 'zh',
  onSubmitPrompt,
  onPickChoice,
  onRollSurprise,
  onInteractSeed,
  onSelectGodTool,
  onAdvanceGeneration,
  onOpenParticipantForge,
  onOpenMirrorVerdict,
  onEnterGodMode,
  onOpenSettings,
}: ExperiencerHUDProps) {
  const t = getLocaleStrings(locale);
  const [inputText, setInputText] = useState('');
  const [selectedSeedId, setSelectedSeedId] = useState<string | null>(null);
  const [chainOpen, setChainOpen] = useState(false);

  const selectedSeed = seeds.find((s) => s.id === selectedSeedId) ?? null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputText.trim();
    if (!cleaned || promptBusy) return;
    onSubmitPrompt(cleaned);
    setInputText('');
  };

  const renderDelta = (d: number) => {
    if (Math.abs(d) < 0.5) return null;
    return (
      <span
        className={`text-[10px] font-mono font-bold ${
          d > 0 ? 'text-[#5EEAD4]' : 'text-[#FCA5A5]'
        }`}
      >
        {d > 0 ? `+${Math.round(d)}` : Math.round(d)}
      </span>
    );
  };

  const outcomeColor = lastInference
    ? OUTCOME_META[lastInference.sampledOutcome].colorHex
    : '#5EEAD4';

  return (
    <div
      data-testid="experiencer-hud"
      className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between"
    >
      {/* 1. ULTRA-CLEAN TOP BAR (48px) */}
      <header className="pointer-events-auto h-12 shrink-0 bg-[#090E1A]/94 border-b border-[#D9B166]/28 px-2.5 sm:px-4 flex items-center justify-between gap-2">
        {/* Left: Current Generation Identity + Next Gen CTA */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            data-testid="experiencer-persona-btn"
            onClick={onOpenParticipantForge}
            title="点击重铸你的参与者身份"
            className="h-8 px-2 bg-[#101829] hover:bg-[#192640] border border-[#D9B166]/40 flex items-center gap-1.5 text-xs cursor-pointer shrink-0"
          >
            {participant ? (
              <span className="w-5 h-5 bg-[#D9B166] text-[#080C16] font-bold text-[11px] flex items-center justify-center shrink-0">
                {participant.surname}
              </span>
            ) : (
              <UserCheck className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" />
            )}
            <span className="text-[#FAF6EC] font-medium whitespace-nowrap">
              第{epoch}代·{currentGen.memberName}
            </span>
          </button>

          <button
            type="button"
            data-testid="experiencer-next-gen-btn"
            onClick={onAdvanceGeneration}
            className="h-8 px-2.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-[11px] sm:text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>
              {storyModeActive
                ? epoch === 4
                  ? '双岛照见 · 终幕'
                  : epoch >= 5
                    ? '打开双岛照见'
                    : '下一幕'
                : epoch >= 5
                  ? t.expFinalGavel
                  : t.expNextGen}
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Center: 3 Plain-Language Live Weather Bars */}
        <div className="hidden md:flex items-center gap-4 font-mono text-xs tabular-nums">
          <div className="flex items-center gap-1.5" data-testid="meter-order">
            <Shield className="w-3.5 h-3.5 text-[#D9B166]" />
            <span className="text-[#CBD5E1]">{t.expMeterOrder}</span>
            <strong className="text-[#FAF6EC]">{Math.round(orderScore)}</strong>
            {renderDelta(orderDelta)}
          </div>
          <div className="flex items-center gap-1.5" data-testid="meter-heart">
            <Heart className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span className="text-[#CBD5E1]">{t.expMeterHeart}</span>
            <strong className="text-[#FAF6EC]">{Math.round(heartScore)}</strong>
            {renderDelta(heartDelta)}
          </div>
          <div className="flex items-center gap-1.5" data-testid="meter-mutation">
            <Zap className="w-3.5 h-3.5 text-[#C084FC]" />
            <span className="text-[#CBD5E1]">{t.expMeterMut}</span>
            <strong className="text-[#E9D5FF]">{Math.round(mutationScore)}%</strong>
            {renderDelta(mutationDelta)}
          </div>
        </div>

        {/* Right: Mirror / God Console / Settings */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="experiencer-mirror-btn"
            onClick={onOpenMirrorVerdict}
            className="h-8 px-2.5 bg-[#12192A] hover:bg-[#1C2842] border border-[#D9B166]/45 text-[#FDE68A] text-[11px] sm:text-xs font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>{t.expMirrorBtn}</span>
          </button>
          <button
            type="button"
            data-testid="toggle-god-mode-btn"
            onClick={onEnterGodMode}
            title={locale === 'en' ? 'Open 4-Lens God Console' : '切入 41 基因 / 4 透镜专业观测台'}
            className="h-8 px-2.5 bg-[#0E2424] hover:bg-[#163B3A] border border-[#5EEAD4]/55 text-[#99F6E4] text-[11px] sm:text-xs font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Telescope className="w-3.5 h-3.5 shrink-0 text-[#5EEAD4]" />
            <span className="hidden sm:inline">{t.expGodModeBtn}</span>
          </button>
          {onOpenSettings && (
            <button
              type="button"
              data-testid="exp-settings-btn"
              onClick={onOpenSettings}
              aria-label={t.settingsLabel}
              className="h-8 w-8 bg-[#101829] hover:bg-[#1A263F] border border-[#F4EFE3]/15 flex items-center justify-center text-[#CBD5E1] cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* 2. MIDDLE OPEN 3D STAGE (Unobstructed Center Island + CIV-LM Attention Ribbon + 4 Tactile Body Tools) */}
      <div className="flex-1 min-h-0 relative px-3 sm:px-4 pt-2.5 pb-2 flex flex-col justify-between">
        {/* Top-center: CIV-LM Causal Self-Attention Ribbon + Compact Inevitability/Tectonic Strip */}
        <div className="flex flex-col items-center gap-1.5">
          {lastInference ? (
            <div
              data-testid="civ-lm-feedback-ribbon"
              className="pointer-events-auto max-w-[740px] w-full bg-[#090E1A]/95 border px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
              style={{ borderColor: `${outcomeColor}88` }}
            >
              <span className="flex items-center gap-1.5 text-[#FAF6EC] min-w-0">
                <Brain className="w-3.5 h-3.5 shrink-0" style={{ color: outcomeColor }} />
                <span className="truncate font-mono">{lastInference.attributionSummary}</span>
              </span>
              <span className="text-[9.5px] font-mono text-[#94A3B8] shrink-0 whitespace-nowrap">
                {lastInference.modelSignature} · {lastInference.latencyMs}ms
              </span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#090E1A]/85 border border-[#D9B166]/28 text-[11px] font-mono text-[#CBD5E1]">
              <Brain className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>{t.expReadyBanner}</span>
            </div>
          )}

          {(tectonicState || bowlSkyBanner) && (
            <div
              data-testid="exp-tectonic-strip"
              className="pointer-events-auto max-w-[820px] w-full bg-[#090F1D]/92 border border-[#D9B166]/30 px-2.5 py-1 flex flex-col gap-1"
            >
              {bowlSkyBanner && (
                <div
                  data-testid="exp-bowl-sky-banner"
                  className={`flex flex-wrap items-center justify-between gap-x-2.5 gap-y-0.5 pb-1 border-b border-[#F4EFE3]/10 text-[10.5px] ${
                    bowlSkyBanner.deadEndAlert ? 'text-[#FECACA]' : 'text-[#FDE68A]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="px-1.5 py-0 bg-[#1B1509] border border-[#D9B166]/45 font-mono text-[9.5px] text-[#FDE68A] shrink-0">
                      {bowlSkyBanner.actCode}
                    </span>
                    <span className="font-semibold text-[#FAF6EC] shrink-0">
                      {bowlSkyBanner.actTitle}
                    </span>
                    <span className="text-[#94A3B8] font-mono truncate">
                      · {bowlSkyBanner.protagonistName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="hidden md:inline text-[10px] text-[#CBD5E1] truncate max-w-[310px]">
                      {bowlSkyBanner.chekhovHint}
                    </span>
                    <span
                      data-testid="exp-moss-status-tag"
                      className={`px-1.5 py-0 border font-mono text-[9.5px] shrink-0 ${
                        bowlSkyBanner.mossStatus === 'mutated_d'
                          ? 'bg-[#1D1032] border-[#C084FC]/70 text-[#E9D5FF]'
                          : bowlSkyBanner.mossStatus === 'purged'
                            ? 'bg-[#2C1016] border-[#FB7185]/70 text-[#FECDD3]'
                            : 'bg-[#0C2523] border-[#5EEAD4]/60 text-[#99F6E4]'
                      }`}
                    >
                      伏笔：{bowlSkyBanner.mossTag}
                    </span>
                  </div>
                </div>
              )}
              {tectonicState && (
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10.5px]">
                <div className="flex items-center gap-2 min-w-0">
                  <Building2 className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
                  <span
                    data-testid="exp-tectonic-label"
                    className="text-[#FDE68A] font-semibold truncate"
                  >
                    {tectonicState.materialTectonicsLabel}
                  </span>
                  <span className="text-[#475569]">｜</span>
                  <span
                    data-testid="exp-social-label"
                    className="text-[#99F6E4] font-mono truncate"
                  >
                    {tectonicState.socialFormLabel}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0 font-mono text-[10px]">
                  <span className="text-[#5EEAD4]">
                    破壁 {100 - tectonicState.convergenceScore}%
                  </span>
                  <div className="w-16 h-1.5 bg-[#1E293B] overflow-hidden flex">
                    <div
                      className="h-full bg-[#5EEAD4] transition-all duration-500"
                      style={{ width: `${100 - tectonicState.convergenceScore}%` }}
                    />
                    <div
                      className="h-full bg-[#FB7185] transition-all duration-500"
                      style={{ width: `${tectonicState.convergenceScore}%` }}
                    />
                  </div>
                  <span className="text-[#FDA4AF]">
                    收敛 {tectonicState.convergenceScore}%
                  </span>
                  <button
                    type="button"
                    data-testid="exp-chain-toggle-btn"
                    onClick={() => setChainOpen((v) => !v)}
                    className="px-1.5 py-0.5 bg-[#131C30] hover:bg-[#1E2C49] border border-[#D9B166]/35 text-[#E2E8F0] flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>因果链 {tectonicState.chain.length}</span>
                    {chainOpen ? (
                      <ChevronUp className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                  </button>
                </div>
              </div>
              )}

              {tectonicState && chainOpen && (
                <div
                  data-testid="exp-causal-chain-drawer"
                  className="pt-1.5 mt-0.5 border-t border-[#F4EFE3]/10 space-y-1 max-h-40 overflow-y-auto"
                >
                  <div className="text-[10px] font-mono text-[#CBD5E1]">
                    本局命题：{tectonicState.thesis.question}
                  </div>
                  {tectonicState.chain.slice(-4).reverse().map((node) => (
                    <div
                      key={node.id}
                      className="px-2 py-1 bg-[#0C1426] border-l-2 text-[10.5px] leading-snug"
                      style={{
                        borderColor:
                          node.verdict === 'converging'
                            ? '#FB7185'
                            : node.verdict === 'diverging'
                              ? '#5EEAD4'
                              : '#D9B166',
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
                        <span className="text-[#FDE68A]">
                          E{node.epoch} · {node.inputAction}
                        </span>
                        <span
                          className={
                            node.verdict === 'converging'
                              ? 'text-[#FDA4AF]'
                              : node.verdict === 'diverging'
                                ? 'text-[#5EEAD4]'
                                : 'text-[#CBD5E1]'
                          }
                        >
                          {node.verdict === 'converging'
                            ? '↩ 宿命收敛'
                            : node.verdict === 'diverging'
                              ? '⚡ 历史破壁'
                              : '◈ 拉锯'}
                        </span>
                      </div>
                      <div className="text-[#E2E8F0]">{node.tectonicShift}</div>
                      <div className="text-[#94A3B8] text-[10px]">{node.earthComparison}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Left-edge floating 4 plain-language body tools (compact) */}
        <div className="flex items-end justify-between gap-2">
          <div className="pointer-events-auto flex sm:flex-col gap-1 bg-[#090E1A]/90 border border-[#D9B166]/25 p-1">
            {BODY_TOOLS.map((tool) => {
              const Icon = tool.icon;
              const active = godHandTool === tool.id && tool.id !== 'whisper';
              return (
                <button
                  key={tool.id}
                  type="button"
                  data-testid={`exp-tool-${tool.id}`}
                  disabled={controlsLockedByCyano}
                  onClick={() => onSelectGodTool(tool.id)}
                  className={`px-2 py-1.5 text-[10.5px] flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap disabled:opacity-40 ${
                    active
                      ? 'bg-[#D9B166] text-[#090D16] font-bold'
                      : 'text-[#CBD5E1] hover:bg-[#131E33] hover:text-[#FAF6EC]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">{tool.label}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Seed Quick Action Popover (above Petri Dish) */}
          {selectedSeed && (
            <div
              data-testid="selected-seed-popover"
              className="pointer-events-auto w-full max-w-[300px] bg-[#0B101B]/97 border border-[#C084FC]/70 p-3 shadow-[0_16px_44px_rgba(0,0,0,0.85)] space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#FAF6EC] truncate">
                    {selectedSeed.isMutantOffspring ? '⚡ ' : ''}
                    {selectedSeed.title}
                  </div>
                  <div className="text-[10px] font-mono text-[#CBD5E1]">
                    养 {selectedSeed.nutrition}% · 腐 {selectedSeed.decay}% · 突变 {selectedSeed.mutationCharge}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSeedId(null)}
                  className="text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
                  aria-label="收起种子卡片"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[10.5px] text-[#E2E8F0] leading-snug line-clamp-2">
                {selectedSeed.originChoice}
              </p>
              {selectedSeed.stage !== 'fossilized' && selectedSeed.stage !== 'bloomed' && (
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    data-testid={`exp-seed-detonate-${selectedSeed.id}`}
                    onClick={() => {
                      onInteractSeed(selectedSeed.id, 'detonate');
                      setSelectedSeedId(null);
                    }}
                    className="py-1.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] text-[10.5px] font-bold flex items-center justify-center gap-0.5 cursor-pointer"
                  >
                    <Flame className="w-3 h-3" />
                    <span>引爆</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onInteractSeed(selectedSeed.id, 'nourish')}
                    className="py-1.5 bg-[#0F2C2A] border border-[#5EEAD4]/50 text-[#99F6E4] text-[10.5px] flex items-center justify-center gap-0.5 cursor-pointer"
                  >
                    <Droplets className="w-3 h-3" />
                    <span>浇水</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onInteractSeed(selectedSeed.id, 'quarantine')}
                    className="py-1.5 bg-[#12192A] border border-[#F4EFE3]/20 text-[#E2E8F0] text-[10.5px] flex items-center justify-center gap-0.5 cursor-pointer"
                  >
                    <ShieldCheck className="w-3 h-3 text-[#6EE7B7]" />
                    <span>隔离</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. BOTTOM EXPERIENCER ACTION DOCK (3 Hands-On Zones) */}
      <section
        data-testid="experiencer-action-dock"
        className="pointer-events-auto shrink-0 bg-[#090E1A]/96 border-t border-[#D9B166]/32 px-2.5 sm:px-3.5 py-2.5 grid grid-cols-1 lg:grid-cols-12 gap-2.5 max-h-[42vh] overflow-y-auto lg:overflow-visible"
      >
        {/* Zone A: Live Situation Card (2-3 plain-language one-click choices) */}
        <div
          data-testid="experiencer-situation-card"
          className="lg:col-span-5 bg-[#0D1424] border border-[#D9B166]/28 p-2.5 flex flex-col justify-between gap-2"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="text-[11px] font-semibold text-[#FDE68A] truncate">
                  {situation.headline}
                </div>
                {localDirectorStatus === 'thinking' && (
                  <span
                    data-testid="exp-local-director-thinking"
                    className="px-1.5 py-0.5 text-[9.5px] font-mono bg-[#261D0B] border border-[#FBBF24]/50 text-[#FDE68A] animate-pulse shrink-0 whitespace-nowrap"
                  >
                    {locale === 'en' ? 'Local AI thinking…' : '本地导演推演中…'}
                  </span>
                )}
                {localDirectorStatus === 'live' && (
                  <span
                    data-testid="exp-local-director-live"
                    className="px-1.5 py-0.5 text-[9.5px] font-mono bg-[#0D2523] border border-[#5EEAD4]/55 text-[#99F6E4] shrink-0 whitespace-nowrap"
                  >
                    {locale === 'en' ? '✦ Local AI Live' : '✦ 本地导演 · MiniCPM'}
                  </span>
                )}
              </div>
              <button
                type="button"
                data-testid="exp-surprise-btn"
                onClick={onRollSurprise}
                className="text-[10px] font-mono text-[#5EEAD4] hover:underline flex items-center gap-0.5 shrink-0 cursor-pointer"
              >
                <Dices className="w-3 h-3" />
                <span>突发状况</span>
              </button>
            </div>
            <p className="mt-1 text-[11px] text-[#CBD5E1] leading-snug line-clamp-2">
              {situation.narrative}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {situation.choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                data-testid={`exp-choice-${ch.id}`}
                onClick={() => onPickChoice(ch)}
                className={`px-2 py-1 text-[10.5px] border cursor-pointer transition-colors flex items-center gap-1 ${
                  ch.tone === 'kind'
                    ? 'bg-[#0C2624] hover:bg-[#133B38] border-[#5EEAD4]/50 text-[#CCFBF1]'
                    : ch.tone === 'shortcut'
                      ? 'bg-[#26190B] hover:bg-[#38240E] border-[#D9B166]/55 text-[#FDE68A]'
                      : 'bg-[#281218] hover:bg-[#3B1822] border-[#FB7185]/55 text-[#FFE4E6]'
                }`}
              >
                {ch.proposer && (
                  <span className="px-1 py-0 bg-[#080C16]/65 text-[9.5px] font-mono opacity-90">
                    {ch.proposer}
                  </span>
                )}
                <span>{ch.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Zone B: Living Seeds Petri Dish (Visual glowing capsules) */}
        <div
          data-testid="experiencer-seed-tray"
          className="lg:col-span-3 bg-[#0D1424] border border-[#C084FC]/30 p-2.5 flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between text-[10.5px] font-mono">
            <span className="text-[#E9D5FF]">{t.expPetriTitle}</span>
            <span className="text-[#94A3B8]">{t.expPetriHint}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {seeds.slice(0, 5).map((s) => {
              const isSelected = s.id === selectedSeedId;
              const style =
                s.stage === 'rotting'
                  ? 'bg-[#3B0A0F] border-[#EF4444] text-[#FECACA] animate-pulse'
                  : s.isMutantOffspring || s.stage === 'mutated'
                    ? 'bg-[#221038] border-[#C084FC] text-[#E9D5FF]'
                    : s.stage === 'bloomed'
                      ? 'bg-[#2B200B] border-[#FDE68A] text-[#FDE68A]'
                      : s.stage === 'fossilized'
                        ? 'bg-[#11151E] border-[#475569] text-[#94A3B8]'
                        : 'bg-[#0C2624] border-[#5EEAD4]/60 text-[#99F6E4]';
              return (
                <button
                  key={s.id}
                  type="button"
                  data-testid={`exp-seed-pill-${s.id}`}
                  onClick={() => setSelectedSeedId(isSelected ? null : s.id)}
                  className={`px-2 py-1 text-[10.5px] border cursor-pointer max-w-[140px] truncate ${style} ${
                    isSelected ? 'ring-1 ring-[#FDE68A]' : ''
                  }`}
                >
                  {s.stage === 'rotting'
                    ? '!'
                    : s.isMutantOffspring
                      ? '⚡'
                      : s.stage === 'bloomed'
                        ? '✦'
                        : '●'}{' '}
                  {s.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Zone C: Free-Text World Command Bar (Powered by CIV-LM + optional LLM) */}
        <form
          onSubmit={handleSubmit}
          data-testid="experiencer-prompt-form"
          className="lg:col-span-4 bg-[#0D1424] border border-[#5EEAD4]/35 p-2.5 flex flex-col justify-between gap-1.5"
        >
          <div className="flex items-center justify-between text-[10.5px] font-mono">
            <label htmlFor="experiencer-prompt-input" className="text-[#5EEAD4]">
              {locale === 'en'
                ? 'You stand in history — how do you intervene?'
                : '此刻身处历史现场，你如何介入？'}
            </label>
          </div>

          <div className="flex gap-1.5">
            <input
              id="experiencer-prompt-input"
              name="experiencerPrompt"
              data-testid="experiencer-prompt-input"
              type="text"
              maxLength={100}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t.expPromptPlaceholder}
              className="flex-1 min-w-0 px-2.5 py-1.5 bg-[#060A13] border border-[#D9B166]/35 text-xs text-[#FAF6EC] placeholder-[#64748B] focus:outline-none focus:border-[#5EEAD4]"
            />
            <button
              type="submit"
              data-testid="experiencer-prompt-submit-btn"
              disabled={promptBusy || !inputText.trim()}
              className="px-3 py-1.5 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-bold text-xs flex items-center gap-1 cursor-pointer disabled:opacity-45 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t.expPromptSubmit}</span>
            </button>
          </div>

          <div className="hidden sm:flex flex-wrap gap-1">
            {PROMPT_CHIPS.slice(0, 3).map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onSubmitPrompt(chip)}
                className="px-1.5 py-0.5 text-[9.5px] bg-[#080C15] hover:bg-[#142038] border border-[#F4EFE3]/12 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </form>
      </section>
    </div>
  );
}
