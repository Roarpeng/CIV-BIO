# 《SPECULUM · 镜像世界》Steamworks 商店页与合规发行套件

> 可直接复制粘贴至 Steamworks 后台。目标定价：**国区 ¥52 / 美区 $14.99**（首发 -15%）。

---

## 1. Steam 短简介（Short Description · < 300 字符）

### English (241 chars)
> You thought you were building a civilization. A ruthless mirror watches every shortcut, monopoly, and act of performative kindness. Built on our custom CIV-LM causal Transformer across 5 generations — face the boomerang of your own choices.

### 简体中文（106 字）
> 你以为你在造世界，其实后台那面毒舌镜子一直在记录你的每一次捷径、垄断和伪善。基于自研 CIV-LM 因果注意力引擎与五代同姓血脉系统——亲手种下今天的选择，五代后站在法庭上接住自己的回旋镖。

---

## 2. Steam 详细介绍（About This Game · Steam BBCode 格式）

```bbcode
[h2]你以为你在造世界，直到第 5 代子孙把你当年的原话拍在你脸上。[/h2]

[b]《SPECULUM · 镜像世界》[/b] 是一款 3D 体素文明心理审判独立游戏。没有冗长的说明书，没有枯燥的纯聊天框——你可以直接打字发令、点建筑救人或镇压、捏爆活体事件种子，看着一座浮空岛在你面前实时异变。

[h2]核心卖点[/h2]
[list]
[*] [b]自研微型文明因果 Transformer（CIV-LM）[/b]：纯本地运行（推理 < 1ms，零联网零 API 费），用真实的因果多头自注意力算出「今天这场灾难，究竟有多少 % 归因于你第 1 代干的那件小事」。
[*] [b]非线性突变与反扑（缺 A → 养 B ⚡ 突变 D ↩ 反扑 A′）[/b]：删掉硅片、造纸术、化石燃料或化学抗生素，文明绝不会乖乖走直线——替代路径在生长中途可能随机跨轴突变出未知怪物 D，最后绕路把你亲手封杀的 A′ 重新找回来！
[*] [b]6 态活体事件种子生态[/b]：每个微小的选择都是一颗活体种子。它们会抽芽、开花结果、因被忽视而永久化石化，也会在高压与伪善下腐败并沿邻接网络传染。随时点击培养皿：[b]亲自引爆 / 浇灌救活 / 隔离止损[/b]。
[*] [b]双模式无缝切换[/b]：默认 [b]3 秒上手的 3D 体验者主舞台[/b]（拍抉择牌 + 捏种子 + 自由大白话口令），右上角一键切入 [b]4 透镜上帝后台[/b]（全屏因果星盘 / 41 基因星盘矩阵 / 实时物理代偿仪 / 五代法庭）。
[*] [b]病毒级传播终局仪式[/b]：12 个毒舌 EX/UR/SSR 结局成就 + 6 维心理侧写雷达 + 呈堂证供时间轴 + 一键导出 [b]1080×1440 高清 PNG《判决书》海报[/b] + [b]SPECULUM1: 挑战码[/b]。
[*] [b]完全离线可玩 + 可选免费「本地 AI 导演 DLC」[/b]：游戏本体仅 ~120MB，内置自研 CIV-LM 离线引擎即开即玩；Steam 桌面版另提供可选免费 DLC（基于 [b]llama-server + MiniCPM5-1B/2B GGUF[/b]，纯本地运行、零联网、零 API 费），进阶玩家亦可在设置中一键接入 Ollama 或个人 API Key。
[/list]
```

---

## 3. Steam 强制 AI 生成内容披露声明（Pre-Submitted AI Disclosure）

> Steamworks 后台 **Content Survey → AI-Generated Content** 可直接复制以下合规英文声明：

- **Pre-Generated Content**: Key store promotional art and 13 Wonder illustration backdrops were created with AI-assisted image generation during development and reviewed/curated by the developer.
- **Live-Generated Content**: The game runs a custom, deterministic/seeded local micro-Transformer (**CIV-LM**, zero external network calls) for causal event modeling and attention attribution. Optionally, players may install a free Local Neural Director DLC bundling `llama-server` (`llama.cpp`) with quantized **OpenBMB MiniCPM** GGUF models (e.g., MiniCPM5-1B / 2B, *Built with 面壁MiniCPM*, commercial registration submitted to OpenBMB) or configure their own local **Ollama** / personal API endpoint in Settings for extra narrative flavor. All inference runs locally on the player's machine; no developer server is required, no user data is collected, and built-in offline text ensures 100% playability without any external LLM.

### 第三方开源模型致谢（Credits / Attribution）
- **Built with 面壁MiniCPM** — Optional Local Neural Director DLC (Apache-2.0 / MiniCPM Commercial License; commercial use registration filed with OpenBMB / ModelBest).

---

## 4. 系统配置要求

| 项目 | 最低配置 | 推荐配置 |
|---|---|---|
| 操作系统 | Windows 10 (64-bit) / macOS 12 / Ubuntu 20.04 | Windows 11 / macOS 14 |
| 处理器 | Dual-core 2.0 GHz | Quad-core 3.0 GHz |
| 内存 | 4 GB RAM | 8 GB RAM |
| 显卡 | 支持 WebGL 2.0 的核显 | GTX 1050 / Apple M1 及以上 |
| 存储空间 | 500 MB 可用空间 | 1 GB 可用空间 |

---

## 5. Steam 新品节 14 天冲 15,000 愿望单实操清单

1. **构建并上传正式包 & Demo 包**：
   - 正式包：`npm run build:steam && npx electron-builder --win --linux` → 用 `steamcmd +run_app_build steam/app_build.vdf` 上传；
   - Demo 包：`npm run build:demo`（自动开启 `STEAM NEXT FEST DEMO` 愿望单引导并限制为前 2 剧本 + 前 3 范式）。
2. **前 3 天（主播种子期）**：向 30 位策略/叙事/模拟类 B 站 & Twitch 中小主播私信送 Key + 一条「挑战码 `SPECULUM1:`」，主打 **“测测你是哪种毒舌结局”**。
3. **第 4–7 天（短视频切片期）**：连发 4 条 15 秒竖屏高反差切片——*「输入一句“烧掉造纸厂”，3D 暖陶村落 0.4ms 黑化成铁幕堡垒」*。
4. **第 8–14 天（愿望单收割期）**：在社区置顶玩家晒出的 1080×1440《判决书》海报，开启「谁先打出 EX 隐藏结局」悬赏。
