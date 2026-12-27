import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BookMarked,
  BookOpenText,
  ChevronDown,
  Dna,
  Gavel,
  Globe,
  Hammer,
  Menu,
  Orbit,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Scale,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Waypoints,
} from 'lucide-react';
import type { ParticipantPersona } from '../../engine/livingSeedEngine';
import type { AppLocale } from '../../i18n/locale';

export type ObservatoryLens = 'world' | 'web' | 'genome' | 'mirror';

interface ObservatoryTopBarProps {
  activeLens: ObservatoryLens;
  participant: ParticipantPersona | null;
  civilizationName: string;
  earthDivergence: number;
  mimeticThemeId: string;
  mimeticThemeLabel: string;
  epochNumber: number;
  rottingCount: number;
  mutatedCount: number;
  nerveRailOpen: boolean;
  soundEnabled: boolean;
  locale: AppLocale;
  discoveredCount: number;
  totalCatalogCount: number;
  onSelectLens: (lens: ObservatoryLens) => void;
  onOpenParticipantForge: () => void;
  onToggleNerveRail: () => void;
  onToggleLocale: () => void;
  onToggleSound: () => void;
  onResetWorld: () => void;
  onReturnExperiencer?: () => void;
  onOpenTrialModal: () => void;
  onOpenSovereign: () => void;
  onOpenCodex: () => void;
  onOpenAtlas: () => void;
  onOpenCustomForge: () => void;
}

const LENS_ITEMS: Array<{
  id: ObservatoryLens;
  keyHint: string;
  label: string;
  shortLabel: string;
  icon: typeof Orbit;
}> = [
  { id: 'world', keyHint: '1', label: '3D 沙盘', shortLabel: '沙盘', icon: Orbit },
  { id: 'web', keyHint: '2', label: '种子因果网', shortLabel: '因果网', icon: Waypoints },
  { id: 'genome', keyHint: '3', label: '基因与范式', shortLabel: '基因', icon: Dna },
  { id: 'mirror', keyHint: '4', label: '血脉与审判', shortLabel: '审判', icon: Scale },
];

