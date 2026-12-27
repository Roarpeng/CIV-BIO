import {
  Compass,
  Flame,
  Moon,
  Radio,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import {
  getTimeOfDayLabel,
  type GodHandToolId,
  type LivingWorldPulse,
  type TimeOfDayMode,
} from '../scene/livingWorldLoop';

interface GodHandBarProps {
  activeTool: GodHandToolId;
  timeOfDay: TimeOfDayMode;
  pulse: LivingWorldPulse;
  lockedByCyano?: boolean;
  onSelectTool: (tool: GodHandToolId) => void;
  onCycleTimeOfDay: () => void;
}

const TOOLS: Array<{
  id: GodHandToolId;
  keyHint: string;
  label: string;
  tip: string;
  activeClass: string;
}> = [
  {
    id: 'observe',
    keyHint: 'Q',
    label: '观察',
    tip: '点击任意 3D 建筑、船队与地标聆听市民故事 [Q]',
    activeClass: 'bg-[#D9B166] border-[#D9B166] text-[#0A0E17] font-semibold',
  },
  {
    id: 'meteor',
    keyHint: 'W',
    label: '陨石冲击',
    tip: '挥锤工具：点击孤岛任意处降下陨石震荡（记入镜像遥测）[W]',
    activeClass: 'bg-[#D9533F] border-[#F97316] text-[#FAF6EC] font-semibold',
  },
  {
    id: 'bless',
    keyHint: 'E',
    label: '灵感赐福',
    tip: '共生工具：点击街区播撒金色微光与共鸣涟漪 [E]',
    activeClass: 'bg-[#2E9B87] border-[#5EEAD4] text-[#071412] font-semibold',
  },
  {
    id: 'whisper',
    keyHint: 'F',
    label: '心声声呐',
    tip: '降维聆听：发射声呐波同时点亮全岛 4 道实时凡人低语 [F]',
    activeClass: 'bg-[#0EA5E9] border-[#7DD3FC] text-[#07111A] font-semibold',
  },
];

export function GodHandBar({
  activeTool,
  timeOfDay,
  pulse,
  lockedByCyano = false,
  onSelectTool,
  onCycleTimeOfDay,
}: GodHandBarProps) {
  const renderToolIcon = (id: GodHandToolId) => {
    switch (id) {
      case 'observe':
        return <Compass className="w-3.5 h-3.5" />;
      case 'meteor':
        return <Flame className="w-3.5 h-3.5" />;
      case 'bless':
        return <Sparkles className="w-3.5 h-3.5" />;
      case 'whisper':
        return <Radio className="w-3.5 h-3.5" />;
    }
  };

  const renderTodIcon = () => {
    switch (timeOfDay) {
      case 'dawn':
        return <Sunrise className="w-3.5 h-3.5 text-[#FDE68A]" />;
      case 'midnight':
        return <Moon className="w-3.5 h-3.5 text-[#93C5FD]" />;
      case 'cycle':
        return <Sun className="w-3.5 h-3.5 text-[#F59E0B]" />;
      case 'dusk':
      default:
        return <Sunset className="w-3.5 h-3.5 text-[#FDBA74]" />;
    }
  };

  return (
    <div
      data-testid="god-hand-bar"
      className="pointer-events-auto cinema-panel px-2 py-1.5 flex items-center gap-1.5 text-[11px]"
    >
      <div className="flex items-center gap-1">
        {TOOLS.map((tool) => {
          const isActive = activeTool === tool.id;
          const disabled = lockedByCyano && (tool.id === 'meteor' || tool.id === 'bless');
          return (
            <button
              key={tool.id}
              type="button"
              disabled={disabled}
              data-testid={`god-tool-${tool.id}`}
              title={disabled ? '蓝藻接管后已礼貌锁定神迹干预' : tool.tip}
              onClick={(e) => {
                e.currentTarget.blur();
                onSelectTool(tool.id);
              }}
              className={`px-2 py-1 border transition-colors flex items-center gap-1 whitespace-nowrap ${
                disabled
                  ? 'opacity-40 cursor-not-allowed bg-[#0D1320] border-[#D9B166]/14 text-[#64748B]'
                  : isActive
                    ? `${tool.activeClass} cursor-pointer`
                    : 'bg-[#101827] border-[#D9B166]/24 text-[#CBD5E1] hover:border-[#D9B166]/65 hover:text-[#FAF6EC] cursor-pointer'
              }`}
            >
              {renderToolIcon(tool.id)}
              <span>{tool.label}</span>
              <span className="hidden xl:inline font-mono text-[9px] opacity-70">
                {tool.keyHint}
              </span>
            </button>
          );
        })}
      </div>

      <span aria-hidden="true" className="h-4 w-[1px] bg-[#D9B166]/22 mx-0.5" />

      {/* Dynamic Time-of-Day Lighting Toggle */}
      <button
        type="button"
        data-testid="time-of-day-btn"
        onClick={(e) => {
          e.currentTarget.blur();
          onCycleTimeOfDay();
        }}
        title="切换孤岛昼夜光影：黄昏暖灯 / 晨曦金光 / 午夜星河 / 昼夜流转 [T]"
        className="px-2 py-1 bg-[#101827] hover:bg-[#172236] border border-[#D9B166]/26 text-[#E2E8F0] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
      >
        {renderTodIcon()}
        <span className="hidden sm:inline">{getTimeOfDayLabel(timeOfDay)}</span>
      </button>

      <span aria-hidden="true" className="hidden md:inline h-4 w-[1px] bg-[#D9B166]/22 mx-0.5" />

      {/* Clean Static Living Pulse Readout */}
      <div
        data-testid="living-pulse-readout"
        className="hidden 2xl:flex items-center gap-2 px-1.5 font-mono text-[10px] whitespace-nowrap shrink-0 tabular-nums"
        title="实时孤岛文明脉动：神迹互动会直接影响城邦共鸣与地壳张力"
      >
        <span className="text-[#5EEAD4] whitespace-nowrap">共鸣 {pulse.harmony}</span>
        <span className="text-[#FCA5A5] whitespace-nowrap">张力 {pulse.tension}</span>
        {pulse.resonanceStreak >= 2 && (
          <span className="text-[#FDE68A] whitespace-nowrap">×{pulse.resonanceStreak}</span>
        )}
      </div>
    </div>
  );
}
