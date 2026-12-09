// Menschliche Figuren (alle frei erfunden). Ergaenzt CHARS aus chars.js.
// back = hinter dem Hals (kippt mit dem Kopf), body = Rumpf, head = Gesicht/Haare, prop = Requisit.
(() => {
const R = (px, py, w, h, r, fill) => { x.beginPath(); x.roundRect(px, py, w, h, r); x.fillStyle = fill; x.fill(); };
const dot = (px, py, r, fill) => { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fillStyle = fill; x.fill(); };
const poly = (pts, fill) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = fill; x.fill(); };
const line = (pts, col, w) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
const lin = (y0, y1, ...cols) => { const g = x.createLinearGradient(0, y0, 0, y1); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); return g; };
const glow = (px, py, r, col) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r); };
const blob = (pts, fill) => { for (const [a, b, r] of pts) dot(a, b, r, fill); };
const hair = (path, c, light = [-60, -280, 330], shade = 'rgba(10,0,0,.55)') => soft(x, path, { c, light, shade });
const hand = (px, py, skin) => { soft(x, ell(px, py, 44, 50), { c: skin, light: [px - 8, py - 12, 115], shade: 'rgba(90,40,10,.30)' }); for (let i = 0; i < 3; i++) line([[px - 20 + i * 18, py - 22], [px - 22 + i * 18, py + 8]], 'rgba(130,55,30,.35)', 4); };
const SKIN = {
  hell: ['#ffe0c6', '#f0bd97', '#c5835f'], warm: ['#f7cba0', '#dd9f72', '#a5653f'],
  tief: ['#c98a5e', '#9a5c38', '#5e321c'], blass: ['#ffe9dc', '#efc7b4', '#bd8a78'],
};
const headPath = (o) => (g) => { const { w, jaw, chin } = o; g.moveTo(0, -292); g.bezierCurveTo(w * .8, -292, w, -220, w, -135); g.bezierCurveTo(w, -50, jaw, 14, jaw * .62, 48); g.bezierCurveTo(jaw * .38, chin, -jaw * .38, chin, -jaw * .62, 48); g.bezierCurveTo(-jaw, 14, -w, -50, -w, -135); g.bezierCurveTo(-w, -220, -w * .8, -292, 0, -292); g.closePath(); };
function neck(p) {
  soft(x, (g) => { g.moveTo(-62, 0); g.lineTo(-70, 130); g.quadraticCurveTo(0, 170, 70, 130); g.lineTo(62, 0); g.closePath(); }, { c: p.skin, light: [-20, 60, 160] });
  x.fillStyle = 'rgba(80,30,10,.22)'; x.beginPath(); x.ellipse(0, 62, 66, 30, 0, 0, TAU); x.fill();
}
function skull(p, rim) {
  for (const d of [-1, 1]) { soft(x, ell(d * (p.w + 4), -112, 28, 42), { c: p.skin, light: [d * p.w, -125, 70] }); x.beginPath(); x.arc(d * (p.w + 8), -112, 13, -1.4, 1.6); x.strokeStyle = 'rgba(140,60,40,.45)'; x.lineWidth = 5; x.stroke(); }
  soft(x, headPath(p), { c: p.skin, light: [-55, -190, 340], rim });
  glow(-82, -62, 46, p.blush || 'rgba(255,100,90,.20)'); glow(82, -62, 46, p.blush || 'rgba(255,100,90,.20)');
}
function features(p, st) {
  let open = 1;
  for (const d of [-1, 1]) {
    const e = st.e(d); open = Math.min(open, e.open);
    eye(d * 66, -128, 27, d, { ...e, open: e.open * (p.open || .92), lookX: e.lookX + (p.look || 0), iris: p.iris, lash: p.lash, lid: p.skin[1], wide: st.mood === 'wow' ? 1.1 : 1 });
  }
  if (p.fem && open > .5) for (const d of [-1, 1]) { line([[d * 90, -142], [d * 106, -152]], p.lash, 7); line([[d * 84, -150], [d * 95, -165]], p.lash, 6); }
  brows(-172, 68, p.brow, st.mood, st.amp, p.browW);
  x.lineCap = 'round'; x.beginPath(); x.moveTo(10, -128); x.quadraticCurveTo(14, -90, 27, -70); x.quadraticCurveTo(30, -52, 6, -52); x.strokeStyle = 'rgba(135,60,35,.5)'; x.lineWidth = 6; x.stroke();
  dot(-17, -56, 6, 'rgba(100,35,25,.4)'); dot(19, -56, 6, 'rgba(100,35,25,.4)'); glow(-4, -70, 22, 'rgba(255,255,255,.28)');
}
const talk = (p, st, y = -12) => muzzleMouth(y, p.mouthW || 1.05, st.m, st.mood === 'explain' ? (p.rest || 'explain') : st.mood, false, p.lips);
const glasses = (col, r, lens = 'rgba(180,230,255,.14)') => {
  for (const d of [-1, 1]) { dot(d * 68, -126, r, lens); x.beginPath(); x.arc(d * 68, -126, r, 0, TAU); x.strokeStyle = col; x.lineWidth = 8; x.stroke(); line([[d * (68 - r * .5), -126 - r * .55], [d * (68 - r * .1), -126 - r * .75]], 'rgba(255,255,255,.75)', 6); line([[d * (68 + r), -130], [d * 162, -126]], col, 7); }
  x.beginPath(); x.moveTo(-68 + r, -134); x.quadraticCurveTo(0, -150, 68 - r, -134); x.strokeStyle = col; x.lineWidth = 7; x.stroke();
};
const stubble = (n, rx, ry, cy, col) => { for (let i = 0; i < n; i++) { const a = rnd(i * 2 + 7) * Math.PI, r = .38 + rnd(i * 2 + 8) * .62; dot(Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 1.9, col); } };
const noop = () => {};
const man = (p) => ({ human: true, male: true, ...p });
const woman = (p) => ({ human: true, male: false, ...p });

