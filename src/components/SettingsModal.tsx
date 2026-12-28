import { useEffect, useState } from 'react';
import {
  Award,
  Cpu,
  FolderOpen,
  Globe,
  Maximize2,
  Play,
  RefreshCw,
  Settings,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppLocale } from '../i18n/locale';
import { LOCAL_AI_PRESETS, type AppUserSettings } from '../services/saveSystem';
import {
  isSteamDesktopRuntime,
  listUnlockedSteamAchievements,
  openLocalModelsFolder,
  scanLocalLlmModels,
  startLocalLlm,
  STEAM_ACHIEVEMENT_MAP,
  stopLocalLlm,
  toggleDesktopFullscreen,
  type LocalLlmModelInfo,
  type LocalLlmStatus,
} from '../services/steamBridge';

interface SettingsModalProps {
  open: boolean;
  locale: AppLocale;
  soundEnabled: boolean;
  settings: AppUserSettings;
  hasAutosave: boolean;
  onToggleLocale: () => void;
  onToggleSound: () => void;
  onSaveSettings: (next: AppUserSettings) => void;
  onClearAutosave: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  locale,
  soundEnabled,
  settings,
  hasAutosave,
  onToggleLocale,
  onToggleSound,
  onSaveSettings,
  onClearAutosave,
  onClose,
}: SettingsModalProps) {
  const [baseUrl, setBaseUrl] = useState(settings.customAiBaseUrl);
  const [model, setModel] = useState(settings.customAiModel);
  const [apiKey, setApiKey] = useState(settings.customAiApiKey);
  const [savedFlag, setSavedFlag] = useState(false);

  const [llmModels, setLlmModels] = useState<LocalLlmModelInfo[]>([]);
  const [selectedModelPath, setSelectedModelPath] = useState('');
  const [llmStatus, setLlmStatus] = useState<LocalLlmStatus | null>(null);
  const [llmBusy, setLlmBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setBaseUrl(settings.customAiBaseUrl);
    setModel(settings.customAiModel);
    setApiKey(settings.customAiApiKey);
  }, [open, settings.customAiApiKey, settings.customAiBaseUrl, settings.customAiModel]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void scanLocalLlmModels().then((res) => {
      if (!active) return;
      setLlmModels(res.models);
      setLlmStatus(res.status);
      if (res.status.activeModelPath) {
        setSelectedModelPath(res.status.activeModelPath);
      } else if (res.models.length > 0) {
        setSelectedModelPath((prev) =>
          res.models.some((m) => m.fullPath === prev) ? prev : res.models[0].fullPath,
        );
      }
    });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const isEn = locale === 'en';
  const isDesktop = isSteamDesktopRuntime();
  const unlockedAch = listUnlockedSteamAchievements();
  const totalAch = Object.keys(STEAM_ACHIEVEMENT_MAP).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      customAiBaseUrl: baseUrl.trim(),
      customAiModel: model.trim(),
      customAiApiKey: apiKey.trim(),
    });
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  const applyLocalSidecarPreset = () => {
    setBaseUrl(LOCAL_AI_PRESETS.local_sidecar.baseUrl);
    setModel(LOCAL_AI_PRESETS.local_sidecar.model);
    setApiKey('');
  };

  const applyMiniCpmPreset = () => {
    setBaseUrl(LOCAL_AI_PRESETS.ollama_minicpm.baseUrl);
    setModel(LOCAL_AI_PRESETS.ollama_minicpm.model);
    setApiKey('');
  };

  const applyOllamaPreset = () => {
    setBaseUrl(LOCAL_AI_PRESETS.ollama_default.baseUrl);
    setModel(LOCAL_AI_PRESETS.ollama_default.model);
    setApiKey('');
  };

  const handleRescan = async () => {
    setLlmBusy(true);
    try {
      const res = await scanLocalLlmModels();
      setLlmModels(res.models);
      setLlmStatus(res.status);
      if (res.models.length > 0 && !res.models.some((m) => m.fullPath === selectedModelPath)) {
        setSelectedModelPath(res.models[0].fullPath);
      }
    } finally {
      setLlmBusy(false);
    }
  };

  const handleStartLocalLlm = async () => {
    if (!selectedModelPath) return;
    setLlmBusy(true);
    try {
      const status = await startLocalLlm(selectedModelPath);
      setLlmStatus(status);
      if (status.state === 'ready' && status.baseUrl) {
        const next: AppUserSettings = {
          customAiBaseUrl: status.baseUrl,
          customAiModel: status.activeModelName || 'minicpm',
          customAiApiKey: '',
        };
        setBaseUrl(next.customAiBaseUrl);
        setModel(next.customAiModel);
        setApiKey('');
        onSaveSettings(next);
      }
    } finally {
      setLlmBusy(false);
    }
  };

  const handleStopLocalLlm = async () => {
    setLlmBusy(true);
    const managedUrl = llmStatus?.baseUrl || '';
    try {
      const status = await stopLocalLlm();
      setLlmStatus(status);
      if (managedUrl && baseUrl === managedUrl) {
        const next: AppUserSettings = {
          customAiBaseUrl: '',
          customAiModel: '',
          customAiApiKey: '',
        };
        setBaseUrl('');
        setModel('');
        setApiKey('');
        onSaveSettings(next);
      }
    } finally {
      setLlmBusy(false);
    }
  };

  const statusBadge = (() => {
    const st = llmStatus?.state ?? (isDesktop ? 'missing_dlc' : 'web_mode');
    if (st === 'ready') {
      return {
        label: isEn ? 'MiniCPM5 Local Ready' : 'MiniCPM5 本地就绪',
        cls: 'bg-[#0C2A23] border-[#34D399]/50 text-[#6EE7B7]',
      };
    }
    if (st === 'starting') {
      return {
        label: isEn ? 'Starting...' : '正在拉起...',
        cls: 'bg-[#2A220C] border-[#FBBF24]/50 text-[#FDE68A]',
      };
    }
    if (st === 'error') {
      return {
        label: isEn ? 'Local Engine Error' : '本地启动异常',
        cls: 'bg-[#2B1014] border-[#EF4444]/50 text-[#FCA5A5]',
      };
    }
    if (st === 'missing_dlc') {
      return {
        label: isEn ? 'Local DLC Not Installed' : '未安装本地 DLC',
        cls: 'bg-[#182032] border-[#94A3B8]/35 text-[#CBD5E1]',
      };
    }
    return {
      label: isEn ? 'CIV-LM Offline · 0.4ms' : 'CIV-LM 离线引擎 · 0.4ms',
      cls: 'bg-[#121D2D] border-[#5EEAD4]/40 text-[#99F6E4]',
    };
  })();

  return (
    <div
      data-testid="settings-modal"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Settings' : '系统设置'}
      className="fixed inset-0 z-50 bg-[#04070E]/92 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-[#0B101B] border border-[#D9B166]/55 shadow-[0_28px_84px_rgba(0,0,0,0.88)] my-auto overflow-hidden">
        <div className="px-5 py-3.5 bg-[#101726] border-b border-[#D9B166]/25 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono text-[#D9B166] uppercase tracking-wider">
            <Settings className="w-4 h-4" />
            <span>{isEn ? 'SPECULUM · Settings & Steam' : 'SPECULUM · 系统设置与 Steam'}</span>
          </div>
          <button
            type="button"
            data-testid="settings-close-btn"
            onClick={onClose}
            aria-label={isEn ? 'Close settings' : '关闭设置'}
            className="p-1 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Core Display / Audio / Language Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              data-testid="settings-locale-btn"
              onClick={onToggleLocale}
              className="p-3 bg-[#0E1525] hover:bg-[#17223A] border border-[#D9B166]/30 flex flex-col items-center gap-1.5 text-xs text-[#FAF6EC] cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#D9B166]" />
              <span>{isEn ? 'English / 切换中文' : '简体中文 / Switch EN'}</span>
            </button>

            <button
              type="button"
              data-testid="settings-sound-btn"
              onClick={onToggleSound}
              className="p-3 bg-[#0E1525] hover:bg-[#17223A] border border-[#D9B166]/30 flex flex-col items-center gap-1.5 text-xs text-[#FAF6EC] cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#5EEAD4]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#94A3B8]" />
              )}
              <span>
                {soundEnabled
                  ? isEn
                    ? 'Audio: ON'
                    : '文明声景：开'
                  : isEn
                    ? 'Audio: OFF'
                    : '文明声景：关'}
              </span>
            </button>

            <button
              type="button"
              data-testid="settings-fullscreen-btn"
              onClick={toggleDesktopFullscreen}
              className="p-3 bg-[#0E1525] hover:bg-[#17223A] border border-[#D9B166]/30 flex flex-col items-center gap-1.5 text-xs text-[#FAF6EC] cursor-pointer"
            >
              <Maximize2 className="w-4 h-4 text-[#FDE68A]" />
              <span>
                {isDesktop
                  ? isEn
                    ? 'Fullscreen (F11)'
                    : '全屏切换 (F11)'
                  : isEn
                    ? 'Toggle Fullscreen'
                    : '网页全屏切换'}
              </span>
            </button>
          </div>

          {/* Steam Achievements & Autosave */}
          <div className="p-3.5 bg-[#090D16] border border-[#F4EFE3]/12 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#FDE68A] font-mono">
              <Award className="w-4 h-4 text-[#D9B166]" />
              <span>
                {isEn
                  ? `Steam Achievements: ${unlockedAch.length}/${totalAch}`
                  : `Steam 成就进度：${unlockedAch.length}/${totalAch}`}
              </span>
            </div>
            {hasAutosave && (
              <button
                type="button"
                data-testid="settings-clear-save-btn"
                onClick={onClearAutosave}
                className="px-2.5 py-1 bg-[#2A1115] hover:bg-[#3B171D] border border-[#EF4444]/45 text-[#FCA5A5] text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>{isEn ? 'Clear Autosave' : '清除自动存档'}</span>
              </button>
            )}
          </div>

          {/* Local Neural Director DLC · MiniCPM5 / GGUF */}
          <div
            data-testid="settings-local-dlc-panel"
            className="p-3.5 bg-[#0A111E] border border-[#D9B166]/25 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-mono text-[#FDE68A]">
                <Cpu className="w-3.5 h-3.5 text-[#D9B166]" />
                <span>
                  {isEn
                    ? 'Local Neural Director DLC · MiniCPM5 / GGUF'
                    : '本地神经导演 DLC · MiniCPM5 / GGUF'}
                </span>
              </div>
              <span
                className={`px-2 py-0.5 text-[10px] font-mono border ${statusBadge.cls}`}
              >
                {statusBadge.label}
              </span>
            </div>

            {isDesktop ? (
              <div className="space-y-2">
                {llmModels.length > 0 ? (
                  <select
                    data-testid="settings-local-model-select"
                    value={selectedModelPath}
                    onChange={(e) => setSelectedModelPath(e.target.value)}
                    disabled={llmBusy || llmStatus?.state === 'ready'}
                    className="w-full px-2.5 py-1.5 bg-[#060A13] border border-[#D9B166]/30 text-xs text-[#FAF6EC]"
                  >
                    {llmModels.map((m) => (
                      <option key={m.id} value={m.fullPath}>
                        [{m.recommendedLabel}] {m.filename} ({m.sizeMb} MB)
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-[11px] text-[#94A3B8] leading-snug">
                    {isEn
                      ? 'No local .gguf model detected yet. Install the free Local AI DLC or drop MiniCPM5-1B/2B GGUF into the models folder.'
                      : '暂未检测到本地 .gguf 模型。安装免费本地 AI DLC，或将 MiniCPM5-1B/2B GGUF 放入模型目录即可离线启用。'}
                  </p>
                )}

                {llmStatus?.lastError && (
                  <p className="text-[10.5px] font-mono text-[#FCA5A5] break-all">
                    {llmStatus.lastError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {llmStatus?.state === 'ready' ? (
                    <button
                      type="button"
                      disabled={llmBusy}
                      onClick={() => void handleStopLocalLlm()}
                      className="px-3 py-1 bg-[#2A1115] hover:bg-[#3B171D] border border-[#EF4444]/45 text-[#FCA5A5] text-[11px] flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Square className="w-3 h-3" />
                      <span>{isEn ? 'Stop Sidecar' : '停止本地引擎'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={llmBusy || !selectedModelPath || !llmStatus?.binaryFound}
                      onClick={() => void handleStartLocalLlm()}
                      className="px-3 py-1 bg-[#0D2523] hover:bg-[#143734] border border-[#5EEAD4]/45 text-[#99F6E4] text-[11px] flex items-center gap-1 cursor-pointer disabled:opacity-45"
                    >
                      <Play className="w-3 h-3" />
                      <span>{isEn ? 'Start MiniCPM5' : '启动本地导演'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={llmBusy}
                    onClick={() => void handleRescan()}
                    className="px-2.5 py-1 bg-[#121A2B] hover:bg-[#1C2740] border border-[#94A3B8]/35 text-[#CBD5E1] text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{isEn ? 'Rescan' : '重新扫描'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void openLocalModelsFolder()}
                    className="px-2.5 py-1 bg-[#121A2B] hover:bg-[#1C2740] border border-[#94A3B8]/35 text-[#CBD5E1] text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <FolderOpen className="w-3 h-3" />
                    <span>{isEn ? 'Open Models Folder' : '打开模型目录'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-[#94A3B8] leading-snug">
                {isEn
                  ? 'Steam Desktop builds support an optional free Local AI DLC (llama-server + MiniCPM5-1B/2B GGUF) running 100% offline with zero API cost and no forced download.'
                  : 'Steam 桌面版支持可选免费「本地 AI 导演 DLC」（内嵌 llama-server + MiniCPM5-1B/2B GGUF），纯离线运行、零 API 费用、不强制捆绑下载。'}
              </p>
            )}
          </div>

          {/* Optional Local Ollama / BYOK AI Director */}
          <form onSubmit={handleSave} className="space-y-3 pt-2 border-t border-[#F4EFE3]/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-mono text-[#5EEAD4]">
                <Cpu className="w-3.5 h-3.5" />
                <span>
                  {isEn
                    ? 'Optional Local Ollama / BYOK Director'
                    : '可选：免费本地 Ollama / 自带 API 润色'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="settings-local-sidecar-preset-btn"
                  onClick={applyLocalSidecarPreset}
                  className="px-2 py-0.5 text-[10.5px] font-mono bg-[#142318] border border-[#34D399]/55 text-[#6EE7B7] cursor-pointer"
                >
                  MiniCPM5 本地 (:18080)
                </button>
                <button
                  type="button"
                  data-testid="settings-minicpm-preset-btn"
                  onClick={applyMiniCpmPreset}
                  className="px-2 py-0.5 text-[10.5px] font-mono bg-[#241D0B] border border-[#D9B166]/55 text-[#FDE68A] cursor-pointer"
                >
                  {isEn ? 'MiniCPM (Ollama)' : 'MiniCPM (Ollama)'}
                </button>
                <button
                  type="button"
                  data-testid="settings-ollama-preset-btn"
                  onClick={applyOllamaPreset}
                  className="px-2 py-0.5 text-[10.5px] font-mono bg-[#0D2523] border border-[#5EEAD4]/45 text-[#99F6E4] cursor-pointer"
                >
                  {isEn ? 'Fill Ollama Default' : '填入 Ollama 默认'}
                </button>
              </div>
            </div>
            <p className="text-[11px] text-[#94A3B8] leading-snug">
              {isEn
                ? 'Leave empty to run 100% offline on our built-in CIV-LM causal Transformer (zero API cost). Or point to an OpenAI-compatible local Ollama endpoint for extra story flavor.'
                : '留空即可 100% 离线畅玩自研 CIV-LM 引擎（零 API 费、零延迟）。进阶玩家也可填本地 Ollama 地址获取额外剧情润色。'}
            </p>

            <div className="space-y-2">
              <div>
                <label
                  htmlFor="settings-ai-url"
                  className="block text-[10.5px] font-mono text-[#CBD5E1] mb-1"
                >
                  {isEn ? 'Base URL (OpenAI compatible)' : '接口地址（兼容 OpenAI / Ollama）'}
                </label>
                <input
                  id="settings-ai-url"
                  name="customAiBaseUrl"
                  data-testid="settings-ai-url-input"
                  type="text"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="http://localhost:11434/v1"
                  className="w-full px-3 py-1.5 bg-[#060A13] border border-[#D9B166]/30 text-xs text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="settings-ai-model"
                    className="block text-[10.5px] font-mono text-[#CBD5E1] mb-1"
                  >
                    {isEn ? 'Model Name' : '模型名称'}
                  </label>
                  <input
                    id="settings-ai-model"
                    name="customAiModel"
                    data-testid="settings-ai-model-input"
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="openbmb/minicpm4"
                    className="w-full px-3 py-1.5 bg-[#060A13] border border-[#D9B166]/30 text-xs text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="settings-ai-key"
                    className="block text-[10.5px] font-mono text-[#CBD5E1] mb-1"
                  >
                    {isEn ? 'API Key (Optional)' : 'API Key（本地可留空）'}
                  </label>
                  <input
                    id="settings-ai-key"
                    name="customAiApiKey"
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-..."
                    className="w-full px-3 py-1.5 bg-[#060A13] border border-[#D9B166]/30 text-xs text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-mono text-[#6EE7B7]">
                {savedFlag ? (isEn ? 'Saved!' : '已保存！') : ''}
              </span>
              <button
                type="submit"
                data-testid="settings-save-btn"
                className="px-4 py-1.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] text-xs font-bold cursor-pointer"
              >
                {isEn ? 'Save Settings' : '保存配置'}
              </button>
            </div>
          </form>

          {/* Mandatory Attribution & License Credits */}
          <div
            data-testid="settings-minicpm-attribution"
            className="pt-2.5 border-t border-[#F4EFE3]/10 text-[10.5px] font-mono text-[#94A3B8] text-center leading-snug"
          >
            {isEn
              ? 'Built-in offline CIV-LM causal engine · Optional Local DLC: Built with 面壁MiniCPM (Apache-2.0 / MiniCPM License)'
              : '内置自研 CIV-LM 离线因果引擎 · 可选本地 DLC：Built with 面壁MiniCPM（Apache-2.0 / MiniCPM 社区商用许可）'}
          </div>
        </div>
      </div>
    </div>
  );
}
