import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = ['index.html', 'moulin.js', 'treasure.js', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png'];
const fail = (message) => { console.error(`ÉCHEC: ${message}`); process.exitCode = 1; };
for (const name of required) if (!fs.existsSync(path.join(root, name))) fail(`fichier manquant: ${name}`);
if (process.exitCode) process.exit();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
for (const icon of manifest.icons ?? []) {
  const url = String(icon.src ?? '').split(/[?#]/)[0];
  if (!url || /^([a-z]+:|\/\/|data:)/i.test(url)) continue;
  if (!fs.existsSync(path.join(root, url.replace(/^\.\//, '')))) fail(`icône du manifest absente: ${url}`);
}
for (const match of html.matchAll(/\b(?:src|href)=["'](\.[^"']+)["']/g)) {
  const ref = match[1].split(/[?#]/)[0];
  if (/\.(?:html|js|json|png|svg|webmanifest)$/i.test(ref) && !fs.existsSync(path.join(root, ref.replace(/^\.\//, '')))) fail(`ressource locale absente: ${ref}`);
}
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
  .filter((m) => !/\bsrc\s*=/.test(m[1]))
  .map((m) => m[2]).filter((code) => code.trim());
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'slip-darts-check-'));
try {
  for (let i = 0; i < scripts.length; i++) {
    const file = path.join(temp, `inline-${i}.js`);
    fs.writeFileSync(file, scripts[i]);
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) fail(`script inline ${i + 1}: ${result.stderr || result.stdout}`);
  }
  for (const name of ['moulin.js', 'treasure.js', 'sw.js']) {
    const result = spawnSync(process.execPath, ['--check', path.join(root, name)], { encoding: 'utf8' });
    if (result.status !== 0) fail(`${name}: ${result.stderr || result.stdout}`);
  }
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
if (!html.includes("'https://api.textdb.online/update/'") || !html.includes("'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'")) fail('POST TextDB form-encoded absent');
if (!html.includes("Number(apiResult.status) !== 1")) fail('contrôle de statut applicatif TextDB absent');
if (!html.includes('var visitComplete = turnFinished || completingThirdDart || m.status === \'done\';')) fail('condition de fin de volée/annonce absente');
if (!html.includes("if (visitComplete) {") || !html.includes("} else {\n      spoken = '';\n    }\n    window.setMultiplier(1);")) fail('garde empêchant l’annonce par fléchette absente');
console.log(`OK — ${required.length} fichiers présents, ${scripts.length} scripts inline et 3 scripts externes locaux syntaxiquement vérifiés; invariants TextDB/voix confirmés.`);
