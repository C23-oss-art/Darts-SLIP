import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = ['index.html', 'moulin.js', 'treasure.js', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png'];
const fail = (message) => { console.error(`FAIL: ${message}`); process.exitCode = 1; };
for (const name of required) if (!fs.existsSync(path.join(root, name))) fail(`missing file: ${name}`);
if (process.exitCode) process.exit();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
for (const icon of manifest.icons ?? []) {
  const url = String(icon.src ?? '').split(/[?#]/)[0];
  if (!url || /^([a-z]+:|\/\/|data:)/i.test(url)) continue;
  if (!fs.existsSync(path.join(root, url.replace(/^\.\//, '')))) fail(`missing manifest icon: ${url}`);
}
for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
  if (/\bsrc\s*=/.test(match[1])) continue;
  const refs = [...match[2].matchAll(/(?:import\s*\(|import\s+[^;]*?\s+from\s*)['"]([^'"]+)['"]/g)];
  for (const ref of refs) if (ref[1].startsWith('.') && !fs.existsSync(path.join(root, ref[1]))) fail(`missing script import: ${ref[1]}`);
}
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].filter((m) => !/\bsrc\s*=/.test(m[1])).map((m) => m[2]).filter((s) => s.trim());
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'slip-darts-check-'));
try {
  for (let i = 0; i < scripts.length; i++) {
    const file = path.join(temp, `inline-${i}.js`);
    fs.writeFileSync(file, scripts[i]);
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) fail(`inline script ${i + 1}: ${result.stderr || result.stdout}`);
  }
  for (const name of ['moulin.js', 'treasure.js', 'sw.js']) {
    const result = spawnSync(process.execPath, ['--check', path.join(root, name)], { encoding: 'utf8' });
    if (result.status !== 0) fail(`${name}: ${result.stderr || result.stdout}`);
  }
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
for (const [label, needle] of [
  ['TextDB form POST endpoint', "fetch('https://api.textdb.online/update/'"],
  ['TextDB POST body content type', "'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'"],
  ['TextDB form body fields', "'key=' + encodeURIComponent(relayConfig.key) + '&value='"],
  ['TextDB application status validation', 'Number(result.status) !== 1'],
  ['TV TextDB polling', 'function pollTextDb()'],
  ['visit-end gate', 'if (done) {\n      r = closeTurn(p, r);'],
  ['interim voice suppression', "} else {\n      r.say = '';\n    }"],
  ['bust/game-end priority guard', 'priorityVoice = /bust|dépassement|terminé'],
]) if (!html.includes(needle)) fail(`missing invariant: ${label}`);
if (process.exitCode) process.exit();
console.log(`OK — ${required.length} required files, ${scripts.length} inline script(s), 3 local scripts and relay/voice invariants checked.`);
