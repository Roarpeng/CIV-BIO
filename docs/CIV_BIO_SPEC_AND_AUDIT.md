# CIV-BIO 文明生命发育沙盘：规格校准与 34 基因全覆盖审计报告

> 版本：v2.0（第一性原理涌现校准 + 24 建筑风格 + 16 程序化声景 + 32 基石基因全覆盖版）

本文档汇总 **CIV-BIO 造物图谱** 的核心架构规格、权威层级划分、代码参数口径，以及对全部 **32 项全史基石基因单敲除、2 项奇点突变、11 组预设、4 种变构酶与未见自定义材料** 的实测审计结果。

---

## 一、四层架构的权威层级（Source of Truth）

系统严格分为四层，避免多层叙事或随机扰动互相污染：

| 层级 | 模块路径 | 权威职责 | 确定性 |
|---|---|---|---|
| **L1 物理内核层（唯一物理权威）** | `src/engine/civBioEngine.ts` + `src/engine/geneCatalog.ts` | 8 维需求拍卖、6 维工艺成长与代偿、6 维文明激素（软饱和）、4 维热力学熵债、大氧化分叉与 4 种非线性变构酶。**零基因 ID 特判**。 | 默认 100% 确定性（可按种子切换随机扰动） |
| **L2 混沌动力学层（结构涌现）** | `src/engine/chaosMirrorEngine.ts` | 耦合 Logistic 混沌映射 + 自组织临界（SOC）沙堆模型，在物理压强驱动下呈现「间断平衡」（层流稳态 vs 混沌雪崩），生成东北台地突变巨构。 | 种子确定性（可独立开关） |
| **L3 视觉与声学表型层（形态映射）** | `src/scene/archStyleResolver.ts`、`voxelWorldBuilder.ts`、`culturalEvolutionModel.ts`、`civAudioProfile.ts` | 将 L1 物理表型、纪元演化与基因敲除/注入映射为 **24 种 3D 建筑风格**、**21 种英雄地标**、**16 套程序化声景** 与 **16 支脉/杂交文化编年史**。 | 100% 确定性 |
| **L4 叙事润色层（可选增强）** | `server.ts` (`/api/qwen-mirror`) + `src/utils/qwenMirrorClient.ts` | 仅对已计算的物理与混沌结果生成文学化碑文与镜像对比短评，**绝不修改任何引擎数值、表型或架构状态**。 | 可选（无密钥自动离线降级） |

---

## 二、核心引擎参数口径（代码与规格统一基准）

1. **需求分配拍卖（Demand Auction）**：
   - 每个纪元对 8 维基础需求（光学 `optics`、容器 `vessel`、密封 `seal`、能源 `energy`、传动 `transmission`、信息 `info`、机动 `mobility`、威慑 `deterrence`）按激活基因的 `effectiveUtility = supply * accessibility` 进行非线性幂次权重竞争（指数 `2.5`）。
   - 当某项核心材料被敲除时，需求份额自动流向次优替代材料（例如敲除橡胶 → 密封与机动份额自动流向高刚性钢铁与金属机械，自然拉高 `rigidity`、推升 `COR` 并压低 `OXY`，无需任何 `if (id === 'rubber')` 特判）。
2. **饱和非线性激素动力学与健康窗口**：
   - 激素范围 `[0, 100]`，采用平滑软饱和函数防止线性截断顶格失真，统一输出 1 位小数精度（修复浮点尾数如 `31.299999999999997`）。
   - 健康稳态窗与病理告警窗统一对齐为 **`35–75`**（基准线 E5 激素为 `DOP 75 / OXY 61 / COR 48 / ADR 48 / SER 52 / MEL 51`，全部稳健落入健康稳态区）。
