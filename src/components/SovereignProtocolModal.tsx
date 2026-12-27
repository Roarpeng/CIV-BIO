import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Ban,
  Eye,
  EyeOff,
  Handshake,
  RotateCcw,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import type { EpochNumber, GeneControlState, SimulationRun } from '../engine/types';
import type { MesoPowerProfile } from '../scene/speculumMirrorModel';
import {
  buildSovereignParallaxReport,
  decideAiStance,
  OLIGARCH_PROPOSALS_BY_ROUND,
  pickAiProposal,
  resolveSovereignRound,
  SOVEREIGN_ROUNDS,
  WITNESS_PROPOSALS_BY_ROUND,
  type SovereignMode,
  type SovereignProposal,
  type SovereignRoundRecord,
  type SovereignSeat,
} from '../game/sovereignProtocolModel';

interface SovereignProtocolModalProps {
  open: boolean;
  simulation: SimulationRun;
  mesoPower: MesoPowerProfile;
  onApplyRoundPatch: (patch: Record<string, GeneControlState>, targetEpoch: EpochNumber, record: SovereignRoundRecord) => void;
  onClose: () => void;
}

type Phase =
  | 'lobby'
  | 'oligarch_pick'
  | 'privacy_handoff_to_witness'
  | 'witness_pick'
  | 'collision_reveal'
  | 'round_result'
  | 'final_report';

