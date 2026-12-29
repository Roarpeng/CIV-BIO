---
name: godot-3d-art-pipeline
description: >-
  Builds stylized Low-Poly miniature diorama 3D assets (.glb), cinematic Godot 4.3 shaders,
  mimetic UI icons, and Steam capsule art for CIV-BIO. Use when replacing programmer
  primitives in World3DView.gd, scripting Blender MCP models, authoring .gdshader files,
  or generating UI/key art assets.
---

# 3D 微缩美术与 Shader 技术美术（godot-3d-art-pipeline）

负责把 `World3DView.gd` 从“程序员白模”升级为对标 *Dorfromantik / 纪念碑谷 / 冰汽时代微缩沙盘* 的 Steam 商业级风格化微缩雕塑视觉。

## 视觉锚点（对齐 `DESIGN.md`）

- **主基调**：黑曜石深空寒夜 `#080C16` × 暖橙窑火 `#F97316` / 古铜金 `#D9B166` × 荧光青绿突变 `#34D399` / `#5EEAD4` × 紫金突变电弧 `#C084FC`。
- **关键反差**：玩家第一眼必须同时读出「冷冽暴雪」与「碗口暖光」，第 3–5 代要强烈呈现「厚壁压抑封闭」与「发光叶膜透星」的材质对比。
- **材质拟态**：5 套 UI 拟态主题（`default` / `no-glass` / `no-rubber` / `biolum` / `purity`）与剧本世界观同步联动。

## 可用工具链（榨干本机与扩展）

1. **Blender MCP 脚本化批量建模（首选）**：
   - 使用 `cad_cad` MCP 的 `blender_mcp_execute` 与 `blender_studio_render`（遵循 `gemcad-opensource` 约束）。
   - 用统一比例尺（1 格 = `1.0m × 1.0m`、`+Y` 朝上导出 `.glb`）脚本化生成：厚壁陶拱、红陶火窑、天窗连廊、隔离高墙、生石灰地面、发光叶膜穹顶、玻璃硅片高塔、松树/雪岩/冰河模块与低模居民骨架。
2. **Godot 4.3 Compatibility 电影级 Shader**：
   - 仅使用 **GL Compatibility (`gl_compatibility`) 兼容** 的 Shader 语法，确保集显与 Steam Deck 流畅 60fps。
   - 重点制作：`warm_cold_snow.gdshader`（迎光冷蓝/背光深靛 + 窑火半径暖光渗透）、`kintsugi_glow.gdshader`（金缮裂纹呼吸发光）、`bio_leaf_dome.gdshader`（半透明脉动叶膜透星光）、`rot_spore.gdshader`（低饱和腐败孢子脉动）。
3. **2D 头图与图标生成**：
   - 调用 `image-generator` (Nano Banana) 生成 Steam 胶囊头图、结局印章纹章与质感贴图；必要时借助 `minimalist-ui` / `industrial-brutalist-ui` 设计规范与 `stitch` 产出拟态 HUD 稿。
4. **Tripo 3D 英雄奇观雕塑（已安装）**：如需高精度英雄奇观建筑或标志性雕像，可激活 `tripo-3d` 技能（须先读取其 `SKILL.md` 并经用户确认积分消耗），生成后经 Blender 统一比例尺、减面烘焙并导出 `.glb`。

## 执行步骤

1. 检查目标资产的格网占地、LOD 面数预算（建筑单件建议 `400–2,500` 三角面，居民 `< 800` 三角面，松树/雪块支持 `MultiMeshInstance3D`）。
2. 在 Blender 中生成并导出 `.glb` 至 `godot-native/assets/models/<category>/`，导出前先用 `blender_studio_render` 渲染多角度图并用 `read_file` 审图。
3. 在 Godot 中接入 `.glb` 与 Shader，注意避免每帧复制 `ShaderMaterial`（共享材质或使用 `instance uniform`）。
4. 运行 `bash .agents/skills/godot-qa-visual-critic/scripts/verify_godot.sh` 并交由 `godot-qa-visual-critic` 截图验收。

## 验收标准

- 所有 `.glb` 比例尺、朝向、底部锚点（`y = 0` 贴地）严格一致，无穿模悬空。
- 所有 Shader 在 GL Compatibility 下零编译警告，明暗对比清晰、轮廓可读性高。
- 终局 **Speculum Climax** 必须具备冷暖强色温撕裂（0 号地球冷白玻璃钢现代都市 + 航空警示灯 vs 玩家暖橙窑火/青绿发光叶膜 + 高空银河星穹），以及通天古铜金 3D 镜像光幕与同坐标一刀切可读性。