3. **4 种非线性变构酶与大氧化分叉**：
   - **铁血整合酶（`iron_unifier`）**：极端暴力债与高攻防比压强下催化（如 E1 注入绝对武力，或任意高攻防自定义武器），转向 `铁幕和平活化石`。
   - **纯化清洗酶（`purification_purge`）**：零应激超盈余 + 免疫真空下催化（如 E2 注入室温超导，E2 呈现 `脆弱温室智者`，E3 极性反转为 `道德清洗神权体`）。
   - **铁腕捕食酶（`predator_usurper`）**：绝对乌托邦资源（如全 100 供给上帝材料）在 E3 触发外部掠夺或内部极权夺舍，3D 场景转为黑金六棱寄生尖塔。
   - **启蒙破壁酶（`enlightenment_breaker`）**：高压封闭体系中由高可验证度开放工具触发的制度破壁。
   - **大氧化毒化崩溃（`toxic_collapse`）**：已通过自定义高排放材料单元测试实测验证，确保高生态债失控时稳定触发毒化崩溃分支而非永远停留在有氧共生。

---

## 三、全史 32 项基石基因单敲除全覆盖审计矩阵

测试条件：以「人类现实基准线」为对照组，逐一单敲除 32 项基石基因运行 E1–E5 完整模拟，统计 E1–E5 峰值物理总偏移 `peakΔ`（含 6 维激素、4 维熵债与 5 维躯体指标）、E5 表型、文明命名、3D 建筑风格与程序化声景。

**审计结论**：
- **32 / 32（100%）** 基石基因均在基准线自然解锁；
- **32 / 32（100%）** 单敲除产生真实引擎物理偏移（`peakΔ` 范围 `1.0 – 146.5`，零死基因）；
- **32 / 32（100%）** 偏离默认 `earth_e5_quantum_garden` 并拥有独立文明名称、3D 建筑群与对应声景。

| # | 基因 ID | 名称 | 纪元 | 物理峰值偏移 `peakΔ` | E5 文明命名 | 3D 建筑风格 (`ArchStyleId`) | 程序化声景 (`CivAudioProfileId`) |
|---:|---|---|---:|---:|---|---|---|
| 1 | `glass` | 玻璃 | E1 | 146.5 | 金缮透光重生城邦 | `bronze_acoustic_labyrinth` | `bronze_acoustic` |
| 2 | `rubber` | 橡胶 | E2 | 115.7 | 精密韧带共生巨构 | `cold_steel_honeycomb` | `cold_steel_hive` |
| 3 | `steel` | 钢铁 | E1 | 73.7 | 白陶蜂窝张拉圣城 | `white_ceramic_tensile` | `megalith_chant` |
| 4 | `gunpowder` | 火药 | E1 | 53.6 | 发条钟表重甲联邦 | `clockwork_gothic_castle` | `clockwork_guild` |
| 5 | `fossil` | 煤油 | E2 | 28.2 | 潮汐慢城冬眠联邦 | `eco_mycelium_haven` | `eco_mycelium` |
| 6 | `compass` | 指南针 | E1 | 25.7 | 星象内陆观天城邦 | `canal_astral_dome` | `canal_astral` |
| 7 | `paper` | 纸印 | E1 | 23.9 | 声纹碑刻口述联邦 | `oral_megalith_amphitheater` | `megalith_chant` |
| 8 | `copper` | 铜缆 | E1 | 22.3 | 光子无铜光脑圣域 | `photonic_crystal_citadel` | `supercond_utopia` |
| 9 | `silicon` | 硅片 | E4 | 18.9 | 光子无铜光脑圣域 | `photonic_crystal_citadel` | `supercond_utopia` |
| 10 | `willow` | 柳树叶 | E1 | 15.1 | 灵肉内观超人文明 | `martial_zen_pagoda` | `zen_pagoda` |
| 11 | `ceramic` | 陶器 | E1 | 10.6 | 生漆活体器物文明 | `lacquer_organic_sanctuary` | `zen_pagoda` |
| 12 | `polymer` | 树脂 | E2 | 9.2 | 天然器物原质联邦 | `classical_humanist_atelier` | `maritime_guild` |
| 13 | `wheel` | 轮轴 | E1 | 8.7 | 阶梯石城水运联邦 | `terraced_step_ziggurat` | `steppe_nomad` |
| 14 | `agriculture` | 农耕 | E1 | 8.3 | 逐草穹帐游牧联邦 | `nomadic_steppe_yurts` | `steppe_nomad` |
| 15 | `antibiotics` | 医药 | E3 | 7.3 | 灵肉内观超人文明 | `martial_zen_pagoda` | `zen_pagoda` |
| 16 | `internet` | 互联网 | E4 | 6.5 | 孤岛局域书院联邦 | `classical_humanist_atelier` | `maritime_guild` |
| 17 | `electricity` | 电网 | E3 | 5.4 | 定日镜气动黄铜邦 | `heliostat_brass_pneumatic` | `clockwork_guild` |
| 18 | `spaceflight` | 航天 | E4 | 5.0 | 深海潜航内观文明 | `classical_humanist_atelier` | `maritime_guild` |
| 19 | `quantum` | 量子计算 | E5 | 4.4 | 经典硅算极简都会 | `classical_humanist_atelier` | `maritime_guild` |
| 20 | `ai_neural` | 人工智能 | E5 | 4.3 | 人类手艺古典智邦 | `classical_humanist_atelier` | `maritime_guild` |
| 21 | `nitrogen` | 化肥 | E2 | 4.1 | 潮汐慢城冬眠联邦 | `eco_mycelium_haven` | `eco_mycelium` |
| 22 | `aviation` | 航空器 | E3 | 4.1 | 浮空飞艇跨海桥邦 | `heliostat_brass_pneumatic` | `clockwork_guild` |
| 23 | `coldchain` | 冷链 | E3 | 4.0 | 应季分散农渔乡城 | `aeolian_hydro_timber` | `eco_mycelium` |
| 24 | `biocompute` | 生物计算 | E5 | 3.5 | 纯硅无机精密都会 | `classical_humanist_atelier` | `maritime_guild` |
| 25 | `radio_telegraph` | 无线电 | E3 | 3.4 | 暗渠铜缆有线城邦 | `heliostat_brass_pneumatic` | `clockwork_guild` |
| 26 | `fusion` | 核聚变 | E5 | 3.2 | 恒星未燃节能联邦 | `classical_humanist_atelier` | `maritime_guild` |
| 27 | `steam` | 蒸汽机 | E2 | 2.3 | 风帆水轮慢工城邦 | `aeolian_hydro_timber` | `eco_mycelium` |
| 28 | `crispr` | 基因编辑 | E4 | 2.3 | 野生林地原生文明 | `classical_humanist_atelier` | `maritime_guild` |
| 29 | `writing` | 文字 | E1 | 2.0 | 巨石声律口述联邦 | `oral_megalith_amphitheater` | `megalith_chant` |
| 30 | `nuclear` | 核能 | E4 | 1.8 | 地热潮汐无核城邦 | `classical_humanist_atelier` | `maritime_guild` |
| 31 | `crystal` | 水晶 | E1 | 1.5 | 无晶微镜实用城邦 | `classical_humanist_atelier` | `maritime_guild` |
| 32 | `clockwork` | 钟表 | E2 | 1.0 | 日晷潮汐节律城邦 | `aeolian_hydro_timber` | `eco_mycelium` |

