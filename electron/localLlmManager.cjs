'use strict';

const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');

function buildSpawnEnv(binaryPath) {
  const env = { ...process.env };
  if (typeof binaryPath === 'string' && (binaryPath.includes('/') || binaryPath.includes('\\'))) {
    const dir = path.dirname(path.resolve(binaryPath));
    if (process.platform === 'darwin') {
      env.DYLD_LIBRARY_PATH = env.DYLD_LIBRARY_PATH
        ? `${dir}:${env.DYLD_LIBRARY_PATH}`
        : dir;
    } else if (process.platform !== 'win32') {
      env.LD_LIBRARY_PATH = env.LD_LIBRARY_PATH
        ? `${dir}:${env.LD_LIBRARY_PATH}`
        : dir;
    }
  }
  return env;
}

/**
 * Classify a GGUF model filename for UI badge and default sorting priority.
 * Lower priority number = higher recommendation.
 */
function classifyGgufModel(filename) {
  const name = String(filename || '').toLowerCase();
  if (name.includes('minicpm')) {
    if (name.includes('0.5b') || name.includes('0_5b')) {
      return {
        family: 'minicpm',
        isMiniCpm: true,
        recommendedLabel: 'MiniCPM · 手机级超轻',
        priority: 0,
      };
    }
    if (name.includes('minicpm5-2b') || name.includes('minicpm-5-2b') || name.includes('2b')) {
      return {
        family: 'minicpm',
        isMiniCpm: true,
        recommendedLabel: 'MiniCPM5-2B · 推荐',
        priority: 1,
      };
    }
    if (name.includes('minicpm5-1b') || name.includes('minicpm-5-1b') || name.includes('1b')) {
      return {
        family: 'minicpm',
        isMiniCpm: true,
        recommendedLabel: 'MiniCPM5-1B · 轻量',
        priority: 2,
      };
    }
    return {
      family: 'minicpm',
      isMiniCpm: true,
      recommendedLabel: 'MiniCPM · 端侧推荐',
      priority: 3,
    };
  }
  if (name.includes('qwen')) {
    return {
      family: 'qwen',
      isMiniCpm: false,
      recommendedLabel: 'Qwen · Apache-2.0',
      priority: 4,
    };
  }
  return {
    family: 'other',
    isMiniCpm: false,
    recommendedLabel: 'GGUF 本地模型',
    priority: 10,
  };
}

function getAllowedModelDirs(appRoot, userDataDir, resourcesPath) {
  const raw = [
    resourcesPath ? path.join(resourcesPath, 'dlc', 'local-ai', 'models') : null,
    appRoot ? path.join(appRoot, 'dlc', 'local-ai', 'models') : null,
    userDataDir ? path.join(userDataDir, 'models') : null,
  ].filter(Boolean);

  const seen = new Set();
  const dirs = [];
  for (const dir of raw) {
    const resolved = path.resolve(dir);
    if (!seen.has(resolved)) {
      seen.add(resolved);
      dirs.push(resolved);
    }
  }
  return dirs;
}

function isPathWithinAllowedDirs(targetPath, allowedDirs) {
  if (typeof targetPath !== 'string' || !targetPath.trim()) return false;
  if (!targetPath.toLowerCase().endsWith('.gguf')) return false;

  const resolvedTarget = path.resolve(targetPath);
  for (const dir of allowedDirs || []) {
    if (!dir) continue;
    const resolvedDir = path.resolve(dir);
    if (resolvedTarget === resolvedDir || resolvedTarget.startsWith(resolvedDir + path.sep)) {
      return true;
    }
  }
  return false;
}

function scanModelsInDirs(allowedDirs) {
  const seen = new Set();
  const models = [];

  for (const dir of allowedDirs || []) {
    if (!dir || !fs.existsSync(dir)) continue;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (!entry.isFile() && !entry.isSymbolicLink()) continue;
      if (!entry.name.toLowerCase().endsWith('.gguf')) continue;

      const fullPath = path.resolve(dir, entry.name);
      if (seen.has(fullPath)) continue;
      seen.add(fullPath);

      let sizeBytes = 0;
      try {
        sizeBytes = fs.statSync(fullPath).size;
      } catch {
        continue;
      }

      const meta = classifyGgufModel(entry.name);
      models.push({
        id: fullPath,
        filename: entry.name,
        fullPath,
        sizeMb: Math.round((sizeBytes / (1024 * 1024)) * 10) / 10,
        family: meta.family,
        isMiniCpm: meta.isMiniCpm,
        recommendedLabel: meta.recommendedLabel,
        _priority: meta.priority,
      });
    }
  }

  models.sort((a, b) => {
    if (a._priority !== b._priority) return a._priority - b._priority;
    return a.filename.localeCompare(b.filename);
  });

  return models.map(({ _priority, ...rest }) => rest);
}

