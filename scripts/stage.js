/* Draws the film. One canvas, one function of time: window.seek(t). */
(() => {
  const { film, brand, W, H, custom } = window.DATA;
  const U = Math.min(W, H) / 1080, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, p) => a + (b - a) * p;
  const fail = (m) => { throw new Error(m); };
  const smooth = (x) => x * x * (3 - 2 * x), out = (x) => 1 - Math.pow(1 - x, 3), back = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  const bounce = (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; };
  const rnd = (s) => { const x = Math.sin((s + 1.7) * 127.1) * 43758.5453; return x - Math.floor(x); };
  const canvas = document.getElementById('c'), main = canvas.getContext('2d');
  const styleOf = (name) => { const base = window.STYLES[name] || fail(`unknown style "${name}". Styles: ${Object.keys(window.STYLES).join(', ')}`); return { ...base, pal: { ...base.pal, ...(custom.palette || {}), ...(film.palette || {}) } }; };
  const SHAPES = { ...window.SHAPES, ...(film.shapes || {}) };

  // SVG path -> lists of points, once per shape. Even spacing makes "draw" run at an even speed.
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'path'), cache = {};
  const points = (name) => cache[name] ||= lay((SHAPES[name] || fail(`unknown drawing "${name}". Drawings: ${Object.keys(SHAPES).join(', ')}`)).map((p) => {
    // Every sub-path is measured alone, starting from an absolute M.
    const subs = p.d.match(/M[^M]*/g) || fail(`drawing "${name}": every path starts with a capital M`);
    return { f: p.f, w: p.w || 1, pts: subs.map((d) => { svg.setAttribute('d', d); const len = svg.getTotalLength(), n = Math.max(2, Math.ceil(len / 0.9)); return Array.from({ length: n + 1 }, (_, i) => { const q = svg.getPointAtLength((len * i) / n); return [q.x, q.y]; }); }) };
  }));
  // A line that lies on a filled part is a detail and may use a light colour; a free line (a handle, a sunray) must stay visible.
  function lay(parts) { const areas = []; for (const p of parts) { p.over = p.pts.map((l) => !p.f && areas.some((a) => l.filter(([x, y]) => main.isPointInPath(a, x, y, 'evenodd')).length > l.length / 2)); if (p.f) { const a = new Path2D(); p.pts.forEach((l) => { l.forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y))); a.closePath(); }); areas.push(a); } } return parts; }

  const place = (a, t) => { // where the actor is, how big, how turned
    let x = a.x ?? 50, y = a.y ?? 50, r = a.rotate || 0, s = 1, o = 1; const p = clamp((t - a.at) / a.enterTime);
    if (a.to) { const m = smooth(clamp((t - (a.to.at ?? a.at + a.enterTime)) / (a.to.time || 1.5))); x = mix(x, a.to.x ?? x, m); y = mix(y, a.to.y ?? y, m); r = mix(r, a.to.rotate ?? r, m); s = mix(1, a.to.scale ?? 1, m); }
    const local = Math.max(0, t - a.at), sp = a.speed || 1;
    if (a.loop === 'float') y += Math.sin(local * 1.9 * sp) * 1.1; if (a.loop === 'sway') r += Math.sin(local * 2.1 * sp) * 7; if (a.loop === 'spin') r += local * 60 * sp;
    if (a.loop === 'pulse') s *= 1 + 0.05 * Math.sin(local * 5 * sp); if (a.loop === 'drive') x += local * 9 * sp;
    if (a.enter === 'pop') s *= Math.max(0, back(p)); if (a.enter === 'grow') s *= out(p); if (a.enter === 'drop') y = mix(-20, y, bounce(p));
    if (a.enter === 'left') x = mix(-25, x, out(p)); if (a.enter === 'right') x = mix(125, x, out(p)); if (a.enter === 'fade') o = p;
    if (a.exit !== undefined) o *= 1 - clamp((t - a.exit) / 0.4);
    return { x: (x / 100) * W, y: (y / 100) * H, r: (r * Math.PI) / 180, s, o, draw: a.enter === 'draw' ? p : 1 };
  };

  function drawActor(ctx, a, t, st, sceneIndex, ai) {
    if (t < a.at) return; const g = place(a, t); if (g.o <= 0 || g.s <= 0.001) return;
    const size = ((a.size ?? 40) / 100) * Math.min(W, H) * g.s, cos = Math.cos(g.r), sin = Math.sin(g.r), flip = a.flip ? -1 : 1;
    const map = ([x, y]) => { const u = ((x - 50) / 100) * size * flip, v = ((y - 50) / 100) * size; return [g.x + u * cos - v * sin, g.y + u * sin + v * cos]; };
    const parts = points(a.draw), total = parts.reduce((n, p) => n + p.pts.length, 0); let index = 0;
    const layer = g.o < 1 ? fresh('actor') : ctx; const boil = st.boil ? Math.floor(t * st.boil) : 0;
    parts.forEach((p, pi) => {
      const lists = p.pts.map((l) => l.map(map)), role = a.color && p.f ? a.color : p.f, lines = clamp(g.draw / 0.75), fill = clamp((g.draw - 0.6) / 0.4);
      const k = { W, H, U, rnd, pal: st.pal, t, role, over: false, seed: ai * 13 + pi * 3 + boil * 7.7 + sceneIndex };
      if (p.f && fill > 0) { layer.save(); layer.globalAlpha = fill; if (fill < 1) { const tmp = fresh('fill'); st.area(tmp, { f: role, pts: lists }, k); layer.drawImage(tmp.canvas, 0, 0); } else st.area(layer, { f: role, pts: lists }, k); layer.restore(); }
      lists.forEach((l, li) => { const pr = clamp(lines * total - index); index += 1; if (pr > 0) { layer.save(); st.line(layer, l, { ...k, over: p.over[li], p: pr, w: Math.max(2.5 * U, 11 * U * p.w * (a.weight || 1) * Math.pow(size / (430 * U), 0.5)) }); layer.restore(); } });
    });
    if (layer !== ctx) { ctx.save(); ctx.globalAlpha = g.o; ctx.drawImage(layer.canvas, 0, 0); ctx.restore(); }
  }

  const buffers = {}; // reusable layers
  const fresh = (name, w = W, h = H) => { const b = buffers[name] ||= document.createElement('canvas').getContext('2d'); if (b.canvas.width !== w || b.canvas.height !== h) { b.canvas.width = w; b.canvas.height = h; } b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, w, h); return b; };
  const papers = {}; // the background is drawn once per style and palette
  const paper = (name, st) => papers[name] ||= (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; st.paper(c.getContext('2d'), { W, H, U, rnd, pal: st.pal, t: 0 }); return c; })();

  const layout = (ctx, text, size, max) => { ctx.font = `500 ${size}px "${brand.font}"`; const lines = []; String(text).split('\n').forEach((para) => { let cur = ''; para.split(/\s+/).forEach((w) => { const n = cur ? cur + ' ' + w : w; if (cur && ctx.measureText(n).width > max) { lines.push(cur); cur = w; } else cur = n; }); lines.push(cur); }); return lines; };
  function drawText(ctx, x, t, st) {
    if (t < x.at) return; let size = (x.size || 74) * U; const max = ((x.width || 84) / 100) * W; let lines = layout(ctx, x.say, size, max);
    while (size > 20 * U && (lines.length > (x.lines || 4) || lines.some((l) => ctx.measureText(l).width > max))) { size *= 0.94; lines = layout(ctx, x.say, size, max); }
    const lh = size * 1.28, cx = ((x.x ?? 50) / 100) * W, top = ((x.y ?? 84) / 100) * H - (lines.length * lh) / 2; let n = 0;
    const alpha = x.exit === undefined ? 1 : 1 - clamp((t - x.exit) / 0.35);
    lines.forEach((line, li) => { const ws = line.split(' '), space = ctx.measureText(' ').width, wd = ctx.measureText(line).width; let px = x.align === 'left' ? ((x.x ?? 8) / 100) * W : cx - wd / 2; ws.forEach((w) => { const p = out(clamp((t - x.at - n++ * 0.09) / 0.45)); ctx.save(); ctx.globalAlpha = p * alpha; ctx.fillStyle = x.color ? st.pal[x.color] || x.color : st.pal.text; ctx.textBaseline = 'middle'; if (st.halo) { ctx.strokeStyle = st.pal.bg; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.26; ctx.strokeText(w, px, top + lh * (li + 0.5) + (1 - p) * size * 0.35); } ctx.fillText(w, px, top + lh * (li + 0.5) + (1 - p) * size * 0.35); ctx.restore(); px += ctx.measureText(w).width + space; }); });
  }

  let clock = 0;
  const scenes = film.scenes.map((raw, i) => {
    const s = { duration: 4, transition: i ? 'fade' : 'cut', transitionTime: 0.6, ...raw }; const name = s.style || film.style; s.st = styleOf(name); s.key = name; s.over = s.transition === 'cut' ? 0 : s.transitionTime;
    if (!['cut', 'fade', 'wipe', 'iris', 'up'].includes(s.transition)) fail(`scene ${i + 1}: unknown transition "${s.transition}"`);
    s.start = Math.max(0, clock - s.over); clock = s.start + s.duration;
    s.actors = (s.actors || []).map((a, j) => { const enter = a.enter || 'draw'; if (!['draw', 'pop', 'grow', 'drop', 'left', 'right', 'fade', 'none'].includes(enter)) fail(`scene ${i + 1}: unknown enter "${enter}"`); points(a.draw); return { at: 0.2 + j * 0.5, enterTime: enter === 'draw' ? 1.4 : 0.8, ...a, enter }; });
    s.texts = (s.texts || (s.text ? [{ say: s.text }] : [])).map((x) => ({ at: 0.6, ...x })); return s;
  });
  const SOUND = { draw: 'scribble', pop: 'pop', drop: 'thump', left: 'whoosh', right: 'whoosh', grow: 'pop' };
  window.info = { duration: clock, cues: scenes.flatMap((s, i) => s.actors.filter((a) => SOUND[a.enter]).map((a) => ({ t: +(s.start + a.at + (a.enter === 'drop' ? a.enterTime * 0.36 : 0)).toFixed(3), kind: SOUND[a.enter], scene: i + 1 }))).sort((a, b) => a.t - b.t) };

  function drawScene(ctx, s, t, i) {
    const local = s.st.fps ? Math.floor(t * s.st.fps) / s.st.fps : t; ctx.drawImage(paper(s.key, s.st), 0, 0);
    const p = smooth(clamp(t / s.duration)), cam = { from: { zoom: 1, x: 50, y: 50 }, ...(s.camera || {}) }, A = { zoom: 1, x: 50, y: 50, ...cam.from }, B = { ...A, ...cam.to };
    const z = mix(A.zoom, B.zoom, p), fx = (mix(A.x, B.x, p) / 100) * W, fy = (mix(A.y, B.y, p) / 100) * H;
    const world = fresh('world'); s.actors.forEach((a, j) => drawActor(world, a, local, s.st, i, j));
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-fx, -fy); ctx.drawImage(world.canvas, 0, 0); ctx.restore();
    if (s.st.grid) { const g = s.st.grid * U, w = Math.ceil(W / g), h = Math.ceil(H / g), small = fresh('small', w, h); small.drawImage(ctx.canvas, 0, 0, w, h); ctx.imageSmoothingEnabled = false; ctx.drawImage(small.canvas, 0, 0, w, h, 0, 0, w * g, h * g); ctx.imageSmoothingEnabled = true; }
    s.st.finish?.(ctx, { W, H, U, rnd, pal: s.st.pal, t }); s.texts.forEach((x) => drawText(ctx, x, local, s.st));
  }
  window.seek = (t) => scenes.forEach((s, i) => {
    if (t < s.start - 1e-6 || (t >= s.start + s.duration && i < scenes.length - 1)) return;
    const sc = fresh('scene' + (i % 2)); drawScene(sc, s, t - s.start, i); const p = s.over ? smooth(clamp((t - s.start) / s.over)) : 1;
    main.save(); if (s.transition === 'fade') main.globalAlpha = p; if (p < 1 && s.transition === 'wipe') { main.beginPath(); main.rect(0, 0, W * p, H); main.clip(); } if (p < 1 && s.transition === 'iris') { main.beginPath(); main.arc(W / 2, H / 2, p * Math.hypot(W, H) / 2, 0, 7); main.clip(); }
    main.drawImage(sc.canvas, 0, s.transition === 'up' ? (1 - p) * H : 0); main.restore();
  });
  window.ready = (async () => { await document.fonts.load(`500 40px "${brand.font}"`, 'აბგ АБВ abc 123'); window.seek(0); })();
})();
