// Валидация статических файлов: все файлы на месте, ссылки из index.html ведут на существующие файлы.
import { readFileSync, existsSync } from 'node:fs';

const required = ['index.html', 'css/style.css', 'src/app.js', 'src/logic.js'];
let failed = false;
for (const f of required) {
  if (!existsSync(f)) { console.error(`Нет файла: ${f}`); failed = true; }
}
const html = readFileSync('index.html', 'utf8');
for (const [, ref] of html.matchAll(/(?:href|src)="([^"#:]+)"/g)) {
  if (!existsSync(ref)) { console.error(`Битая ссылка в index.html: ${ref}`); failed = true; }
}
if (!/<title>.+<\/title>/.test(html)) { console.error('Нет <title>'); failed = true; }
if (failed) process.exit(1);
console.log('Проверка сайта пройдена');
