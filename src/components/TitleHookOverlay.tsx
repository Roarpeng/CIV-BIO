import { useState } from 'react';
import { ArrowRight, BookOpen, Compass, Dices, ExternalLink, Gavel, Globe, Layers, Play, HelpCircle, Settings, Trophy, UserCheck, Users } from 'lucide-react';
import { isSteamDemoMode, openSteamStorePage } from '../config/releaseConfig';
import {
  createCustomInevitabilityThesis,
  INEVITABILITY_THESES,
  type InevitabilityThesis,
} from '../engine/storyLogicEngine';
import { getLocaleStrings, type AppLocale } from '../i18n/locale';
import { MYSTERY_EXPERIMENTS, type MysteryExperimentMeta } from '../scene/narrativeTheatreModel';

interface TitleHookOverlayProps {
  discoveredCount: number;
  totalCatalogCount: number;
  unlockedEndingsCount?: number;
  totalEndingsCount?: number;
  locale?: AppLocale;
  continueRunSummary?: { title: string; epoch: number } | null;
  onContinueRun?: () => void;
  onOpenSettings?: () => void;
  onToggleLocale?: () => void;
  onStartBaseline: () => void;
  onStartRoulette: () => void;
  onStartTrialModal?: (initialTab?: 'scenarios' | 'endings') => void;
  onStartSovereignProtocol?: () => void;
  onOpenParticipantForge?: () => void;
  onStartInevitabilityThesis?: (thesis: InevitabilityThesis) => void;
  onOpenBowlSkyStory?: () => void;
  onLaunchMystery: (presetId: string) => void;
}

