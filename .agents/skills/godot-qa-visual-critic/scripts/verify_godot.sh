#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../../../.." && pwd)"
GODOT_BIN="${REPO_ROOT}/tools/godot/Godot_v4.3-stable_linux.x86_64"
PROJECT_DIR="${REPO_ROOT}/godot-native"

if [[ ! -x "${GODOT_BIN}" ]]; then
  echo "[ERROR] Godot 4.3 binary not found or not executable: ${GODOT_BIN}" >&2
  echo "Hint: Download Godot_v4.3-stable_linux.x86_64 into tools/godot/ (see godot-native/README_GODOT.md)." >&2
  exit 1
fi

echo "==> [0/2] Refreshing Godot global script class cache..."
"${GODOT_BIN}" --headless --path "${PROJECT_DIR}" --import --quit >/dev/null 2>&1 || true

echo "==> [1/2] Running headless smoke test..."
SMOKE_OUT="$("${GODOT_BIN}" --headless --path "${PROJECT_DIR}" --script res://tests/headless_smoke_test.gd 2>&1)" || {
  echo "${SMOKE_OUT}"
  echo "[FAIL] Headless smoke test exited non-zero." >&2
  exit 1
}
echo "${SMOKE_OUT}"

if echo "${SMOKE_OUT}" | grep -Eq 'SCRIPT ERROR|Parse Error|Failed to load resource|\[FAIL\]'; then
  echo "[FAIL] Script/parse error or assertion failure detected in smoke test." >&2
  exit 1
fi

echo "==> [2/2] Checking Main.tscn parse & load (ignoring known Dummy Renderer mesh_get_surface_count noise)..."
SCENE_OUT="$("${GODOT_BIN}" --headless --path "${PROJECT_DIR}" --quit 2>&1)" || {
  echo "${SCENE_OUT}" | grep -v 'mesh_get_surface_count' | head -n 60
  echo "[FAIL] Main.tscn headless load exited non-zero." >&2
  exit 1
}

FILTERED_SCENE_OUT="$(echo "${SCENE_OUT}" | grep -Ev 'Parameter "m" is null\.|mesh_get_surface_count' || true)"
if echo "${FILTERED_SCENE_OUT}" | grep -Eq 'SCRIPT ERROR|Parse Error|Failed to load resource|GDScript::reload|Cannot instantiate'; then
  echo "${FILTERED_SCENE_OUT}" >&2
  echo "[FAIL] Script/resource error detected while loading Main.tscn." >&2
  exit 1
fi

DUMMY_NOISE_COUNT="$(echo "${SCENE_OUT}" | grep -c 'mesh_get_surface_count' || true)"
echo "[PASS] Main.tscn parsed & loaded cleanly (filtered ${DUMMY_NOISE_COUNT} known Dummy Renderer mesh_get_surface_count lines)."
echo "[ALL PASS] CIV-BIO Godot 4.3 verification completed."
