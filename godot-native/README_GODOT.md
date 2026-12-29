# 《碗口大的天》· Godot 4.3 原生工程指南（B 路线 · Steam 迁移准备）

本目录 `godot-native/` 为 **CIV-BIO《碗口大的天》** 的独立 Godot 4.3 原生工程脚手架，采用 **GL Compatibility 渲染器**（兼顾集成显卡、Linux/Windows 跨平台与极小导出包体），完整对齐 14×14 等距活体聚落核心物理、反剧透叙事与本地 MiniCPM5 异步对话。

---

## 1. 本机只读环境检查结果

| 检查项 | 结果 |
| --- | --- |
| 操作系统与架构 | Linux `6.8.0-149-generic` / **`x86_64`** |
| Godot 安装状态 | **未安装**（`godot` / `godot4` / `godot-mono` 均未在 `PATH` 或用户目录发现） |
| 显示服务 | X11（`DISPLAY=:1`，`XDG_SESSION_TYPE=x11`） |
| 显卡与 OpenGL | Intel Iris Xe Graphics（Mesa `25.2.8`，OpenGL Core/Compat **4.6**，GLES **3.2**，硬件加速已启用）+ NVIDIA GeForce RTX 4060 Laptop |

> 因为本机未安装 Godot 可执行文件，当前脚手架已完成**静态语法、类型注解、节点路径与信号连接逐项核查**，但尚未执行 `godot4 --headless --quit` 编译运行验收。安装免安装单文件后可立刻验证。

---

## 2. 免安装下载 Godot 4.3 单文件（无需 `sudo`）

### Linux x86_64
1. 前往 Godot 官方归档：<https://godotengine.org/download/archive/4.3-stable/>
2. 下载 **`Linux x86_64` 标准版**（无需 .NET/Mono）：`Godot_v4.3-stable_linux.x86_64.zip`
3. 解压到任意目录（例如 `~/tools/godot/`），赋予执行权限即可直接运行：
   ```bash
   mkdir -p ~/tools/godot
   unzip Godot_v4.3-stable_linux.x86_64.zip -d ~/tools/godot
   chmod +x ~/tools/godot/Godot_v4.3-stable_linux.x86_64
   ```

### Windows x64
1. 在同一归档页下载：`Godot_v4.3-stable_win64.exe.zip`
2. 解压后双击 `Godot_v4.3-stable_win64.exe` 即可打开，零安装、不写注册表。

---

## 3. 打开与运行本项目

1. 启动 Godot 4.3 Project Manager → **Import（导入）** → 选择：
   ```text
   godot-native/project.godot
   ```
2. 点击 **Import & Edit** 打开工程，按 **`F5`** 直接运行主场景 `res://scenes/Main.tscn`。
3. 也可以用命令行做无头脚本校验与启动：
   ```bash
   # 仅校验场景与 GDScript 解析（无头）
   ~/tools/godot/Godot_v4.3-stable_linux.x86_64 --headless --path godot-native --quit

   # 窗口运行
   ~/tools/godot/Godot_v4.3-stable_linux.x86_64 --path godot-native
   ```

### 基础操作
- **左键拖拽**：使用当前工具建造 / 刷石灰 / 拆除
- **右键点击任意居民（任意工具下）**：打开搭话卡，异步调用本地 MiniCPM5
- **左键点击居民（`[0] 查看`）**：选中并查看体温/心情/持久念头
- **鼠标滚轮**：缩放镜头（`0.7x` – `2.2x`）
- **中键拖拽 / WASD / 方向键**：平移镜头
- **快捷键**：`0`–`7` 切换建造工具，`X` 拆除，`Space` 暂停/继续，`F` 切换 `1x/2x` 加速，`Esc` 关闭弹窗

---

## 4. 目录结构与 Web 版对照

```text
godot-native/
├── project.godot                     # Godot 4.3 / GL Compatibility / 1280×720
├── icon.svg                          # 应用图标
├── scenes/
│   └── Main.tscn                     # Node2D + Camera2D + 渲染器 + AI 客户端 + CanvasLayer HUD
├── scripts/
│   ├── SettlementEngine.gd           # 14×14 网格、温度场、核心热圈天空率、寒潮峰谷、火窑熄灭/复燃、隔离高墙真阻挡、湿苔/孢子、突变 D、五代回溯
│   ├── IsometricRenderer.gd          # _draw() 2.5D 等距投影/逆投影、画家排序、建筑/居民/暴雪/荧光/气泡
│   ├── LocalMiniCpmClient.gd         # 原生 HTTPRequest 异步调用 :18080/v1/chat/completions（超时 + 离线兜底）
│   └── MainController.gd             # 交互、右键搭话、极简 HUD、第 5 代双岛收起/展开与回溯
└── README_GODOT.md
```

