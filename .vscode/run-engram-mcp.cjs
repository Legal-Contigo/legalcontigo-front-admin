/* eslint-disable @typescript-eslint/no-require-imports */

const { existsSync } = require('node:fs');
const { spawn } = require('node:child_process');
const { join } = require('node:path');

const repoRoot = join(__dirname, '..');
const engramArgs = [
  '--mode=universal',
  '--project-root',
  repoRoot,
];

const localEntrypoint = join(
  repoRoot,
  'node_modules',
  'engram-mcp-server',
  'dist',
  'index.js',
);

const candidateCommands = [];

if (existsSync(localEntrypoint)) {
  candidateCommands.push({
    command: process.execPath,
    args: [localEntrypoint, ...engramArgs],
  });
}

if (process.platform === 'win32') {
  candidateCommands.push(
    {
      command: 'corepack.cmd',
      args: ['pnpm', 'exec', 'engram-mcp-server', ...engramArgs],
    },
    {
      command: 'pnpm.cmd',
      args: ['exec', 'engram-mcp-server', ...engramArgs],
    },
  );
} else {
  candidateCommands.push(
    {
      command: 'corepack',
      args: ['pnpm', 'exec', 'engram-mcp-server', ...engramArgs],
    },
    {
      command: 'pnpm',
      args: ['exec', 'engram-mcp-server', ...engramArgs],
    },
  );
}

function spawnCandidate(index) {
  const candidate = candidateCommands[index];

  if (!candidate) {
    console.error(
      '[engram-wrapper] No fue posible iniciar Engram. Ejecuta pnpm install o verifica que Corepack/pnpm esté disponible en PATH.',
    );
    process.exit(1);
  }

  const child = spawn(candidate.command, candidate.args, {
    cwd: repoRoot,
    shell: false,
    stdio: 'inherit',
    env: process.env,
  });

  child.on('error', (error) => {
    if (error && error.code === 'ENOENT') {
      spawnCandidate(index + 1);
      return;
    }

    console.error('[engram-wrapper] Failed to start Engram MCP server:', error);
    process.exit(1);
  });

  child.on('exit', (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }

    process.exit(code ?? 0);
  });
}

spawnCandidate(0);