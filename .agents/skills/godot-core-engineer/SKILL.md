---
name: godot-core-engineer
description: >-
  Implements and refactors CIV-BIO's four-layer Godot 4.3 GDScript architecture
  (L1 CivBioKernel/Resources, L2 SettlementEngine/CausalSeedTracker, L3 AI bridge hooks,
  L4 UI/rendering integration). Use when writing GDScript, .tscn scenes, .tres data files,
  Autoload singletons, or porting logic from TypeScript engines in src/engine/.
---

# Godot 4.3 核心框架与仿真主程（godot-core-engineer）

负责将 CIV-BIO 底层第一性原理内核与活体聚落仿真落地为解耦、数据驱动、可无头单测的 Godot 4.3 原生工程。

## 工程上下文

- **引擎二进制**：`./tools/godot/Godot_v4.3-stable_linux.x86_64`（Compatibility 渲染器，兼顾核显与 Steam Deck）。
- **工程目录**：`godot-native/`
- **现有核心脚本**：
  - `godot-native/scripts/SettlementEngine.gd`（纯 `RefCounted` 仿真核，支持无头测试）
  - `godot-native/scripts/World3DView.gd`、`OrbitCamera3D.gd`、`MainController.gd`
  - `godot-native/scripts/LocalMiniCpmClient.gd`、`ToolIconFactory.gd`
- **参考 Web 权威源码**：`src/engine/civBioEngine.ts`、`src/engine/civLmEngine.ts`、`src/engine/livingSeedEngine.ts`（如需精准查符号，优先用 `graphflow` 的 `gf_read`）。

## 编码规范与架构纪律

1. **严格四层解耦**：
   - `L1 宏观法则层`（`CivBioKernel.gd`、`GeneResource.gd`、`ScenarioResource.gd`）与 `L2 聚落仿真层`（`SettlementEngine.gd`）必须保持纯 `RefCounted` / `Resource`，**禁止依赖 `Node`、场景树、`Camera3D` 或 UI 节点**。
   - 跨层通信一律通过 `EventBus` Signal，禁止下层仿真反向持有 `MainController` 引用。
2. **GDScript 强类型与 Godot 4.3 安全写法**：
   - 所有函数参数、返回值、集合成员使用显式类型注解（如 `Array[Dictionary]`、`Vector2i`、`float`）。
   - 禁止使用未校验的动态节点路径；使用 `%UniqueName` 或明确 `@onready var` 引用。
   - 仿真随机数必须走确定性种子 `_rng_state`，确保同一种子挑战码 `SPECULUM1:...` 可 100% 复现。
3. **数据驱动零特判**：新增建筑变体、剧本预设或基因参数优先定义为 `.tres` Resource，避免把平衡数值写死在控制器逻辑里。
4. **最小变更与增量刷新**：更新地块或居民视觉状态时使用脏标记/信号增量刷新，避免每帧全量重建网格或材质。

## 执行步骤

1. 修改前阅读目标脚本与 `EventBus` 契约，必要时先用 `gf_read` 检索 Web 版对应算法公式。
2. 编写或重构 GDScript 代码，同步维护 `godot-native/tests/headless_smoke_test.gd` 覆盖新增核心逻辑。
3. 完成后必须运行：
   ```bash
   bash .agents/skills/godot-qa-visual-critic/scripts/verify_godot.sh
   ```
4. 若新增了 3D 节点、材质或 UI 面板，交接给 `godot-qa-visual-critic` 进行截图视觉自审。

## 验收标准

- `verify_godot.sh` 退出码为 `0`，无 `SCRIPT ERROR` / `Parse Error` / `Failed to load resource`。
- 仿真层在无头 `SceneTree` 下可独立实例化、步进、推进代际与输出 `build_epiphany()`，不出现 `NaN` 或 `Inf`。
