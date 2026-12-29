# CIV-BIO · Godot 4.3 游戏工作室架构蓝图与 6 大开发 Agent 体系

> **商业目标（Phase 1）**：Steam ¥1,000,000 人民币流水（约 2.5–3 万份，定价 ¥48–58 / `$14.99`，3–6 个月推出 EA/正式版）
> **产品形态**：双层融合 Roguelite —— 微观 3D 活体聚落生存建造 × 宏观 CIV-BIO 基因代偿/熵债法则 × 本地 AI（MiniCPM5）自由对话与口令改造 × 终局《镜像判决书》

---

## 一、CIV-BIO 底层设计理念四支柱

贯穿本仓库所有代码与叙事的底层母题高度一致，可归结为四根不可妥协的支柱：

| 支柱 | 核心命题 / 物理机制 | 仓库权威锚点 |
| --- | --- | --- |
| **1. 反历史必然论母题** | *“所谓必然，是人类把权宜之计当成永恒边界、把意外清理干净后剩下的窄路；而那个险些被你掐死的意外，才是破局的裂缝。”* | [bowlSkyStoryEngine.ts](file:///home/bosch/Desktop/Tmp/Code/CIV-BIO/src/engine/bowlSkyStoryEngine.ts#L4-L5)、[SettlementEngine.gd](file:///home/bosch/Desktop/Tmp/Code/CIV-BIO/godot-native/scripts/SettlementEngine.gd#L9) |
| **2. 第一性原理文明生物学** | 8 维物质需求拍卖、6 维工艺代偿肥大、6 维文明内分泌激素（软饱和 `35–75` 健康窗）、4 维热力学熵债、4 种非线性变构酶。**零基因 ID 特判硬编码**，一切形态涌现自物理属性。 | [civBioEngine.ts](file:///home/bosch/Desktop/Tmp/Code/CIV-BIO/src/engine/civBioEngine.ts)、[CIV_BIO_SPEC_AND_AUDIT.md](file:///home/bosch/Desktop/Tmp/Code/CIV-BIO/docs/CIV_BIO_SPEC_AND_AUDIT.md) |
| **3. 跨代因果闭环** | 短期求生理性（封窗保温、筑墙挡风、刷石灰除苔）固化为后代铁律；被清理的意外演化为**跨轴突变 `D`**，被禁绝的旧路换皮以**演化反扑 `A′`**杀回，五代同姓传承。 | [livingSeedEngine.ts](file:///home/bosch/Desktop/Tmp/Code/CIV-BIO/src/engine/livingSeedEngine.ts)、[civLmEngine.ts](file:///home/bosch/Desktop/Tmp/Code/CIV-BIO/src/engine/civLmEngine.ts) |
| **4. 终局镜像照妖镜** | 玩家以为自己在“扮演上帝造世界”，终局用 **0 号现实地球双岛对照** + **1080×1440《镜像判决书》** + **种子挑战码** 当场拆穿，制造主播直播切片与社交裂变。 | [STEAM_RELEASE_BLUEPRINT.md](file:///home/bosch/Desktop/Tmp/Code/CIV-BIO/docs/STEAM_RELEASE_BLUEPRINT.md) |

---

## 二、Godot 4.3 四层解耦驱动架构（目标落地蓝图）

```mermaid
flowchart TB
  subgraph L1["L1 宏观法则层 (纯 RefCounted / Resource · 无场景树耦合)"]
    Kernel["CivBioKernel.gd (需求拍卖/激素/熵债/变构酶)"]
    Genes["GeneResource.gd & ScenarioResource.gd"]
    Seq["CivLmSequencer.gd (因果注意力序列与玩家偏好)"]
  end

  subgraph L2["L2 微观活体聚落层 (确定性仿真 · 可无头单测)"]
    Settle["SettlementEngine.gd (14x14+ 网格/温度场/天光/寒潮)"]
    Seeds["CausalSeedTracker.gd (腐败传染/突变 D/反扑 A')"]
    Citizen["CitizenSim.gd (居民 AI/分工/体温/信念记忆)"]
  end

  subgraph L3["L3 本地 AI 神经导演层 (深度卖点 · 有界安全协议)"]
    Sup["LocalAiSupervisor.gd (硬件探测/进程托管/健康监测)"]
    Client["LocalMiniCpmClient.gd (MiniCPM5 llama-server 异步通信)"]
    Trans["DecreeTransducer.gd (自由口令 → JSON Schema → 物理 Delta)"]
  end

  subgraph L4["L4 微缩 3D 渲染与 Steam 商业层"]
    View["World3DView.gd + Blender .glb 资产 + Godot Shaders"]
    HUD["HudController + Mimetic Theme + 判决书导出"]
    Steam["SteamBridge.gd (GodotSteam 成就/云存档/挑战码)"]
  end

  L1 -->|"注入建筑代偿参数与熵债阈值"| L2
  L2 -->|"EventBus 广播因果与危机事件"| L3
  L3 -->|"经 DecreeTransducer 校验的受控 Delta"| L2
  L2 -->|"只读快照与粒子/居民状态"| L4
  L4 -->|"玩家建造/搭话/自由口令"| L2
  L4 -->|"自由口令原文"| L3
```

### 规划中的 `godot-native/` 目录结构

```text
godot-native/
├── project.godot
├── autoload/
│   ├── EventBus.gd                 # 跨层解耦 Signal 中心（禁止下层直调上层 UI）
│   ├── LocalAiSupervisor.gd        # 硬件分级、llama-server 启停与健康探测
│   └── SteamBridge.gd              # GodotSteam 封装（无 SDK 时自动降级）
├── data/
│   ├── genes/                      # GeneResource (.tres) —— 零脚本硬编码参数
│   └── scenarios/                  # 4+1 核心基因剧本 (.tres)
├── scripts/
│   ├── core/
│   │   ├── CivBioKernel.gd         # 从 civBioEngine.ts 移植的第一性原理内核
│   │   ├── CivLmSequencer.gd       # 微型因果注意力序列器（离线/瞬时响应）
│   │   └── CausalSeedTracker.gd    # 种子传染、化石化、突变 D、反扑 A'
│   ├── sim/
│   │   └── SettlementEngine.gd     # 现有 14×14 聚落仿真（已就绪）
│   ├── ai/
│   │   ├── LocalMiniCpmClient.gd   # 现有异步 HTTPRequest 客户端（已就绪）
│   │   └── DecreeTransducer.gd     # 自由口令 → 限定动作枚举 + 有界物理 Delta
│   ├── render/
│   │   ├── World3DView.gd          # 现有 3D 河谷渲染器（逐步替换为 .glb + Shader）
│   │   ├── OrbitCamera3D.gd
│   │   └── VerdictPosterExporter.gd # 1080×1440 高清 PNG《镜像判决书》导出
│   └── ui/
│       ├── MainController.gd
│       └── ToolIconFactory.gd
├── assets/
│   ├── models/                     # Blender MCP 批量产出的风格化 .glb
│   ├── shaders/                    # 暖冷色调映射、体积雪雾、金缮发光、荧光叶膜
│   ├── audio/                      # 程序化声景 / 拟音资源
│   └── ui/                         # Nano Banana 图标、头图、拟态材质贴图
└── tests/
    └── headless_smoke_test.gd      # Godot 4.3 无头确定性烟雾测试（已就绪）
```

### 跨层 `EventBus` Signal 契约表

| 信号名 | 发布方 | 订阅方 | 参数与职责 |
| --- | --- | --- | --- |
| `tile_changed(pos: Vector2i, old_kind: String, new_kind: String)` | `SettlementEngine` | `World3DView`、`CausalSeedTracker` | 增量刷新 3D 建筑网格与因果账本 |
| `mutation_d_unlocked(source: String, trait_id: String)` | `CausalSeedTracker` | `World3DView`、`HudController`、`SteamBridge` | 触发金缮/荧光视觉演出与 Steam 成就 |
| `a_prime_event(stage: String, payload: Dictionary)` | `SettlementEngine` | `LocalMiniCpmClient`、`HudController` | 触发商团诱惑、拔桩与反扑事件 |
| `decree_validated(command_id: String, deltas: Dictionary, narration: String)` | `DecreeTransducer` | `SettlementEngine`、`World3DView` | 仅将校验通过的有界物理 Delta 写入仿真 |
| `ai_backend_state_changed(tier: String, online: bool)` | `LocalAiSupervisor` | `HudController` | 展示本地模型状态（2B / 1B / 离线兜底） |
| `generation_advanced(gen: int, snapshot_summary: Dictionary)` | `SettlementEngine` | `CivBioKernel`、`World3DView`、`SteamBridge` | 同步代际切换、历史快照与云存档 |

### 本地 AI 自由口令安全转译协议（`DecreeTransducer`）

因本项目**深度绑定本地 AI（MiniCPM5）作为核心卖点**，同时绝不能让 2B 模型“胡言乱语直接改崩数值”或剧透未来，所有自由口令必须走三道硬护栏：

1. **JSON Schema 强制约束**：仅允许输出 `action_enum`（如 `adjust_ration`、`build_policy`、`grant_comfort`、`ban_element`、`encourage_experiment`、`custom_cosmetic`）、`target_scope`、`delta`（严格限制在 `[-15, +15]` 区间）及 1 句第一人称反馈。
2. **物理引擎裁决权**：`DecreeTransducer` 对模型输出执行白名单、数值钳制与冷却检查；**若口令违背热力学/资源约束，引擎照常执行代价并记入《呈堂证供》**（例如口头“让大家都暖和但别烧柴”→ 扣除信任度并触发毒舌批注）。
3. **硬件分级与优雅降级**：`LocalAiSupervisor` 启动时检测 GPU VRAM 与可用内存：
   - 独显 `>= 4GB` → `MiniCPM5-2B-Q4_K_M.gguf`（GPU 加速，全能力）
   - 核显 / CPU 8 核+ → `MiniCPM5-1B-Q4_K_M.gguf`（轻量低延迟）
   - 无可用推理或超时 → 自动切换 `CivLmSequencer` + 离线活人词库，**永不阻塞主流程**。

---

## 三、终局高潮规格：Speculum Climax 五拍镜像地球对比

终局第 5 代是本作在 Steam 与直播平台破圈的**情绪核弹**，严禁退化为“两块低模 + 一张大弹窗”：

| 节拍 | 镜头与视听演出 | 核心心理暴击 |
| --- | --- | --- |
| **第 1 拍 · 贴地抬头** | 暴雪骤停，相机沉入第五代后人眼高仰望天顶 | 封闭路线见**碗口窄天**，破壁路线穿叶膜见**整条银河星穹** |
| **第 2 拍 · 光幕劈落** | 镜头轰然拉升，通天古铜金 3D 镜像光幕从天顶劈落 | 左侧降临冷白玻璃钢现代都市 **0 号现实地球**（LED 网格/摩天楼/航空警示灯），城门刻上玩家第 1 代口头禅 |
| **第 3 拍 · 重合 vs 撕裂** | 色温冷暖强反差 + 巨型印章实时标出 `宿命重合% / 破壁偏离%` | 破壁时冷白牢笼与暖金叶膜银河彻底撕裂；收敛时惊悚地发现自己 120 年亲手活成了左边那座城 |
| **第 4 拍 · 同坐标一刀切 + 隔镜对质** | 两城滑合至 `x=0` 同一坐标，玩家拖拽光幕滑块 `0%–100%` 实时切分；3 处历史锚点立起对比光柱 | 同一块墙缝左右命运截然不同；左右两位同姓第五代后人读取真实口头禅与自由口令**隔镜对质** |
| **第 5 拍 · 大片判决书** | 一键导出 `1080×1440` PNG《镜像判决书》 | 双世界 3D 实景封面 + 重合/破壁比例条 + 结局印章 + 种子挑战码 `SPECULUM1:...` |

---

## 四、首发 ¥100 万流水核心内容矩阵（4+1 强反差基因剧本）

| 序号 | 基因干预 | 剧本名 | 核心视觉与生存张力 | 突变 `D` / 反扑 `A′` | 研发优先级 |
| --- | --- | --- | --- | --- | --- |
| **1** | 敲除「玻璃」 | **《碗口大的天》** | 寒冬河谷红陶深拱、暖炉与头顶天光率的两难 | 排水缝湿苔 → **发光叶膜穹顶** / **玻璃硅片高塔** | **P0（已有原型，优先做成 Demo）** |
| **2** | 敲除「橡胶」 | **《冷钢蜂巢》** | 90° 正交冷钢齿轨高架、无弹性缓冲致高皮质醇与机械应力 | 柔韧菌索缓冲带 / 全自动高压液压环 | P1 |
| **3** | 敲除「火药」 | **《发条钟楼城》** | 哥特青石堡垒与黄铜发条重甲行会、精密齿轮与劳作节奏博弈 | 声波共振钟阵 / 炼金火油炮塔 | P1 |
| **4** | 敲除「医药」 | **《灵肉苦修院》** | 砂岩重檐禅院与高死亡率、草药发酵与精神内观生存 | 群体免疫共生池 / 强制隔离纯白病房 | P2 |
| **5** | E2 注入「室温超导」 | **《温室肃清者》**（奇点隐藏） | 极乐磁浮悬浮温室 → 零应激免疫真空引发制度剧变 | **道德清洗神权体**（反转震撼主播） | P2（口碑破圈王牌） |

---

## 四、6 大游戏开发 Agent 军团与工具链映射

所有 Agent 均以标准 Antigravity Workspace Skill 形式落地于 `.agents/skills/`，可由主控通过 `invoke_subagent` 或 `run_workflow` 并行编排。

| Agent Skill 名称 | 角色定位 | 核心输入 → 交付物 | 榨干的本机 / 外部资源 |
| --- | --- | --- | --- |
| `civbio-game-director` | **总制作人与第一性原理主策** | 玩法诉求 / 数值反馈 → GDD 切分、5 剧本平衡表、反剧透与母题审查结论 | 既有 `src/engine/*`、`/grill-me`、`/plan`、`search_web` |
| `godot-core-engineer` | **Godot 4 核心框架与仿真主程** | 架构规范 / 剧本参数 → GDScript 四层模块、`Resource` 数据驱动、增量 3D 联动 | `./tools/godot/Godot_v4.3-stable_linux.x86_64`、`graphflow` (`gf_read`/`gf_edit`)、`run_command` |
| `godot-3d-art-pipeline` | **3D 微缩美术与 Shader 技术美术** | 剧本视觉锚点 → 风格化 Low-Poly `.glb`、电影级 Godot Shader、UI 图标与头图 | **`cad_cad` MCP (`blender_mcp_execute` / `blender_studio_render`)**、`image-generator` (Nano Banana)、`stitch`、`minimalist-ui` / `industrial-brutalist-ui`（可选 Marketplace：`tripo-3d` / `meshy`） |
| `local-ai-narrative-director` | **本地 AI 导演与反剧透叙事设计师** | 剧本节点 / 玩家自由口令 → Prompt 模板、JSON Schema、`DecreeTransducer` 规则、离线兜底词库、合规清单 | `dlc/local-ai/`、`LocalMiniCpmClient.gd`、`scripts/run-local-minicpm.mjs`、MiniCPM 商用合规与 Steam AI 披露 |
| `godot-qa-visual-critic` | **自动化 QA、无头单测与视觉自审官** | 代码/资产变更 → 无头单测报告、多角度截图视觉审查清单、性能瓶颈定位 | `verify_godot.sh`、`headless_smoke_test.gd`、`--audit-shots`、`read_file` 审图、`run_workflow` |
| `steam-release-growth` | **Steam 商业化、预告片与发行增长官** | 可玩版本 / 卖点 → Steam 商店页文案、`.vdf` 打包、GodotSteam 集成、60s 预告片、主播切片包 | `steam/*.vdf`、`docs/STEAM_RELEASE_BLUEPRINT.md`、`remotion`、`image-generator`、`search_web` |

### 多 Agent 并行协同流水线

```mermaid
flowchart LR
  D["civbio-game-director (任务拆解与母题门禁)"]
  E["godot-core-engineer (仿真与框架)"]
  A["godot-3d-art-pipeline (Blender .glb 与 Shader)"]
  N["local-ai-narrative-director (AI 导演与口令协议)"]
  Q["godot-qa-visual-critic (无头测试与截图审图)"]
  S["steam-release-growth (Demo 打包与宣发切片)"]

  D --> E
  D --> A
  D --> N
  E --> Q
  A --> Q
  N --> Q
  Q -->|"未通过: 精确缺陷回单"| E
  Q -->|"未通过: 视觉/穿模回单"| A
  Q -->|"通过"| S
```

---

## 五、从 M0 到 ¥100 万流水的 4 阶段路线图

| 阶段 | 目标周期 | 关键里程碑 | 退出门禁（DoD） |
| --- | --- | --- | --- |
| **M0：底座与垂直切片** | 第 1–3 周 | 跑通 `EventBus` + `CivBioKernel.gd`；Blender MCP 产出剧本 1 核心 8 件风格化 `.glb`；打通 `DecreeTransducer` 首条自由口令闭环 | `verify_godot.sh` 绿灯；实机截图无白模感；自由口令稳定受控不崩档 |
| **M1：商业级 Demo** | 第 4–8 周 | 打磨剧本 1《碗口大的天》完整 5 代体验 + 1080×1440《镜像判决书》+ 60s 预告片 + 商店页上线参加 Steam 新品节 | 外部玩家首局完播率 `>= 60%`；Wishlist 目标 `5,000+` |
| **M2：EA 首发版** | 第 9–18 周 | 补齐剧本 2–4 + 隐藏奇点剧本 5；完善本地 AI 硬件分级（2B/1B/离线）与 MiniCPM 商用授权/Steam AI 披露；接入 GodotSteam 成就与云存档 | 12+ 成就全通；核显/独显双档帧率与内存达标；SteamPipe Depot 构建通过 |
| **M3：破圈冲刺 ¥100 万** | 第 19–26 周 | 开放 `SPECULUM1:` 种子挑战码社区共创；定向投放 B站/小红书/Twitch 策略与叙事主播；推出首轮内容更新与史低促销 | 累计销量 `2.5–3 万份`（净流水达 ¥100 万） |
