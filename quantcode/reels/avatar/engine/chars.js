// Tierfiguren: Fuchs, Bulle, Baer. Statische Teile (Fell, Schattierung) werden einmal gerendert,
// Gesicht, Ohren und Pfoten werden pro Frame animiert.
const TAU = Math.PI * 2;
const LW = 1000, LH = 1100, OX = 500, OY = 520;
const layerCache = {};
function layer(key, fn) {
  if (!layerCache[key]) {
    const c = document.createElement('canvas'); c.width = LW; c.height = LH;
    const g = c.getContext('2d'); g.translate(OX, OY); fn(g); layerCache[key] = c;
  }
  return layerCache[key];
}
const put = (c) => x.drawImage(c, -OX, -OY);

// Weiche 3D-Flaeche: Verlauf, Innenschatten, Fellstriche, Randlicht
function soft(g, path, o) {
  const [lx, ly, r] = o.light;
  const grad = g.createRadialGradient(lx, ly, 10, lx, ly, r);
  grad.addColorStop(0, o.c[0]); grad.addColorStop(.55, o.c[1]); grad.addColorStop(1, o.c[2]);
  g.beginPath(); path(g); g.fillStyle = grad; g.fill();
  g.save(); g.beginPath(); path(g); g.clip();
  if (o.fur) {
    const [n, len, a, b] = o.fur; g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const px = lx + (rnd(i * 3 + 1) - .5) * r * 2.2, py = ly + (rnd(i * 3 + 2) - .35) * r * 2.2;
      const ang = Math.atan2(py - ly, px - lx) + (rnd(i * 3 + 3) - .5) * .5;
      const l = len * (.5 + rnd(i + 17));
      g.strokeStyle = i % 2 ? a : b; g.lineWidth = 1.6 + rnd(i + 5) * 1.8;
      g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(ang) * l * .5, py + Math.sin(ang) * l * .5 + 3, px + Math.cos(ang) * l, py + Math.sin(ang) * l + 5); g.stroke();
    }
  }
  const inner = (col, blur, dx, dy) => {
    g.save(); g.shadowColor = col; g.shadowBlur = blur; g.shadowOffsetX = dx; g.shadowOffsetY = dy;
    g.beginPath(); g.rect(-3000, -3000, 6000, 6000); path(g); g.fillStyle = '#000'; g.fill('evenodd'); g.restore();
  };
  inner(o.shade || 'rgba(30,10,0,.55)', 46, -12, -20);
  if (o.rim) inner(o.rim, 22, -13, 6);
  g.restore();
}
// Fellkante: kleine Bueschel entlang einer Ellipse
function tufts(g, cx, cy, rx, ry, color, n, len, from = 0, to = TAU) {
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const a = from + (to - from) * i / n, d = .09 + rnd(i) * .05;
    const l = len * (.5 + rnd(i + 40));
    g.beginPath();
    g.moveTo(cx + Math.cos(a - d) * rx * .96, cy + Math.sin(a - d) * ry * .96);
    g.quadraticCurveTo(cx + Math.cos(a) * (rx + l), cy + Math.sin(a) * (ry + l), cx + Math.cos(a + d * 1.6) * (rx + l * .55), cy + Math.sin(a + d * 1.6) * (ry + l * .55));
    g.lineTo(cx + Math.cos(a + d) * rx * .96, cy + Math.sin(a + d) * ry * .96);
    g.fill();
  }
}
const ell = (cx, cy, rx, ry) => (g) => { g.moveTo(cx + rx, cy); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.closePath(); };