function findLlamaServerBinary(appRoot, resourcesPath) {
  const binName = process.platform === 'win32' ? 'llama-server.exe' : 'llama-server';
  const candidates = [
    resourcesPath ? path.join(resourcesPath, 'dlc', 'local-ai', 'bin', binName) : null,
    appRoot ? path.join(appRoot, 'dlc', 'local-ai', 'bin', binName) : null,
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        const resolved = path.resolve(candidate);
        const probe = spawnSync(resolved, ['--version'], {
          stdio: 'ignore',
          timeout: 2000,
          windowsHide: true,
          env: buildSpawnEnv(resolved),
        });
        if (!probe.error && probe.status === 0) {
          return resolved;
        }
        return resolved;
      }
    } catch {
      // ignore inaccessible candidate
    }
  }

  try {
    const res = spawnSync('llama-server', ['--version'], {
      stdio: 'ignore',
      timeout: 1500,
      windowsHide: true,
    });
    if (!res.error && res.status === 0) {
      return 'llama-server';
    }
  } catch {
    // llama-server not on PATH
  }
  return null;
}

function findFreeLocalPort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = addr && typeof addr === 'object' ? addr.port : 0;
      server.close((err) => {
        if (err) reject(err);
        else resolve(port);
      });
    });
  });
}

function checkHealthOnce(port) {
  return new Promise((resolve) => {
    const req = http.get(
      {
        hostname: '127.0.0.1',
        port,
        path: '/health',
        timeout: 1200,
      },
      (res) => {
        res.resume();
        resolve(res.statusCode === 200);
      },
    );
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

function waitForHealth(port, childRef, timeoutMs = 15000, intervalMs = 350) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve) => {
    const poll = async () => {
      if (!childRef.alive) {
        resolve(false);
        return;
      }
      const ok = await checkHealthOnce(port);
      if (ok) {
        resolve(true);
        return;
      }
      if (Date.now() >= deadline) {
        resolve(false);
        return;
      }
      setTimeout(poll, intervalMs);
    };
    void poll();
  });
}

