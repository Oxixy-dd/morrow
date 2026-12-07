const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const files = [...new Set(execFileSync('git', ['-C', root, 'ls-files', '--cached', '--others', '--exclude-standard', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean))];
const blocked = /(^|\/)(node_modules|\.expo|dist|work|outputs|backups|secrets)(\/|$)|(^|\/)\.env(?:\..*)?$|\.(?:pem|key|p12|pfx|keystore|jks|sqlite3?|db|log|backup|bak)$/i;
const signatures = [
  ['private key', /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],
  ['API secret', /\bsk-[A-Za-z0-9_-]{24,}\b/],
  ['AWS access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['credential in URL', /https?:\/\/[^\s/:]+:[^\s/@]+@/],
];
const issues = [];
let checked = 0; let bytes = 0;
for (const file of files) {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) continue;
  if (blocked.test(file)) issues.push(`${file}: private/generated file must not be tracked`);
  const content = fs.readFileSync(absolute); bytes += content.length; checked++;
  if (/\.(?:[cm]?[jt]sx?|json|ya?ml|md|txt|svg)$|(^|\/)\.gitignore$/.test(file)) {
    for (const [label, signature] of signatures) if (signature.test(content.toString('utf8'))) issues.push(`${file}: possible ${label}`);
  }
}
if (issues.length) { console.error(issues.join('\n')); process.exitCode = 1; }
else console.log(`Public source audit passed: ${checked} files, ${(bytes / 1024 / 1024).toFixed(2)} MB. No blocked file names or common secret signatures found.`);
