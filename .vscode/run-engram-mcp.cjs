const { spawn } = require('node:child_process');
const { join } = require('node:path');

const repoRoot = join(__dirname, '..');
const command = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const args = [
  'exec',
  'engram-mcp-server',
  '--mode=universal',
  '--project-root',
  repoRoot,
];

const child = spawn(command, args, {
  cwd: repoRoot,
  shell: process.platform === 'win32',
  stdio: 'inherit',
  env: process.env,
});

child.on('error', (error) => {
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