import { useState } from 'react';
import { ArrowUpRight, EyeOff, HeartPulse, Wind } from 'lucide-react';
import type { MicroDiveChoice, MicroDiveScenario } from '../scene/microDiveModel';

interface MicroDiveModalProps {
  scenario: MicroDiveScenario | null;
  onCompleteChoice: (choice: MicroDiveChoice) => void;
}

export function MicroDiveModal({ scenario, onCompleteChoice }: MicroDiveModalProps) {
  const [selectedChoice, setSelectedChoice] = useState<MicroDiveChoice | null>(null);

  if (!scenario) return null;

  return (
    <div
      data-testid="micro-dive-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`肉身下潜 · ${scenario.personaName}`}
      className="fixed inset-0 z-50 bg-[#050609]/95 flex items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-2xl bg-[#0B0C10] border border-[#D9B166]/32 shadow-[0_32px_90px_rgba(0,0,0,0.88)] overflow-hidden">
        {/* Quiet Mortal Header — zero macro metrics, zero charts */}
        <div className="px-6 py-4 border-b border-[#F4EFE3]/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#C7B99B]">
            <EyeOff className="w-3.5 h-3.5 text-[#D9B166]" />
            <span>上帝视角已熄灭</span>
            <span aria-hidden="true">·</span>
            <span>肉身下潜</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#94A3B8]">{scenario.worldContextTag}</span>
          </div>
          <span className="font-mono text-xs text-[#94A3B8]">E{scenario.epoch}</span>
        </div>

        {/* Mortal Body Identity */}
        <div className="px-6 pt-5 pb-4 border-b border-[#F4EFE3]/8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              className="text-2xl font-semibold text-[#FAF6EC]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {scenario.personaName}
              <span className="ml-2.5 text-sm font-normal text-[#C7B99B]">
                {scenario.personaRole}
              </span>
            </h2>
            <span className="text-xs text-[#A89F8D] flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-[#D97757]" />
              {scenario.ageAndLifespan}
            </span>
          </div>

          {/* Sensory Texture Strip */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#B8B0A0] leading-relaxed">
            {scenario.sensoryDetails.map((detail, idx) => (
              <div
                key={idx}
                className="p-3 bg-[#11131A] border border-[#F4EFE3]/8 flex items-start gap-2"
              >
                <Wind className="w-3.5 h-3.5 text-[#D9B166]/70 shrink-0 mt-0.5" />
                <span>{detail}</span>
              </div>
            ))}
          </div>
        </div>

        {/* First-Person Mortal Narrative OR Choice Aftermath */}
        {!selectedChoice ? (
          <div className="px-6 py-5 space-y-5">
            <div className="space-y-3 text-sm text-[#E7E1D3] leading-7">
              {scenario.narrative.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div
              className="pt-3 border-t border-[#F4EFE3]/10 text-base text-[#FDE68A]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {scenario.dilemmaPrompt}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {scenario.choices.map((choice) => {
                const isEmpathy = choice.stance === 'empathy';
                return (
                  <button
                    key={choice.id}
                    type="button"
                    data-testid={`micro-dive-choice-${choice.stance}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setSelectedChoice(choice);
                    }}
                    className={`text-left p-4 border transition-colors cursor-pointer flex flex-col justify-between ${
                      isEmpathy
                        ? 'bg-[#10181C] hover:bg-[#162328] border-[#5EEAD4]/28 hover:border-[#5EEAD4]/75'
                        : 'bg-[#151319] hover:bg-[#201A24] border-[#D9B166]/28 hover:border-[#FDE68A]/75'
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-mono text-[#94A3B8]">
                        {choice.stanceLabel}
                      </div>
                      <div
                        className="mt-1.5 text-sm font-semibold text-[#FAF6EC] leading-relaxed"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {choice.label}
                      </div>
                    </div>
                    <p className="mt-3 pt-2.5 border-t border-[#F4EFE3]/10 text-xs text-[#A8B2C1] leading-relaxed">
                      {choice.tactileDetail}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="px-6 py-6 space-y-5" data-testid="micro-dive-aftermath">
            <div className="space-y-2">
              <div className="text-xs font-mono text-[#D9B166]">
                肉身回响 · {selectedChoice.stanceLabel}
              </div>
              <p
                className="text-base text-[#FAF6EC] leading-8"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {selectedChoice.mortalAftermath}
              </p>
            </div>

            <div className="p-3.5 bg-[#111520] border border-[#D9B166]/25 text-xs text-[#CBD5E1] leading-relaxed">
              {selectedChoice.butterflyEffectNote}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                data-testid="micro-dive-return-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  const chosen = selectedChoice;
                  setSelectedChoice(null);
                  onCompleteChoice(chosen);
                }}
                className="px-5 py-2.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>返回高空视角</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
