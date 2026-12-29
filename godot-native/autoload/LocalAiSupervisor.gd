extends Node

## 本地 AI（llama-server + MiniCPM5 GGUF）运行时探测与进程托管 Autoload
## 自动扫描 dlc/local-ai/；仅在玩家明确点击启动或启用时拉起子进程，并在游戏退出时安全销毁。

signal status_changed(info: Dictionary)

var _server_pid: int = -1
var _last_info: Dictionary = {}


func _ready() -> void:
	_last_info = detect_runtime()


func _exit_tree() -> void:
	stop_server()


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST:
		stop_server()


func _candidate_dlc_dirs() -> Array[String]:
	var dirs: Array[String] = []
	var exe_dir: String = OS.get_executable_path().get_base_dir()
	if not exe_dir.is_empty():
		dirs.append(exe_dir.path_join("dlc/local-ai"))
	var res_parent: String = ProjectSettings.globalize_path("res://").path_join("../dlc/local-ai").simplify_path()
	if not dirs.has(res_parent):
		dirs.append(res_parent)
	return dirs


func detect_runtime() -> Dictionary:
	var bin_name: String = "llama-server.exe" if OS.get_name() == "Windows" else "llama-server"
	var found_bin: String = ""
	var found_model: String = ""
	var found_model_name: String = ""

	for base_dir: String in _candidate_dlc_dirs():
		var bin_path: String = base_dir.path_join("bin").path_join(bin_name)
		if found_bin.is_empty() and FileAccess.file_exists(bin_path):
			found_bin = bin_path
		var models_dir: String = base_dir.path_join("models")
		var da: DirAccess = DirAccess.open(models_dir)
		if da != null and found_model.is_empty():
			da.list_dir_begin()
			var fn: String = da.get_next()
			var candidates: Array[String] = []
			while not fn.is_empty():
				if not da.current_is_dir() and fn.to_lower().ends_with(".gguf"):
					candidates.append(fn)
				fn = da.get_next()
			da.list_dir_end()
			candidates.sort()
			if not candidates.is_empty():
				# 优先选择 MiniCPM5-2B，其次任意可用 gguf
				var chosen: String = candidates[0]
				for c: String in candidates:
					if c.to_lower().find("2b") >= 0:
						chosen = c
						break
				found_model = models_dir.path_join(chosen)
				found_model_name = chosen

	var ready: bool = (not found_bin.is_empty() and not found_model.is_empty())
	var tier: String = "offline"
	if ready:
		tier = "2B" if found_model_name.to_lower().find("2b") >= 0 else "1B"

	_last_info = {
		"ready": ready,
		"binary_path": found_bin,
		"model_path": found_model,
		"model_name": found_model_name,
		"tier": tier,
		"running_pid": _server_pid,
	}
	return _last_info.duplicate(true)


func start_server(port: int = 18080) -> Dictionary:
	if _server_pid > 0 and OS.is_process_running(_server_pid):
		return {"ok": true, "pid": _server_pid, "already_running": true}
	var info: Dictionary = detect_runtime()
	if not bool(info.get("ready", false)):
		return {"ok": false, "reason": "未检测到 dlc/local-ai 运行时或 GGUF 模型"}

	var bin_path: String = str(info["binary_path"])
	var model_path: String = str(info["model_path"])
	var bin_dir: String = bin_path.get_base_dir()
	var args: PackedStringArray = PackedStringArray([
		"-m", model_path,
		"--alias", "minicpm",
		"--host", "127.0.0.1",
		"--port", str(port),
		"-c", "2048",
		"-ngl", "0",
	])

	var pid: int = -1
	if OS.get_name() == "Linux":
		var env_cmd: String = "LD_LIBRARY_PATH=\"%s:${LD_LIBRARY_PATH:-}\" exec \"%s\" -m \"%s\" --alias minicpm --host 127.0.0.1 --port %d -c 2048" % [bin_dir, bin_path, model_path, port]
		pid = OS.create_process("bash", PackedStringArray(["-c", env_cmd]))
	else:
		pid = OS.create_process(bin_path, args)

	if pid <= 0:
		return {"ok": false, "reason": "启动 llama-server 失败"}
	_server_pid = pid
	_last_info = detect_runtime()
	status_changed.emit(_last_info.duplicate(true))
	return {"ok": true, "pid": pid, "already_running": false}


func stop_server() -> void:
	if _server_pid > 0:
		if OS.is_process_running(_server_pid):
			OS.kill(_server_pid)
		_server_pid = -1
		_last_info["running_pid"] = -1
		status_changed.emit(_last_info.duplicate(true))
