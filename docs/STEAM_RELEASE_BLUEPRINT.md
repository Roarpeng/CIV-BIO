# 《SPECULUM · 镜像世界》Steam 商业化发行蓝图（目标流水 ¥1,000,000+）

> 一款让主播直播切片爆火、让玩家打完忍不住发朋友圈晒《判决书》的 3D 文明心理审判独立游戏。

## 一、定价与销量数学模型（达成 ¥100W）

| 区域 | 建议定价 | 首发折扣 (-15%) | 扣除 Steam 30% 分成净额 | 目标销量权重 |
|---|---:|---:|---:|---:|
| 国区 (CNY) | **¥52** | ¥44.2 | ~¥31 | 65%（约 2.1 万份） |
| 美区 (USD) | **$14.99** | $12.74 | ~$8.9 | 25%（约 5,500 份） |
| 日/欧/台区 | 区域适配价 | -15% | ~¥42 | 10%（约 2,500 份） |

**核心破圈杠杆**：不靠买量砸广告，靠 **3 个天然病毒切片**：
1. **实时毒舌拆穿**：主播在 E2 犹豫 1.2s 决定“牺牲老匠人”时，镜子当场弹窗读秒扒皮；
2. **1080×1440 高清 PNG《判决书》海报**：每局自带实时 3D 孤岛截图 + 结局金章 + 6 维心理雷达 + 呈堂证供，小红书/B站/X 一键晒图；
3. **创意工坊挑战码（`SPECULUM1:...`）**：主播自建地狱世界码丢给观众挑战同一种子，复玩率直接翻倍。

## 二、Steamworks 原生 12 项成就映射（已接入 `src/services/steamBridge.ts`）

- `ACH_SPECULUM_CARBON_RETIRE`（EX）：《碳基光荣退休证》
- `ACH_SPECULUM_SMILE_BOOTCAMP`（UR）：《微笑优化班优秀毕业生》
- `ACH_SPECULUM_CLOCK_996`（UR）：《996 毫秒打卡永动机》
- `ACH_SPECULUM_BLIND_EMPEROR`（SSR）：《盲人摸象千古一帝》
- `ACH_SPECULUM_STONE_NUKE`（SSR）：《石器核平 · 闭嘴盛世》
- `ACH_SPECULUM_ACID_FISH`（SSR）：《地球之癌 · 耐酸铁甲鱼纪元》
- `ACH_SPECULUM_SKY_SAINT`（SSR）：《高空圣母 · 落地包工头》
- `ACH_SPECULUM_SOFT_HEART`（UR）：《嘴硬心软 · 偷塞糖果的凡人》
- `ACH_SPECULUM_CHOKEHOLD`（SSR）：《黑心寡头 · 卡脖子大师》
- `ACH_SPECULUM_CHAOS_TROLL`（SSR）：《极品乐子人 · 文明粉碎机》
- `ACH_SPECULUM_ASLEEP_PREP`（UR）：《上帝在准备区睡着了》
- `ACH_SPECULUM_NEG_CAP`（EX）：《负能力奇迹 · 走钢丝幸存者》

## 三、桌面单机打包路径（Web → Steam `.exe` / `.app`）

1. 执行 `npm run build` 产出离线零依赖静态包 `dist/`（已移除任何运行时必需的后端密钥依赖）。
2. 使用 **Electron + `steamworks.js`** 或 **Tauri v2** 将 `dist/` 打包为 Windows / macOS 桌面应用。
3. 在 preload 脚本注入 `window.steamBridge = { unlockAchievement, writeCloudFile, readCloudFile }`，前端无需改动一行代码即可自动切换为原生 Steam 成就与 Steam Cloud 云存档。

## 四、Steam 商店页推荐标签与 60s 预告片节拍

- **核心标签**：`殖民模拟`、`策略`、`心理恐怖（讽刺）`、`选择取向`、`上帝模拟`、`重玩价值`、`体素`、`独立`。
- **预告片分镜**：
  - `00–10s`：0 号地球量子花园 → 一刀拔掉「玻璃」→ 瞬间坍缩为黑青铜暗室（强视觉反差）；
  - `10–25s`：敲下陨石留下伤疤 → 点开建筑「暗中扶一把」→ 3D 岛屿长出金缮脉络与因果连线；
  - `25–42s`：Reigns 请愿牌连环左右甩盖章 + 毒舌镜中审判官读秒扒皮；
  - `42–55s`：法槌敲响 → 弹出 SSR《高空圣母 · 落地包工头》+ 1080×1440 判决书海报；
  - `55–60s`：黑底金字——**「你以为你在造世界。」**
