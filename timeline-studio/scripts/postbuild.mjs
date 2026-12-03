// Moves the inlined module script after the page content so the <title> and
// meta tags stay at the top of dist/index.html.
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../dist/index.html', import.meta.url);
let html = readFileSync(file, 'utf8');
const m = html.match(/<script type="module" crossorigin>[\s\S]*?<\/script>\s*/);
if (!m) throw new Error('postbuild: inlined module script not found');
html = html.replace(m[0], '').trimEnd() + '\n' + m[0].trim() + '\n';
writeFileSync(file, html);
console.log(`postbuild: script moved to the end (${(html.length / 1024).toFixed(0)} kB)`);