export function TitleHookOverlay({
  discoveredCount,
  totalCatalogCount,
  unlockedEndingsCount = 0,
  totalEndingsCount = 12,
  locale = 'zh',
  continueRunSummary = null,
  onContinueRun,
  onOpenSettings,
  onToggleLocale,
  onStartBaseline,
  onStartRoulette,
  onStartTrialModal,
  onStartSovereignProtocol,
  onOpenParticipantForge,
  onStartInevitabilityThesis,
  onOpenBowlSkyStory,
  onLaunchMystery,
}: TitleHookOverlayProps) {
  const t = getLocaleStrings(locale);
  const isDemo = isSteamDemoMode();
  const [customThing, setCustomThing] = useState('');
  const featuredHooks: MysteryExperimentMeta[] = MYSTERY_EXPERIMENTS.filter(
    (m) => m.featuredOnTitle,
  );

  const handleCustomThesisSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onStartInevitabilityThesis) return;
    const cleaned = customThing.trim();
    if (!cleaned) return;
    onStartInevitabilityThesis(createCustomInevitabilityThesis(cleaned));
    setCustomThing('');
  };

  return (
    <div
      data-testid="title-screen"
      className="fixed inset-0 z-30 pointer-events-none flex items-stretch"
      style={{
        background:
          'linear-gradient(95deg, rgba(8, 12, 22, 0.94) 0%, rgba(8, 12, 22, 0.76) 40%, rgba(8, 12, 22, 0.16) 68%, rgba(8, 12, 22, 0.0) 100%)',
      }}
    >
      <div className="pointer-events-auto w-full max-w-[540px] max-h-full overflow-y-auto pl-5 sm:pl-10 lg:pl-12 pr-5 py-4 flex flex-col justify-start gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {onToggleLocale && (
            <button
              type="button"
              data-testid="title-locale-toggle-btn"
              onClick={onToggleLocale}
              className="px-2.5 py-1 bg-[#0E1524]/92 hover:bg-[#19243A] border border-[#D9B166]/35 text-[11px] font-mono text-[#FDE68A] flex items-center gap-1.5 cursor-pointer"
            >
              <Globe className="w-3 h-3 text-[#D9B166]" />
              <span>{locale === 'zh' ? '中 / EN' : 'EN / 中'}</span>
            </button>
          )}
          {onOpenSettings && (
            <button
              type="button"
              data-testid="open-settings-btn"
              onClick={onOpenSettings}
              className="px-2.5 py-1 bg-[#0E1524]/92 hover:bg-[#19243A] border border-[#F4EFE3]/18 text-[11px] font-mono text-[#CBD5E1] flex items-center gap-1.5 cursor-pointer"
            >
              <Settings className="w-3 h-3 text-[#5EEAD4]" />
              <span>{t.settingsLabel}</span>
            </button>
          )}
          {isDemo && (
            <button
              type="button"
              data-testid="steam-demo-banner"
              onClick={openSteamStorePage}
              className="px-2.5 py-1 bg-[#1B2838] hover:bg-[#2A475E] border border-[#66C0F4]/65 text-[10.5px] font-mono text-[#C7D5E0] flex items-center gap-1.5 cursor-pointer"
            >
              <span>{t.demoBadge}</span>
              <ExternalLink className="w-3 h-3 text-[#66C0F4]" />
            </button>
          )}
        </div>

        {continueRunSummary && onContinueRun && (
          <button
            type="button"
            data-testid="title-continue-btn"
            onClick={onContinueRun}
            className="w-full px-3.5 py-2 bg-[#0E2624]/96 hover:bg-[#163D39] border border-[#5EEAD4]/70 text-left flex items-center justify-between gap-2 cursor-pointer"
          >
            <span className="flex items-center gap-2 text-xs text-[#99F6E4] font-semibold">
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{t.continueRunCta}</span>
            </span>
            <span className="text-[11px] font-mono text-[#FDE68A] truncate">
              {continueRunSummary.title} · E{continueRunSummary.epoch}
            </span>
          </button>
        )}
        {/* Sharp Hook Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 border border-[#D9B166]/60 bg-[#0C1426]/92 flex items-center justify-center shrink-0">
            <Layers className="w-4.5 h-4.5 text-[#D9B166]" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-[#FB7185] tracking-wider cinema-text-halo">
              {t.brandSub}
            </div>
            <h1
              className="text-3xl sm:text-4xl font-semibold tracking-[0.06em] text-[#FAF6EC] leading-none mt-0.5 cinema-text-halo"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.heroTitle}
            </h1>
          </div>
        </div>

        <p className="text-xs sm:text-[13px] text-[#DCE3EF] leading-snug max-w-[470px] cinema-text-halo">
          {t.heroDesc}
        </p>

        {/* Flagship 5-Act Insider Story Hero Card */}
        {onOpenBowlSkyStory && (
          <button
            type="button"
            data-testid="title-bowl-sky-start-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenBowlSkyStory();
            }}
            className="group w-full text-left px-3.5 py-2.5 bg-gradient-to-r from-[#1A150B]/96 via-[#12192A]/96 to-[#0D2120]/96 hover:from-[#261D0D] hover:to-[#133230] border border-[#D9B166]/80 shadow-[0_12px_30px_rgba(217,177,102,0.18)] transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
              <span className="inline-flex items-center gap-1.5 text-[#FDE68A]">
                <BookOpen className="w-3 h-3 text-[#D9B166]" />
                <span>五幕旗舰主线 · 局中人体验</span>
              </span>
              <span className="text-[#5EEAD4] font-semibold group-hover:translate-x-0.5 transition-transform">
                走进寒冬陶窑 →
              </span>
            </div>
            <div
              className="mt-0.5 text-lg sm:text-xl font-semibold tracking-[0.04em] text-[#FAF6EC] group-hover:text-[#FDE68A] transition-colors"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              《碗口大的天》
            </div>
            <div className="mt-0.5 text-[11px] text-[#CBD5E1] leading-snug">
              从陶窑缝里一撮湿青苔出发，亲历五代人把权宜之计砌成高墙、又寻找裂缝的故事
            </div>
          </button>
        )}

        {/* Primary Hero CTA: Trial Mode & Participant Entry */}
        {(onStartTrialModal || onOpenParticipantForge) && (
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            {onStartTrialModal && (
              <button
                type="button"
                data-testid="title-trial-start-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onStartTrialModal('scenarios');
                }}
                className="flex-1 px-3.5 py-2.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-xs sm:text-sm tracking-[0.04em] transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-[0_10px_28px_rgba(217,177,102,0.25)]"
              >
                <Gavel className="w-3.5 h-3.5 shrink-0" />
                <span>{t.startTrialCta}</span>
              </button>
            )}

            {onOpenParticipantForge && (
              <button
                type="button"
                data-testid="title-participant-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenParticipantForge();
                }}
                className="px-3.5 py-2.5 bg-[#0E2624]/95 hover:bg-[#163D39] border border-[#5EEAD4]/70 text-[#99F6E4] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0 text-[#5EEAD4]" />
                <span>{t.participantCta}</span>
              </button>
            )}

            {onStartTrialModal && (
              <button
                type="button"
                data-testid="title-endings-wall-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onStartTrialModal('endings');
                }}
                className="px-2.5 py-2.5 bg-[#12192A]/95 hover:bg-[#1B263F] border border-[#D9B166]/45 text-[#FDE68A] font-mono text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Trophy className="w-3.5 h-3.5 text-[#D9B166]" />
                <span>{unlockedEndingsCount}/{totalEndingsCount}</span>
              </button>
            )}
          </div>
        )}

        {/* Inevitability Thesis Entry: "Is everything we have inevitable?" */}
        {onStartInevitabilityThesis && (
          <div
            data-testid="title-thesis-panel"
            className="p-2.5 bg-[#09111E]/95 border border-[#5EEAD4]/40 space-y-1.5"
          >
            <div className="flex items-center justify-between text-[10.5px] font-mono">
              <span className="flex items-center gap-1.5 text-[#5EEAD4]">
                <HelpCircle className="w-3 h-3" />
                <span>追问必然性 · 从历史零号现场入局</span>
              </span>
              <span className="text-[#94A3B8] text-[9.5px]">因果构造 3D 实时显影</span>
            </div>

            <div className="grid grid-cols-1 gap-1">
              {INEVITABILITY_THESES.map((thesis) => (
                <button
                  key={thesis.id}
                  type="button"
                  data-testid={`title-thesis-${thesis.id}`}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onStartInevitabilityThesis(thesis);
                  }}
                  className="group w-full text-left px-2.5 py-1.5 bg-[#0D182B] hover:bg-[#152844] border border-[#F4EFE3]/10 hover:border-[#5EEAD4]/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[9.5px] font-mono">
                    <span className="text-[#FDE68A]">{thesis.originEraLabel}</span>
                    <span className="text-[#5EEAD4] opacity-80 group-hover:opacity-100">
                      入局反证 →
                    </span>
                  </div>
                  <div className="text-[11.5px] font-semibold text-[#FAF6EC] leading-snug">
                    {thesis.question}
                  </div>
                </button>
              ))}
            </div>

            <form onSubmit={handleCustomThesisSubmit} className="flex gap-1.5 pt-0.5">
              <input
                id="title-custom-thesis-input"
                name="customThesis"
                type="text"
                maxLength={18}
                data-testid="title-custom-thesis-input"
                value={customThing}
                onChange={(e) => setCustomThing(e.target.value)}
                placeholder="输入任何现实事物（如：文字 / 学校 / 抗生素）"
                className="flex-1 min-w-0 px-2.5 py-1 bg-[#060A13] border border-[#5EEAD4]/35 text-[11px] text-[#FAF6EC] placeholder-[#64748B] focus:outline-none focus:border-[#5EEAD4]"
              />
              <button
                type="submit"
                data-testid="title-custom-thesis-submit"
                disabled={!customThing.trim()}
                className="px-2.5 py-1 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-bold text-[10.5px] cursor-pointer disabled:opacity-45 shrink-0"
              >
                开始反证
              </button>
            </form>
          </div>
        )}

        {/* 3 Direct Counterfactual Hook Cards */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10.5px] text-[#94A3B8]">
            <span>或者直接切入一个反事实世界线</span>
            {discoveredCount > 0 && (
              <span className="font-mono tabular-nums text-[#94A3B8]">
                图鉴 {discoveredCount}/{totalCatalogCount}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {featuredHooks.map((hook) => (
              <button
                key={hook.presetId}
                type="button"
                data-testid={`title-hook-${hook.presetId}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onLaunchMystery(hook.presetId);
                }}
                className="group text-left px-2.5 py-1.5 bg-[#0C1324]/92 hover:bg-[#142038]/96 border border-[#F4EFE3]/12 hover:border-[#D9B166]/75 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1 text-[9.5px]">
                  <span className="font-mono text-[#D9B166] truncate">{hook.eraTag}</span>
                  <ArrowRight className="w-2.5 h-2.5 text-[#94A3B8] group-hover:text-[#FAF6EC] shrink-0" />
                </div>
                <div
                  className="mt-0.5 text-[11.5px] font-semibold text-[#FAF6EC] group-hover:text-[#FDE68A] leading-snug line-clamp-2 transition-colors"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {hook.hookQuestion}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Secondary Modes Row */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartBaseline();
            }}
            className="px-3.5 py-2 bg-[#141D30]/92 hover:bg-[#1E2B45] border border-[#F4EFE3]/18 text-[#EAE4D6] font-medium text-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5 shrink-0 text-[#D9B166]" />
            <span>{t.sandboxCta}</span>
          </button>

          <button
            type="button"
            data-testid="title-roulette-start-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartRoulette();
            }}
            className="px-3.5 py-2 bg-[#15223B]/95 hover:bg-[#1F3254] border border-[#5EEAD4]/60 text-[#99F6E4] font-medium text-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Dices className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
            <span>{t.rouletteCta}</span>
          </button>

          {onStartSovereignProtocol && (
            <button
              type="button"
              data-testid="title-sovereign-start-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onStartSovereignProtocol();
              }}
              className="px-3.5 py-2 bg-[#0E1524]/92 hover:bg-[#18243C] border border-[#D9B166]/45 text-[#FDE68A] font-medium text-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-[#D9B166] shrink-0" />
              <span>{t.sovereignCta}</span>
            </button>
          )}
        </div>

        <div className="text-[10.5px] font-mono text-[#94A3B8] cinema-text-halo">
          A/D 拖拽盖章 · X 随机整活 · G 基因盘 · 终局可导出 1080×1440 PNG 判决书
        </div>
      </div>
    </div>
  );
}
