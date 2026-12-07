const { spawnSync } = require('node:child_process');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const cli = path.join(root, 'node_modules', 'expo', 'bin', 'cli');
const result = spawnSync(process.execPath, [cli, 'export', '--platform', 'web', '--output-dir', 'dist'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, MORROW_GITHUB_PAGES: '1', EXPO_NO_TELEMETRY: '1' },
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
require('./prepare-pages.cjs');
