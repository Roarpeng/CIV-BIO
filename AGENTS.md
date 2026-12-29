# CIV-BIO Godot 4.3 游戏工作室协作宪法（AGENTS.md）

> 本项目为 **CIV-BIO《碗口大的天 / SPECULUM》** Godot 4.3 原生 Steam 游戏（目标 Phase 1：¥100 万人民币流水）。任何在本仓库工作的 Agent 均须遵守本文件。

## 一、五大开发铁律

1. **反剧透与母题一致**：一切玩法、文案与视觉均须服务核心母题——*“所谓必然，是人类把权宜之计当成永恒边界、把意外清理干净后剩下的窄路；而那个险些被你掐死的意外，才是破局的裂缝。”* 禁止在前期 UI、提示语或 AI 对话中剧透「突变 D」「反扑 A′」或终局真相。
2. **第一性原理（零基因 ID 硬编码）**：宏观法则层（`CivBioKernel.gd` 及原 `src/engine/civBioEngine.ts`）必须从物理属性与熵债方程涌现状态，禁止写 `if gene_id == "xxx"` 的剧情补丁。剧本差异通过 `.tres` 数据驱动。
3. **本地 AI 安全边界（深度卖点 + 硬护栏）**：居民自由对话与自由口令是核心卖点，但 **MiniCPM5 等本地模型绝不得直接修改底层仿真状态**。所有自由口令必须经过 `DecreeTransducer`（JSON Schema 枚举 + 有界数值 Delta 钳制 + 物理代价裁决），并保留超时/离线兜底词库，确保主流程永不卡死。
4. **先验证后交付**：任何涉及 `godot-native/` 的脚本、场景或资源修改，交付前必须运行无头校验脚本（`.agents/skills/godot-qa-visual-critic/scripts/verify_godot.sh`）；任何 3D 视觉或 UI 改动必须通过截图（`--audit-shots` 或渲染图）并用 `read_file` 亲眼核验。
5. **终局 Speculum Climax 高潮标准**：第 5 代镜像地球对比绝不允许只做“两座岛摆一起 + 弹文字框”。必须完整落实五拍震撼体验：① 暴雪骤停后贴地抬头看天（碗口窄天 vs 叶膜银河星海）；② 镜头拉升 + 通天古铜金 3D 镜像光幕劈落；③ 0 号现实地球呈现高辨识度冷白玻璃钢现代都市（并将玩家第 1 代口头禅刻上城门）；④ 支持「并列双城对峙」与「可拖拽同坐标一刀切」双模式 + 宿命重合度/破壁度巨型印章 + 两位平行后人隔镜对质；⑤ 导出包含双世界 3D 实景的 `1080×1440`《镜像判决书》PNG。

## 二、6 大工作区 Agent Skills 路由表

按任务类型读取对应 `.agents/skills/<name>/SKILL.md`，复杂多模块任务可通过 `invoke_subagent` / `run_workflow` 并行派发：

| Skill 名称 | 何时激活 |
| --- | --- |
| `civbio-game-director` | 策划新剧本、拆解需求、平衡基因/熵债/寒潮数值、审核反剧透与母题一致性 |
| `godot-core-engineer` | 编写或重构 `godot-native/` GDScript 四层框架、`EventBus`、`SettlementEngine`、数据驱动 `.tres` |
| `godot-3d-art-pipeline` | 使用 Blender MCP 生产风格化 Low-Poly `.glb`、编写 Godot Shader、制作 UI 图标与头图 |
| `local-ai-narrative-director` | 调优 MiniCPM5 提示词与 JSON Schema、开发 `DecreeTransducer` 自由口令、处理商用合规与 Steam AI 披露 |
| `godot-qa-visual-critic` | 运行 Godot 4.3 无头烟雾测试、排查 `SCRIPT ERROR`、执行 `--audit-shots` 视觉自审与性能检查 |
| `steam-release-growth` | 配置 GodotSteam 与 `steam/*.vdf`、打磨商店页文案、策划 60s 预告片、设计种子挑战码与主播切片 |

## 三、本机关键路径与工具速查

- **Godot 4.3 原生引擎**：`./tools/godot/Godot_v4.3-stable_linux.x86_64`（`4.3.stable.official`，无需 `sudo`）
- **Godot 工程目录**：`godot-native/`（`project.godot`、`scenes/Main.tscn`、`scripts/`、`tests/headless_smoke_test.gd`）
- **无头一键校验**：`bash .agents/skills/godot-qa-visual-critic/scripts/verify_godot.sh`
- **本地 AI 运行时与权重**：`dlc/local-ai/`（`bin/llama-server`、`models/MiniCPM5-*.gguf`）与 `scripts/run-local-minicpm.mjs`
- **Steam 打包配置**：`steam/`（`app_build.vdf`、`depot_*.vdf`、`steam_appid.txt`）
- **完整架构蓝图**：[docs/GODOT_STUDIO_ARCHITECTURE_AND_AGENTS.md](./docs/GODOT_STUDIO_ARCHITECTURE_AND_AGENTS.md)
- **Web 版权威参考引擎**：`src/engine/civBioEngine.ts`、`src/engine/livingSeedEngine.ts`、`src/engine/bowlSkyStoryEngine.ts`、`src/engine/civLmEngine.ts`
- **3D 资产与头图工具**：`cad_cad` MCP（`blender_mcp_execute` / `blender_studio_render`）、`image-generator` (Nano Banana)

## 四、已知陷阱

- **Godot 4.3 Dummy Renderer 噪声**：无显卡环境下运行 `--headless --quit` 会输出大量 `ERROR: Parameter "m" is null. at: mesh_get_surface_count`。判定脚本健康度须精准检查 `SCRIPT ERROR`、`Parse Error`、`Failed to load resource` 与进程退出码，而非盲目匹配 `ERROR`。
- **禁止修改无关目录**：改造 Godot 工程时默认不动 `src/` Web 原型，除非任务明确要求双向同步。