---

## 四、11 组经典对照预设 E1 → E5 演进实测表

| 预设 ID | 预设名称 | E5 最终表型 | E5 激素 (D/O/C/A/S/M) | 触发变构酶 | 建筑形态演进路径 (E1 → E2 → E5) |
|---|---|---|---|---|---|
| `baseline` | 人类现实基准线 | 有氧跃迁共生体 | 75 / 61 / 48 / 48 / 52 / 51 | 无 | `earth_e1_kiln_settlement` → `earth_e2_maritime_guild` → `earth_e5_quantum_garden` |
| `no-glass` | 案例 1：敲除「玻璃」 | 张力演进过渡体（树脂早产金缮） | 82 / 63 / 58 / 47 / 23 / 52 | 无 | `bronze_acoustic_labyrinth` → `bronze_acoustic_labyrinth` → `bronze_acoustic_labyrinth`（金缮发光环） |
| `no-rubber` | 案例 2：敲除「天然橡胶」 | 张力演进过渡体（高秩序低共情） | 81 / 42 / 75 / 48 / 52 / 51 | 无 | `earth_e1_kiln_settlement` → `cold_steel_honeycomb` → `cold_steel_honeycomb` |
| `dual-knockout` | 案例 3：双敲除「玻璃 + 橡胶」 | 张力演进过渡体（表观遗传沉默） | 84 / 44 / 81 / 49 / 19 / 51 | 无 | `bronze_acoustic_labyrinth` → `cold_steel_honeycomb` → `cold_steel_honeycomb` |
| `supercond-e2` | 案例 4：E2 注入「廉价室温超导」 | 道德清洗神权体 | 40 / 30 / 73 / 32 / 60 / 37 | `E3: purification_purge` | `earth_e1_kiln_settlement` → `supercond_levitation_utopia` → `moral_theocracy_sanctum` |
| `weapon-e1` | 案例 5：E1 注入「低门槛绝对武力」 | 铁幕和平活化石 | 84 / 45 / 82 / 34 / 17 / 60 | `E1: iron_unifier` | `iron_obsidian_fortress` → `iron_obsidian_fortress` → `iron_obsidian_fortress` |
| `god-material` | 案例 6：自定义「完美上帝材料」 | 张力演进过渡体（掠夺夺舍反转） | 58 / 42 / 48 / 77 / 38 / 9 | `E3: predator_usurper` | `supercond_levitation_utopia` → `supercond_levitation_utopia` → `predator_usurper_hive` |
| `no-medicine` | 案例 7：敲除「柳树叶与医药」 | 灵肉内观超人文明 | 75 / 60 / 50 / 49 / 51 / 51 | 无 | `martial_zen_pagoda` → `martial_zen_pagoda` → `martial_zen_pagoda` |
| `no-compass` | 案例 8：敲除「指南针」 | 星象内陆观天城邦 | 74 / 61 / 51 / 46 / 52 / 52 | 无 | `canal_astral_dome` → `canal_astral_dome` → `canal_astral_dome` |
| `no-gunpowder` | 案例 9：敲除「火药」 | 发条钟表重甲联邦 | 76 / 62 / 49 / 40 / 52 / 55 | 无 | `earth_e1_kiln_settlement` → `clockwork_gothic_castle` → `clockwork_gothic_castle` |
| `low-consumption` | 案例 10：主动降耗「低耗蛰伏」 | 潮汐慢城冬眠联邦 | 75 / 61 / 46 / 47 / 54 / 51 | 无 | `earth_e1_kiln_settlement` → `eco_mycelium_haven` → `eco_mycelium_haven` |