const PEOPLE = {
  minister: man({
    label: 'Der Minister', sleeve: '#1c2d56',
    p: { w: 160, jaw: 162, chin: 112, skin: SKIN.hell, brow: '#6a3418', browW: 19, iris: ['#9fd0ff', '#3a6fb0', '#14304f'], lash: '#4a2412', lips: '#8c2f33', mouthW: 1.18, rest: 'happy' },
    back: noop,
    body(rim) {
      suit(x, rim, ['#34508c', '#1c2d56', '#0c1530'], '#d12f3d');
      x.save(); x.beginPath(); torso(x); x.clip(); line([[-330, 150], [250, 520]], '#e9c46a', 62); line([[-322, 138], [258, 508]], '#b5293a', 20); x.restore();
      for (let i = 0; i < 14; i++) { const a = i * TAU / 14; dot(188 + Math.cos(a) * 34, 232 + Math.sin(a) * 34, 15, '#e9c46a'); } dot(188, 232, 30, '#b5293a'); dot(188, 232, 12, '#fff3c4');
    },
    head(rim, st) {
      const p = this.p; skull(p, rim); features(p, st); talk(p, st);
      line([[0, 62], [0, 84]], 'rgba(130,60,35,.5)', 5);
      hair((g) => { g.moveTo(-164, -140); g.bezierCurveTo(-196, -300, -120, -352, -40, -350); g.bezierCurveTo(20, -420, 170, -400, 188, -300); g.bezierCurveTo(196, -240, 178, -170, 162, -138); g.bezierCurveTo(152, -215, 122, -250, 70, -252); g.bezierCurveTo(0, -262, -60, -215, -118, -236); g.bezierCurveTo(-146, -222, -156, -185, -164, -140); g.closePath(); }, ['#c06a34', '#8a421c', '#47200c']);
      line([[-80, -296], [20, -345], [120, -320]], 'rgba(255,190,130,.5)', 7); line([[-60, -272], [40, -308], [140, -270]], 'rgba(60,20,5,.4)', 6);
    },
    prop() { for (const d of [-1, 1]) { line([[d * 120, 340], [d * 116, 240], [d * 78, 182]], '#14151c', 9); R(d * 74 - 22, 142, 44, 64, 22, '#23252f'); for (let i = 0; i < 4; i++) line([[d * 74 - 16, 156 + i * 11], [d * 74 + 16, 156 + i * 11]], '#555a6b', 3); } },
  }),
  moderatorin: woman({
    label: 'Die Moderatorin', sleeve: '#0e7f86',
    p: { w: 150, jaw: 126, chin: 106, skin: SKIN.tief, brow: '#1d0d08', browW: 13, iris: ['#c98a4a', '#6b3a17', '#2a1406'], lash: '#150804', fem: true, blush: 'rgba(255,90,110,.22)', lips: '#b3263f' },
    back() { blob([[-168, -240, 82], [-196, -140, 74], [-182, -45, 66], [-100, -310, 84], [0, -338, 92], [100, -310, 84], [168, -240, 82], [196, -140, 74], [182, -45, 66], [-140, 25, 48], [140, 25, 48]], '#241109'); },
    body(rim) {
      soft(x, torso, { c: ['#1fb8b0', '#0e7f86', '#06424d'], light: [-90, 130, 520], rim });
      poly([[-92, 92], [0, 300], [92, 92], [40, 118], [-40, 118]], '#f4f1ea');
      for (const d of [-1, 1]) poly([[d * 96, 90], [d * 168, 180], [d * 108, 210], [d * 6, 390], [d * 40, 220]], '#0b6a73');
    },
    head(rim, st) {
      const p = this.p; skull(p, rim); features(p, st); talk(p, st);
      blob([[-118, -262, 52], [-60, -296, 60], [8, -304, 58], [72, -292, 58], [126, -252, 50], [-150, -205, 36], [153, -195, 34]], '#241109');
      for (let i = 0; i < 40; i++) { const a = Math.PI + rnd(i) * Math.PI, r = 150 + rnd(i + 9) * 70; x.beginPath(); x.arc(Math.cos(a) * r, -170 + Math.sin(a) * r * .9, 17, rnd(i + 3) * 6, rnd(i + 3) * 6 + 3.4); x.strokeStyle = 'rgba(170,100,70,.5)'; x.lineWidth = 5; x.stroke(); }
      for (const d of [-1, 1]) { x.beginPath(); x.arc(d * 164, -48, 28, 0, TAU); x.strokeStyle = '#ffd35c'; x.lineWidth = 9; x.stroke(); }
    },
    prop: noop,
  }),
  trader: man({
    label: 'Der Trader', sleeve: '#dfe6f0',
    p: { w: 148, jaw: 132, chin: 112, skin: SKIN.warm, brow: '#14100e', browW: 17, iris: ['#a8774a', '#5a3418', '#231207'], lash: '#120c0a', lips: '#8c3a30', rest: 'happy' },
    back: noop,
    body(rim) {
      soft(x, torso, { c: ['#ffffff', '#dfe6f0', '#98a5b8'], light: [-90, 130, 520], rim });
      poly([[-98, 92], [-10, 150], [-60, 196]], '#fff'); poly([[98, 92], [10, 150], [60, 196]], '#fff');
      poly([[-8, 150], [30, 154], [62, 330], [30, 372], [2, 340]], '#1f2a44');
      for (const d of [-1, 1]) line([[d * 150, 130], [d * 185, 520]], '#c0392b', 30);
    },
    head(rim, st) {
      const p = this.p; skull(p, rim); stubble(260, 118, 88, -20, 'rgba(50,30,20,.30)'); features(p, st); talk(p, st);
      hair((g) => { g.moveTo(-154, -130); g.bezierCurveTo(-182, -250, -150, -330, -70, -325); g.lineTo(-82, -362); g.lineTo(-24, -336); g.lineTo(-6, -386); g.lineTo(36, -340); g.lineTo(84, -372); g.lineTo(90, -330); g.bezierCurveTo(168, -320, 184, -230, 154, -130); g.bezierCurveTo(146, -200, 126, -236, 92, -236); g.lineTo(60, -200); g.lineTo(34, -244); g.lineTo(-20, -212); g.lineTo(-36, -252); g.bezierCurveTo(-96, -250, -142, -210, -154, -130); g.closePath(); }, ['#4a3c38', '#221a18', '#0a0707']);
      x.beginPath(); x.arc(0, -150, 188, Math.PI * 1.02, Math.PI * 1.98); x.strokeStyle = '#1a1d26'; x.lineWidth = 22; x.stroke();
      for (const d of [-1, 1]) { R(d * 170 - 32, -168, 64, 104, 28, '#232734'); R(d * 170 - 18, -148, 36, 64, 16, '#2ee59d'); }
      line([[-175, -75], [-150, 6], [-86, 30]], '#1a1d26', 11); R(-98, 18, 40, 26, 13, '#232734');
    },
    propSide: 1,
    prop() { const s = this.p.skin; hand(228, 214, s); R(196, 92, 74, 128, 14, '#171a22'); R(204, 102, 58, 100, 6, '#0d2b1f'); line([[210, 180], [226, 156], [238, 166], [256, 122]], '#2ee59d', 6); hand(244, 238, s); },
  }),
  professor: man({
    label: 'Der Professor', sleeve: '#7a5130',
    p: { w: 152, jaw: 128, chin: 104, skin: SKIN.blass, brow: '#c9c9d2', browW: 24, iris: ['#9fb7c9', '#4f6d85', '#1d2e3c'], lash: '#5a4a45', lips: '#9a4d45' },
    back() { blob([[-166, -168, 48], [-182, -118, 42], [-164, -72, 34], [166, -168, 48], [182, -118, 42], [164, -72, 34], [-142, -216, 38], [142, -216, 38]], '#dfe0e8'); },
    body(rim) {
      soft(x, torso, { c: ['#a8794a', '#7a5130', '#432a17'], light: [-90, 130, 520], rim });
      x.save(); x.beginPath(); torso(x); x.clip(); for (let i = -400; i < 420; i += 42) { line([[i, 80], [i + 40, 560]], 'rgba(255,230,190,.10)', 4); line([[-430, i / 2 + 330], [430, i / 2 + 300]], 'rgba(40,20,5,.14)', 4); } x.restore();
      poly([[-96, 92], [0, 360], [96, 92]], '#f6efe0'); poly([[-62, 150], [0, 360], [62, 150], [0, 235]], '#2f6b57');
      poly([[-70, 112], [-8, 140], [-70, 172]], '#c0392b'); poly([[70, 112], [8, 140], [70, 172]], '#c0392b'); R(-18, 124, 36, 34, 12, '#8f2a20');
    },
    head(rim, st) {
      const p = this.p; skull(p, rim);
      for (const y of [-248, -228]) line([[-70, y], [0, y - 8], [70, y]], 'rgba(150,80,55,.28)', 5);
      features(p, st); glasses('#6b4a1f', 44);
      const drop = st.m.o * 30;
      blob([[-66, 46 + drop * .6, 34], [-30, 74 + drop, 38], [20, 78 + drop, 40], [64, 48 + drop * .6, 34], [0, 66 + drop, 38]], '#e6e7ee');
      talk(p, st);
      for (const d of [-1, 1]) { x.beginPath(); x.moveTo(0, -46); x.bezierCurveTo(d * 40, -58, d * 82, -36, d * 98, -6); x.bezierCurveTo(d * 70, -16, d * 30, -22, 0, -28); x.closePath(); x.fillStyle = '#e6e7ee'; x.fill(); }
    },
    propSide: -1,
    prop() { const s = this.p.skin; hand(-244, 150, s); line([[-238, 120], [-206, -10]], '#c89b5a', 14); dot(-205, -14, 11, '#f4f1ea'); hand(-252, 176, s); },
  }),
  oma: woman({
    label: 'Oma Rendite', sleeve: '#c75c82',
    p: { w: 150, jaw: 138, chin: 100, skin: SKIN.hell, brow: '#b9b4bd', browW: 12, iris: ['#a8d4a0', '#4f8a4a', '#1f3d1d'], lash: '#6a4a45', fem: true, open: .8, blush: 'rgba(255,90,110,.32)', lips: '#b34a5a', rest: 'smirk' },
    back() { dot(0, -330, 82, '#d8d6de'); for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, -330, 70 - i * 16, 3.6, 6); x.strokeStyle = 'rgba(120,115,140,.5)'; x.lineWidth = 5; x.stroke(); } line([[-74, -382], [78, -300]], '#c99a4e', 9); dot(-76, -384, 12, '#e9c46a'); },
    body(rim) {
      soft(x, torso, { c: ['#ee8fae', '#c75c82', '#7d2f4d'], light: [-90, 130, 520], rim });
      poly([[-96, 92], [0, 250], [96, 92]], '#fbf4ee');
      for (const d of [-1, 1]) line([[d * 104, 96], [d * 6, 262], [d * 4, 540]], '#a8446a', 22);
      for (const y of [300, 366, 432]) dot(0, y, 15, '#fbe6c8');
      for (let i = 0; i < 13; i++) { const a = .28 + i * (Math.PI - .56) / 12; dot(Math.cos(a) * 96, 82 + Math.sin(a) * 80, 13, '#fffaf2'); }
    },
    head(rim, st) {
      const p = this.p; skull(p, rim); features(p, st); glasses('#c9923a', 40); talk(p, st);
      for (const d of [-1, 1]) { line([[d * 104, -128], [d * 128, -134]], 'rgba(150,80,55,.4)', 4); line([[d * 104, -112], [d * 124, -104]], 'rgba(150,80,55,.4)', 4); line([[d * 62, -40], [d * 78, -2]], 'rgba(150,80,55,.3)', 5); dot(d * 156, -66, 12, '#fffaf2'); }
      hair((g) => { g.moveTo(-158, -118); g.bezierCurveTo(-182, -260, -100, -332, 0, -328); g.bezierCurveTo(100, -332, 182, -260, 158, -118); g.bezierCurveTo(140, -190, 128, -226, 96, -240); g.bezierCurveTo(60, -208, 16, -226, 0, -262); g.bezierCurveTo(-30, -214, -96, -196, -124, -226); g.bezierCurveTo(-142, -196, -150, -160, -158, -118); g.closePath(); }, ['#f4f3f8', '#cfcdd8', '#8e8b9e'], [-60, -280, 330], 'rgba(40,30,60,.4)');
    },
    propSide: 1,
    prop(rim, t) { const s = this.p.skin; hand(206, 262, s); R(150, 214, 96, 76, 20, '#fbf4ee'); x.beginPath(); x.arc(252, 248, 24, -1.5, 1.5); x.strokeStyle = '#fbf4ee'; x.lineWidth = 12; x.stroke(); R(160, 232, 76, 14, 7, '#6aa6c9'); for (let i = 0; i < 2; i++) { const w = Math.sin(t * 3 + i) * 14; x.beginPath(); x.moveTo(178 + i * 34, 196); x.bezierCurveTo(160 + i * 34 + w, 168, 200 + i * 34 - w, 150, 182 + i * 34, 122); x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 7; x.stroke(); } hand(160, 288, s); },
  }),
  baron: man({
    label: 'Der Baron', sleeve: '#17151c',
    p: { w: 144, jaw: 120, chin: 122, skin: SKIN.blass, brow: '#1b1410', browW: 16, iris: ['#c9d2da', '#6b7886', '#2a323c'], lash: '#150f0c', open: .7, look: 6, lips: '#8a3c3a', rest: 'smirk' },
    back: noop,
    body(rim) {
      soft(x, torso, { c: ['#33303a', '#17151c', '#06050a'], light: [-90, 130, 520], rim });
      poly([[-100, 92], [0, 390], [100, 92]], '#f4efe4'); poly([[-84, 170], [-4, 390], [4, 390], [84, 170], [0, 290]], '#7a1526');
      poly([[-54, 106], [0, 132], [54, 106], [26, 150], [40, 250], [0, 226], [-40, 250], [-26, 150]], '#fff');
      dot(0, 140, 17, '#e9c46a'); dot(-4, 136, 6, '#fff6d0');
      for (const d of [-1, 1]) poly([[d * 102, 90], [d * 196, 200], [d * 130, 226], [d * 26, 430], [d * 62, 212]], '#26232c');
    },
    head(rim, st) {
      const p = this.p; skull(p, rim); features(p, st); talk(p, st);
      for (const d of [-1, 1]) { x.beginPath(); x.moveTo(0, -40); x.bezierCurveTo(d * 30, -52, d * 62, -18, d * 92, -30); x.bezierCurveTo(d * 112, -40, d * 112, -66, d * 96, -64); x.strokeStyle = '#1b1410'; x.lineWidth = 11; x.lineCap = 'round'; x.stroke(); }
      for (const d of [-1, 1]) hair((g) => { g.moveTo(d * 148, -200); g.bezierCurveTo(d * 158, -120, d * 140, -40, d * 112, -8); g.bezierCurveTo(d * 108, -56, d * 122, -110, d * 118, -200); g.closePath(); }, ['#4a3b30', '#241a14', '#0c0806'], [d * 130, -150, 110]);
      x.beginPath(); x.arc(66, -126, 44, 0, TAU); x.strokeStyle = '#e9c46a'; x.lineWidth = 8; x.stroke(); dot(66, -126, 40, 'rgba(190,235,255,.18)'); line([[46, -150], [64, -160]], 'rgba(255,255,255,.8)', 6); line([[102, -102], [126, 0], [92, 120]], '#e9c46a', 4);
      hair((g) => { g.moveTo(-132, -228); g.lineTo(-142, -440); g.quadraticCurveTo(0, -468, 142, -440); g.lineTo(132, -228); g.quadraticCurveTo(0, -252, -132, -228); g.closePath(); }, ['#43404c', '#191720', '#050409'], [-70, -400, 300]);
      x.beginPath(); x.moveTo(-134, -268); x.quadraticCurveTo(0, -292, 134, -268); x.strokeStyle = '#7a1526'; x.lineWidth = 34; x.stroke();
      x.beginPath(); x.ellipse(0, -230, 210, 34, 0, 0, TAU); x.fillStyle = '#121017'; x.fill(); x.beginPath(); x.ellipse(0, -236, 205, 26, 0, Math.PI, TAU); x.strokeStyle = 'rgba(255,225,160,.35)'; x.lineWidth = 4; x.stroke();
    },
    prop: noop,
  }),
  quant: woman({
    label: 'Die Quant', sleeve: '#33235c',
    p: { w: 144, jaw: 122, chin: 104, skin: SKIN.warm, brow: '#1a1030', browW: 13, iris: ['#7dffd6', '#1f9d84', '#0b3b35'], lash: '#120a22', fem: true, lips: '#a2404e', rest: 'smirk' },
    back() {
      hair((g) => { g.moveTo(0, -392); g.bezierCurveTo(180, -392, 258, -270, 246, -120); g.bezierCurveTo(240, 10, 190, 90, 120, 120); g.lineTo(-120, 120); g.bezierCurveTo(-190, 90, -240, 10, -246, -120); g.bezierCurveTo(-258, -270, -180, -392, 0, -392); g.closePath(); }, ['#3b2a68', '#22163f', '#0e0820'], [-90, -300, 440]);
      x.beginPath(); x.ellipse(0, -130, 196, 218, 0, 0, TAU); x.fillStyle = '#0b0618'; x.fill();
    },
    body(rim) {
      soft(x, torso, { c: ['#46327a', '#281a4c', '#110a26'], light: [-90, 130, 520], rim });
      x.beginPath(); x.moveTo(-170, -10); x.quadraticCurveTo(-120, 190, 0, 200); x.quadraticCurveTo(120, 190, 170, -10); x.strokeStyle = '#33235c'; x.lineWidth = 52; x.lineCap = 'round'; x.stroke();
      for (const d of [-1, 1]) { line([[d * 52, 194], [d * 60, 290]], '#7dffd6', 10); R(d * 60 - 9, 282, 18, 40, 9, '#7dffd6'); }
    },
    head(rim, st) {
      const p = this.p; skull(p, rim); features(p, st); talk(p, st);
      hair((g) => { g.moveTo(-150, -80); g.bezierCurveTo(-186, -250, -100, -318, 10, -314); g.bezierCurveTo(120, -318, 180, -240, 154, -96); g.lineTo(130, -60); g.bezierCurveTo(138, -150, 120, -200, 96, -224); g.bezierCurveTo(30, -150, -60, -170, -118, -148); g.bezierCurveTo(-128, -120, -130, -100, -126, -62); g.closePath(); }, ['#3a2f55', '#1b1430', '#08050f'], [-50, -270, 300]);
      line([[-20, -296], [-80, -230], [-122, -170]], '#ff5ac8', 15); line([[8, -296], [-40, -236], [-72, -198]], '#ff5ac8', 8);
      glasses('#15102a', 43, 'rgba(90,230,255,.20)');
      for (const d of [-1, 1]) line([[d * 68 - 22, -114], [d * 68 + 22, -114]], 'rgba(125,255,214,.55)', 3);
    },
    prop() { poly([[-190, 342], [-165, 252], [165, 252], [190, 342]], lin(252, 342, '#4a4f63', '#272b39')); dot(0, 292, 20, '#7dffd6'); glow(0, 292, 80, 'rgba(125,255,214,.4)'); },
  }),
  detektiv: man({
    label: 'Der Detektiv', sleeve: '#97784c',
    p: { w: 150, jaw: 146, chin: 108, skin: SKIN.warm, brow: '#2a1c14', browW: 19, iris: ['#b9a06a', '#6e5428', '#2c2010'], lash: '#1c120c', open: .76, look: -5, lips: '#8a4438', rest: 'serious' },
    back: noop,
    body(rim) {
      soft(x, torso, { c: ['#c8a878', '#97784c', '#54402a'], light: [-90, 130, 520], rim });
      poly([[-80, 92], [0, 260], [80, 92]], '#e8e4da'); poly([[-16, 120], [16, 120], [30, 240], [0, 270], [-30, 240]], '#33404f');
      for (const d of [-1, 1]) { poly([[d * 70, 40], [d * 200, 120], [d * 120, 190], [d * 178, 220], [d * 20, 372], [d * 62, 170]], '#a88857'); line([[d * 70, 40], [d * 200, 120], [d * 120, 190], [d * 178, 220], [d * 20, 372]], 'rgba(60,40,20,.55)', 5); }
    },
    head(rim, st) {
      const p = this.p; skull(p, rim); stubble(420, 130, 114, -34, 'rgba(45,30,22,.36)'); features(p, st); talk(p, st);
      x.beginPath(); x.ellipse(0, -214, 156, 46, 0, 0, Math.PI); x.fillStyle = 'rgba(40,20,10,.30)'; x.fill();
      hair((g) => { g.moveTo(-160, -222); g.bezierCurveTo(-158, -340, -112, -392, -48, -380); g.quadraticCurveTo(0, -348, 48, -380); g.bezierCurveTo(112, -392, 158, -340, 160, -222); g.quadraticCurveTo(0, -250, -160, -222); g.closePath(); }, ['#6c6152', '#40392f', '#1c1813'], [-70, -360, 300]);
      x.beginPath(); x.moveTo(-160, -250); x.quadraticCurveTo(0, -280, 160, -250); x.strokeStyle = '#17120e'; x.lineWidth = 34; x.stroke();
      x.beginPath(); x.moveTo(-244, -196); x.bezierCurveTo(-150, -262, 150, -262, 244, -214); x.bezierCurveTo(130, -196, -110, -196, -244, -196); x.closePath(); x.fillStyle = '#4a4236'; x.fill();
    },
    propSide: -1,
    prop() { const s = this.p.skin; hand(-224, 250, s); line([[-214, 228], [-178, 164]], '#3d2d1c', 24); dot(-150, 118, 62, 'rgba(190,230,255,.28)'); x.beginPath(); x.arc(-150, 118, 62, 0, TAU); x.strokeStyle = '#e9c46a'; x.lineWidth = 13; x.stroke(); line([[-186, 96], [-164, 74]], 'rgba(255,255,255,.85)', 8); hand(-230, 276, s); },
  }),
};

