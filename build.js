const fs = require('fs');
const path = require('path');

const root = __dirname;
const outDir = path.join(root, 'public');

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const cssHtml = fs.readFileSync(path.join(root, 'css.html'), 'utf8');
const jsHtml = fs.readFileSync(path.join(root, 'js.html'), 'utf8');

const bundled = indexHtml
  .replace(/<\?!=\s*include\(['"]css['"]\);\s*\?>/g, () => cssHtml)
  .replace(/<\?!=\s*include\(['"]js['"]\);\s*\?>/g, () => jsHtml);

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), bundled, 'utf8');
console.log('Built public/index.html (' + bundled.length + ' bytes)');
