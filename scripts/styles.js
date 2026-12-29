/* A style decides how a line, a filled area, the paper and the letters look. It never changes the story.
   pal: bg, line, a, b, c, d, text.  boil: how many times a second the hand-drawn line changes (0 = still).
   paper(ctx, k)            draws the background once
   area(ctx, part, k)       fills one closed part;  part.pts = array of point lists in pixels
   line(ctx, pts, k)        draws one open or closed line; k.p = how much of it is drawn, 0..1
   finish(ctx, k)           goes over the whole picture at the end
   k also has: W, H, U (unit), rnd(seed) -> 0..1, pal, w (line width), role, t, seed */
(() => {
  const trace = (c, pts, close) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); };
  const traceAll = (c, lists) => { c.beginPath(); lists.forEach((pts) => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }); };
  const part = (pts, p) => { if (p >= 1) return pts; const n = p * (pts.length - 1), i = Math.floor(n), f = n - i, out = pts.slice(0, i + 1); if (pts[i + 1]) out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]); return out; };
  const wobble = (pts, amt, k) => { const phase = k.rnd(k.seed) * 99; return pts.map(([x, y], i) => [x + amt * Math.sin(i * 0.23 + phase) + amt * 0.5 * Math.sin(i * 0.71 + phase * 2), y + amt * Math.cos(i * 0.19 + phase * 1.3) + amt * 0.5 * Math.cos(i * 0.63 + phase)]); };
  const solid = (c, col, k) => { c.fillStyle = col; c.fillRect(0, 0, k.W, k.H); };
  const grain = (c, k, n, alpha, col = '#000') => { c.fillStyle = col; for (let i = 0; i < n; i++) { c.globalAlpha = alpha * k.rnd(i + 0.3); const s = (0.6 + 1.6 * k.rnd(i + 0.7)) * k.U; c.fillRect(k.rnd(i) * k.W, k.rnd(i + 0.5) * k.H, s, s); } c.globalAlpha = 1; };
  const pen = (c, pts, k, col, w, close) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; trace(c, part(pts, k.p), close && k.p >= 1); c.stroke(); };
  const box = (lists) => { const a = lists.flat(), xs = a.map((p) => p[0]), ys = a.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const clipTo = (c, lists, fn) => { c.save(); traceAll(c, lists); c.clip('evenodd'); fn(box(lists)); c.restore(); };
  const flat = (c, a, k) => { c.fillStyle = k.pal[a.f]; traceAll(c, a.pts); c.fill('evenodd'); };

  window.KIT = { trace, traceAll, part, wobble, solid, grain, pen, box, clipTo, flat };
  window.STYLES = {
    filigree: { about: 'Twisted gold wire and small grains on dark velvet, with a light that runs along the wire. For jewellery stories.',
      pal: { bg: '#2A1430', line: '#D9B25F', a: '#D9B25F22', b: '#8E3FA3', c: '#D9B25F33', d: '#FFF9DA22', text: '#FFF9DA' }, boil: 0,
      paper(c, k) { const g = c.createRadialGradient(k.W / 2, k.H * 0.42, 0, k.W / 2, k.H / 2, Math.max(k.W, k.H) * 0.7); g.addColorStop(0, '#4A2552'); g.addColorStop(1, k.pal.bg); solid(c, g, k); grain(c, k, 1500, 0.12, '#fff'); },
      area(c, a, k) { flat(c, a, k); if (a.f === 'b') clipTo(c, a.pts, ([x0, y0, x1, y1]) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#FFFFFF66'); g.addColorStop(0.45, '#FFFFFF00'); g.addColorStop(1, '#00000055'); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); }); },
      line(c, pts, k) { const q = part(pts, k.p); c.lineCap = 'round'; c.shadowColor = '#00000088'; c.shadowBlur = 6 * k.U; c.shadowOffsetY = 3 * k.U; pen(c, pts, k, '#7A5A22', k.w * 1.25); c.shadowColor = 'transparent';
        pen(c, pts, k, k.pal.line, k.w * 0.8); c.strokeStyle = '#FFF1C2'; c.lineWidth = k.w * 0.3; c.setLineDash([k.w * 0.7, k.w * 0.8]); trace(c, q); c.stroke(); c.setLineDash([]);
        const step = Math.max(6, Math.round(pts.length / 7)); for (let i = 0; i < q.length; i += step) { c.fillStyle = k.pal.line; c.beginPath(); c.arc(q[i][0], q[i][1], k.w * 0.95, 0, 7); c.fill(); c.fillStyle = '#FFF6D8'; c.beginPath(); c.arc(q[i][0] - k.w * 0.25, q[i][1] - k.w * 0.25, k.w * 0.35, 0, 7); c.fill(); }
        const at = Math.floor(((k.t * 0.35) % 1) * q.length), spot = q[at]; if (spot && k.p >= 1) { const g = c.createRadialGradient(spot[0], spot[1], 0, spot[0], spot[1], k.w * 2.4); g.addColorStop(0, '#FFFFFFB0'); g.addColorStop(1, '#FFFFFF00'); c.fillStyle = g; c.beginPath(); c.arc(spot[0], spot[1], k.w * 2.4, 0, 7); c.fill(); } } },

    stitch: { about: 'Leather pieces sewn with thick thread; the stitches appear one by one. For bags, wallets and workshop stories.',
      pal: { bg: '#6B4226', line: '#F3E3C0', a: '#A4683B', b: '#C98B4B', c: '#4A2B18', d: '#E0C49A', text: '#FFF3DC' }, boil: 0,
      paper(c, k) { solid(c, k.pal.bg, k); for (let i = 0; i < 2600; i++) { const x = k.rnd(i) * k.W, y = k.rnd(i + 0.5) * k.H, r = (3 + 9 * k.rnd(i + 0.2)) * k.U; c.strokeStyle = i % 2 ? '#00000018' : '#FFFFFF0E'; c.lineWidth = 1.5 * k.U; c.beginPath(); c.arc(x, y, r, k.rnd(i + 0.9) * 6, k.rnd(i + 0.9) * 6 + 2.4); c.stroke(); } },
      area(c, a, k) { c.save(); c.shadowColor = '#00000080'; c.shadowBlur = 14 * k.U; c.shadowOffsetY = 7 * k.U; flat(c, a, k); c.restore(); clipTo(c, a.pts, ([x0, y0, x1, y1]) => { for (let i = 0; i < 160; i++) { c.strokeStyle = i % 2 ? '#00000022' : '#FFFFFF16'; c.lineWidth = 1.4 * k.U; c.beginPath(); c.arc(x0 + k.rnd(i + k.seed) * (x1 - x0), y0 + k.rnd(i + 0.4 + k.seed) * (y1 - y0), 6 * k.U, i, i + 2.2); c.stroke(); } }); },
      line(c, pts, k) { let len = 0, next = 0, on = true; const q = part(pts, k.p), dash = k.w * 2.6, gap = k.w * 1.5; let from = q[0]; for (let i = 1; i < q.length; i++) { len += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (len >= next + (on ? dash : gap) || i === q.length - 1) { if (on) { c.lineCap = 'round'; for (const [col, w, o] of [['#00000070', 1, 0.35], [k.pal.line, 0.85, 0], ['#FFFFFF80', 0.25, -0.18]]) { c.strokeStyle = col; c.lineWidth = k.w * w; c.beginPath(); c.moveTo(from[0], from[1] + o * k.w); c.lineTo(q[i][0], q[i][1] + o * k.w); c.stroke(); } } next = len; on = !on; from = q[i]; } } } },

    enamel: { about: 'Cloisonne: bright glass colours poured between raised gold walls. For Georgian craft, history, stones.',
      pal: { bg: '#0F2B46', line: '#E2B857', a: '#1F7A6B', b: '#B3263C', c: '#2F5FA8', d: '#F2E6C4', text: '#F7E7B8' }, boil: 0,
      paper(c, k) { solid(c, k.pal.bg, k); c.strokeStyle = '#E2B85726'; c.lineWidth = 2 * k.U; const s = 120 * k.U; for (let y = 0; y < k.H + s; y += s) for (let x = (Math.round(y / s) % 2) * s / 2; x < k.W + s; x += s) { c.beginPath(); c.arc(x, y, s * 0.48, 0, 7); c.stroke(); } },
      area(c, a, k) { flat(c, a, k); clipTo(c, a.pts, ([x0, y0, x1, y1]) => { const g = c.createRadialGradient(x0 + (x1 - x0) * 0.32, y0 + (y1 - y0) * 0.28, 0, (x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) * 0.8); g.addColorStop(0, '#FFFFFF70'); g.addColorStop(0.35, '#FFFFFF10'); g.addColorStop(1, '#00000050'); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); }); },
      line(c, pts, k) { pen(c, pts, k, '#6E4E16', k.w * 1.35); pen(c, pts, k, k.pal.line, k.w); c.save(); c.translate(-k.w * 0.15, -k.w * 0.2); pen(c, pts, k, '#FFF0BF', k.w * 0.28); c.restore(); } },

    chalk: { about: 'Dusty chalk on a dark board. For lessons and "how it is made".',
      pal: { bg: '#26352F', line: '#F4F1E6', a: '#8FC7B5', b: '#F2C46D', c: '#E58F7B', d: '#F4F1E6', text: '#F8F5EA' }, boil: 5,
      paper(c, k) { solid(c, k.pal.bg, k); c.filter = `blur(${40 * k.U}px)`; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { c.strokeStyle = '#FFFFFF08'; c.lineWidth = (60 + 120 * k.rnd(i)) * k.U; c.beginPath(); c.moveTo(k.rnd(i + 0.2) * k.W, k.rnd(i + 0.4) * k.H); c.lineTo(k.rnd(i + 0.6) * k.W, k.rnd(i + 0.8) * k.H); c.stroke(); } c.filter = 'none'; },
      area(c, a, k) { clipTo(c, a.pts, ([x0, y0, x1, y1]) => { c.strokeStyle = k.pal[a.f]; const s = 11 * k.U; for (let v = x0 - (y1 - y0), i = 0; v < x1; v += s, i++) { c.globalAlpha = 0.28 + 0.3 * k.rnd(i + k.seed); c.lineWidth = s * 0.55; c.beginPath(); c.moveTo(v, y1); c.lineTo(v + (y1 - y0), y0); c.stroke(); } c.globalAlpha = 1; }); },
      line(c, pts, k) { for (let i = 0; i < 3; i++) { c.globalAlpha = 0.55; pen(c, wobble(pts, 1.8 * k.U, { ...k, seed: k.seed + i }), k, k.pal.line, k.w * 0.45); } c.globalAlpha = 1; const q = part(pts, k.p); c.fillStyle = k.pal.bg; q.forEach(([x, y], i) => { if (k.rnd(i + k.seed) > 0.45) c.fillRect(x + (k.rnd(i + 0.1) - 0.5) * k.w * 1.4, y + (k.rnd(i + 0.6) - 0.5) * k.w * 1.4, 2.6 * k.U, 2.6 * k.U); }); } },

    ink: { about: 'One loaded brush on rice paper, thick to thin, with soft grey washes. Quiet and slow.',
      pal: { bg: '#F4EFE4', line: '#1D1B1A', a: '#8A8780', b: '#A3243B', c: '#5B5853', d: '#D9D3C5', text: '#1D1B1A' }, boil: 3,
      paper(c, k) { solid(c, k.pal.bg, k); grain(c, k, 3500, 0.1, '#6B5B3E'); },
      area(c, a, k) { c.save(); c.filter = `blur(${5 * k.U}px)`; for (let i = 0; i < 3; i++) { c.globalAlpha = a.f === 'b' ? 0.34 : 0.2; c.fillStyle = k.pal[a.f]; traceAll(c, a.pts.map((p) => wobble(p, 7 * k.U, { ...k, seed: i + 3 }))); c.fill('evenodd'); } c.restore(); },
      line(c, pts, k) { const q = part(wobble(pts, 1.4 * k.U, k), k.p), n = pts.length; c.strokeStyle = k.pal.line; c.lineCap = 'round'; for (let i = 1; i < q.length; i++) { const u = i / n; c.lineWidth = k.w * (0.35 + 1.35 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.08)), 0.8) * (0.8 + 0.4 * Math.sin(u * 9 + k.rnd(1) * 6))); c.beginPath(); c.moveTo(...q[i - 1]); c.lineTo(...q[i]); c.stroke(); } } },

    papercut: { about: 'Layers of coloured card with real shadows. Friendly, good for offers and holidays.',
      pal: { bg: '#F7F1E3', line: '#00000000', a: '#3E1F44', b: '#D98A3D', c: '#8C4A6E', d: '#FFFFFF', text: '#3E1F44' }, boil: 0,
      paper(c, k) { solid(c, k.pal.bg, k); ['#EDE4D3', '#E3D6BF', '#D8C7AB'].forEach((col, i) => { c.save(); c.shadowColor = '#00000030'; c.shadowBlur = 24 * k.U; c.shadowOffsetY = -6 * k.U; c.fillStyle = col; c.beginPath(); c.moveTo(-50, k.H + 50); const y = k.H * (0.72 + i * 0.09); for (let x = -50; x <= k.W + 50; x += 20) c.lineTo(x, y + Math.sin(x / (170 * k.U) + i * 2) * 34 * k.U); c.lineTo(k.W + 50, k.H + 50); c.fill(); c.restore(); }); },
      area(c, a, k) { c.save(); c.shadowColor = '#00000055'; c.shadowBlur = 16 * k.U; c.shadowOffsetX = 4 * k.U; c.shadowOffsetY = 9 * k.U; flat(c, a, k); c.restore(); clipTo(c, a.pts, () => { c.strokeStyle = '#FFFFFF38'; c.lineWidth = 3 * k.U; traceAll(c, a.pts); c.stroke(); }); },
      line(c, pts, k) { if (k.role) return; c.save(); c.shadowColor = '#00000045'; c.shadowBlur = 6 * k.U; c.shadowOffsetY = 4 * k.U; pen(c, pts, k, k.over ? k.pal.d : k.pal.c, k.w * (k.over ? 0.6 : 1.1)); c.restore(); } },

    blueprint: { about: 'White technical lines on blue with a grid. For construction, sizes, how a clasp works.',
      pal: { bg: '#17427A', line: '#EAF3FF', a: '#FFFFFF14', b: '#FFFFFF2E', c: '#FFFFFF1F', d: '#FFFFFF0A', text: '#FFFFFF' }, boil: 0,
      paper(c, k) { solid(c, k.pal.bg, k); for (const [s, col] of [[27, '#FFFFFF12'], [135, '#FFFFFF2A']]) { c.strokeStyle = col; c.lineWidth = 1.4 * k.U; c.beginPath(); for (let x = 0; x < k.W; x += s * k.U) { c.moveTo(x, 0); c.lineTo(x, k.H); } for (let y = 0; y < k.H; y += s * k.U) { c.moveTo(0, y); c.lineTo(k.W, y); } c.stroke(); } },
      area(c, a, k) { flat(c, a, k); if (a.f === 'b') clipTo(c, a.pts, ([x0, y0, x1, y1]) => { c.strokeStyle = '#FFFFFF55'; c.lineWidth = 1.5 * k.U; for (let v = x0 - (y1 - y0); v < x1; v += 14 * k.U) { c.beginPath(); c.moveTo(v, y1); c.lineTo(v + y1 - y0, y0); c.stroke(); } }); },
      line(c, pts, k) { pen(c, pts, k, k.pal.line, k.w * 0.42); const e = part(pts, k.p).at(-1); if (k.p < 1 && k.p > 0) { c.strokeStyle = '#FFFFFFAA'; c.lineWidth = 1.5 * k.U; c.beginPath(); c.moveTo(e[0] - 26 * k.U, e[1]); c.lineTo(e[0] + 26 * k.U, e[1]); c.moveTo(e[0], e[1] - 26 * k.U); c.lineTo(e[0], e[1] + 26 * k.U); c.stroke(); } } },

    neon: { about: 'Glass tubes that flicker on in the dark. For evening openings, sales, music.',
      pal: { bg: '#0E0A16', line: '#FF5FA8', a: '#FF5FA8', b: '#5FE3FF', c: '#FFC857', d: '#B388FF', text: '#FFF4FB' }, boil: 0,
      paper(c, k) { solid(c, k.pal.bg, k); const bw = 150 * k.U, bh = 58 * k.U; c.strokeStyle = '#FFFFFF0B'; c.lineWidth = 3 * k.U; for (let y = 0, r = 0; y < k.H; y += bh, r++) for (let x = (r % 2) * -bw / 2; x < k.W; x += bw) c.strokeRect(x, y, bw, bh); },
      area() {},
      line(c, pts, k) { const on = k.p >= 1 ? 1 : k.rnd(Math.floor(k.t * 22) + k.seed) > 0.35 ? 1 : 0.25, col = k.pal[k.role] || k.pal.line; c.save(); c.globalAlpha = on; c.shadowColor = col; c.shadowBlur = 38 * k.U; pen(c, pts, k, col, k.w * 0.9); c.shadowBlur = 14 * k.U; pen(c, pts, k, col, k.w * 0.7); c.shadowBlur = 0; pen(c, pts, k, '#FFFFFFE6', k.w * 0.28); c.restore(); } },

    riso: { about: 'Two-ink print with dots and colours slightly out of place. For posters and fairs.',
      pal: { bg: '#F6F0E1', line: '#2D3A8C', a: '#F2655A', b: '#2D3A8C', c: '#F7B733', d: '#F6C9C0', text: '#2D3A8C' }, boil: 4,
      paper(c, k) { solid(c, k.pal.bg, k); grain(c, k, 4000, 0.12, '#2D3A8C'); },
      area(c, a, k) { c.save(); c.globalCompositeOperation = 'multiply'; c.translate((5 + 2 * k.rnd(k.seed)) * k.U, (-4 + 2 * k.rnd(k.seed + 0.5)) * k.U); if (a.f === 'a' || a.f === 'd') flat(c, a, k); else { c.globalAlpha = 0.35; flat(c, a, k); c.globalAlpha = 1; clipTo(c, a.pts, ([x0, y0, x1, y1]) => { c.fillStyle = k.pal[a.f]; const s = 13 * k.U; for (let y = y0, r = 0; y < y1 + s; y += s * 0.87, r++) for (let x = x0 + (r % 2) * s / 2; x < x1 + s; x += s) { c.beginPath(); c.arc(x, y, s * (0.18 + 0.32 * ((y - y0) / (y1 - y0 || 1))), 0, 7); c.fill(); } }); } c.restore(); },
      line(c, pts, k) { c.save(); c.globalCompositeOperation = 'multiply'; pen(c, pts, k, k.pal.line, k.w * 0.6); c.restore(); } },

    watercolor: { about: 'Wet edges, colour that pools, a thin pencil line. For stones, nature, soft stories.',
      pal: { bg: '#FBF8F1', line: '#4A4550', a: '#5C9AA8', b: '#8A4FA0', c: '#D08A5B', d: '#E8C987', text: '#3E2C46' }, boil: 0,
      paper(c, k) { solid(c, k.pal.bg, k); grain(c, k, 5000, 0.07, '#8A7A5A'); },
      area(c, a, k) { c.save(); c.globalCompositeOperation = 'multiply'; for (let i = 0; i < 9; i++) { c.globalAlpha = 0.11; c.fillStyle = k.pal[a.f]; traceAll(c, a.pts.map((p) => wobble(p, (2 + i * 1.5) * k.U, { ...k, seed: i * 7.3 }))); c.fill('evenodd'); } c.globalAlpha = 0.32; c.strokeStyle = k.pal[a.f]; c.lineWidth = 3.5 * k.U; traceAll(c, a.pts.map((p) => wobble(p, 3 * k.U, { ...k, seed: 7.3 }))); c.stroke(); c.restore(); },
      line(c, pts, k) { c.globalAlpha = 0.75; pen(c, wobble(pts, 1.5 * k.U, { ...k, seed: 2 }), k, k.pal.line, k.w * 0.26); c.globalAlpha = 1; } },

    oneline: { about: 'A single thin line that draws everything, with one spot of colour. Elegant and spare.',
      pal: { bg: '#FFFCF0', line: '#3E1F44', a: '#00000000', b: '#EAD9A8', c: '#00000000', d: '#00000000', text: '#3E1F44' }, boil: 0,
      paper(c, k) { solid(c, k.pal.bg, k); },
      area(c, a, k) { if (a.f !== 'b') return; c.save(); c.translate(14 * k.U, 12 * k.U); flat(c, a, k); c.restore(); },
      line(c, pts, k) { pen(c, pts, k, k.pal.line, k.w * 0.38); } },

    pixel: { about: 'Chunky pixels and few colours, like an old game. For quick jokes and "level up" offers.',
      pal: { bg: '#2B2350', line: '#17122E', a: '#E0607E', b: '#FFD166', c: '#7C5CFF', d: '#9BE7D8', text: '#FFFFFF' }, boil: 0, grid: 9, fps: 12,
      paper(c, k) { solid(c, k.pal.bg, k); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.2 + 0.6 * k.rnd(i + 0.1); c.fillRect(k.rnd(i) * k.W, k.rnd(i + 0.5) * k.H * 0.8, 9 * k.U, 9 * k.U); } c.globalAlpha = 1; },
      area: flat,
      line(c, pts, k) { pen(c, pts, k, k.over || k.role ? k.pal.line : k.pal.d, k.w * 1.1); } },
  };
})();