function createLocalLlmManager({ appRoot, userDataDir, resourcesPath }) {
  const allowedDirs = getAllowedModelDirs(appRoot, userDataDir, resourcesPath);
  const modelsDir = userDataDir
    ? path.resolve(path.join(userDataDir, 'models'))
    : allowedDirs[allowedDirs.length - 1] || path.resolve(path.join(appRoot, 'dlc', 'local-ai', 'models'));

  const ctx = {
    state: 'stopped',
    port: null,
    baseUrl: '',
    activeModelPath: '',
    activeModelName: '',
    isMiniCpm: false,
    binaryPath: null,
    modelsDir,
    lastError: '',
    child: null,
  };

  function getStatus() {
    return {
      state: ctx.state,
      binaryFound: Boolean(ctx.binaryPath),
      modelsDir: ctx.modelsDir,
      baseUrl: ctx.baseUrl,
      activeModelPath: ctx.activeModelPath,
      activeModelName: ctx.activeModelName,
      isMiniCpm: ctx.isMiniCpm,
      lastError: ctx.lastError,
    };
  }

  function scan() {
    try {
      fs.mkdirSync(ctx.modelsDir, { recursive: true });
    } catch {
      // ignore if directory cannot be created yet
    }

    ctx.binaryPath = findLlamaServerBinary(appRoot, resourcesPath);
    const models = scanModelsInDirs(allowedDirs);

    if (!ctx.child && ctx.state !== 'starting' && ctx.state !== 'ready') {
      if (!ctx.binaryPath && models.length === 0) {
        ctx.state = 'missing_dlc';
      } else if (ctx.state === 'missing_dlc') {
        ctx.state = 'stopped';
      }
    }

    return {
      binaryFound: Boolean(ctx.binaryPath),
      binaryPath: ctx.binaryPath || '',
      modelsDir: ctx.modelsDir,
      models,
      status: getStatus(),
    };
  }

  function stop() {
    const child = ctx.child;
    ctx.child = null;
    ctx.port = null;
    ctx.baseUrl = '';
    ctx.activeModelPath = '';
    ctx.activeModelName = '';
    ctx.isMiniCpm = false;
    ctx.lastError = '';
    ctx.state = ctx.binaryPath ? 'stopped' : 'missing_dlc';

    if (child && !child.killed) {
      try {
        child.kill('SIGTERM');
      } catch {
        // ignore already exited child
      }
      const killTimer = setTimeout(() => {
        try {
          if (child.exitCode === null && !child.killed) {
            child.kill('SIGKILL');
          }
        } catch {
          // ignore
        }
      }, 2000);
      if (typeof killTimer.unref === 'function') killTimer.unref();
    }

    return getStatus();
  }

  async function start(modelPath, options = {}) {
    stop();

    ctx.binaryPath = findLlamaServerBinary(appRoot, resourcesPath);
    if (!ctx.binaryPath) {
      ctx.state = 'missing_dlc';
      ctx.lastError = 'llama-server binary not found';
      return getStatus();
    }

    if (!isPathWithinAllowedDirs(modelPath, allowedDirs)) {
      ctx.state = 'error';
      ctx.lastError = 'Model path is outside allowed GGUF directories';
      return getStatus();
    }

    const resolvedModel = path.resolve(modelPath);
    if (!fs.existsSync(resolvedModel)) {
      ctx.state = 'error';
      ctx.lastError = 'Model file not found';
      return getStatus();
    }

    let port;
    if (typeof options?.port === 'number' && Number.isInteger(options.port) && options.port > 0) {
      port = options.port;
    } else {
      try {
        port = await findFreeLocalPort();
      } catch (err) {
        ctx.state = 'error';
        ctx.lastError = err instanceof Error ? err.message : 'Failed to allocate local port';
        return getStatus();
      }
    }

    const envThreads = Number(process.env.LOCAL_LLM_THREADS);
    const threads =
      Number.isInteger(envThreads) && envThreads > 0
        ? envThreads
        : Math.max(2, Math.min(4, Math.floor((os.cpus().length || 4) / 2)));
    const envCtx = Number(process.env.LOCAL_LLM_CTX);
    const ctxSize = Number.isInteger(envCtx) && envCtx >= 256 ? envCtx : 1024;
    const filename = path.basename(resolvedModel);
    const meta = classifyGgufModel(filename);
    const args = [
      '-m',
      resolvedModel,
      '--host',
      '127.0.0.1',
      '--port',
      String(port),
      '-c',
      String(ctxSize),
      '-np',
      '1',
      '-b',
      '256',
      '-t',
      String(threads),
      '--n-gpu-layers',
      'auto',
      '--alias',
      'minicpm',
    ];

    const childRef = { alive: true };
    let child;
    try {
      child = spawn(ctx.binaryPath, args, {
        stdio: ['ignore', 'ignore', 'pipe'],
        windowsHide: true,
        shell: false,
        env: buildSpawnEnv(ctx.binaryPath),
      });
    } catch (err) {
      ctx.state = 'error';
      ctx.lastError = err instanceof Error ? err.message : 'Failed to spawn llama-server';
      return getStatus();
    }

    ctx.child = child;
    ctx.port = port;
    ctx.baseUrl = `http://127.0.0.1:${port}/v1`;
    ctx.activeModelPath = resolvedModel;
    ctx.activeModelName = filename;
    ctx.isMiniCpm = meta.isMiniCpm;
    ctx.state = 'starting';
    ctx.lastError = '';

    let lastStderr = '';
    if (child.stderr) {
      child.stderr.on('data', (chunk) => {
        lastStderr = String(chunk).slice(-240);
      });
    }

    child.on('exit', (code) => {
      childRef.alive = false;
      if (ctx.child === child) {
        ctx.child = null;
        if (ctx.state === 'starting' || ctx.state === 'ready') {
          ctx.state = code === 0 ? 'stopped' : 'error';
          ctx.baseUrl = '';
          ctx.port = null;
          if (code !== 0) {
            ctx.lastError = lastStderr.trim() || `llama-server exited with code ${code}`;
          }
        }
      }
    });

    child.on('error', (err) => {
      childRef.alive = false;
      if (ctx.child === child) {
        ctx.child = null;
        ctx.state = 'error';
        ctx.baseUrl = '';
        ctx.port = null;
        ctx.lastError = err instanceof Error ? err.message : 'llama-server process error';
      }
    });

    const healthy = await waitForHealth(port, childRef, 30000, 350);
    if (healthy && ctx.child === child) {
      ctx.state = 'ready';
      ctx.lastError = '';
    } else if (ctx.child === child) {
      stop();
      ctx.state = 'error';
      ctx.lastError = lastStderr.trim() || 'llama-server health check timed out';
    }

    return getStatus();
  }

  return {
    getStatus,
    scan,
    start,
    stop,
  };
}

module.exports = {
  buildSpawnEnv,
  classifyGgufModel,
  getAllowedModelDirs,
  isPathWithinAllowedDirs,
  scanModelsInDirs,
  findLlamaServerBinary,
  createLocalLlmManager,
};
