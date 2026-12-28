import { useState } from 'react';
import { ArrowRight, Compass, Dices, ExternalLink, Gavel, Globe, Layers, Play, HelpCircle, Settings, Trophy, UserCheck, Users } from 'lucide-react';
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
      className="fixed inset-0 z-30 pointer-events-none flex items-center"
      style={{
        background:
          'linear-gradient(95deg, rgba(8, 12, 22, 0.94) 0%, rgba(8, 12, 22, 0.76) 40%, rgba(8, 12, 22, 0.16) 68%, rgba(8, 12, 22, 0.0) 100%)',
      }}
    >
      <div className="pointer-events-auto w-full max-w-[560px] pl-6 sm:pl-12 lg:pl-16 pr-6 py-7 flex flex-col justify-center">
        <div className="mb-3 flex flex-wrap items-center gap-2">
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
            className="mb-3 w-full px-4 py-2.5 bg-[#0E2624]/96 hover:bg-[#163D39] border border-[#5EEAD4]/70 text-left flex items-center justify-between gap-2 cursor-pointer"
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
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 border border-[#D9B166]/60 bg-[#0C1426]/92 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[#D9B166]" />
          </div>
          <div>
            <div className="text-xs font-mono text-[#FB7185] tracking-wider cinema-text-halo">
              {t.brandSub}
            </div>
            <h1
              className="text-4xl sm:text-5xl font-semibold tracking-[0.06em] text-[#FAF6EC] leading-none mt-1 cinema-text-halo"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.heroTitle}
            </h1>
          </div>
        </div>

        <p className="mt-3.5 text-sm sm:text-[15px] text-[#DCE3EF] leading-relaxed max-w-[470px] cinema-text-halo">
          {t.heroDesc}
        </p>

        {/* Primary Hero CTA: Trial Mode & Participant Entry */}
        {(onStartTrialModal || onOpenParticipantForge) && (
          <div className="mt-4 flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            {onStartTrialModal && (
              <button
                type="button"
                data-testid="title-trial-start-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onStartTrialModal('scenarios');
                }}
                className="flex-1 px-4 py-3.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-sm tracking-[0.04em] transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_12px_32px_rgba(217,177,102,0.28)]"
              >
                <Gavel className="w-4 h-4 shrink-0" />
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
                className="px-4 py-3.5 bg-[#0E2624]/95 hover:bg-[#163D39] border border-[#5EEAD4]/70 text-[#99F6E4] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <UserCheck className="w-4 h-4 shrink-0 text-[#5EEAD4]" />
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
                className="px-3 py-3.5 bg-[#12192A]/95 hover:bg-[#1B263F] border border-[#D9B166]/45 text-[#FDE68A] font-mono text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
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
            className="mt-4 p-3 bg-[#09111E]/95 border border-[#5EEAD4]/40 space-y-2"
          >
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="flex items-center gap-1.5 text-[#5EEAD4]">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>追问必然性 · 从历史零号现场入局</span>
              </span>
              <span className="text-[#94A3B8] text-[10px]">因果构造 3D 实时显影</span>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {INEVITABILITY_THESES.map((thesis) => (
                <button
                  key={thesis.id}
                  type="button"
                  data-testid={`title-thesis-${thesis.id}`}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onStartInevitabilityThesis(thesis);
                  }}
                  className="group w-full text-left px-2.5 py-2 bg-[#0D182B] hover:bg-[#152844] border border-[#F4EFE3]/10 hover:border-[#5EEAD4]/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                    <span className="text-[#FDE68A]">{thesis.originEraLabel}</span>
                    <span className="text-[#5EEAD4] opacity-80 group-hover:opacity-100">
                      入局反证 →
                    </span>
                  </div>
                  <div className="text-[12.5px] font-semibold text-[#FAF6EC] mt-0.5 leading-snug">
                    {thesis.question}
                  </div>
                </button>
              ))}
            </div>

            <form onSubmit={handleCustomThesisSubmit} className="flex gap-1.5 pt-1">
              <input
                type="text"
                maxLength={18}
                data-testid="title-custom-thesis-input"
                value={customThing}
                onChange={(e) => setCustomThing(e.target.value)}
                placeholder="输入任何现实事物（如：文字 / 学校 / 抗生素）"
                className="flex-1 min-w-0 px-2.5 py-1.5 bg-[#060A13] border border-[#5EEAD4]/35 text-[11.5px] text-[#FAF6EC] placeholder-[#64748B] focus:outline-none focus:border-[#5EEAD4]"
              />
              <button
                type="submit"
                data-testid="title-custom-thesis-submit"
                disabled={!customThing.trim()}
                className="px-2.5 py-1.5 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-bold text-[11px] cursor-pointer disabled:opacity-45 shrink-0"
              >
                开始反证
              </button>
            </form>
          </div>
        )}

        {/* 3 Direct Counterfactual Hook Cards */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
            <span>或者直接切入一个反事实世界线</span>
            {discoveredCount > 0 && (
              <span className="font-mono tabular-nums text-[#94A3B8]">
                图鉴 {discoveredCount}/{totalCatalogCount}
              </span>
            )}
          </div>

          {featuredHooks.map((hook) => (
            <button
              key={hook.presetId}
              type="button"
              data-testid={`title-hook-${hook.presetId}`}
              onClick={(e) => {
                e.currentTarget.blur();
                onLaunchMystery(hook.presetId);
              }}
              className="group w-full text-left px-3.5 py-2.5 bg-[#0C1324]/92 hover:bg-[#142038]/96 border border-[#F4EFE3]/12 hover:border-[#D9B166]/75 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="font-mono text-[#D9B166]">{hook.eraTag}</span>
                <span className="text-[#94A3B8] group-hover:text-[#FAF6EC] flex items-center gap-1 transition-colors">
                  开局
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
              <div
                className="mt-0.5 text-[15px] font-semibold text-[#FAF6EC] group-hover:text-[#FDE68A] transition-colors"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {hook.hookQuestion}
              </div>
            </button>
          ))}
        </div>

        {/* Secondary Modes Row */}
        <div className="mt-4 flex flex-wrap sm:flex-nowrap items-center gap-2">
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

        <div className="mt-2.5 text-[11px] font-mono text-[#94A3B8] cinema-text-halo">
          A/D 拖拽盖章 · X 随机整活 · G 基因盘 · 终局可导出 1080×1440 PNG 判决书
        </div>
      </div>
    </div>
  );
}
