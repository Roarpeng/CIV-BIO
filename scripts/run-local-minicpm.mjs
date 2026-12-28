import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, '..');

const require = createRequire(import.meta.url);
const { createLocalLlmManager } = require('../electron/localLlmManager.cjs');

const port = Number(process.env.LOCAL_LLM_PORT || 18080);
const manager = createLocalLlmManager({ appRoot });

async function main() {
  const scanned = manager.scan();
  if (!scanned.binaryFound) {
    console.error('[local-llm] llama-server binary not found in dlc/local-ai/bin/ or PATH');
    process.exit(1);
  }
  if (scanned.models.length === 0) {
    console.error('[local-llm] No .gguf models found in dlc/local-ai/models/');
    process.exit(1);
  }

  const picked = scanned.models[0];
  const t0 = Date.now();
  console.log(`[local-llm] Starting ${picked.filename} (${picked.sizeMb} MB) via ${scanned.binaryPath} on :${port}...`);
  const status = await manager.start(picked.fullPath, { port });
  if (status.state !== 'ready') {
    console.error(`[local-llm] Failed to start (${status.state}): ${status.lastError}`);
    manager.stop();
    process.exit(1);
  }

  console.log(`[local-llm] READY in ${Date.now() - t0}ms -> ${status.baseUrl} (model: ${status.activeModelName}, alias: minicpm)`);

  const shutdown = () => {
    console.log('\n[local-llm] Stopping llama-server...');
    manager.stop();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  process.stdin.resume();
}

void main();