// ---------- Auge ----------
function eye(ex, ey, r, side, o) {
  const open = clamp(o.open, 0, 1.2);
  if (open < .12) {
    x.strokeStyle = o.lash; x.lineWidth = 11; x.lineCap = 'round';
    x.beginPath(); x.moveTo(ex - r, ey + 2); x.quadraticCurveTo(ex, ey - r * (o.happy ? .75 : -.3), ex + r, ey + 2); x.stroke(); return;
  }
  const ry = r * 1.12 * Math.max(open, .2) * (o.wide || 1), rx = r * (o.wide || 1);
  // Augenhoehle
  x.fillStyle = 'rgba(40,15,5,.28)'; x.beginPath(); x.ellipse(ex, ey - 3, rx + 7, ry + 8, 0, 0, TAU); x.fill();
  x.save(); x.beginPath(); x.ellipse(ex, ey, rx, ry, 0, 0, TAU);
  const w = x.createLinearGradient(0, ey - ry, 0, ey + ry); w.addColorStop(0, '#cfd6ea'); w.addColorStop(.4, '#ffffff'); w.addColorStop(1, '#eef1fb');
  x.fillStyle = w; x.fill(); x.clip();
  const ix = ex + o.lookX - side * 2, iy = ey + o.lookY + 3, ir = r * .72;
  const ig = x.createRadialGradient(ix, iy + ir * .45, 2, ix, iy, ir);
  ig.addColorStop(0, o.iris[0]); ig.addColorStop(.6, o.iris[1]); ig.addColorStop(1, o.iris[2]);
  x.fillStyle = ig; x.beginPath(); x.arc(ix, iy, ir, 0, TAU); x.fill();
  x.fillStyle = '#0a0a14'; x.beginPath(); x.ellipse(ix, iy, ir * (o.slit ? .34 : .5), ir * (o.slit ? .66 : .5), 0, 0, TAU); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(ix + ir * .34, iy - ir * .38, ir * .27, 0, TAU); x.fill();
  x.globalAlpha = .85; x.beginPath(); x.arc(ix - ir * .35, iy + ir * .34, ir * .12, 0, TAU); x.fill(); x.globalAlpha = 1;
  // Lid bei ernstem Blick schraeg
  if (o.angry) {
    x.fillStyle = o.lid; x.beginPath(); x.moveTo(ex - rx - 4, ey - ry - 4); x.lineTo(ex + rx + 4, ey - ry - 4);
    x.lineTo(ex + rx + 4, ey - ry * (side < 0 ? .2 : .75)); x.lineTo(ex - rx - 4, ey - ry * (side < 0 ? .75 : .2)); x.closePath(); x.fill();
  }
  x.restore();
  x.strokeStyle = o.lash; x.lineWidth = 8; x.lineCap = 'round';
  x.beginPath(); x.ellipse(ex, ey, rx, ry, 0, Math.PI * 1.06, Math.PI * 1.94); x.stroke();
}
function brows(y, dx, color, mood, amp, thick) {
  for (const d of [-1, 1]) {
    let by = y - amp * 7, inner = 0, outer = 0;
    if (mood === 'wow') by -= 18;
    if (mood === 'serious') { inner = 22; outer = -8; }
    if (mood === 'smirk' && d === 1) by -= 16;
    if (mood === 'happy') by -= 6;
    x.strokeStyle = color; x.lineWidth = thick; x.lineCap = 'round';
    x.beginPath(); x.moveTo(d * (dx - 38), by + inner); x.quadraticCurveTo(d * dx, by - 18, d * (dx + 42), by + 6 + outer); x.stroke();
  }
}
// ---------- Maul ----------
function muzzleMouth(y, wScale, m, mood, fangs, lip) {
  const w = 52 * m.w * wScale * (mood === 'happy' ? 1.12 : 1), open = m.o * 52 * (mood === 'wow' ? 1.15 : 1);
  const curl = mood === 'serious' ? -6 : (mood === 'happy' ? 16 : 9);
  x.lineCap = 'round'; x.strokeStyle = lip;
  if (open < 6) {
    x.lineWidth = 7;
    x.beginPath(); x.moveTo(-w, y - curl * .4); x.quadraticCurveTo(-w * .45, y + curl * 1.3, 0, y); x.quadraticCurveTo(w * .45, y + curl * 1.3, w, y - curl * .4 - (mood === 'smirk' ? 10 : 0)); x.stroke();
    return;
  }
  const path = () => { x.beginPath(); x.moveTo(-w, y); x.quadraticCurveTo(-w * .45, y + 6, 0, y - 3); x.quadraticCurveTo(w * .45, y + 6, w, y); x.bezierCurveTo(w * .78, y + open * 1.25, -w * .78, y + open * 1.25, -w, y); x.closePath(); };
  x.save(); path(); x.fillStyle = '#4d0f1e'; x.fill(); x.clip();
  x.fillStyle = '#ff7d8c'; x.beginPath(); x.ellipse(0, y + open * .92, w * .6, open * .45, 0, 0, TAU); x.fill();
  x.strokeStyle = 'rgba(190,40,70,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, y + open * .6); x.lineTo(0, y + open); x.stroke();
  x.fillStyle = '#fff';
  if (fangs) for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * w * .62, y - 2); x.lineTo(d * w * .46, y + Math.min(open * .5, 18) + 4); x.lineTo(d * w * .3, y - 2); x.fill(); }
  else { x.beginPath(); x.roundRect(-w * .6, y - 8, w * 1.2, 16 + Math.min(open * .16, 8), 8); x.fill(); }
  x.restore(); path(); x.strokeStyle = lip; x.lineWidth = 6; x.stroke();
}
function nose(cx, cy, w, h, c1, c2) {
  const g = x.createRadialGradient(cx - w * .25, cy - h * .4, 2, cx, cy, w); g.addColorStop(0, c1); g.addColorStop(1, c2);
  x.fillStyle = g; x.beginPath(); x.moveTo(cx - w, cy - h * .3); x.bezierCurveTo(cx - w * .7, cy - h * 1.25, cx + w * .7, cy - h * 1.25, cx + w, cy - h * .3);
  x.bezierCurveTo(cx + w * .75, cy + h * .45, cx + w * .2, cy + h, cx, cy + h); x.bezierCurveTo(cx - w * .2, cy + h, cx - w * .75, cy + h * .45, cx - w, cy - h * .3); x.fill();
  x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(cx - w * .3, cy - h * .45, w * .3, h * .18, -.35, 0, TAU); x.fill();
}