// Menschenhand fuer Gesten
function gestureHand(side, p, type, t, skin, sleeve) {
  if (p <= .01) return;
  const px = side * lerp(300, 312, p), py = lerp(640, type === 'point' ? 80 : 105, back(p));
  x.save();
  line([[side * 345, 560], [side * 405, py + 230], [px, py + 92]], sleeve, 100);
  x.translate(px, py);
  x.rotate(type === 'wave' ? Math.sin(t * 11) * .3 : side * (type === 'point' ? -.1 : .14) + Math.sin(t * 3 + side) * .04);
  const g = x.createRadialGradient(-14, -20, 5, 0, 0, 105); g.addColorStop(0, skin[0]); g.addColorStop(.65, skin[1]); g.addColorStop(1, skin[2]);
  x.fillStyle = g; x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 20;
  const finger = (fx, top, len, rot = 0) => { x.save(); x.translate(fx, top + len); x.rotate(rot); x.beginPath(); x.roundRect(-14, -len, 28, len + 10, 14); x.fill(); x.restore(); };
  if (type === 'point') { finger(-side * 24, -128, 110); for (const [i, fx] of [8, 36].entries()) finger(side * fx, -42 + i * 8, 40); }
  else [-45, -15, 15, 45].forEach((fx, i) => finger(fx, [-96, -112, -108, -88][i], [78, 90, 86, 72][i], fx * .0036));
  x.beginPath(); x.roundRect(-56, -40, 112, 108, 44); x.fill();
  x.save(); x.translate(-side * 52, 24); x.rotate(-side * .75); x.beginPath(); x.roundRect(-16, -66, 32, 78, 16); x.fill(); x.restore();
  x.shadowBlur = 0; x.strokeStyle = 'rgba(130,55,30,.30)'; x.lineWidth = 4;
  if (type !== 'point') for (const fx of [-30, 0, 30]) { x.beginPath(); x.moveTo(fx, -36); x.lineTo(fx, -18); x.stroke(); }
  x.restore();
}

// Ruhiger Zustand fuer Vorschaubilder
const still = (ch) => ({ m: { o: 0, w: 1 }, mood: ch.p.rest || 'happy', amp: 0, e: () => ({ open: 1, lookX: 0, lookY: 0, happy: false, angry: false }) });
function portrait(ch, rim) {
  x.save(); x.save(); ch.back(rim); x.restore(); neck(ch.p); ch.body(rim); ch.head(rim, still(ch)); x.restore();
}

for (const [id, ch] of Object.entries(PEOPLE)) CHARS[id] = { name: id, ...ch };
window.HUMAN = { neck, gestureHand, portrait };
})();
