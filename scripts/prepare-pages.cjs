const fs = require('node:fs');
const path = require('node:path');

const dist = path.resolve(__dirname, '..', 'dist');
for (const route of ['journal', 'growth', 'profile']) {
  const html = path.join(dist, `${route}.html`);
  if (!fs.existsSync(html)) throw new Error(`Missing static route: ${route}.html`);
  // GitHub Pages resolves /route/ via route/index.html. Keep route.html as well
  // so both explicit HTML links and directory URLs are valid without an SPA rewrite.
  fs.mkdirSync(path.join(dist, route), { recursive: true });
  fs.copyFileSync(html, path.join(dist, route, 'index.html'));
}
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log('Prepared /morrow static routes and .nojekyll.');
