---
name: steam-release-growth
description: >-
  Manages Steam commercialization, GodotSteam integration, SteamPipe .vdf packaging,
  store page copy, 60s trailer storyboards, streamer viral clips, and seed challenge
  codes toward CIV-BIO's ¥1,000,000 revenue goal. Use when preparing demos, Next Fest
  builds, Steam achievements/cloud saves, marketing assets, or release checklists.
---

# Steam 商业化、预告片与发行增长官（steam-release-growth）

以 **Phase 1：¥100 万人民币流水（~2.5–3 万份，定价 ¥48–58 / `$14.99`）** 为北极星指标，负责把好游戏转化为高点击率、高转化率与强传播性的 Steam 爆款商品。

## 既有资产与参考

- [docs/STEAM_RELEASE_BLUEPRINT.md](../../../docs/STEAM_RELEASE_BLUEPRINT.md)（定价模型、12 项成就 ID、60s 预告片节拍）
- `steam/`（`app_build.vdf`、`depot_win64.vdf`、`depot_linux64.vdf`、`depot_dlc_local_ai_*.vdf`、`steam_appid.txt`）
- `godot-native/README_GODOT.md`（GodotSteam GDExtension 与 Windows/Linux 导出指引）

## 核心爆款破圈三件套

1. **实时“毒舌照妖镜”切片**：玩家/主播对 AI 居民下达奇葩口令、犹豫牺牲或砌墙隔离时，系统当场反问记账，天然适配 B站/小红书/抖音/Twitch 短视频切片。
2. **1080×1440 高清 PNG《镜像判决书》海报**：每局结束自动合成为高美学可晒图海报（含 3D 双岛对照图 + 结局金章 + 6 维心理雷达 + 呈堂证供 + 种子码）。
3. **种子挑战码（`SPECULUM1:...`）**：支持主播把自己的地狱开局/奇葩基因组合一键分享给观众同种挑战。

## 工具链与执行步骤

1. **商店页与视觉物料**：
   - 配合 `godot-3d-art-pipeline`（`image-generator` Nano Banana + 实机高光截图）打磨 Steam 商店页胶囊图与 5 张核心差异化截图。
   - 用 `search_web` 调研同类 Steam 独立策略/叙事游戏（如 *Frostpunk*、*Dorfromantik*、*Reigns*、*AI Roguelite*）的最新标签权重、定价与玩家差评痛点（特别关注“本地 AI 显存/中文质量/闪退”差评防范）。
2. **预告片与切片脚本**：
   - 可调用 `remotion` 技能编排字幕节奏与片尾标题卡，配合实机录屏剪出 60s 预告片（前 10 秒强视觉反差，末尾黑底金字：「你以为你在造世界。」）。
3. **原生 Steamworks 与 Depot 打包检查**：
   - 对齐 `GodotSteam` 成就 ID（`ACH_SPECULUM_*`）、Auto-Cloud 存档路径（`user://`）、Windows/Linux 导出包与 `steam/*.vdf` 配置。
   - 核查 Steam 商店页 **AI 内容披露** 与 **`Built with 面壁MiniCPM`** 署名完整。

## 验收标准

- 每个里程碑（新品节 Demo / EA 首发）均具备可验证的转化假设、完整打包清单与核心主播传播钩子。
- 定价、折扣与分区域策略符合 ¥100 万流水数学模型，且诚实标明本地 AI 最低/推荐硬件配置以控制退款率。
