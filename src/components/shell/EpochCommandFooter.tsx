import {
  Camera,
  Dna,
  Film,
  Flame,
  Lock,
  Moon,
  Orbit,
  Pause,
  Play,
  Radio,
  Scale,
  Sparkles,
  Sun,
  Sunset,
  Unlock,
  Waypoints,
} from 'lucide-react';
import type { LineageGeneration } from '../../engine/livingSeedEngine';
import type { EpochNumber } from '../../engine/types';
import type { GodHandToolId, TimeOfDayMode } from '../../scene/livingWorldLoop';
import type { CameraPresetId } from '../../scene/VoxelDioramaCanvas';
import type { EvolutionSpeed } from '../GodControlDock';
import type { ObservatoryLens } from './ObservatoryTopBar';

interface EpochCommandFooterProps {
  activeLens: ObservatoryLens;
  lineage: LineageGeneration[];
  selectedEpoch: EpochNumber;
  isPlayingTimeline: boolean;
  playbackSpeed: EvolutionSpeed;
  timeLockEnabled: boolean;
  maxReachedEpoch: EpochNumber;
  godHandTool: GodHandToolId;
  timeOfDay: TimeOfDayMode;
  splitRatio: number;
  cameraPreset: CameraPresetId;
  finaleTourActive: boolean;
  controlsLockedByCyano?: boolean;
  onSelectLens: (lens: ObservatoryLens) => void;
  onSelectEpoch: (ep: EpochNumber) => void;
  onTogglePlayTimeline: () => void;
  onChangePlaybackSpeed: (speed: EvolutionSpeed) => void;
  onToggleTimeLock: () => void;
  onSelectGodTool: (tool: GodHandToolId) => void;
  onCycleTimeOfDay: () => void;
  onChangeSplitRatio: (ratio: number) => void;
  onSelectCameraPreset: (preset: CameraPresetId) => void;
  onToggleFinaleTour: () => void;
}

const CAMERA_LABELS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'isometric', label: '等距' },
  { id: 'detail', label: '微距' },
  { id: 'topdown', label: '顶视' },
  { id: 'strata', label: '剖面' },
];

const GOD_TOOLS: Array<{ id: GodHandToolId; label: string; key: string; icon: typeof Orbit }> = [
  { id: 'observe', label: '观察', key: 'Q', icon: Orbit },
  { id: 'meteor', label: '陨石', key: 'W', icon: Flame },
  { id: 'bless', label: '赐福', key: 'E', icon: Sparkles },
  { id: 'whisper', label: '声呐', key: 'F', icon: Radio },
];

const MOBILE_LENSES: Array<{ id: ObservatoryLens; label: string; icon: typeof Orbit }> = [
  { id: 'world', label: '沙盘', icon: Orbit },
  { id: 'web', label: '因果网', icon: Waypoints },
  { id: 'genome', label: '基因', icon: Dna },
  { id: 'mirror', label: '审判', icon: Scale },
];