---

## 5. 接入 GodotSteam（原生 Steamworks）

1. 前往 **GodotSteam** Releases 下载与 **Godot 4.3** 对应的 **GDExtension 插件包**（`godotsteam-gdextension-4.3-gde.zip`）。
2. 解压至 `godot-native/addons/godotsteam/`，重启 Godot 编辑器自动启用。
3. 在项目根目录或导出目录放入 `steam_appid.txt`（开发期填 `480`，上架前替换为正式 AppID；可复用仓库 `steam/steam_appid.txt`）。
4. 新增一个 Autoload 单例 `scripts/SteamManager.gd`（示例）：
   ```gdscript
   extends Node

   func _ready() -> void:
       if Engine.has_singleton("Steam"):
           var init_res: Dictionary = Steam.steamInitEx()
           print("[Steam] init: ", init_res)

   func _process(_delta: float) -> void:
       if Engine.has_singleton("Steam"):
           Steam.run_callbacks()
   ```
5. 成就与云存档映射建议：
   - 触发突变 D → 解锁成就 `ACH_MUTATION_D`
   - 拔除 A′ 施工桩 → 解锁成就 `ACH_PULL_STAKE`
   - 第 5 代达成破壁之城 → 解锁成就 `ACH_BREAKTHROUGH`
   - 快照存档建议写入 `user://settlement_save.json` 并开启 Steam Auto-Cloud。

---

## 6. 打包本地 `llama-server` + MiniCPM5 并导出 Steam 原生 `.exe`

本仓库 `dlc/local-ai/` 已备有 Linux 版 `llama-server` 与 `MiniCPM5-2B-Q4_K_M.gguf`，正式 Steam 发行建议继续保持 **本体轻量（~40–60 MB）+ 可选免费本地 AI DLC（~1.6 GB）** 的分层结构：

### 步骤 A：下载 Export Templates
在 Godot 4.3 编辑器顶部菜单：**Editor → Manage Export Templates → Download and Install**（匹配 `4.3.stable`）。

### 步骤 B：导出 Windows / Linux 原生可执行文件
1. **Project → Export → Add... → Windows Desktop**（导出为 `release/BowlSky.exe`）与 **Linux/X11**（导出为 `release/BowlSky.x86_64`）。
2. 勾选 `Embed PCK`（单文件干净发布），取消多余 Debug 符号。
3. 若需随游戏自动拉起本地 AI，可在 `MainController.gd` 启动时探测端口 `18080`，若未在线则通过 `OS.create_process()` 启动：
   ```gdscript
   var exe_dir: String = OS.get_executable_path().get_base_dir()
   var server_bin: String = exe_dir.path_join("dlc/local-ai/bin/llama-server.exe") # Linux 去掉 .exe
   var model_path: String = exe_dir.path_join("dlc/local-ai/models/MiniCPM5-2B-Q4_K_M.gguf")
   var pid: int = OS.create_process(server_bin, [
       "-m", model_path,
       "--alias", "minicpm",
       "--host", "127.0.0.1",
       "--port", "18080",
       "-c", "2048",
   ])
   # 退出游戏（_notification(NOTIFICATION_WM_CLOSE_REQUEST)）时调用 OS.kill(pid)
   ```
   > 若玩家未安装可选 DLC 或进程失败，`LocalMiniCpmClient.gd` 会自动在超时后无感切换到离线活人兜底文本，不影响主线可玩性。

### 步骤 C：对齐 SteamPipe 上传
将导出产物放入仓库既有 `steam/app_build.vdf` 指向的 `../release/` 目录，Windows `llama-server.exe` 与 `.gguf` 放入对应 DLC Depot（参考 `steam/depot_dlc_local_ai_win64.vdf` / `depot_dlc_local_ai_linux64.vdf`）。

### MiniCPM 商用合规提示
- 代码与本地运行链路遵循 Apache-2.0；正式分发 `MiniCPM5` 权重前，请按 `dlc/local-ai/README.md` 清单完成官方商用授权登记，并在游戏内/商店页保留 **`Built with 面壁MiniCPM`** 署名标识。
