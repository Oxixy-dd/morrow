const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const build = path.join(root, '.expo', 'local-tests');
const files = ['types/models.ts', 'utils/date.ts', 'data/journal.ts', 'data/tarot.ts', 'data/tarot-inspiration.ts', 'services/validation.ts', 'services/local-store.ts', 'services/tarot.ts', 'services/growth.ts', 'services/history.ts', 'services/audio.ts'];
for (const file of files) {
  const source = fs.readFileSync(path.join(root, 'src', file), 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const destination = path.join(build, file.replace(/\.ts$/, '.js'));
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, output);
}
const result = spawnSync(process.execPath, ['--test', path.join(root, 'tests', 'local-data.test.cjs')], { stdio: 'inherit', env: { ...process.env, MORROW_TEST_BUILD: build } });
process.exitCode = result.status ?? 1;
