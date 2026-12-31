import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = join(root, 'dist');
const files = ['index.html', 'styles.css', 'site.js', 'favicon.svg', 'robots.txt', 'assets'];

for (const file of files) {
  if (!existsSync(join(root, file))) throw new Error('Missing site file: ' + file);
}
// Catch missing gallery files before publishing.
for (let i = 1; i <= 5; i++) {
  const photo = 'assets/gallery/featured-' + String(i).padStart(2, '0') + '.jpg';
  if (!existsSync(join(root, photo))) throw new Error('Missing gallery photo: ' + photo);
}

for (let i = 1; i <= 15; i++) {
  const photo = 'assets/gallery/mehendi-' + String(i).padStart(2, '0') + '.jpg';
  if (!existsSync(join(root, photo))) throw new Error('Missing gallery photo: ' + photo);
}
const html = readFileSync(join(root, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  const path = match[1];
  if (!/^(?:https?:|mailto:|tel:)/i.test(path) && !existsSync(join(root, path))) {
    throw new Error('Missing HTML asset: ' + path);
  }
}
// dist is generated entirely by this script.
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const file of files) cpSync(join(root, file), join(output, file), { recursive: true });
console.log('Static site built in dist/');