// ---------- Koerper ----------
const torso = (g) => { g.moveTo(-96, 85); g.bezierCurveTo(-220, 105, -340, 160, -380, 300); g.lineTo(-430, 560); g.lineTo(430, 560); g.lineTo(380, 300); g.bezierCurveTo(340, 160, 220, 105, 96, 85); g.closePath(); };
function suit(g, rim, jacket, tie) {
  soft(g, torso, { c: jacket, light: [-90, 130, 520], rim });
  g.beginPath(); g.moveTo(-98, 92); g.lineTo(0, 330); g.lineTo(98, 92); g.closePath(); g.fillStyle = '#eef2ff'; g.fill();
  g.fillStyle = tie; g.beginPath(); g.moveTo(-28, 150); g.lineTo(28, 150); g.lineTo(20, 186); g.lineTo(44, 330); g.lineTo(0, 385); g.lineTo(-44, 330); g.lineTo(-20, 186); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(-20, 186); g.lineTo(20, 186); g.lineTo(0, 205); g.fill();
  for (const d of [-1, 1]) {
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(d * 104, 88); g.lineTo(d * 12, 146); g.lineTo(d * 74, 188); g.closePath(); g.fill();
    g.fillStyle = jacket[1]; g.beginPath(); g.moveTo(d * 108, 90); g.lineTo(d * 170, 190); g.lineTo(d * 108, 215); g.lineTo(d * 150, 236); g.lineTo(d * 6, 400); g.lineTo(d * 66, 196); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 4; g.stroke();
  }
}
function hoodie(g, rim, col, string) {
  soft(g, torso, { c: col, light: [-90, 130, 520], rim });
  g.strokeStyle = col[0]; g.lineWidth = 42; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-134, 96); g.quadraticCurveTo(-90, 212, 0, 222); g.quadraticCurveTo(90, 212, 134, 96); g.stroke();
  g.strokeStyle = string; g.lineWidth = 10;
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 48, 212); g.quadraticCurveTo(d * 60, 280, d * 52, 338); g.stroke(); g.fillStyle = string; g.beginPath(); g.roundRect(d * 52 - 9, 330, 18, 38, 9); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.8)'; g.font = F(34, 700); g.textAlign = 'center'; g.fillText(DATA.cfg.brand || '', 0, 430);
}
// ---------- Pfoten (Gesten) ----------
function paw(side, p, type, t, skin, sleeve, pad) {
  if (p <= .01) return;
  const px = side * lerp(300, 318, p), py = lerp(640, type === 'point' ? 60 : 95, back(p));
  x.save();
  // Aermel
  x.strokeStyle = sleeve; x.lineWidth = 108; x.lineCap = 'round';
  x.beginPath(); x.moveTo(side * 345, 560); x.quadraticCurveTo(side * 425, py + 215, px, py + 78); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 5; x.beginPath(); x.moveTo(side * 380, 540); x.quadraticCurveTo(side * 465, py + 215, px + side * 46, py + 80); x.stroke();
  x.translate(px, py);
  x.rotate(type === 'wave' ? Math.sin(t * 11) * .32 : side * (type === 'point' ? -.12 : .18) + Math.sin(t * 3 + side) * .04);
  const g = x.createRadialGradient(-18, -22, 5, 0, 0, 90); g.addColorStop(0, skin[0]); g.addColorStop(.6, skin[1]); g.addColorStop(1, skin[2]);
  x.fillStyle = g; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 24;
  if (type === 'point') { x.beginPath(); x.roundRect(-side * 14 - 22, -150, 44, 142, 22); x.fill(); }
  x.beginPath(); x.ellipse(0, 12, 66, 62, 0, 0, TAU); x.fill();
  x.beginPath(); x.ellipse(-side * 58, 4, 24, 36, -side * .6, 0, TAU); x.fill();
  if (type !== 'point') for (const fx of [-36, 0, 36]) { x.beginPath(); x.ellipse(fx, -42 + Math.abs(fx) * .18, 21, 30, fx * .006, 0, TAU); x.fill(); }
  x.shadowBlur = 0; x.fillStyle = pad;
  if (type !== 'point') { x.beginPath(); x.ellipse(0, 20, 30, 24, 0, 0, TAU); x.fill(); for (const fx of [-34, 0, 34]) { x.beginPath(); x.arc(fx, -40 + Math.abs(fx) * .2, 10, 0, TAU); x.fill(); } }
  else { x.strokeStyle = pad; x.lineWidth = 6; x.lineCap = 'round'; for (const fx of [-6, 22, 46]) { x.beginPath(); x.arc(side * fx - side * 4, -22 + fx * .22, 17, Math.PI * 1.05, Math.PI * 1.95); x.stroke(); } }
  x.restore();
}

