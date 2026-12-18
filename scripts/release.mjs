// Package only runtime assets. All paths are relative so repository subpaths work.
import { readFile, writeFile, mkdir, cp, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { Script, runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (p) => readFile(join(root, p), 'utf8');
const out = join(root, 'dist');
const files = ['index.html', 'assets', 'src'];
const page = await read('index.html');
const source = await read('src/case.js');
const bank = runInNewContext(source + '\nDATA');
assert.equal(bank.q.length, 8);
assert.equal(bank.ev.length, 8);
assert.equal(bank.lo.length, 3);
assert.equal(new Set([...bank.g, ...bank.quick].map((x) => x[0])).size, 21);
assert.equal(bank.g.find((row) => row[0] === 'TMC G1')[5], 'L');
for (const file of await readdir(join(root, 'src'))) {
  if (file.endsWith('.js')) new Script(await read('src/' + file), { filename: file });
  assert(page.includes('src/' + file), file + ' missing in index.html');
}
const types = { woff2: 'font/woff2', png: 'image/png', svg: 'image/svg+xml' };
async function inline(file) {
  const type = types[file.split('.').at(-1)];
  assert(type, 'Unexpected asset ' + file);
  return 'data:' + type + ';base64,' + (await readFile(join(root, file))).toString('base64');
}
let html = page;
for (const [tag, file] of page.matchAll(/<link[^>]+href="(src\/[^"]+.css)"[^>]*>/g)) {
  let css = await read(file);
  for (const [match, asset] of css.matchAll(/url\(["']?\.\.\/(assets\/[^"')]+)["']?\)/g)) {
    const uri = await inline(asset);
    css = css.replace(match, () => `url("${uri}")`);
  }
  html = html.replace(tag, () => '<style>' + css + '</style>');
}
for (const [tag, file] of page.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  const code = await read(file);
  html = html.replace(tag, () => '<script>' + code.replaceAll('</script', '<\\/script') + '</script>');
}
for (const [tag, file] of page.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)) {
  const uri = await inline(file);
  html = html.replace(tag, () => tag.replace(file, uri));
}
assert(!/(?:src|href)="(?:assets|src)\//.test(html));
for (const f of ['pixelify-sans', 'space-grotesk']) {
  const license = await read('assets/fonts/' + f + '-LICENSE.txt');
  html += '\n<!-- ' + license + ' -->';
}
await mkdir(out, { recursive: true });
for (const f of files) await cp(join(root, f), join(out, f), { recursive: true });
await writeFile(join(root, 'RavePass.html'), html);
console.log('Verified 21 goals and 8 paired questions. Built dist/ and standalone RavePass.html.');
