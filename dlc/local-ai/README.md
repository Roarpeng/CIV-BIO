# SPECULUM · 本地神经导演 DLC 目录（可选免费）

本作采用 **三层架构** 保障 Steam 低退款率与离线可玩性：

1. **层 1 · 游戏本体（~120 MB，必装）**
   - 内置自研纯 TS 因果注意力微型 Transformer **`CIV-LM`**（推理 `< 1 ms`，零联网、零 API 费用）+ 40 基因确定性物理引擎。
2. **层 2 · 本目录对应免费可选 Steam DLC（~0.7–1.6 GB）**
   - 通过 Electron (`electron/localLlmManager.cjs`) 后台静默拉起 `llama-server`，随机绑定 `127.0.0.1` 空闲端口，游戏退出时自动销毁进程。
   - **仅负责** 根据 `CIV-LM` 计算出的因果脉络润色中/英文剧情标题、旁白与角色低语，不干扰确定性模拟与存档。
3. **层 3 · 进阶玩家 BYOK / Ollama**
   - 玩家亦可在「设置」面板中一键填入 Ollama 默认或 `MiniCPM (Ollama)` 预设。

---

## 标准文件布局

```text
dlc/local-ai/
├── bin/
│   ├── llama-server.exe      # Windows x64 llama.cpp server 二进制
│   └── llama-server          # Linux x64 / macOS llama.cpp server 二进制
└── models/
    ├── MiniCPM5-2B-Q4_K_M.gguf   # ~1.56 GB（推荐默认，中文文风更强）
    └── MiniCPM5-1B-Q4_K_M.gguf   # ~657 MB（极速轻量，核显/CPU 友好）
```

> 玩家也可以自行把任意合法 `.gguf` 模型放进应用用户数据目录下的 `models/` 文件夹，在游戏「设置 → 本地神经导演 DLC」里点击「重新扫描」即可识别。

---

## OpenBMB MiniCPM 商用合规核对清单

- **协议依据**：代码采用 Apache-2.0；权重须遵守 MiniCPM 官方社区商用许可。
- **商用登记（必须）**：正式打包分发 MiniCPM 权重前，须在官方飞书表单提交商用授权申请并取得邮件授权书：
  - `https://modelbest.feishu.cn/share/base/form/shrcnpV5ZT9EJ6xYjh3Kx0J6v8g`
  - 如有疑问联系：`cpm@modelbest.cn`
- **强制署名（已内置）**：设置面板底部与商店说明已保留 **`Built with 面壁MiniCPM`** 标识；微调衍生模型须在模型名中保留 `MiniCPM`。
- **零摩擦替代**：如需免填表方案，亦可默认打包纯 Apache-2.0 的 `Qwen2.5-1.5B/3B-Instruct` GGUF，管理面板已自动兼容。