// ---------- Figuren ----------
const CHARS = {
  fuchs: {
    name: 'Fuchs', skin: ['#ffb066', '#ee7a2b', '#a8480f'], pad: '#5a2a14', sleeve: '#17806c',
    body(g, rim) { hoodie(g, rim, ['#2fd3ae', '#1a9a80', '#0b4a40'], '#fff3d6'); },
    ear(g, rim) {
      soft(g, (c) => { c.moveTo(-86, 40); c.bezierCurveTo(-96, -70, -50, -170, 6, -206); c.bezierCurveTo(60, -150, 92, -50, 80, 46); c.closePath(); }, { c: ['#ff9d48', '#e56d1f', '#8e3a0b'], light: [-30, -80, 200], rim, fur: [260, 14, 'rgba(255,200,140,.4)', 'rgba(130,50,0,.4)'] });
      g.save(); g.beginPath(); g.moveTo(-70, -128); g.bezierCurveTo(-40, -180, -14, -196, 6, -206); g.bezierCurveTo(30, -182, 48, -158, 60, -128); g.quadraticCurveTo(0, -150, -70, -128); g.fillStyle = '#3a1b0c'; g.fill(); g.restore();
      soft(g, (c) => { c.moveTo(-46, 30); c.bezierCurveTo(-54, -50, -26, -108, 4, -134); c.bezierCurveTo(34, -96, 54, -34, 46, 34); c.closePath(); }, { c: ['#fff4e2', '#f7d4ac', '#b87a4e'], light: [0, -20, 130] });
      tufts(g, 0, 20, 44, 40, '#fff0da', 14, 26, Math.PI, TAU);
    },
    earPos: [[-138, -226, -.42], [138, -226, .42]],
    head(g, rim) {
      const shape = (c) => { c.moveTo(0, -300); c.bezierCurveTo(130, -300, 208, -210, 212, -100); c.bezierCurveTo(262, -52, 270, -8, 286, 12); c.bezierCurveTo(230, 20, 214, 40, 196, 48); c.bezierCurveTo(150, 112, 70, 140, 0, 142); c.bezierCurveTo(-70, 140, -150, 112, -196, 48); c.bezierCurveTo(-214, 40, -230, 20, -286, 12); c.bezierCurveTo(-270, -8, -262, -52, -212, -100); c.bezierCurveTo(-208, -210, -130, -300, 0, -300); c.closePath(); };
      soft(g, shape, { c: ['#ffab55', '#ec7726', '#97410e'], light: [-55, -170, 420], rim, fur: [1500, 18, 'rgba(255,205,150,.42)', 'rgba(140,55,0,.35)'] });
      // weisse Wangen und Schnauze
      soft(g, (c) => { c.moveTo(0, -22); c.bezierCurveTo(36, -30, 60, 10, 112, 4); c.bezierCurveTo(176, -6, 232, -14, 286, 12); c.bezierCurveTo(230, 20, 214, 40, 196, 48); c.bezierCurveTo(150, 112, 70, 140, 0, 142); c.bezierCurveTo(-70, 140, -150, 112, -196, 48); c.bezierCurveTo(-214, 40, -230, 20, -286, 12); c.bezierCurveTo(-232, -14, -176, -6, -112, 4); c.bezierCurveTo(-60, 10, -36, -30, 0, -22); c.closePath(); }, { c: ['#ffffff', '#fdf0dc', '#d7b48e'], light: [-20, 10, 280], shade: 'rgba(120,60,10,.4)', fur: [600, 15, 'rgba(255,255,255,.8)', 'rgba(205,165,125,.45)'] });
      tufts(g, 0, -255, 46, 40, '#f98a37', 9, 46, Math.PI * 1.12, Math.PI * 1.88);
    },
    face(t, m, mood, e) {
      for (const d of [-1, 1]) eye(d * 82, -92, 46, d, { ...e(d), iris: ['#c6ff8a', '#38b26a', '#0d4d36'], slit: true, lash: '#3a1b0c', lid: '#e87424' });
      brows(-166, 82, '#7a330a', mood, envAt(t), 15);
      nose(0, -4, 36, 25, '#5a4048', '#140a0e');
      x.strokeStyle = '#4a2414'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 21); x.lineTo(0, 40); x.stroke();
      muzzleMouth(42, 1.05, m, mood, true, '#4a2414');
      x.fillStyle = 'rgba(120,60,20,.5)'; for (const d of [-1, 1]) for (const [a, b] of [[62, 16], [78, 34], [92, 8]]) { x.beginPath(); x.arc(d * a, b, 4, 0, TAU); x.fill(); }
    },
    extra(g) {},
  },
  baer: {
    name: 'Bär', skin: ['#b57e52', '#8a5632', '#4c2b16'], pad: '#d8a779', sleeve: '#222c55',
    body(g, rim) { suit(g, rim, ['#36447e', '#222c55', '#0e1329'], '#e8374f'); },
    ear(g, rim) {
      soft(g, ell(0, -20, 84, 82), { c: ['#b17a4d', '#86522f', '#492912'], light: [-24, -50, 150], rim, fur: [260, 12, 'rgba(220,170,125,.42)', 'rgba(50,25,8,.4)'] });
      soft(g, ell(0, -10, 46, 46), { c: ['#f0c39a', '#d29a6d', '#8a5c3a'], light: [-10, -24, 80] });
    },
    earPos: [[-168, -228, -.22], [168, -228, .22]],
    head(g, rim) {
      tufts(g, 0, -90, 214, 212, '#8a5632', 90, 15);
      soft(g, ell(0, -88, 218, 214), { c: ['#bb8456', '#8b5733', '#4a2913'], light: [-60, -180, 420], rim, fur: [1700, 15, 'rgba(225,180,135,.38)', 'rgba(55,28,8,.38)'] });
      soft(g, ell(0, 34, 122, 96), { c: ['#fbe3c4', '#e9c199', '#a97750'], light: [-30, -5, 170], fur: [320, 10, 'rgba(255,240,215,.55)', 'rgba(150,100,60,.35)'] });
      tufts(g, 0, -284, 40, 28, '#9a6540', 8, 38, Math.PI * 1.15, Math.PI * 1.85);
    },
    face(t, m, mood, e) {
      for (const d of [-1, 1]) eye(d * 80, -112, 38, d, { ...e(d), iris: ['#ffd27a', '#b8711f', '#4a2606'], lash: '#2c1608', lid: '#8b5733' });
      brows(-176, 80, '#3f2210', mood, envAt(t), 19);
      // Brille
      x.strokeStyle = '#ffd35c'; x.lineWidth = 8; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 10; x.shadowOffsetY = 6;
      for (const d of [-1, 1]) { x.beginPath(); x.arc(d * 80, -108, 62, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(d * 142, -112); x.lineTo(d * 204, -138); x.stroke(); }
      x.beginPath(); x.moveTo(-18, -114); x.quadraticCurveTo(0, -130, 18, -114); x.stroke(); x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
      x.strokeStyle = 'rgba(255,255,255,.38)'; x.lineWidth = 7; for (const d of [-1, 1]) { x.beginPath(); x.arc(d * 80, -108, 48, 3.55, 4.15); x.stroke(); }
      nose(0, -10, 46, 31, '#6a4a44', '#170b08');
      x.strokeStyle = '#4a2a16'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 20); x.lineTo(0, 46); x.stroke();
      muzzleMouth(48, 1.1, m, mood, false, '#4a2a16');
    },
    extra() {},
  },
  bulle: {
    name: 'Bulle', skin: ['#8d5a48', '#62362a', '#331a12'], pad: '#c79a80', sleeve: '#23252f',
    body(g, rim) { suit(g, rim, ['#454a5e', '#23252f', '#0b0c12'], '#2fd39a'); },
    ear(g, rim) {
      soft(g, (c) => { c.moveTo(0, 30); c.bezierCurveTo(40, -34, 130, -50, 168, -12); c.bezierCurveTo(128, 44, 56, 66, 0, 30); c.closePath(); }, { c: ['#86503d', '#5f3327', '#301810'], light: [50, -20, 150], rim, fur: [140, 11, 'rgba(210,150,120,.35)', 'rgba(35,12,4,.4)'] });
      soft(g, (c) => { c.moveTo(36, 24); c.bezierCurveTo(66, -14, 112, -26, 140, -8); c.bezierCurveTo(112, 26, 70, 38, 36, 24); c.closePath(); }, { c: ['#f2b5a4', '#d98a7c', '#8f4c42'], light: [80, 0, 90] });
    },
    earPos: [[-182, -156, 0], [182, -156, 0]], mirrorEar: true,
    head(g, rim) {
      // Hoerner
      for (const d of [-1, 1]) {
        soft(g, (c) => { c.moveTo(d * 96, -258); c.bezierCurveTo(d * 190, -270, d * 262, -300, d * 270, -398); c.bezierCurveTo(d * 330, -318, d * 308, -206, d * 156, -190); c.closePath(); }, { c: ['#fffaf0', '#eadbb8', '#9c8356'], light: [d * 190, -300, 180], rim, shade: 'rgba(90,60,20,.5)' });
        g.strokeStyle = 'rgba(140,110,70,.45)'; g.lineWidth = 4;
        for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(d * (146 + k * 30), -252 - k * 6); g.quadraticCurveTo(d * (170 + k * 32), -226 - k * 8, d * (176 + k * 34), -198 - k * 4); g.stroke(); }
      }
      soft(g, (c) => { c.moveTo(0, -292); c.bezierCurveTo(140, -292, 208, -222, 204, -124); c.bezierCurveTo(200, -30, 156, 6, 160, 50); c.bezierCurveTo(100, 100, -100, 100, -160, 50); c.bezierCurveTo(-156, 6, -200, -30, -204, -124); c.bezierCurveTo(-208, -222, -140, -292, 0, -292); c.closePath(); }, { c: ['#92604b', '#65382b', '#34190f'], light: [-60, -190, 400], rim, fur: [1500, 14, 'rgba(215,160,125,.34)', 'rgba(35,12,2,.4)'] });
      soft(g, (c) => { c.moveTo(0, -38); c.bezierCurveTo(110, -44, 182, 4, 178, 66); c.bezierCurveTo(174, 130, 96, 152, 0, 152); c.bezierCurveTo(-96, 152, -174, 130, -178, 66); c.bezierCurveTo(-182, 4, -110, -44, 0, -38); c.closePath(); }, { c: ['#ffdccb', '#ecb09c', '#a86a5c'], light: [-40, -5, 260], shade: 'rgba(110,40,30,.45)' });
      // Stirnlocke
      g.fillStyle = '#2c140b';
      for (let i = 0; i < 9; i++) { const px = -62 + i * 15.5; g.beginPath(); g.moveTo(px - 22, -282); g.quadraticCurveTo(px - 4, -240 + rnd(i) * 22, px + 24 + rnd(i + 3) * 14, -214 + rnd(i + 7) * 28); g.quadraticCurveTo(px + 22, -262, px + 22, -284); g.fill(); }
      tufts(g, 0, -270, 66, 28, '#3a1c10', 11, 36, Math.PI * 1.05, Math.PI * 1.95);
    },
    face(t, m, mood, e) {
      for (const d of [-1, 1]) eye(d * 84, -120, 39, d, { ...e(d), iris: ['#ffcf8a', '#9a5420', '#331505'], lash: '#220e06', lid: '#65382b' });
      brows(-182, 84, '#28110a', mood, envAt(t), 23);
      const flare = 1 + envAt(t) * .14 + (mood === 'wow' ? .12 : 0);
      for (const d of [-1, 1]) { x.fillStyle = '#6e332c'; x.beginPath(); x.ellipse(d * 70, 22, 25 * flare, 18 * flare, d * .45, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,220,205,.7)'; x.lineWidth = 5; x.beginPath(); x.ellipse(d * 70, 22, 31 * flare, 24 * flare, d * .45, 3.4, 5.4); x.stroke(); }
      muzzleMouth(80, 1.5, m, mood, false, '#6e332c');
      // Nasenring
      x.strokeStyle = '#ffd35c'; x.lineWidth = 12; x.shadowColor = 'rgba(255,211,92,.7)'; x.shadowBlur = 16;
      x.beginPath(); x.arc(0, 30, 33, .1 * Math.PI, .9 * Math.PI); x.stroke(); x.shadowBlur = 0;
      // Schnauben
      if (mood === 'wow' || mood === 'serious') {
        const p = (t * .75) % 1;
        if (p < .6) { x.fillStyle = 'rgba(230,236,255,.55)'; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { x.globalAlpha = (1 - p / .6) * (1 - i * .25); x.beginPath(); x.arc(d * (96 + p * 190 + i * 30), 44 + p * 50 + i * 10, 13 + p * 40 - i * 4, 0, TAU); x.fill(); } x.globalAlpha = 1; }
      }
    },
    extra() {},
  },
  hai: {
    name: 'Hai', skin: ['#a9c4e0', '#6f8fb4', '#34496a'], pad: '#dbe7f5', sleeve: '#15161d',
    body(g, rim) {
      suit(g, rim, ['#34363f', '#15161d', '#05060a'], '#ffd35c');
      g.strokeStyle = '#ffd35c'; g.lineWidth = 13; g.setLineDash([14, 7]); g.beginPath(); g.moveTo(-120, 130); g.quadraticCurveTo(0, 330, 120, 130); g.stroke(); g.setLineDash([]);
    },
    ear(g, rim) { soft(g, (c) => { c.moveTo(-10, -30); c.bezierCurveTo(70, -20, 140, 40, 150, 130); c.bezierCurveTo(90, 96, 40, 84, -10, 80); c.closePath(); }, { c: ['#9ab6d6', '#6786ac', '#2f4363'], light: [30, 0, 150], rim, shade: 'rgba(5,15,35,.55)' }); },
    earPos: [[-186, -70, 0], [186, -70, 0]], mirrorEar: true,
    head(g, rim) {
      soft(g, (c) => { c.moveTo(-40, -270); c.bezierCurveTo(-20, -360, 30, -420, 96, -440); c.bezierCurveTo(70, -370, 78, -320, 110, -262); c.closePath(); }, { c: ['#93afd0', '#5f7fa6', '#2d405f'], light: [20, -380, 160], rim, shade: 'rgba(5,15,35,.55)' });
      const shape = (c) => { c.moveTo(0, -310); c.bezierCurveTo(150, -305, 232, -170, 226, -60); c.bezierCurveTo(224, 60, 130, 142, 0, 142); c.bezierCurveTo(-130, 142, -224, 60, -226, -60); c.bezierCurveTo(-232, -170, -150, -305, 0, -310); c.closePath(); };
      soft(g, shape, { c: ['#a7c1df', '#6c8bb2', '#304566'], light: [-70, -200, 430], rim, shade: 'rgba(5,15,35,.6)' });
      soft(g, (c) => { c.moveTo(0, -36); c.bezierCurveTo(96, -40, 150, -100, 224, -62); c.bezierCurveTo(224, 60, 130, 142, 0, 142); c.bezierCurveTo(-130, 142, -224, 60, -224, -62); c.bezierCurveTo(-150, -100, -96, -40, 0, -36); c.closePath(); }, { c: ['#ffffff', '#e8eef7', '#a9b8cf'], light: [-30, 0, 300], shade: 'rgba(40,60,90,.45)' });
      g.strokeStyle = 'rgba(30,45,75,.65)'; g.lineWidth = 8; g.lineCap = 'round';
      for (const d of [-1, 1]) for (const i of [0, 1, 2]) { g.beginPath(); g.moveTo(d * (162 + i * 19), -34 + i * 3); g.quadraticCurveTo(d * (150 + i * 19), -2 + i * 3, d * (164 + i * 16), 28 + i * 2); g.stroke(); }
    },
    face(t, m, mood, e) {
      for (const d of [-1, 1]) eye(d * 94, -132, 37, d, { ...e(d), angry: mood !== 'wow' && mood !== 'happy', iris: ['#ffe27a', '#e08a14', '#5a2a00'], slit: true, lash: '#16233c', lid: '#6c8bb2' });
      brows(-190, 94, '#223552', mood, envAt(t), 17);
      x.fillStyle = '#34496a'; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(d * 26, -66, 7, 11, d * .5, 0, TAU); x.fill(); }
      // breites Maul mit Zaehnen
      const w = 122 * (.9 + m.w * .1), open = 40 + m.o * 56, y = 6, grin = mood === 'serious' ? -8 : 16;
      const top = (px) => y - grin * Math.pow(px / w, 2) + grin * .4, bot = (px) => top(px) + open * (1 - Math.pow(px / w, 2));
      const path = () => { x.beginPath(); for (let i = 0; i <= 20; i++) { const px = -w + i * w / 10; i ? x.lineTo(px, top(px)) : x.moveTo(px, top(px)); } for (let i = 20; i >= 0; i--) { const px = -w + i * w / 10; x.lineTo(px, bot(px)); } x.closePath(); };
      x.save(); path(); x.fillStyle = '#43101d'; x.fill(); x.clip();
      x.fillStyle = '#ff7d8c'; x.beginPath(); x.ellipse(0, y + open + 4, 62, open * .38, 0, 0, TAU); x.fill();
      x.fillStyle = '#fff';
      for (let i = 0; i < 9; i++) { const px = -w + 14 + i * (2 * w - 28) / 8; x.beginPath(); x.moveTo(px - 15, top(px) - 3); x.lineTo(px, top(px) + 25); x.lineTo(px + 15, top(px) - 3); x.fill(); }
      for (let i = 0; i < 8; i++) { const px = -w + 30 + i * (2 * w - 60) / 7; x.beginPath(); x.moveTo(px - 12, bot(px) + 3); x.lineTo(px, bot(px) - 19); x.lineTo(px + 12, bot(px) + 3); x.fill(); }
      x.restore(); path(); x.strokeStyle = '#22314f'; x.lineWidth = 6; x.lineJoin = 'round'; x.stroke();
    },
    extra() {},
  },
};

