import { useState } from 'react';
import { Award, CheckCircle2, Dices, Flame, FlaskConical, Lock, Play, Trophy, X } from 'lucide-react';
import {
  SECRET_RECIPES,
  type CosmicBounty,
  type CreatorRankInfo,
  type FunProgressState,
  type SecretRecipe,
} from '../game/chaosFunEngine';

interface AlchemyBountyDrawerProps {
  open: boolean;
  progress: FunProgressState;
  rank: CreatorRankInfo;
  bounties: CosmicBounty[];
  activeMatchedIds: string[];
  onApplyRecipe: (recipe: SecretRecipe) => void;
  onSpinRoulette: () => void;
  onClose: () => void;
}

export function AlchemyBountyDrawer({
  open,
  progress,
  rank,
  bounties,
  activeMatchedIds,
  onApplyRecipe,
  onSpinRoulette,
  onClose,
}: AlchemyBountyDrawerProps) {
  const [tab, setTab] = useState<'recipes' | 'bounties'>('recipes');

  if (!open) return null;

  const discoveredSet = new Set(progress.discoveredRecipeIds);
  const completedBountiesCount = bounties.filter((b) => b.completed).length;

  return (
    <div
      data-testid="alchemy-bounty-drawer"
      className="fixed inset-0 z-40 flex justify-end bg-[#050811]/65"
      role="dialog"
      aria-modal="true"
      aria-label="禁忌演化配方与造物悬赏"
    >
      <div className="w-full max-w-[430px] h-full bg-[#0A0F1C] border-l border-[#D9B166]/45 flex flex-col shadow-[-18px_0_48px_rgba(0,0,0,0.75)]">
        {/* Header & Creator Rank Banner */}
        <div className="px-5 pt-4 pb-3.5 border-b border-[#F4EFE3]/12">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#D9B166]" />
              <h2
                className="text-base font-semibold text-[#FAF6EC]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                禁忌配方与造物悬赏
              </h2>
            </div>
            <button
              type="button"
              data-testid="alchemy-close-btn"
              onClick={onClose}
              aria-label="关闭配方与悬赏抽屉"
              className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Creator Rank & XP Progress */}
          <div className="mt-3 p-3 bg-[#10182B] border border-[#D9B166]/30">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#FBBF24]" />
                <span className="text-xs font-mono text-[#FDE68A] font-semibold">
                  Lv.{rank.level} · {rank.title}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums">
                <span className="text-[#FAF6EC] font-semibold">{progress.score} 分</span>
                {progress.bestCombo > 1 && (
                  <span className="inline-flex items-center gap-0.5 text-[#FB923C]">
                    <Flame className="w-3 h-3" />
                    最高 {progress.bestCombo}x
                  </span>
                )}
              </div>
            </div>
            <div className="mt-2 h-1.5 w-full bg-[#1E293B] overflow-hidden">
              <div
                className="h-full bg-[#D9B166] transition-all duration-300"
                style={{ width: `${rank.progressPct}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10.5px] font-mono text-[#94A3B8]">
              <span>
                已解锁配方 {progress.discoveredRecipeIds.length}/{SECRET_RECIPES.length} · 悬赏{' '}
                {completedBountiesCount}/{bounties.length}
              </span>
              <span>
                {rank.nextThreshold ? `距下级 ${rank.nextThreshold} 分` : '已达最高神格'}
              </span>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              data-testid="alchemy-tab-recipes"
              onClick={() => setTab('recipes')}
              className={`py-2 text-xs font-medium border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                tab === 'recipes'
                  ? 'bg-[#17233B] border-[#D9B166] text-[#FDE68A]'
                  : 'bg-[#0C1222] border-[#F4EFE3]/12 text-[#94A3B8] hover:text-[#E2E8F0]'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>禁忌配方 ({progress.discoveredRecipeIds.length}/12)</span>
            </button>
            <button
              type="button"
              data-testid="alchemy-tab-bounties"
              onClick={() => setTab('bounties')}
              className={`py-2 text-xs font-medium border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                tab === 'bounties'
                  ? 'bg-[#17233B] border-[#5EEAD4] text-[#99F6E4]'
                  : 'bg-[#0C1222] border-[#F4EFE3]/12 text-[#94A3B8] hover:text-[#E2E8F0]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>造物悬赏 ({completedBountiesCount}/6)</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-3.5 space-y-2.5">
          {tab === 'recipes' ? (
            <>
              <div className="flex items-center justify-between gap-2 pb-1 text-[11px] text-[#94A3B8]">
                <span>组合敲除或注入基因，发现隐藏平行文明形态</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSpinRoulette();
                  }}
                  className="shrink-0 text-[#FDE68A] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Dices className="w-3 h-3" />
                  <span>摇盲盒撞配方</span>
                </button>
              </div>

              {SECRET_RECIPES.map((recipe) => {
                const isDiscovered = discoveredSet.has(recipe.id);
                const isActiveNow = activeMatchedIds.includes(recipe.id);
                return (
                  <div
                    key={recipe.id}
                    data-testid={`recipe-card-${recipe.id}`}
                    className={`p-3 border transition-colors ${
                      isActiveNow
                        ? 'bg-[#162038] border-[#D9B166]'
                        : isDiscovered
                          ? 'bg-[#101829] border-[#F4EFE3]/18'
                          : 'bg-[#0C111F] border-[#F4EFE3]/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {isDiscovered ? (
                            <span
                              className="w-2 h-2 shrink-0"
                              style={{ backgroundColor: recipe.accentHex }}
                            />
                          ) : (
                            <Lock className="w-3 h-3 text-[#64748B] shrink-0" />
                          )}
                          <span
                            className={`text-sm font-semibold ${
                              isDiscovered ? 'text-[#FAF6EC]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {isDiscovered ? recipe.title : '未解锁禁忌文明'}
                          </span>
                          {isActiveNow && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#2A200D] border border-[#D9B166]/60 text-[#FDE68A]">
                              当前生效
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-[11px] font-mono text-[#94A3B8]">
                          {isDiscovered ? recipe.subtitle : `线索：${recipe.hint}`}
                        </div>
                      </div>

                      <div className="shrink-0 flex flex-col items-end gap-1.5">
                        <span className="text-[11px] font-mono text-[#D9B166]">
                          +{recipe.rewardScore}
                        </span>
                        <button
                          type="button"
                          data-testid={`recipe-apply-${recipe.id}`}
                          onClick={() => {
                            onApplyRecipe(recipe);
                            onClose();
                          }}
                          className={`px-2 py-1 text-[10.5px] font-medium border flex items-center gap-1 transition-colors cursor-pointer ${
                            isDiscovered
                              ? 'bg-[#1B2A44] hover:bg-[#253A5E] border-[#D9B166]/50 text-[#FDE68A]'
                              : 'bg-[#121A2C] hover:bg-[#1B2740] border-[#F4EFE3]/18 text-[#CBD5E1]'
                          }`}
                        >
                          <Play className="w-2.5 h-2.5" />
                          <span>{isDiscovered ? '重演' : '试炼'}</span>
                        </button>
                      </div>
                    </div>

                    {isDiscovered && (
                      <p className="mt-2 text-xs text-[#CBD5E1] leading-relaxed border-t border-[#F4EFE3]/10 pt-2">
                        {recipe.flavorHeadline}
                      </p>
                    )}
                  </div>
                );
              })}
            </>
          ) : (
            <div className="space-y-2.5">
              {bounties.map((bounty) => (
                <div
                  key={bounty.id}
                  data-testid={`bounty-card-${bounty.id}`}
                  className={`p-3.5 border ${
                    bounty.completed
                      ? 'bg-[#0F2426] border-[#5EEAD4]/60'
                      : 'bg-[#0E1526] border-[#F4EFE3]/14'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {bounty.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] shrink-0" />
                      ) : (
                        <Trophy className="w-4 h-4 text-[#D9B166]/70 shrink-0" />
                      )}
                      <span className="text-sm font-semibold text-[#FAF6EC]">{bounty.title}</span>
                    </div>
                    <span
                      className={`text-xs font-mono shrink-0 ${
                        bounty.completed ? 'text-[#5EEAD4]' : 'text-[#D9B166]'
                      }`}
                    >
                      {bounty.completed ? '已领奖' : `+${bounty.rewardScore}`}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#A8B4C8] leading-snug">{bounty.description}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#94A3B8]">进度</span>
                    <span className={bounty.completed ? 'text-[#99F6E4]' : 'text-[#FDE68A]'}>
                      {bounty.progressLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
