---
name: godot-qa-visual-critic
description: >-
  Runs headless Godot 4.3 verification, GDScript parse checks, deterministic smoke tests,
  and screenshot visual audits (--audit-shots + read_file) for CIV-BIO. Use after any
  change to godot-native/ scripts, scenes, models, shaders, or UI before declaring work done.
---

# 自动化 QA、无头单测与视觉自审官（godot-qa-visual-critic）

负责守住交付质量门禁：没有经过真实 Godot 4.3 校验与截图亲眼审查的改动，一律不得视为完成。

## 一键校验脚本

运行随本 Skill 附带的验证脚本：

```bash
bash .agents/skills/godot-qa-visual-critic/scripts/verify_godot.sh
```

脚本会执行两项检查：
1. **无头确定性烟雾测试**：运行 `godot-native/tests/headless_smoke_test.gd`，校验 `SettlementEngine` 核心初始化、步进仿真、`apply_tool`、`create_earth0_showcase()` 以及 `LocalMiniCpmClient` / `ToolIconFactory` 脚本加载。
2. **主场景解析检查**：运行 `--headless --path godot-native --quit`，精准拦截 `SCRIPT ERROR`、`Parse Error`、`Failed to load resource` 与异常退出码（自动忽略 Godot 4.3 Dummy Renderer 在无显卡环境下已知的 `mesh_get_surface_count` 噪声）。

## 视觉自审流程（涉及 3D/Shader/UI 改动时必做）

1. 使用 `--audit-shots=<输出目录>`（若当前显示环境支持 X11/Vulkan/OpenGL）生成多角度与多代际截图。
2. 用 `read_file` 逐张打开截图，按以下清单严苛打分：
   - **轮廓与构图**：寒冬河谷与聚落核心是否在首帧 3 秒内抓眼，是否像商业微缩沙盘而非白模？
   - **光影与可读性**：火窑暖光范围、隔离墙阻挡关系、居民携带道具与气泡是否清晰不重叠？
   - **UI 层级**：中文 CJK 字体是否清晰无缺字/溢出，底部建造栏与顶部指标是否遮挡核心操作区？
   - **穿模与悬空**：建筑底座、松树、居民脚底是否严丝合缝贴合地面？
3. 若发现问题，按「严重阻断 / 视觉瑕疵 / 优化建议」精确回单给 `godot-core-engineer` 或 `godot-3d-art-pipeline`。

## 批量并发审查

当多剧本或多模块同时推进时，可用 `run_workflow` 并行跑无头测试与资源审查脚本，再汇总缺陷清单。

## 验收标准

- `verify_godot.sh` 退出码为 `0` 且输出 `[ALL PASS]`。
- 视觉改动附带实拍截图核验结论，严禁未看图就宣称“已修复/很好看”。
- 涉及终局改动时，须额外逐张审核 **Speculum Climax 三联图**：贴地抬头看天（`04_gen5_sky_lookup.png`）、双城对峙（`05_gen5_speculum_dual.png`）、同坐标光幕一刀切（`06_gen5_speculum_wipe.png`）。