export function ObservatoryTopBar({
  activeLens,
  participant,
  civilizationName,
  earthDivergence,
  mimeticThemeId,
  mimeticThemeLabel,
  epochNumber,
  rottingCount,
  mutatedCount,
  nerveRailOpen,
  soundEnabled,
  locale,
  discoveredCount,
  totalCatalogCount,
  onSelectLens,
  onOpenParticipantForge,
  onToggleNerveRail,
  onToggleLocale,
  onToggleSound,
  onResetWorld,
  onReturnExperiencer,
  onOpenTrialModal,
  onOpenSovereign,
  onOpenCodex,
  onOpenAtlas,
  onOpenCustomForge,
}: ObservatoryTopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onDocClick);
    return () => window.removeEventListener('mousedown', onDocClick);
  }, [menuOpen]);

  return (
    <header
      data-testid="observatory-topbar"
      className="h-12 shrink-0 bg-[#090E1A] border-b border-[#D9B166]/28 px-2.5 sm:px-3.5 flex items-center justify-between gap-2 z-30 select-none"
    >
      {/* Left: Participant Badge + Civilization Title */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 max-w-[340px] lg:max-w-[380px]">
        <button
          type="button"
          data-testid="topbar-participant-btn"
          onClick={onOpenParticipantForge}
          title={
            participant
              ? `${participant.name}（${participant.profession}）· 盲区：${participant.blindspotTitle}`
              : '以我之名入局：输入你的职业与信念'
          }
          className="h-8 px-2 bg-[#101829] hover:bg-[#192640] border border-[#D9B166]/42 flex items-center gap-1.5 text-xs cursor-pointer shrink-0 transition-colors"
        >
          {participant ? (
            <>
              <span className="w-5 h-5 bg-[#D9B166] text-[#080C16] font-bold text-[11px] flex items-center justify-center shrink-0">
                {participant.surname}
              </span>
              <span className="hidden sm:inline text-[#FDE68A] font-medium max-w-[78px] truncate">
                {participant.name}
              </span>
            </>
          ) : (
            <>
              <UserCheck className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" />
              <span className="hidden sm:inline text-[#99F6E4] font-medium">以我之名</span>
            </>
          )}
        </button>

        <div className="min-w-0 flex flex-col justify-center">
          <div className="flex items-center gap-1.5 min-w-0">
            <h1
              data-testid="civ-title"
              className="text-sm sm:text-[15px] font-semibold text-[#FAF6EC] truncate leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {civilizationName}
            </h1>
            {mimeticThemeId !== 'default' && (
              <span
                data-testid="mimetic-theme-badge"
                className="hidden xl:inline px-1.5 py-[1px] bg-[#161E31] border border-[#D9B166]/40 text-[9.5px] font-mono text-[#FDE68A] shrink-0"
              >
                {mimeticThemeLabel.replace(/界面$/, '')}
              </span>
            )}
          </div>
          <div className="text-[10px] font-mono text-[#94A3B8] tabular-nums leading-tight truncate">
            偏离0号地球 <strong className="text-[#FDE68A]">{Math.round(earthDivergence)}%</strong>
            <span className="mx-1.5 opacity-40">·</span>
            <span>E{epochNumber}</span>
          </div>
        </div>
      </div>

      {/* Center: 4 Full-Screen World Lens Tabs (Desktop/Tablet) */}
      <nav
        aria-label="世界观察透镜"
        className="hidden md:flex items-center gap-1 bg-[#060A13] border border-[#F4EFE3]/10 p-0.5 shrink-0"
      >
        {LENS_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeLens === item.id;
          const showRedDot = item.id === 'web' && rottingCount > 0;
          const showPurpleDot = item.id === 'web' && rottingCount === 0 && mutatedCount > 0;
          const showGoldDot = item.id === 'mirror' && epochNumber >= 5 && activeLens !== 'mirror';
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`lens-tab-${item.id}`}
              onClick={() => onSelectLens(item.id)}
              className={`relative h-8 px-2.5 lg:px-3 text-xs flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#D9B166] text-[#090D16] font-bold'
                  : 'text-[#CBD5E1] hover:bg-[#131D30] hover:text-[#FAF6EC]'
              }`}
            >
              <span
                className={`text-[9.5px] font-mono ${
                  active ? 'text-[#090D16]/70' : 'text-[#64748B]'
                }`}
              >
                {item.keyHint}
              </span>
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">{item.label}</span>
              <span className="lg:hidden">{item.shortLabel}</span>
              {showRedDot && (
                <span
                  aria-label="有种子腐败传染"
                  className="w-2 h-2 rounded-full bg-[#EF4444] ml-0.5 animate-pulse"
                />
              )}
              {showPurpleDot && (
                <span
                  aria-label="有随机突变发生"
                  className="w-2 h-2 rounded-full bg-[#C084FC] ml-0.5"
                />
              )}
              {showGoldDot && (
                <span
                  aria-label="E5 终局判决就绪"
                  className="w-1.5 h-1.5 rounded-full bg-[#FDE68A] ml-0.5"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: Experiencer Switch + Modes Dropdown + Utility Icons + Nerve Rail Toggle */}
      <div className="flex items-center gap-1 shrink-0">
        {onReturnExperiencer && (
          <button
            type="button"
            data-testid="toggle-experiencer-mode-btn"
            onClick={onReturnExperiencer}
            title="一键回到极简沉浸的体验者互动视角"
            className="h-8 px-2 bg-[#0E2624] hover:bg-[#173D39] border border-[#5EEAD4]/55 text-[11px] text-[#99F6E4] font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <UserCheck className="w-3.5 h-3.5 shrink-0 text-[#5EEAD4]" />
            <span className="hidden xl:inline">体验者</span>
          </button>
        )}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            data-testid="modes-menu-btn"
            onClick={() => setMenuOpen((v) => !v)}
            className="h-8 px-2.5 bg-[#101829] hover:bg-[#1A263F] border border-[#D9B166]/32 text-xs text-[#F4EFE3] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Menu className="w-3.5 h-3.5 text-[#D9B166]" />
            <span className="hidden sm:inline">模式舱</span>
            <ChevronDown className="w-3 h-3 text-[#94A3B8]" />
          </button>

          {menuOpen && (
            <div
              data-testid="modes-menu-popover"
              className="absolute right-0 mt-1.5 w-52 bg-[#0B101B] border border-[#D9B166]/45 shadow-[0_20px_56px_rgba(0,0,0,0.86)] py-1 z-50"
            >
              <button
                type="button"
                data-testid="menu-open-trial-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenTrialModal();
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#FDA4AF] hover:bg-[#281218] flex items-center gap-2 cursor-pointer"
              >
                <Gavel className="w-3.5 h-3.5 text-[#FB7185]" />
                <span>审判局（6大诅咒剧本）</span>
              </button>
              <button
                type="button"
                data-testid="menu-open-sovereign-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSovereign();
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#FDE68A] hover:bg-[#1E1A11] flex items-center gap-2 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-[#D9B166]" />
                <span>主权盲盒协议（双人/AI）</span>
              </button>
              <button
                type="button"
                data-testid="menu-open-custom-forge-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenCustomForge();
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#99F6E4] hover:bg-[#0D2523] flex items-center gap-2 cursor-pointer"
              >
                <Hammer className="w-3.5 h-3.5 text-[#5EEAD4]" />
                <span>AI 自然语言造物工坊</span>
              </button>
              <div className="my-1 border-t border-[#F4EFE3]/10" />
              <button
                type="button"
                data-testid="menu-open-codex-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenCodex();
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#CBD5E1] hover:bg-[#141F35] flex items-center gap-2 cursor-pointer"
              >
                <BookOpenText className="w-3.5 h-3.5 text-[#D9B166]" />
                <span>神明账本（曲线与解剖）</span>
              </button>
              <button
                type="button"
                data-testid="menu-open-atlas-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAtlas();
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#CBD5E1] hover:bg-[#141F35] flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BookMarked className="w-3.5 h-3.5 text-[#D9B166]" />
                  <span>建筑文明图鉴</span>
                </span>
                <span className="font-mono text-[10px] text-[#94A3B8]">
                  {discoveredCount}/{totalCatalogCount}
                </span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          data-testid="locale-toggle-btn"
          onClick={onToggleLocale}
          title="切换中/英双语"
          aria-label="切换语言"
          className="hidden sm:flex h-8 px-2 text-[#CBD5E1] hover:text-[#FAF6EC] hover:bg-[#141F35] items-center gap-1 font-mono text-[10.5px] cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-[#D9B166]" />
          <span>{locale === 'zh' ? 'EN' : '中'}</span>
        </button>

        <button
          type="button"
          data-testid="mute-btn"
          onClick={onToggleSound}
          aria-label={soundEnabled ? '关闭文明声景' : '开启文明声景'}
          className="h-8 w-8 flex items-center justify-center text-[#94A3B8] hover:text-[#FAF6EC] hover:bg-[#141F35] cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-[#D9B166]" />
          ) : (
            <VolumeX className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          type="button"
          data-testid="reset-world-btn"
          onClick={onResetWorld}
          aria-label="重置为 0 号现实地球"
          title="重置为 0 号现实地球 [R]"
          className="h-8 w-8 flex items-center justify-center text-[#94A3B8] hover:text-[#FAF6EC] hover:bg-[#141F35] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          data-testid="toggle-nerve-rail-btn"
          onClick={onToggleNerveRail}
          title={nerveRailOpen ? '收起右侧活体神经副屏' : '展开右侧活体神经副屏'}
          aria-label={nerveRailOpen ? '收起神经副屏' : '展开神经副屏'}
          className={`h-8 px-2 border flex items-center gap-1 text-xs cursor-pointer transition-colors ${
            nerveRailOpen
              ? 'bg-[#172238] border-[#5EEAD4]/55 text-[#99F6E4]'
              : 'bg-[#101829] border-[#F4EFE3]/15 text-[#CBD5E1] hover:text-[#FAF6EC]'
          }`}
        >
          {nerveRailOpen ? (
            <PanelRightClose className="w-3.5 h-3.5" />
          ) : (
            <PanelRightOpen className="w-3.5 h-3.5" />
          )}
          <Activity className="w-3 h-3 hidden xl:inline text-[#5EEAD4]" />
        </button>
      </div>
    </header>
  );
}
