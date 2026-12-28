import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const require = createRequire(import.meta.url);
const {
  classifyGgufModel,
  isPathWithinAllowedDirs,
  scanModelsInDirs,
} = require('./localLlmManager.cjs') as {
  classifyGgufModel: (filename: string) => {
    family: string;
    isMiniCpm: boolean;
    recommendedLabel: string;
    priority: number;
  };
  isPathWithinAllowedDirs: (targetPath: string, allowedDirs: string[]) => boolean;
  scanModelsInDirs: (allowedDirs: string[]) => Array<{
    id: string;
    filename: string;
    fullPath: string;
    sizeMb: number;
    family: string;
    isMiniCpm: boolean;
    recommendedLabel: string;
  }>;
};

test('classifyGgufModel prioritizes MiniCPM5-2B > MiniCPM5-1B > Qwen > generic', () => {
  const c2b = classifyGgufModel('MiniCPM5-2B-Q4_K_M.gguf');
  const c1b = classifyGgufModel('minicpm5-1b-q4_k_m.gguf');
  const cOther = classifyGgufModel('MiniCPM4-Q4_K_M.gguf');
  const qwen = classifyGgufModel('Qwen2.5-1.5B-Instruct-Q4_K_M.gguf');
  const other = classifyGgufModel('mistral-7b-q4.gguf');

  assert.equal(c2b.isMiniCpm, true);
  assert.equal(c1b.isMiniCpm, true);
  assert.equal(cOther.isMiniCpm, true);
  assert.equal(qwen.family, 'qwen');
  assert.equal(other.family, 'other');

  assert.ok(c2b.priority < c1b.priority);
  assert.ok(c1b.priority < cOther.priority);
  assert.ok(cOther.priority < qwen.priority);
  assert.ok(qwen.priority < other.priority);
});

test('scanModelsInDirs filters to .gguf, deduplicates, and sorts by priority', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'speculum-llm-test-'));
  try {
    const dirA = path.join(tmpRoot, 'modelsA');
    fs.mkdirSync(dirA, { recursive: true });
    fs.writeFileSync(path.join(dirA, 'notes.txt'), 'ignore me');
    fs.writeFileSync(path.join(dirA, 'weights.bin'), 'ignore me');
    fs.writeFileSync(path.join(dirA, 'random-model.gguf'), Buffer.alloc(1024));
    fs.writeFileSync(path.join(dirA, 'Qwen2.5-1.5B-Q4_K_M.gguf'), Buffer.alloc(2048));
    fs.writeFileSync(path.join(dirA, 'MiniCPM5-1B-Q4_K_M.gguf'), Buffer.alloc(4096));
    fs.writeFileSync(path.join(dirA, 'MiniCPM5-2B-Q4_K_M.gguf'), Buffer.alloc(8192));

    const scanned = scanModelsInDirs([dirA, dirA]);
    assert.deepEqual(
      scanned.map((m) => m.filename),
      [
        'MiniCPM5-2B-Q4_K_M.gguf',
        'MiniCPM5-1B-Q4_K_M.gguf',
        'Qwen2.5-1.5B-Q4_K_M.gguf',
        'random-model.gguf',
      ],
    );
    assert.equal(scanned[0].isMiniCpm, true);
    assert.equal(scanned[2].family, 'qwen');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('isPathWithinAllowedDirs prevents path traversal and rejects non-.gguf files', () => {
  const allowed = [path.resolve('/tmp/speculum/models')];
  assert.equal(
    isPathWithinAllowedDirs(path.resolve('/tmp/speculum/models/MiniCPM5-2B-Q4_K_M.gguf'), allowed),
    true,
  );
  assert.equal(
    isPathWithinAllowedDirs(path.resolve('/tmp/speculum/models/../escape.gguf'), allowed),
    false,
  );
  assert.equal(
    isPathWithinAllowedDirs(path.resolve('/tmp/speculum/models/llama-server.exe'), allowed),
    false,
  );
});
