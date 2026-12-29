#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
GODOT_BIN="${REPO_ROOT}/tools/godot/Godot_v4.3-stable_linux.x86_64"
PROJECT_DIR="${REPO_ROOT}/godot-native"
DO_EXPORT_LINUX=0

if [[ "${1:-}" == "--export-linux" ]]; then
  DO_EXPORT_LINUX=1
fi

echo "========================================================"
echo "  CIV-BIO · SPECULUM Steam Release Gate & Build Pipeline"
echo "========================================================"

echo "==> [1/4] Checking 3D models, shaders, key art & docs..."
REQUIRED_FILES=(
  "${PROJECT_DIR}/assets/models/kiln.glb"
  "${PROJECT_DIR}/assets/models/clay_vault.glb"
  "${PROJECT_DIR}/assets/models/bio_leaf_dome.glb"
  "${PROJECT_DIR}/assets/models/sky_corridor.glb"
  "${PROJECT_DIR}/assets/models/segregation_wall.glb"
  "${PROJECT_DIR}/assets/models/earth0_tower.glb"
  "${PROJECT_DIR}/assets/models/earth0_block.glb"
  "${PROJECT_DIR}/assets/models/pine_cluster.glb"
  "${PROJECT_DIR}/assets/models/citizen_adult.glb"
  "${PROJECT_DIR}/assets/models/citizen_child.glb"
  "${PROJECT_DIR}/assets/shaders/stylized_snow_valley.gdshader"
  "${PROJECT_DIR}/assets/shaders/thermal_ground_tile.gdshader"
  "${PROJECT_DIR}/assets/shaders/bio_leaf_membrane.gdshader"
  "${PROJECT_DIR}/assets/shaders/speculum_curtain.gdshader"
  "${PROJECT_DIR}/assets/ui/steam_capsule_key_art.jpg"
  "${PROJECT_DIR}/export_presets.cfg"
  "${REPO_ROOT}/steam/app_build.vdf"
  "${REPO_ROOT}/docs/STEAM_STORE_COPY_CN_EN.md"
  "${REPO_ROOT}/dlc/local-ai/bin/llama-server"
  "${REPO_ROOT}/dlc/local-ai/models/MiniCPM5-2B-Q4_K_M.gguf"
)
for f in "${REQUIRED_FILES[@]}"; do
  if [[ ! -f "${f}" ]]; then
    echo "[FAIL] Missing required release file: ${f}" >&2
    exit 1
  fi
done
echo "[PASS] All ${#REQUIRED_FILES[@]} release files verified."

echo "==> [2/4] Running full Godot 4.3 headless verification suite..."
bash "${REPO_ROOT}/.agents/skills/godot-qa-visual-critic/scripts/verify_godot.sh"

echo "==> [3/4] Checking Steam export presets & VDF alignment..."
grep -q 'SpeculumBowlSky.exe' "${PROJECT_DIR}/export_presets.cfg"
grep -q 'SpeculumBowlSky.x86_64' "${PROJECT_DIR}/export_presets.cfg"
echo "[PASS] Windows/Linux export presets aligned."

echo "==> [4/4] Export stage..."
if [[ "${DO_EXPORT_LINUX}" -eq 1 ]]; then
  TEMPLATES_DIR="${HOME}/.local/share/godot/export_templates/4.3.stable"
  if [[ -d "${TEMPLATES_DIR}" ]]; then
    mkdir -p "${REPO_ROOT}/release/linux64"
    "${GODOT_BIN}" --headless --path "${PROJECT_DIR}" --export-release "Linux" "${REPO_ROOT}/release/linux64/SpeculumBowlSky.x86_64"
    echo "[PASS] Exported Linux binary to release/linux64/SpeculumBowlSky.x86_64"
  else
    echo "[WARN] Export templates not installed at ${TEMPLATES_DIR}. Install via Godot Editor -> Manage Export Templates." >&2
    exit 2
  fi
else
  echo "[READY] Release gate passed! Next commands when shipping to Steam:"
  echo "  1) Export binaries (in Godot Editor or CLI after installing 4.3.stable templates):"
  echo "     bash scripts/build_steam_release.sh --export-linux"
  echo "  2) Upload to SteamPipe:"
  echo "     steamcmd +login <USER> +run_app_build ${REPO_ROOT}/steam/app_build.vdf +quit"
fi
echo "[RELEASE GATE GREEN]"