export function EpochCommandFooter({
  activeLens,
  lineage,
  selectedEpoch,
  isPlayingTimeline,
  playbackSpeed,
  timeLockEnabled,
  maxReachedEpoch,
  godHandTool,
  timeOfDay,
  splitRatio,
  cameraPreset,
  finaleTourActive,
  controlsLockedByCyano,
  onSelectLens,
  onSelectEpoch,
  onTogglePlayTimeline,
  onChangePlaybackSpeed,
  onToggleTimeLock,
  onSelectGodTool,
  onCycleTimeOfDay,
  onChangeSplitRatio,
  onSelectCameraPreset,
  onToggleFinaleTour,
}: EpochCommandFooterProps) {
  const TimeIcon = timeOfDay === 'cycle' ? Sun : timeOfDay === 'midnight' ? Moon : Sunset;

  return (
    <footer
      data-testid="epoch-command-footer"
      className="h-[54px] shrink-0 bg-[#090E1A] border-t border-[#D9B166]/28 px-2.5 sm:px-3.5 flex items-center justify-between gap-2 z-30 select-none"
    >
      {/* Mobile Bottom 4-Lens Nav */}
      <div className="flex md:hidden items-center justify-between w-full gap-1">
        {MOBILE_LENSES.map((item) => {
          const Icon = item.icon;
          const active = activeLens === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`mobile-lens-tab-${item.id}`}
              onClick={() => onSelectLens(item.id)}
              className={`flex-1 py-1.5 text-[11px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active
                  ? 'bg-[#D9B166] text-[#090D16] font-bold'
                  : 'text-[#CBD5E1] bg-[#0D1424]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop / Tablet Footer Controls */}
      <div className="hidden md:flex items-center justify-between w-full gap-3 min-w-0">
        {/* Left: Playback + 5-Generation Named Star Track */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            data-testid="timeline-play-btn"
            onClick={onTogglePlayTimeline}
            disabled={controlsLockedByCyano}
            className="h-8 px-2.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-xs flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-50"
          >
            {isPlayingTimeline ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlayingTimeline ? '暂停' : '演进'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onChangePlaybackSpeed(playbackSpeed === 0.5 ? 1 : playbackSpeed === 1 ? 2 : 0.5)
            }
            title="切换演进速度"
            className="h-8 px-1.5 bg-[#101829] border border-[#F4EFE3]/12 text-[10.5px] font-mono text-[#CBD5E1] hover:text-[#FAF6EC] cursor-pointer shrink-0 tabular-nums"
          >
            {playbackSpeed}×
          </button>

          {/* E1 -> E5 Named Lineage Track */}
          <div className="flex items-center gap-1 overflow-x-auto" data-testid="five-gen-footer-track">
            {lineage.map((gen) => {
              const active = selectedEpoch === gen.epoch;
              const locked = timeLockEnabled && gen.epoch < maxReachedEpoch;
              return (
                <button
                  key={gen.epoch}
                  type="button"
                  disabled={locked}
                  data-testid={`epoch-btn-${gen.epoch}`}
                  onClick={() => onSelectEpoch(gen.epoch)}
                  title={`${gen.genLabel} · ${gen.memberName}：${gen.fateSummary}`}
                  className={`h-8 px-2 border text-[11px] font-mono flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap disabled:opacity-35 ${
                    active
                      ? 'bg-[#1D2842] border-[#D9B166] text-[#FDE68A] font-semibold'
                      : 'bg-[#0C1322] border-[#F4EFE3]/10 text-[#94A3B8] hover:text-[#FAF6EC]'
                  }`}
                >
                  <span>E{gen.epoch}</span>
                  <span className="hidden xl:inline text-[10.5px] font-sans opacity-90">
                    {gen.memberName}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleTimeLock}
            title={timeLockEnabled ? '时间锁已开启：不可回溯历史' : '自由回溯模式'}
            aria-label="切换时间锁"
            className={`h-8 w-8 flex items-center justify-center border cursor-pointer shrink-0 ${
              timeLockEnabled
                ? 'bg-[#2A1510] border-[#D9533F]/60 text-[#FCA5A5]'
                : 'bg-[#0C1322] border-[#F4EFE3]/12 text-[#94A3B8] hover:text-[#FAF6EC]'
            }`}
          >
            {timeLockEnabled ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Center: Compact God-Hand & Split Slider (visible in 3D world lens) */}
        {activeLens === 'world' && (
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-0.5 bg-[#060A13] border border-[#F4EFE3]/10 p-0.5">
              {GOD_TOOLS.map((tool) => {
                const Icon = tool.icon;
                const active = godHandTool === tool.id && tool.id !== 'whisper';
                return (
                  <button
                    key={tool.id}
                    type="button"
                    data-testid={`god-tool-${tool.id}`}
                    disabled={controlsLockedByCyano}
                    onClick={() => onSelectGodTool(tool.id)}
                    title={`${tool.label} [${tool.key}]`}
                    className={`h-7 px-2 text-[11px] flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-40 ${
                      active
                        ? 'bg-[#D9B166] text-[#090D16] font-bold'
                        : 'text-[#CBD5E1] hover:bg-[#131E33]'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span className="hidden 2xl:inline">{tool.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onCycleTimeOfDay}
                title="切换昼夜光照"
                aria-label="切换昼夜光照"
                className="h-7 w-7 flex items-center justify-center text-[#FDE68A] hover:bg-[#131E33] cursor-pointer"
              >
                <TimeIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="hidden xl:flex items-center gap-1.5 px-2 h-8 bg-[#0C1322] border border-[#F4EFE3]/12 text-[10px] font-mono text-[#94A3B8]">
              <span>镜像</span>
              <input
                type="range"
                aria-label="0 号地球镜像分屏比例"
                min={0}
                max={100}
                value={Math.round(splitRatio * 100)}
                onChange={(e) => onChangeSplitRatio(Number(e.target.value) / 100)}
                className="w-16 accent-[#D9B166] cursor-pointer"
              />
              <span className="text-[#5EEAD4] w-7 text-right tabular-nums">
                {Math.round(splitRatio * 100)}%
              </span>
            </div>
          </div>
        )}

        {/* Right: Camera Presets + Finale Tour */}
        <div className="flex items-center gap-1 shrink-0">
          {activeLens === 'world' && (
            <div className="hidden xl:flex items-center gap-0.5 bg-[#060A13] border border-[#F4EFE3]/10 p-0.5">
              <Camera className="w-3 h-3 text-[#64748B] mx-1" />
              {CAMERA_LABELS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => onSelectCameraPreset(cam.id)}
                  className={`h-7 px-2 text-[10.5px] cursor-pointer ${
                    cameraPreset === cam.id
                      ? 'bg-[#1D2842] text-[#FDE68A] font-semibold'
                      : 'text-[#94A3B8] hover:text-[#FAF6EC]'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            data-testid="finale-tour-btn"
            onClick={onToggleFinaleTour}
            className={`h-8 px-2.5 border text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              finaleTourActive
                ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-bold'
                : 'bg-[#0C1322] border-[#D9B166]/35 text-[#FDE68A] hover:bg-[#19253D]'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">巡礼</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