export function SovereignProtocolModal({
  open,
  simulation,
  mesoPower,
  onApplyRoundPatch,
  onClose,
}: SovereignProtocolModalProps) {
  const [mode, setMode] = useState<SovereignMode>('ai_duel');
  const [playerSeat, setPlayerSeat] = useState<SovereignSeat>('oligarch');
  const [phase, setPhase] = useState<Phase>('lobby');
  const [roundIndex, setRoundIndex] = useState<number>(0);
  const [oligarchVetoesLeft, setOligarchVetoesLeft] = useState<number>(2);
  const [witnessVetoesLeft, setWitnessVetoesLeft] = useState<number>(2);
  const [pickedOligarch, setPickedOligarch] = useState<SovereignProposal | null>(null);
  const [pickedWitness, setPickedWitness] = useState<SovereignProposal | null>(null);
  const [pendingOligarchStance, setPendingOligarchStance] = useState<'ally' | 'veto' | null>(null);
  const [pendingWitnessStance, setPendingWitnessStance] = useState<'ally' | 'veto' | null>(null);
  const [history, setHistory] = useState<SovereignRoundRecord[]>([]);
  const [lastRecord, setLastRecord] = useState<SovereignRoundRecord | null>(null);

  const currentEpoch = SOVEREIGN_ROUNDS[roundIndex] ?? 4;
  const snap = simulation.epochs[currentEpoch - 1] ?? simulation.finalEpoch;

  const report = useMemo(
    () => buildSovereignParallaxReport({ history, mesoPower }),
    [history, mesoPower],
  );

  if (!open) return null;

  const resetMatch = (nextPhase: Phase = 'lobby') => {
    setRoundIndex(0);
    setOligarchVetoesLeft(2);
    setWitnessVetoesLeft(2);
    setPickedOligarch(null);
    setPickedWitness(null);
    setPendingOligarchStance(null);
    setPendingWitnessStance(null);
    setHistory([]);
    setLastRecord(null);
    setPhase(nextPhase);
  };

  const handleStart = (chosenMode: SovereignMode, chosenSeat: SovereignSeat) => {
    setMode(chosenMode);
    setPlayerSeat(chosenSeat);
    resetMatch(chosenMode === 'hotseat_duo' ? 'oligarch_pick' : chosenSeat === 'oligarch' ? 'oligarch_pick' : 'witness_pick');
  };

  const handlePickProposal = (proposal: SovereignProposal) => {
    if (mode === 'ai_duel') {
      const aiSeat: SovereignSeat = playerSeat === 'oligarch' ? 'witness' : 'oligarch';
      const aiProp = pickAiProposal({
        seat: aiSeat,
        roundIndex,
        simulation,
        epoch: currentEpoch,
      });
      if (playerSeat === 'oligarch') {
        setPickedOligarch(proposal);
        setPickedWitness(aiProp);
      } else {
        setPickedOligarch(aiProp);
        setPickedWitness(proposal);
      }
      setPendingOligarchStance(null);
      setPendingWitnessStance(null);
      setPhase('collision_reveal');
      return;
    }

    // Hotseat duo mode with privacy blindfold handoff
    if (proposal.seat === 'oligarch') {
      setPickedOligarch(proposal);
      setPhase('privacy_handoff_to_witness');
    } else {
      setPickedWitness(proposal);
      setPendingOligarchStance(null);
      setPendingWitnessStance(null);
      setPhase('collision_reveal');
    }
  };

  const finalizeRound = (olStance: 'ally' | 'veto', wiStance: 'ally' | 'veto') => {
    if (!pickedOligarch || !pickedWitness) return;
    const record = resolveSovereignRound({
      roundIndex,
      epoch: currentEpoch,
      oligarchProposal: pickedOligarch,
      witnessProposal: pickedWitness,
      oligarchStance: olStance,
      witnessStance: wiStance,
    });
    if (olStance === 'veto') setOligarchVetoesLeft((v) => Math.max(0, v - 1));
    if (wiStance === 'veto') setWitnessVetoesLeft((v) => Math.max(0, v - 1));
    setHistory((prev) => [...prev, record]);
    setLastRecord(record);
    onApplyRoundPatch(record.appliedPatch, currentEpoch, record);
    setPhase('round_result');
  };

  const handleChooseStance = (seat: SovereignSeat, stance: 'ally' | 'veto') => {
    if (mode === 'ai_duel' && pickedOligarch && pickedWitness) {
      const aiSeat: SovereignSeat = playerSeat === 'oligarch' ? 'witness' : 'oligarch';
      const aiStance = decideAiStance({
        aiSeat,
        aiVetoesLeft: aiSeat === 'oligarch' ? oligarchVetoesLeft : witnessVetoesLeft,
        opponentProposal: playerSeat === 'oligarch' ? pickedOligarch : pickedWitness,
        roundIndex,
        simulation,
        epoch: currentEpoch,
      });
      if (seat === 'oligarch') finalizeRound(stance, aiStance);
      else finalizeRound(aiStance, stance);
      return;
    }

    const nextOl = seat === 'oligarch' ? stance : pendingOligarchStance;
    const nextWi = seat === 'witness' ? stance : pendingWitnessStance;
    setPendingOligarchStance(nextOl);
    setPendingWitnessStance(nextWi);
    if (nextOl && nextWi) {
      finalizeRound(nextOl, nextWi);
    }
  };

  const handleNextRound = () => {
    if (roundIndex >= SOVEREIGN_ROUNDS.length - 1) {
      setPhase('final_report');
      return;
    }
    setRoundIndex((i) => i + 1);
    setPickedOligarch(null);
    setPickedWitness(null);
    setPendingOligarchStance(null);
    setPendingWitnessStance(null);
    setPhase(
      mode === 'hotseat_duo'
        ? 'oligarch_pick'
        : playerSeat === 'oligarch'
          ? 'oligarch_pick'
          : 'witness_pick',
    );
  };

  const renderSeatTelemetryPanel = (seat: SovereignSeat) => {
    if (seat === 'oligarch') {
      return (
        <div className="p-3.5 bg-[#0A101C] border border-[#D9B166]/35 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-[#FDE68A]">席位 A · 物质寡头观测通道</span>
            <span className="text-[#94A3B8]">已屏蔽六大激素与凡人痛感</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
            <div className="p-2 bg-[#111929] border border-[#F4EFE3]/10">
              <div className="text-[10px] text-[#94A3B8]">代谢功率</div>
              <div className="text-[#FAF6EC] font-semibold">{snap.body.metabolism.toFixed(1)}</div>
            </div>
            <div className="p-2 bg-[#111929] border border-[#F4EFE3]/10">
              <div className="text-[10px] text-[#94A3B8]">精密硬件</div>
              <div className="text-[#FAF6EC] font-semibold">{snap.body.precision.toFixed(1)}</div>
            </div>
            <div className="p-2 bg-[#111929] border border-[#F4EFE3]/10">
              <div className="text-[10px] text-[#94A3B8]">威慑硬墙</div>
              <div className="text-[#FAF6EC] font-semibold">{snap.body.deterrence.toFixed(1)}</div>
            </div>
            <div className="p-2 bg-[#1E1318] border border-[#D9533F]/40">
              <div className="text-[10px] text-[#FCA5A5]">生态熵债</div>
              <div className="text-[#FCA5A5] font-semibold">{snap.debts.eco.toFixed(1)}</div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="p-3.5 bg-[#09151B] border border-[#5EEAD4]/35 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-[#99F6E4]">席位 B · 肉身共情见证通道</span>
          <span className="text-[#94A3B8]">已屏蔽躯体产能与能源缺口</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
          <div className="p-2 bg-[#0F2026] border border-[#5EEAD4]/18">
            <div className="text-[10px] text-[#94A3B8]">共情催产素</div>
            <div className="text-[#99F6E4] font-semibold">{snap.hormones.oxy.toFixed(1)}</div>
          </div>
          <div className="p-2 bg-[#0F2026] border border-[#5EEAD4]/18">
            <div className="text-[10px] text-[#94A3B8]">秩序皮质醇</div>
            <div className="text-[#FAF6EC] font-semibold">{snap.hormones.cor.toFixed(1)}</div>
          </div>
          <div className="p-2 bg-[#0F2026] border border-[#5EEAD4]/18">
            <div className="text-[10px] text-[#94A3B8]">平权血清素</div>
            <div className="text-[#FAF6EC] font-semibold">{snap.hormones.ser.toFixed(1)}</div>
          </div>
          <div className="p-2 bg-[#1D1318] border border-[#F59E0B]/40">
            <div className="text-[10px] text-[#FCD34D]">零和张力</div>
            <div className="text-[#FCD34D] font-semibold">{mesoPower.zeroSumTension}</div>
          </div>
        </div>
        <p className="text-[11px] text-[#CBD5E1]">
          被挤压人群：{mesoPower.redundantGroup}
        </p>
      </div>
    );
  };

  return (
    <div
      data-testid="sovereign-protocol-modal"
      role="dialog"
      aria-modal="true"
      aria-label="主权盲盒协议"
      className="fixed inset-0 z-50 bg-[#04070E]/90 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-4xl bg-[#0B101B] border border-[#D9B166]/50 shadow-[0_28px_88px_rgba(0,0,0,0.88)] overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#101726] border-b border-[#D9B166]/24 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Users className="w-4 h-4 text-[#D9B166] shrink-0" />
            <span className="font-mono text-xs tracking-[0.14em] text-[#D9B166] uppercase truncate">
              主权盲盒协议 · 非对称博弈
            </span>
            {phase !== 'lobby' && (
              <span className="hidden sm:inline font-mono text-[11px] text-[#94A3B8]">
                · 第 {roundIndex + 1}/3 轮 (E{currentEpoch}) · 否决权 A:{oligarchVetoesLeft} / B:{witnessVetoesLeft}
              </span>
            )}
          </div>
          <button
            type="button"
            data-testid="sovereign-close-btn"
            onClick={onClose}
            aria-label="关闭主权盲盒协议"
            className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {phase === 'lobby' && (
            <div className="space-y-5">
              <div>
                <h2
                  className="text-2xl font-semibold text-[#FAF6EC]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  两条被物理隔离的视线，谁也不许替对方决定
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                  席位 A 只能看见<strong>躯体代谢、能源与熵债</strong>；席位 B 只能看见<strong>文明激素、底层痛感与冗余人群</strong>。双方各握 <strong>2 次不可撤销的主权否决权</strong>，在 3 个关键纪元（E2→E4）决定是背靠背结盟，还是互拍红钮僵死。
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 bg-[#101726] border border-[#D9B166]/35 space-y-3">
                  <div className="text-xs font-mono text-[#FDE68A]">单人模式 · 对阵铁面 AI 协约官</div>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    AI 绝不讨好你：它会依据自身立场与真实熵债/激素冷峻出手，该否决你时毫不手软。
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-testid="sovereign-start-ai-oligarch"
                      onClick={() => handleStart('ai_duel', 'oligarch')}
                      className="flex-1 px-3 py-2 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold text-xs cursor-pointer transition-colors"
                    >
                      扮演寡头席 A
                    </button>
                    <button
                      type="button"
                      data-testid="sovereign-start-ai-witness"
                      onClick={() => handleStart('ai_duel', 'witness')}
                      className="flex-1 px-3 py-2 bg-[#0F2426] hover:bg-[#17363A] border border-[#5EEAD4]/60 text-[#99F6E4] font-semibold text-xs cursor-pointer transition-colors"
                    >
                      扮演见证席 B
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-[#0D1624] border border-[#5EEAD4]/35 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono text-[#5EEAD4]">双人模式 · 本地热座传屏盲盒</div>
                    <p className="mt-2 text-xs text-[#94A3B8] leading-relaxed">
                      和身边的朋友轮流看屏：中间自动弹出防窥遮罩，结算时生成《双人狭隘视差报告》。
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="sovereign-start-hotseat"
                    onClick={() => handleStart('hotseat_duo', 'oligarch')}
                    className="w-full px-3 py-2 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-semibold text-xs cursor-pointer transition-colors"
                  >
                    开启双人热座盲盒
                  </button>
                </div>
              </div>
            </div>
          )}

          {(phase === 'oligarch_pick' || phase === 'witness_pick') && (() => {
            const seat: SovereignSeat = phase === 'oligarch_pick' ? 'oligarch' : 'witness';
            const pool =
              seat === 'oligarch'
                ? OLIGARCH_PROPOSALS_BY_ROUND[roundIndex % OLIGARCH_PROPOSALS_BY_ROUND.length]
                : WITNESS_PROPOSALS_BY_ROUND[roundIndex % WITNESS_PROPOSALS_BY_ROUND.length];
            return (
              <div className="space-y-4">
                {renderSeatTelemetryPanel(seat)}
                <div className="text-sm font-semibold text-[#FAF6EC]">
                  请在盲区下秘密选定你的 E{currentEpoch} 提案（对方此时看不见你的选项）
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {pool.map((prop, idx) => (
                    <button
                      key={prop.id}
                      type="button"
                      data-testid={`sovereign-pick-${idx}`}
                      onClick={() => handlePickProposal(prop)}
                      className="text-left p-4 bg-[#101829] hover:bg-[#17233B] border border-[#D9B166]/30 hover:border-[#D9B166] transition-colors cursor-pointer flex flex-col justify-between gap-3"
                    >
                      <div>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#080C16] border border-[#D9B166]/35 text-[#FDE68A]">
                          {prop.tag}
                        </span>
                        <div className="mt-2 text-sm font-semibold text-[#FAF6EC] leading-snug">
                          {prop.title}
                        </div>
                        <p className="mt-1.5 text-xs text-[#CBD5E1] leading-relaxed">
                          {prop.rationale}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[#F4EFE3]/10 text-[11px] text-[#FCD34D]">
                        盲区警示：{prop.blindspotWarning}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {phase === 'privacy_handoff_to_witness' && (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 mx-auto border border-[#5EEAD4]/55 bg-[#0C2126] flex items-center justify-center">
                <EyeOff className="w-6 h-6 text-[#5EEAD4]" />
              </div>
              <h3
                className="text-xl font-semibold text-[#FAF6EC]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                席位 A 提案已密封 · 请将屏幕交给席位 B（见证者）
              </h3>
              <p className="text-xs text-[#94A3B8]">
                请确保席位 A 已移开视线，保持信息盲盒绝对隔离
              </p>
              <button
                type="button"
                data-testid="sovereign-handoff-confirm"
                onClick={() => setPhase('witness_pick')}
                className="px-5 py-2.5 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-semibold text-xs cursor-pointer transition-colors"
              >
                我已接屏，展开见证者视角
              </button>
            </div>
          )}

          {phase === 'collision_reveal' && pickedOligarch && pickedWitness && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-[#FBBF24]">
                <Eye className="w-4 h-4" />
                <span>摊牌时刻 · 双方提案首次公开碰撞</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 bg-[#14110B] border border-[#D9B166]/45 space-y-1.5">
                  <div className="text-[10.5px] font-mono text-[#FDE68A]">席位 A · 物质寡头提案</div>
                  <div className="text-sm font-semibold text-[#FAF6EC]">{pickedOligarch.title}</div>
                  <p className="text-xs text-[#CBD5E1]">{pickedOligarch.rationale}</p>
                </div>

                <div className="p-4 bg-[#0B171B] border border-[#5EEAD4]/45 space-y-1.5">
                  <div className="text-[10.5px] font-mono text-[#99F6E4]">席位 B · 肉身见证提案</div>
                  <div className="text-sm font-semibold text-[#FAF6EC]">{pickedWitness.title}</div>
                  <p className="text-xs text-[#CBD5E1]">{pickedWitness.rationale}</p>
                </div>
              </div>

              {mode === 'ai_duel' ? (
                <div className="p-4 bg-[#101726] border border-[#F4EFE3]/15 space-y-3">
                  <div className="text-xs text-[#CBD5E1]">
                    你的最终主权表态（剩{' '}
                    <strong className="text-[#FDE68A]">
                      {playerSeat === 'oligarch' ? oligarchVetoesLeft : witnessVetoesLeft}
                    </strong>{' '}
                    次不可撤销否决权；AI 将在同秒亮出它的独立决断）：
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      data-testid="sovereign-stance-ally"
                      onClick={() => handleChooseStance(playerSeat, 'ally')}
                      className="flex-1 px-4 py-2.5 bg-[#2E9B87] hover:bg-[#3BB59F] text-[#071412] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Handshake className="w-4 h-4" />
                      <span>主权结盟（共担双重后果）</span>
                    </button>
                    <button
                      type="button"
                      data-testid="sovereign-stance-veto"
                      disabled={(playerSeat === 'oligarch' ? oligarchVetoesLeft : witnessVetoesLeft) <= 0}
                      onClick={() => handleChooseStance(playerSeat, 'veto')}
                      className="flex-1 px-4 py-2.5 bg-[#3B1217] hover:bg-[#521A21] disabled:opacity-40 border border-[#D9533F] text-[#FCA5A5] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Ban className="w-4 h-4" />
                      <span>拍下否决红钮（封杀对方提案）</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {(['oligarch', 'witness'] as SovereignSeat[]).map((seat) => {
                    const left = seat === 'oligarch' ? oligarchVetoesLeft : witnessVetoesLeft;
                    const decided = seat === 'oligarch' ? pendingOligarchStance : pendingWitnessStance;
                    return (
                      <div key={seat} className="p-3.5 bg-[#101726] border border-[#F4EFE3]/14 space-y-2">
                        <div className="text-[11px] font-mono text-[#CBD5E1]">
                          {seat === 'oligarch' ? '席位 A' : '席位 B'} 表态（否决剩 {left}）
                        </div>
                        {decided ? (
                          <div className="text-xs font-mono text-[#5EEAD4]">已锁定选择，等待另一席...</div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleChooseStance(seat, 'ally')}
                              className="flex-1 py-2 bg-[#2E9B87] text-[#071412] font-semibold text-xs cursor-pointer"
                            >
                              结盟
                            </button>
                            <button
                              type="button"
                              disabled={left <= 0}
                              onClick={() => handleChooseStance(seat, 'veto')}
                              className="flex-1 py-2 bg-[#3B1217] border border-[#D9533F] text-[#FCA5A5] disabled:opacity-40 font-semibold text-xs cursor-pointer"
                            >
                              否决
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {phase === 'round_result' && lastRecord && (
            <div data-testid="sovereign-round-result" className="p-5 bg-[#101829] border border-[#D9B166]/60 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#FDE68A] flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  第 {lastRecord.roundIndex + 1} 轮裁决 · E{lastRecord.epoch}
                </span>
                <span className="text-[#94A3B8]">
                  A:{lastRecord.oligarchStance === 'ally' ? '结盟' : '否决'} · B:{lastRecord.witnessStance === 'ally' ? '结盟' : '否决'}
                </span>
              </div>
              <p
                className="text-base text-[#FAF6EC] leading-relaxed"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {lastRecord.outcomeSummary}
              </p>
              <div className="text-xs text-[#99F6E4]">
                裁决结果已实时写入主 3D 沙盘——可观察孤岛矿脉、建筑与中观张力的同步变化。
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  data-testid="sovereign-next-round-btn"
                  onClick={handleNextRound}
                  className="px-5 py-2.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>{roundIndex >= SOVEREIGN_ROUNDS.length - 1 ? '生成双人狭隘视差报告' : '进入下一轮盲盒'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {phase === 'final_report' && (
            <div data-testid="sovereign-final-report" className="space-y-4">
              <div className="p-4 bg-[#11192A] border border-[#D9B166]/60">
                <div className="text-[11px] font-mono text-[#D9B166] uppercase tracking-wider">
                  《双人狭隘视差报告》
                </div>
                <h3
                  className="mt-1 text-2xl font-semibold text-[#FAF6EC]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {report.ratingTitle}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                  {report.verdict}
                </p>
                <div className="mt-3 flex flex-wrap gap-3 font-mono text-xs text-[#94A3B8]">
                  <span className="text-[#5EEAD4]">结盟 {report.allianceCount} 次</span>
                  <span className="text-[#FCA5A5]">否决 {report.vetoCount} 次（A:{report.oligarchVetoesUsed} / B:{report.witnessVetoesUsed}）</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-4 bg-[#14110B] border border-[#D9B166]/35 space-y-2">
                  <div className="font-mono text-[#FDE68A]">寡头席 A 的结构盲区</div>
                  <p className="text-[#CBD5E1] leading-relaxed">{report.oligarchBlindspot}</p>
                  <p className="text-[#FDE68A] pt-2 border-t border-[#F4EFE3]/10">
                    “{report.dualQuestions[0]}”
                  </p>
                </div>
                <div className="p-4 bg-[#0B171B] border border-[#5EEAD4]/35 space-y-2">
                  <div className="font-mono text-[#99F6E4]">见证席 B 的结构盲区</div>
                  <p className="text-[#CBD5E1] leading-relaxed">{report.witnessBlindspot}</p>
                  <p className="text-[#99F6E4] pt-2 border-t border-[#F4EFE3]/10">
                    “{report.dualQuestions[1]}”
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => resetMatch('lobby')}
                  className="px-4 py-2 border border-[#F4EFE3]/20 text-xs text-[#CBD5E1] hover:text-[#FAF6EC] flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>重开协议</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold text-xs cursor-pointer"
                >
                  回到 3D 沙盘观察后果
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