function drawChar(t, k) {
  const ch = CHARS[DATA.cfg.scenes[k].character || DATA.character], acc = ACCENT[k], mood = MOOD[k];
  const m = mouthState(t), amp = envAt(t);
  const bob = Math.sin(t * 2.1) * 5 - amp * 10;
  const tilt = Math.sin(t * .9) * .032 + Math.sin(t * 2.3) * .01 + (mood === 'smirk' ? .055 : 0);
  let punch = 0; for (const h of HITS()) { const d = t - h; if (d >= 0 && d < .7) punch = Math.max(punch, Math.sin(clamp(d / .7) * Math.PI)); }
  const enter = eo((t + .18) / .45);
  const size = ch.human ? .94 : 1.04;
  x.save(); x.translate(540, (ch.human ? 1628 : 1606) + (1 - enter) * 80 - punch * 14); x.scale(size + .06 * punch, size + .06 * punch);
  const halo = x.createRadialGradient(0, -110, 40, 0, -110, 440); halo.addColorStop(0, acc); halo.addColorStop(1, 'rgba(0,0,0,0)');
  x.globalAlpha = .27 + amp * .13; x.fillStyle = halo; x.beginPath(); x.arc(0, -110, 440, 0, TAU); x.fill(); x.globalAlpha = 1;

  const cyc = (t + .9) % 3.2; const blink = cyc < .17 ? Math.abs(cyc - .085) / .085 : 1;
  const since = t - S[k].s;
  const lookY = (since < 1 && k > 0) ? -9 * Math.sin(clamp(since) * Math.PI) : 0, lookX = Math.sin(t * .7) * 4;
  const wink = k === S.length - 1 && t > S[k].e - .55 && t < S[k].e + .2;
  const e = (d) => ({
    open: (wink && d === 1) ? 0 : blink * (mood === 'serious' ? .88 : 1), happy: wink,
    wide: mood === 'wow' ? 1.13 : 1, angry: mood === 'serious', lookX, lookY,
  });
  const gest = GEST[k], st = S[k].s;
  const next = k + 1 < S.length ? S[k + 1].s : DUR;
  const p = gest ? clamp((t - st - .12) / .38) * clamp((next - .1 - t) / .25 + (k === S.length - 1 ? 9 : 0)) : 0;

  if (ch.human) {
    const pose = () => { x.translate(0, bob); x.translate(0, 70); x.rotate(tilt * .8); x.translate(0, -70); };
    x.save(); pose(); ch.back(acc); x.restore();
    x.save(); x.translate(0, bob * .35); HUMAN.neck(ch.p); ch.body(acc); x.restore();
    x.save(); pose(); ch.head(acc, { m, mood, e, amp }); x.restore();
    const busy = ch.propSide === -1 ? (gest === 'both' ? p : 0) : (ch.propSide === 1 ? p : 0);
    x.save(); x.globalAlpha = 1 - clamp(busy * 3); x.translate(0, bob * .35); ch.prop(acc, t); x.restore();
    const hand = (side, type) => HUMAN.gestureHand(side, p, type, t, ch.p.skin, ch.sleeve);
    if (gest === 'point') hand(1, 'point');
    if (gest === 'both') { hand(1, 'open'); hand(-1, 'open'); }
    if (gest === 'wave') hand(1, 'wave');
    x.restore();
    return;
  }

  x.save(); x.translate(0, bob * .35); put(layer(ch.name + 'body' + acc, (g) => ch.body(g, acc))); x.restore();

  x.save(); x.translate(0, bob); x.translate(0, 70); x.rotate(tilt); x.translate(0, -70);
  const earC = layer(ch.name + 'ear' + acc, (g) => ch.ear(g, acc));
  const twitch = ((t + 1.1) % 2.9) < .3 ? Math.sin((((t + 1.1) % 2.9) / .3) * Math.PI) * .16 : 0;
  ch.earPos.forEach(([ex, ey, rot], i) => {
    const d = i ? 1 : -1;
    x.save(); x.translate(ex, ey); if (ch.mirrorEar && d < 0) x.scale(-1, 1);
    x.rotate((ch.mirrorEar ? 0 : rot) + (ch.mirrorEar ? -1 : d) * (i ? twitch : amp * .05)); put(earC); x.restore();
  });
  put(layer(ch.name + 'head' + acc, (g) => ch.head(g, acc)));

  ch.face(t, m, mood, e);
  x.restore();

  // Pfoten
  if (gest === 'point') paw(1, p, 'point', t, ch.skin, ch.sleeve, ch.pad);
  if (gest === 'both') { paw(1, p, 'open', t, ch.skin, ch.sleeve, ch.pad); paw(-1, p, 'open', t, ch.skin, ch.sleeve, ch.pad); }
  if (gest === 'wave') paw(1, p, 'wave', t, ch.skin, ch.sleeve, ch.pad);
  x.restore();
}
