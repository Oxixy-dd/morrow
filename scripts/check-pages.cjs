const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dist = path.resolve(__dirname, '..', 'dist');
const routes = ['index.html', 'journal.html', 'growth.html', 'profile.html', 'journal/index.html', 'growth/index.html', 'profile/index.html'];
let checked = 0;
for (const route of routes) {
  const html = fs.readFileSync(path.join(dist, route), 'utf8');
  assert.match(html, /<title>Morrow<\/title>/, `Wrong title in ${route}`);
  for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    const url = match[1];
    if (/^(data:|https?:|mailto:)/.test(url)) continue;
    assert.ok(url.startsWith('/morrow/'), `Unprefixed URL in ${route}: ${url}`);
    const asset = decodeURIComponent(url.slice('/morrow/'.length).split(/[?#]/)[0]);
    assert.ok(fs.existsSync(path.join(dist, asset)), `Missing asset in ${route}: ${url}`);
    checked++;
  }
}
assert.ok(fs.existsSync(path.join(dist, '.nojekyll')), 'Missing .nojekyll');
assert.ok(fs.existsSync(path.join(dist, 'favicon.ico')), 'Missing favicon');
const audio = fs.readdirSync(path.join(dist, 'assets', 'assets', 'audio')).filter(file => file.endsWith('.wav'));
assert.equal(audio.length, 3, 'Expected all three bundled local sounds');
const sources = fs.readdirSync(path.join(dist, '_expo', 'static', 'js', 'web')).filter(file => file.endsWith('.js'));
const bundles = sources.map(file => fs.readFileSync(path.join(dist, '_expo', 'static', 'js', 'web', file), 'utf8')).join('\n');
assert.ok(bundles.includes('/morrow/assets/'), 'Bundled asset URLs need the /morrow prefix');
console.log(`Pages output verified: ${routes.length} route files, ${checked} asset references, favicon, audio, and .nojekyll.`);
