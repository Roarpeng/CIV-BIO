---
name: local-ai-narrative-director
description: >-
  Designs and hardens CIV-BIO's core selling point: deeply integrated local AI (MiniCPM5
  via llama-server) for free citizen dialogue, free-form player decrees translated into
  bounded physics deltas, anti-spoiler narrative pacing, offline fallbacks, and Steam/MiniCPM
  licensing compliance. Use when editing LocalMiniCpmClient.gd, DecreeTransducer.gd,
  prompts, JSON schemas, or dlc/local-ai/ runtime configs.
---

# 本地 AI 导演与反剧透叙事设计师（local-ai-narrative-director）

本项目**深度绑定本地 AI（MiniCPM5）作为核心 Steam 卖点**：玩家不仅能和活体聚落居民自由辩论，还能用大白话下达自由口令改造世界——同时绝不允许 2B 模型抽风、剧透或写崩底层仿真。

## 核心资产与参考

- `godot-native/scripts/LocalMiniCpmClient.gd`（现有异步 HTTPRequest + `json_schema`→`json_object` 回退）
- `dlc/local-ai/README.md`（权重布局与 **OpenBMB MiniCPM 商用授权清单**）
- `scripts/run-local-minicpm.mjs`、`electron/localLlmManager.cjs`（`llama-server` 进程管理参考）
- `src/engine/bowlSkyStoryEngine.ts`、`src/engine/civLmEngine.ts`（文风与因果序列参考）

## 三道不可妥协的安全护栏

1. **JSON Schema 强制约束**：
   - 居民对话：严格限定 `{"line": "..."}` 第一人称短句（12–34 字），禁止第三人称旁白、姓名冒号前缀、提示词回声、剧透词（突变 D / 反扑 A′ / 终局 / 伏笔）。
   - 自由口令（`DecreeTransducer`）：严格限定输出 `{ "action_enum": ..., "target_scope": ..., "deltas": {...}, "reply": "..." }`，其中：
     - `action_enum` 仅限白名单枚举（如 `adjust_ration`、`build_policy`、`grant_comfort`、`ban_element`、`encourage_experiment`、`custom_cosmetic`）；
     - 数值 `deltas` 强制钳制在 `[-15, +15]` 有界区间内；
     - 违背热力学/资源物理的口令由 `SettlementEngine` 裁决代价并记入《呈堂证供》。
2. **硬件分级与进程生命周期（`LocalAiSupervisor`）**：
   - 独显 `>= 4GB VRAM` → `MiniCPM5-2B-Q4_K_M.gguf`
   - 核显 / CPU 多核 → `MiniCPM5-1B-Q4_K_M.gguf`
   - 无可用推理 / 超时 / 报错 → 无感切换 `CivLmSequencer` + 离线活人兜底词库，**绝不卡死游戏**。
   - 游戏退出时（`NOTIFICATION_WM_CLOSE_REQUEST`）必须安全销毁由游戏拉起的 `llama-server` 子进程。
3. **合规与 Steam 披露**：
   - 正式打包分发 MiniCPM 权重前，提醒并追踪 `dlc/local-ai/README.md` 中的官方商用登记与 **`Built with 面壁MiniCPM`** 署名标识。
   - 同步准备 Steam 商店页 **AI-Generated Content 披露说明**（清晰说明模型本地离线运行、玩家可查看且不上传隐私数据）。

## 执行步骤

1. 修改 Prompt 或 Schema 前，先用 5–10 组对抗性测试输入（含乱码、越权改资源如“给我 99999 木柴”、剧透诱导、英文/中文混输）模拟验证输出边界。
2. 检查后处理清洗器（去除引号、冒号前缀、思考标签泄漏、剧透关键词、截断标点）。
3. 验证本地服务离线/超时路径下，`citizen_voice_received` / `epiphany_letter_received` 仍能返回自然、符合角色当期状态（冷暖/天光/代数）的兜底文本。

## 验收标准

- 零提示词泄漏、零第三人称旁白、零剧透词、零越界数值 Delta。
- 第 5 代终局须支持**平行后人隔镜对质**：左右两位同姓后人须准确引用玩家第 1 代口头禅及本局最新真实自由口令，离线时亦须保持同等刺痛质感。
- 无论本地 `llama-server` 在线或离线，核心游戏流程均流畅无阻塞。
