extends Node

## CIV-BIO 跨层解耦 Signal 中心（Autoload）
## 禁止底层 RefCounted 仿真直接引用本节点；由主控制器/视图层安全连接与广播。

signal tile_changed(pos: Vector2i, old_kind: String, new_kind: String)
signal mutation_d_unlocked(source: String, trait_id: String)
signal a_prime_event(stage: String, payload: Dictionary)
signal decree_validated(command_text: String, result: Dictionary)
signal ai_backend_state_changed(tier: String, online: bool)
signal generation_advanced(gen: int, summary: Dictionary)
signal speculum_climax_phase_changed(phase: String, payload: Dictionary)
