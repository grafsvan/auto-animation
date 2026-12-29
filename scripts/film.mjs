#!/usr/bin/env node
// node scripts/film.mjs film.json --out film.mp4 [--still 1,3] [--check] [--scale 0.5] [--style chalk] [--size 9:16] [--audio FILE]
// node scripts/film.mjs --styles sheet.png [--draw ring]      one picture with every style
// node scripts/film.mjs --drawings sheet.png                  one picture with every drawing
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, fail, fontCss, loadBrand, openPage, parseArgs, parseSize, readJson, renderVideo } from './lib.mjs';

const a = parseArgs();
const read = (f) => fs.readFileSync(path.join(ROOT, 'scripts', f), 'utf8');
const file = a._[0] && path.resolve(a._[0]), base = file ? path.dirname(file) : process.cwd();
const ownDirs = [path.join(base, 'styles'), process.env.ANIMATION_STYLES].filter((d) => d && fs.existsSync(d));
const own = ownDirs.flatMap((d) => fs.readdirSync(d).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(d, f), 'utf8'))).join('\n');
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
const build = (film, brand, [W, H]) => `<!doctype html><html><meta charset="utf-8"><style>${fontCss(brand)} html,body{margin:0;overflow:hidden;background:#000}canvas{display:block}</style>
<body><canvas id="c" width="${W}" height="${H}"></canvas><script>window.DATA=${safe(JSON.stringify({ film, brand, W, H, custom: {} }))}</script>
<script>${read('shapes.js')}</script><script>${read('styles.js')}</script><script>${read('styles-craft.js')}</script><script>${read('styles-art.js')}</script><script>${safe(own)}</script><script>${read('stage.js')}</script></body></html>`;

async function sheet(out, scenes, cols, cell) { // many small stills joined in one picture
  if (typeof out !== 'string') fail('give the name of the picture, for example --styles sheet.png');
  const page = await openPage(build({ scenes }, loadBrand('neutral'), [cell, cell]), [cell, cell]), shots = [];
  try { await page.evaluate('window.ready'); for (let i = 0; i < scenes.length; i++) { await page.evaluate(`window.seek(${i * 4 + 3})`); shots.push((await page.shot('png')).toString('base64')); } } finally { await page.close(); }
  const rows = Math.ceil(shots.length / cols), size = [cols * cell, rows * cell];
  const p2 = await openPage(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${cell}px);background:#fff">${shots.map((s) => `<img style="display:block" src="data:image/png;base64,${s}">`).join('')}</body>`, size);
  try { await p2.evaluate('Promise.all([...document.images].map((i) => i.decode()))'); fs.writeFileSync(out, await p2.shot('png')); } finally { await p2.close(); }
  console.log(`wrote ${out}`);
}
const names = (f, key) => { const w = {}; new Function('window', [read(f), ...(key === 'STYLES' ? [read('styles-craft.js'), read('styles-art.js'), own] : [])].join('\n'))(w); return w[key]; };

if (a.styles) {
  const st = names('styles.js', 'STYLES'); Object.entries(st).forEach(([n, s]) => console.log(`${n}: ${s.about || ''}`));
  if (a.styles !== true) await sheet(a.styles, Object.keys(st).map((style) => ({ style, transition: 'cut', actors: [{ draw: a.draw || 'ring', y: 44, size: 68, enter: 'none', at: 0 }], texts: [{ say: style, y: 90, size: 90, at: 0 }] })), Object.keys(st).length > 16 ? 8 : 4, Object.keys(st).length > 16 ? 300 : 420);
} else if (a.drawings) {
  const sh = Object.keys(names('shapes.js', 'SHAPES')); console.log(sh.join(', '));
  if (a.drawings !== true) await sheet(a.drawings, sh.map((draw) => ({ style: a.style || 'enamel', transition: 'cut', actors: [{ draw, y: 44, size: 68, enter: 'none', at: 0 }], texts: [{ say: draw, y: 90, size: 90, at: 0 }] })), 6, 260);
} else {
  if (!file) fail('usage: node scripts/film.mjs film.json --out film.mp4 | --styles sheet.png | --drawings sheet.png');
  const film = readJson(file); if (!film.scenes?.length) fail('the film has no scenes'); if (a.style) { film.style = a.style; film.scenes.forEach((s) => delete s.style); }
  if (!film.style && film.scenes.some((s) => !s.style)) fail('choose a style: "style": "filigree" (see --styles)');
  const size = parseSize(a.size || film.size, Number(a.scale || 1)), fps = Number(a.fps || film.fps || 24), brand = loadBrand(a.brand || film.brand, a.brand ? process.cwd() : base);
  const page = await openPage(build(film, brand, size), size), out = path.resolve(a.out || file.replace(/\.json$/i, '.mp4')); fs.mkdirSync(path.dirname(out), { recursive: true });
  try {
    await page.evaluate('window.ready'); const info = await page.evaluate('window.info'); console.log(`${size.join('x')}, ${fps} fps, ${info.duration.toFixed(2)} s, ${film.scenes.length} scenes`);
    if (a.still) for (const t of String(a.still).split(',').map(Number)) { const f = out.replace(/\.\w+$/, `-${t}s.png`); await page.evaluate(`window.seek(${t})`); fs.writeFileSync(f, await page.shot('png')); console.log('wrote ' + f); }
    else if (!a.check) { await renderVideo(page, { out, fps, duration: info.duration, audio: a.audio || (film.audio && path.resolve(base, film.audio)) }); fs.writeFileSync(out.replace(/\.\w+$/, '.cues.json'), JSON.stringify(info, null, 1)); console.log('wrote ' + out); }
  } catch (e) { console.error('ERROR: ' + e.message); process.exitCode = 1; } finally { await page.close(); }
}
