// Writes each route as full HTML, so crawlers that do not run JavaScript can read every word.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { renderAll } from '../dist-ssr/entry-server.js';

const template = readFileSync('dist/index.html', 'utf8');
const { pages, files } = renderAll();
for (const { file, html, head } of pages) {
  mkdirSync(dirname(`dist/${file}`), { recursive: true });
  writeFileSync(`dist/${file}`, template.replace('<!--head-->', () => head).replace('<!--app-->', () => html));
}
for (const [file, text] of Object.entries(files)) writeFileSync(`dist/${file}`, text);
rmSync('dist-ssr', { recursive: true });
console.log(`Prerendered ${pages.length} pages and ${Object.keys(files).join(', ')}`);