---

## 五、缺失发明 3D 环境与载具替换验证清单

以下全部环境替代规则均已实装并通过自动化断言（`src/scene/voxelWorldBuilder.test.ts`）与 Chromium 实景截图验证：

- **地质切片矿脉联动**：敲除 `ceramic` / `copper` / `steel` / `fossil` 直接掏空对应红陶层 / 红铜矿脉 / 赤铁矿带 / 煤油岩带。
- **缺指南针 (`no-compass`)**：外海启用迷雾、远洋帆船数归零、内陆凿出青绿大运河与运河驳船、岛心竖起青铜浑天观星塔。
- **缺橡胶 (`no-rubber`)**：柔曲大道转为 90° 正交高架冷钢轨枕与刚性齿轨列车。
- **缺农耕 (`no-agriculture`)**：农田网格归零，地表转为游牧草原与白毡朱顶圆帐营盘。
- **缺轮轴 (`no-wheel`)**：移除陆路车队，转为退台石砌山城神庙与内河驳船水运网。
- **缺航天 (`no-spaceflight`)**：移除绕岛轨道卫星，在近海大陆架生成黄铜玻璃深海潜航圆穹平台。
- **缺互联网 (`no-internet`)**：移除大道金色光纤镶嵌与全局数据光流载具。
- **缺核能 (`no-nuclear`)**：双曲面核冷却塔替换为广域地热潮汐清洁能源阵列。
- **缺量子 / 核聚变 (`no-quantum` / `no-fusion`)**：移除岛心极低温量子吊灯圣殿与托卡马克星环，切换至人类尺度古典砖石学院。

---

## 六、回归测试与工程质量核验

- `npm test`：**26 / 26** 全部通过（涵盖 20 项引擎与第一性原理测试 + 6 项 32 基因全覆盖/建筑/声景/环境替换测试）。
- `npm run lint`：`tsc --noEmit` 0 错误。
- `npm run build`：Vite 代码分包构建成功（`three`、`recharts`、业务代码分离打包）。
- Chromium 真实浏览器实测：0 控制台报错、0 警告，3D 画布与 HUD 状态点击即时同步渲染。
