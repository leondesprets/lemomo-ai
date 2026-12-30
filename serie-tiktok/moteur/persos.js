// Les personnages. Unités locales : pieds à y=0, environ 1000 de haut.
const NOIR = '#14121a';
const CAST = {
  NINO:   { peau: ['#5fe9e4', '#1fb3bd'], iris: '#ff9d1e', haut: ['#ef3340', '#b81a2c'], manche: '#e02b3a', jambe: '#2b3350', larg: 158, haut_t: 300, tete: 'nino' },
  ZAK:    { peau: ['#b9ee4f', '#79bb25'], iris: '#7b3fe0', haut: ['#8a4df0', '#5a29b8'], manche: '#7a3fe0', jambe: '#d9d3c4', larg: 164, haut_t: 300, tete: 'zak' },
  PATRON: { peau: ['#b07be0', '#7a45ae'], iris: '#2fae5a', haut: ['#fffaf0', '#d9cfbf'], manche: '#f4ecdf', jambe: '#26242e', larg: 215, haut_t: 320, tete: 'patron' },
  MAMAN:  { peau: ['#ffa3c0', '#e8638f'], iris: '#3d7be8', haut: ['#ffd54a', '#e0a01c'], manche: '#f5c02f', jambe: '#6d3b57', larg: 162, haut_t: 330, tete: 'maman' },
  MARIEE: { peau: ['#ffa3c0', '#e8638f'], iris: '#3d7be8', haut: ['#ffffff', '#d9d6e6'], manche: '#f7f5fc', jambe: '#e8e5f0', larg: 162, haut_t: 330, tete: 'maman' },
  ZERO:   { peau: ['#f4f1ea', '#b9b6c0'], iris: '#14121a', haut: ['#2c2b38', '#0f0e15'], manche: '#22212c', jambe: '#0c0b10', larg: 168, haut_t: 400, tete: 'zero' },
  VICTOR: { peau: ['#5fe9e4', '#1b9fb0'], iris: '#ff9d1e', haut: ['#3b4370', '#1d2240'], manche: '#323961', jambe: '#171a2c', larg: 188, haut_t: 330, tete: 'victor' },
  HOTESSE:{ peau: ['#ffd76b', '#eba92c'], iris: '#d8367a', haut: ['#f04f8c', '#b8245f'], manche: '#e0437d', jambe: '#33203f', larg: 140, haut_t: 320, tete: 'hotesse' },
  BEBE:   { peau: ['#7ff2ee', '#35bfc9'], iris: '#ff9d1e', haut: ['#fff6e0', '#e6d3a8'], manche: '#fff0cf', jambe: '#fff6e0', larg: 120, haut_t: 170, tete: 'bebe' },
  LENA:   { peau: ['#ff9a86', '#e2604f'], iris: '#2f8f6a', haut: ['#3f8f8a', '#22605f'], manche: '#36807c', jambe: '#2a2f45', larg: 146, haut_t: 320, tete: 'lena' },
  FAURE:  { peau: ['#eef2fb', '#a9b4cc'], iris: '#2458c8', haut: ['#ffffff', '#ccd2e2'], manche: '#f0f2f9', jambe: '#d6dbe8', larg: 158, haut_t: 340, tete: 'faure' },
  ANIM:   { peau: ['#ffcf8a', '#e89a4a'], iris: '#1f9ad0', haut: ['#22b8d8', '#137a9a'], manche: '#1ca5c4', jambe: '#1d2540', larg: 142, haut_t: 320, tete: 'anim' },
  IRIS:   { peau: ['#a7b6e8', '#6b78b8'], iris: '#ffd23c', haut: ['#4a5068', '#2b2f42'], manche: '#424860', jambe: '#1c1e2c', larg: 156, haut_t: 310, tete: 'iris' },
  DUVAL:  { peau: ['#ffb08a', '#d9713f'], iris: '#3a2a1a', haut: ['#e9e4d6', '#b9b09a'], manche: '#ddd6c4', jambe: '#6b6250', larg: 196, haut_t: 330, tete: 'duval' },
  KARIM:  { peau: ['#d79a6a', '#a8683c'], iris: '#3f7a3a', haut: ['#7d8aa0', '#55607a'], manche: '#74819a', jambe: '#3a4256', larg: 146, haut_t: 325, tete: 'karim' },
  GARDE:  { peau: ['#c9c3b4', '#968f80'], iris: '#22202c', haut: ['#30343f', '#181a22'], manche: '#2a2e39', jambe: '#121319', larg: 206, haut_t: 330, tete: 'garde' },
  P1:     { peau: ['#ffb45e', '#e07f22'], iris: '#3a5bd0', haut: ['#3a7be0', '#2453a8'], manche: '#326fd0', jambe: '#26304a', larg: 150, haut_t: 300, tete: 'oeuf' },
  P2:     { peau: ['#ff7d6b', '#d1453a'], iris: '#1d8a6a', haut: ['#35b07a', '#1f7a53'], manche: '#2fa070', jambe: '#3b2f4d', larg: 140, haut_t: 330, tete: 'long' },
  P3:     { peau: ['#8fb4ff', '#4e76d6'], iris: '#d0482a', haut: ['#e9e2d4', '#b8ae9c'], manche: '#ddd4c4', jambe: '#4a3a30', larg: 185, haut_t: 290, tete: 'rond' },
};
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function trait(c, f, l = 13) { if (f) { c.fillStyle = f; c.fill(); } c.strokeStyle = NOIR; c.lineWidth = l; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
function grad(c, y0, y1, a) { const g = c.createLinearGradient(-60, y0, 60, y1); g.addColorStop(0, a[0]); g.addColorStop(1, a[1]); return g; }
function poly(c, p, close = true) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); }
function ell(c, x, y, a, b, r = 0) { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); }

// angle 0 = bras le long du corps, positif = vers l'extérieur ; a2 = coude
function bras(c, K, sx, sy, cote, a1, a2, peau) {
  const L = 135, r = a1 * Math.PI / 180, q = (a1 + a2) * Math.PI / 180;
  const ex = sx + cote * Math.sin(r) * L, ey = sy + Math.cos(r) * L, hx = ex + cote * Math.sin(q) * L, hy = ey + Math.cos(q) * L;
  const seg = () => { c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(ex, ey, hx, hy); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  ell(c, hx + cote * Math.sin(q) * 26, hy + Math.cos(q) * 26, 29, 31); trait(c, peau[1], 12);
  seg(); c.strokeStyle = NOIR; c.lineWidth = 74; c.stroke(); seg(); c.strokeStyle = K; c.lineWidth = 50; c.stroke();
  c.save(); c.translate(-6 * cote, -4); seg(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 14; c.stroke(); c.restore();
  return [hx + cote * Math.sin(q) * 34, hy + Math.cos(q) * 34];
}
function yeux(c, o, P) {
  const { ex = 72, ey = 0, r = 56, iris, lunettes, paup = 0 } = P, h = Math.max(.06, 1 - o.cligne) * (o.humeur === 'choc' ? 1.16 : 1);
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * ex, ey); c.scale(1, h);
    ell(c, 0, 0, r, r * 1.06); trait(c, '#fffdf8', 12); c.save(); ell(c, 0, 0, r - 5, r * 1.06 - 5); c.clip();
    const k = o.humeur === 'choc' ? .72 : 1, lx = o.regard[0] * r * .42, ly = o.regard[1] * r * .4;
    ell(c, lx, ly, r * .56 * k, r * .56 * k); c.fillStyle = iris; c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(20,18,26,.55)'; c.stroke();
    ell(c, lx, ly, r * .29 * k, r * .29 * k); c.fillStyle = NOIR; c.fill(); ell(c, lx - r * .2, ly - r * .24, r * .16, r * .16); c.fillStyle = '#fff'; c.fill();
    const lid = paup || (o.humeur === 'louche' ? .32 : 0);
    if (lid) { c.fillStyle = P.lid; c.fillRect(-r - 5, -r * 1.1, 2 * r + 10, r * 2.2 * lid); c.fillStyle = NOIR; c.fillRect(-r - 5, -r * 1.1 + r * 2.2 * lid, 2 * r + 10, 9); }
    c.restore(); c.restore();
    if (lunettes) { ell(c, s * ex, ey, r + 17, r + 19); c.strokeStyle = NOIR; c.lineWidth = 25; c.stroke(); c.strokeStyle = '#d9a429'; c.lineWidth = 11; c.stroke(); }
    // sourcils
    const A = { ok: -.05, content: -.12, choc: -.2, peur: -.38, triste: -.42, louche: .22, dur: .36 }[o.humeur] ?? 0, hb = ey - r * 1.06 - 30 - (o.humeur === 'choc' ? 26 : 0) - (lunettes ? 12 : 0);
    if (!P.sans) { c.save(); c.translate(s * ex, hb); c.rotate(-s * A); c.beginPath(); c.moveTo(-r * .72, 6); c.quadraticCurveTo(0, -14, r * .72, 6); c.strokeStyle = P.sourcil || NOIR; c.lineWidth = 20; c.lineCap = 'round'; c.stroke(); c.restore(); }
  }
  if (lunettes) { c.beginPath(); c.moveTo(-ex + r + 14, ey); c.lineTo(ex - r - 14, ey); c.strokeStyle = NOIR; c.lineWidth = 20; c.stroke(); }
}
function bouche(c, o, y, l, dents) {
  const p = o.parle, H = o.humeur;
  if (p > .07 || H === 'choc') {
    const h = H === 'choc' ? Math.max(34, 60 * p) : 14 + 58 * p, w = l * (H === 'choc' ? .55 : .92 - .25 * p);
    const f = () => { c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y - 12, w, y); c.quadraticCurveTo(w * .85, y + h, 0, y + h); c.quadraticCurveTo(-w * .85, y + h, -w, y); c.closePath(); }; f();
    c.save(); c.fillStyle = '#5a1024'; c.fill(); c.clip(); ell(c, 0, y + h + 6, w * .7, h * .48); c.fillStyle = '#f2647a'; c.fill();
    c.fillStyle = '#fff'; c.fillRect(-w, y - 14, 2 * w, 14 + Math.min(13, h * .3)); c.restore(); f(); trait(c, null, 11);
  } else {
    const k = { content: 34, ok: 20, peur: -14, triste: -24, louche: 12, dur: -8 }[H] ?? 10;
    c.beginPath(); c.moveTo(-l * .85, y + (k < 0 ? 12 : 0)); c.quadraticCurveTo(H === 'louche' ? l * .4 : 0, y + k * 1.5, l * .85, y + (k < 0 ? 12 : H === 'louche' ? -14 : 0)); trait(c, null, 12);
    if (dents && k > 0) { rr(c, -9, y + k * .55, 24, 24, 5); trait(c, '#fff', 8); }
  }
}
const TETES = {
  nino(c, o, K) {
    // mèches : normales, ou dressées après la foudre
    if (o.foudre) { // cheveux électrisés, en éventail
      const m = [[-150, -60]], n = 11; for (let i = 0; i < n; i++) { const q = (-74 + i * 148 / (n - 1)) * Math.PI / 180, L = [250, 318, 262, 350, 285, 378, 296, 356, 258, 330, 246][i] + Math.sin(o.t * 21 + i * 2) * 7, d = .085, k = i % 2 ? .06 : -.05; m.push([Math.sin(q - d) * 196, -Math.cos(q - d) * 196 + 6], [Math.sin(q + k) * L, -Math.cos(q + k) * L + 6]); } m.push([150, -60]);
      poly(c, m); trait(c, grad(c, -360, -120, ['#fff6b0', '#ff9d1e'])); }
    for (const s of [-1, 1]) { ell(c, s * 172, 20, 34, 44); trait(c, K.peau[1]); }
    rr(c, -168, -172, 336, 344, 92); trait(c, grad(c, -170, 170, K.peau)); rr(c, -140, -150, 150, 60, 30); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
    if (!o.foudre) { c.beginPath(); c.moveTo(-176, -92); c.quadraticCurveTo(-180, -245, 0, -245); c.quadraticCurveTo(180, -245, 176, -92); c.closePath(); trait(c, grad(c, -245, -90, ['#ff4a52', '#c01b30'])); rr(c, -192, -112, 384, 38, 19); trait(c, '#a81428'); poly(c, [[-36, -206], [36, -206], [0, -132]]); trait(c, '#ffd23c', 9); ell(c, -6, -188, 9, 9); c.fillStyle = '#d8202f'; c.fill(); ell(c, 8, -166, 8, 8); c.fill(); }
    else { poly(c, [[88, -128], [134, -128], [112, -88], [140, -88], [84, -26], [98, -70], [72, -70]]); trait(c, '#ffe34d', 8); }
    for (const s of [-1, 1]) for (const [x, y] of [[112, 62], [132, 78], [104, 86]]) { ell(c, s * x, y, 7, 7); c.fillStyle = '#12848f'; c.fill(); }
    yeux(c, o, { iris: K.iris, ey: -8, r: 58, sourcil: '#0f5f6b', lid: K.peau[1], ex: 74 }); ell(c, 0, 48, 20, 16); trait(c, '#17949f', 9); bouche(c, o, 92, 74, true);
  },
  zak(c, o, K) {
    rr(c, -120, -318, 240, 200, 40); trait(c, grad(c, -318, -120, ['#ff7a2e', '#d14a12'])); for (const x of [-60, 0, 60]) { c.beginPath(); c.moveTo(x, -290); c.lineTo(x, -170); c.strokeStyle = 'rgba(20,18,26,.35)'; c.lineWidth = 8; c.stroke(); }
    ell(c, 0, 0, 196, 162); trait(c, grad(c, -160, 160, K.peau)); ell(c, -80, -96, 70, 26, -.35); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill();
    c.beginPath(); c.arc(0, -10, 205, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = NOIR; c.lineWidth = 44; c.stroke(); c.strokeStyle = '#f3f0ff'; c.lineWidth = 22; c.stroke();
    for (const s of [-1, 1]) { rr(c, s * 204 - 34, -62, 68, 124, 30); trait(c, '#f3f0ff'); rr(c, s * 204 - 16, -36, 32, 72, 16); c.fillStyle = '#ff7a2e'; c.fill(); }
    yeux(c, o, { iris: K.iris, ey: -22, r: 54, ex: 76, paup: o.humeur === 'choc' ? 0 : .3, lid: K.peau[1], sourcil: '#c4430f' }); ell(c, 0, 34, 26, 15); trait(c, '#6da821', 9); bouche(c, o, 76, 82);
  },
  patron(c, o, K) {
    // tête poire + toque
    c.beginPath(); c.moveTo(-112, -170); c.bezierCurveTo(-190, -60, -250, 30, -222, 110); c.bezierCurveTo(-190, 200, 190, 200, 222, 110); c.bezierCurveTo(250, 30, 190, -60, 112, -170); c.closePath(); trait(c, grad(c, -170, 180, K.peau));
    c.beginPath(); c.moveTo(-120, -160); c.lineTo(-128, -248); c.bezierCurveTo(-240, -270, -200, -400, -92, -362); c.bezierCurveTo(-50, -440, 60, -440, 92, -362); c.bezierCurveTo(200, -400, 240, -270, 128, -248); c.lineTo(120, -160); c.quadraticCurveTo(0, -132, -120, -160); c.closePath(); trait(c, grad(c, -400, -150, ['#ffffff', '#cfc9d6']));
    c.beginPath(); c.moveTo(-126, -232); c.quadraticCurveTo(0, -204, 126, -232); c.strokeStyle = NOIR; c.lineWidth = 8; c.stroke();
    ell(c, -150, 84, 40, 28); c.fillStyle = 'rgba(255,120,170,.4)'; c.fill(); ell(c, 150, 84, 40, 28); c.fill();
    yeux(c, o, { iris: K.iris, ey: -44, r: 50, ex: 66, sourcil: '#2c1740', lid: K.peau[1] }); bouche(c, o, 116, 76); ell(c, 0, 26, 42, 32); trait(c, '#c98cf2', 11);
    c.beginPath(); c.moveTo(0, 62); c.bezierCurveTo(40, 40, 110, 56, 168, 22); c.bezierCurveTo(160, 104, 70, 122, 0, 88); c.bezierCurveTo(-70, 122, -160, 104, -168, 22); c.bezierCurveTo(-110, 56, -40, 40, 0, 62); c.closePath(); trait(c, '#2c1740', 9);
  },
  maman(c, o, K) {
    const H = ['#8f3bb0', '#5f2280']; ell(c, 0, -262, 84, 76); trait(c, grad(c, -330, -190, H)); c.beginPath(); c.arc(0, -262, 46, .4, 4); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 9; c.stroke();
    ell(c, 0, -26, 206, 190); trait(c, grad(c, -210, 160, H)); ell(c, 0, 14, 172, 160); trait(c, grad(c, -150, 170, K.peau), 11);
    c.beginPath(); c.moveTo(-168, -10); c.bezierCurveTo(-160, -150, -30, -160, 24, -128); c.bezierCurveTo(90, -160, 160, -100, 168, -10); c.bezierCurveTo(120, -70, 70, -80, 24, -96); c.bezierCurveTo(-40, -70, -120, -70, -168, -10); c.closePath(); trait(c, grad(c, -150, 0, H), 10);
    for (const s of [-1, 1]) { ell(c, s * 118, 84, 32, 20); c.fillStyle = 'rgba(240,40,90,.32)'; c.fill(); ell(c, s * 186, 84, 17, 17); trait(c, '#ffd23c', 9); }
    yeux(c, o, { iris: K.iris, ey: 14, r: 46, ex: 72, lunettes: true, sourcil: '#5f2280', lid: K.peau[1] }); ell(c, 0, 66, 17, 13); trait(c, '#e0527f', 8); bouche(c, o, 104, 52);
  },
  zero(c, o, K) {
    rr(c, -118, -210, 236, 420, 104); trait(c, grad(c, -210, 210, K.peau)); c.save(); rr(c, -112, -204, 224, 408, 100); c.clip(); const g = c.createLinearGradient(0, -150, 0, 60); g.addColorStop(0, 'rgba(10,9,16,.93)'); g.addColorStop(1, 'rgba(10,9,16,0)'); c.fillStyle = g; c.fillRect(-130, -210, 260, 280); c.restore();
    for (const s of [-1, 1]) { ell(c, s * 52, -36, 24, 24 * Math.max(.08, 1 - o.cligne)); c.save(); c.shadowColor = '#bfe6ff'; c.shadowBlur = 34; c.fillStyle = '#fff'; c.fill(); c.fill(); c.restore(); ell(c, s * 52 + o.regard[0] * 8, -36, 7, 8); c.fillStyle = NOIR; c.fill(); }
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 92, 30); c.quadraticCurveTo(s * 66, 60, s * 78, 110); c.strokeStyle = 'rgba(20,18,26,.3)'; c.lineWidth = 9; c.stroke(); }
    bouche(c, { ...o, humeur: 'dur' }, 122, 46);
    ell(c, 0, -152, 256, 44); trait(c, '#16151d'); c.beginPath(); c.moveTo(-136, -160); c.lineTo(-118, -330); c.quadraticCurveTo(0, -296, 118, -330); c.lineTo(136, -160); c.quadraticCurveTo(0, -128, -136, -160); c.closePath(); trait(c, grad(c, -330, -150, ['#33313f', '#121118'])); c.beginPath(); c.moveTo(-133, -186); c.quadraticCurveTo(0, -154, 133, -186); c.strokeStyle = '#f4f1ea'; c.lineWidth = 24; c.stroke();
  },
  victor(c, o, K) {
    for (const s of [-1, 1]) { ell(c, s * 172, 20, 34, 44); trait(c, K.peau[1]); }
    rr(c, -168, -172, 336, 354, 84); trait(c, grad(c, -170, 180, K.peau)); rr(c, 20, -120, 120, 40, 20); c.fillStyle = 'rgba(255,255,255,.18)'; c.fill();
    c.beginPath(); c.moveTo(-182, -20); c.bezierCurveTo(-204, -190, -150, -262, -20, -258); c.bezierCurveTo(130, -262, 206, -190, 182, -20); c.bezierCurveTo(160, -80, 150, -110, 112, -128); c.bezierCurveTo(20, -100, -70, -120, -118, -146); c.bezierCurveTo(-150, -110, -164, -80, -182, -20); c.closePath(); trait(c, grad(c, -260, -60, ['#2b3f63', '#16223c']));
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 178, -52); c.bezierCurveTo(s * 180, -110, s * 168, -150, s * 150, -176); c.strokeStyle = '#c9d4e6'; c.lineWidth = 15; c.stroke(); }
    c.beginPath(); c.moveTo(-90, -236); c.quadraticCurveTo(10, -170, 120, -206); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 10; c.stroke();
    for (const s of [-1, 1]) for (const [x, y] of [[120, 60], [138, 76]]) { ell(c, s * x, y, 7, 7); c.fillStyle = '#12848f'; c.fill(); }
    yeux(c, o, { iris: K.iris, ey: -8, r: 52, sourcil: '#16223c', lid: K.peau[1], ex: 74 }); bouche(c, o, 116, 62);
    ell(c, 0, 46, 24, 19); trait(c, '#17949f', 9); c.beginPath(); c.moveTo(0, 74); c.bezierCurveTo(30, 58, 90, 66, 122, 100); c.bezierCurveTo(80, 116, 36, 112, 0, 94); c.bezierCurveTo(-36, 112, -80, 116, -122, 100); c.bezierCurveTo(-90, 66, -30, 58, 0, 74); c.closePath(); trait(c, '#16223c', 9);
  },
  bebe(c, o, K) {
    c.beginPath(); c.moveTo(0, -160); c.bezierCurveTo(-70, -250, 60, -270, 34, -196); c.strokeStyle = NOIR; c.lineWidth = 26; c.stroke(); c.strokeStyle = '#ffb52e'; c.lineWidth = 11; c.stroke();
    for (const s of [-1, 1]) { ell(c, s * 172, 24, 30, 38); trait(c, K.peau[1]); } rr(c, -168, -165, 336, 330, 130); trait(c, grad(c, -165, 165, K.peau));
    for (const s of [-1, 1]) { ell(c, s * 116, 74, 34, 22); c.fillStyle = 'rgba(255,90,140,.4)'; c.fill(); }
    yeux(c, o, { iris: K.iris, ey: 0, r: 56, ex: 74, sans: true, lid: K.peau[1] }); ell(c, 0, 100, 50, 36); trait(c, '#ff6f91', 10); ell(c, 0, 100, 20, 20); trait(c, '#ffd23c', 8);
  },
  lena(c, o, K) {
    ell(c, 0, -30, 196, 190); trait(c, '#5a2418'); for (const s of [-1, 1]) { rr(c, s * 158 - 44, -60, 88, 250, 40); trait(c, '#5a2418'); }
    c.beginPath(); c.moveTo(-150, -150); c.quadraticCurveTo(0, -196, 150, -150); c.quadraticCurveTo(190, -120, 160, -40); c.quadraticCurveTo(100, 130, 28, 176); c.quadraticCurveTo(0, 190, -28, 176); c.quadraticCurveTo(-100, 130, -160, -40); c.quadraticCurveTo(-190, -120, -150, -150); c.closePath(); trait(c, grad(c, -170, 170, K.peau));
    c.beginPath(); c.moveTo(-168, -66); c.bezierCurveTo(-176, -230, 176, -230, 168, -66); c.lineTo(120, -84); c.lineTo(84, -66); c.lineTo(40, -88); c.lineTo(0, -68); c.lineTo(-44, -88); c.lineTo(-86, -66); c.lineTo(-122, -86); c.closePath(); trait(c, '#7a3220', 10);
    for (const s of [-1, 1]) { ell(c, s * 96, 56, 24, 15); c.fillStyle = 'rgba(200,30,40,.3)'; c.fill(); } rr(c, 128, -150, 26, 96, 8); trait(c, '#ffd23c', 8);
    yeux(c, o, { iris: K.iris, ey: -8, r: 50, ex: 66, lid: K.peau[1], sourcil: '#5a2418' }); ell(c, 0, 48, 16, 12); trait(c, '#c44a3a', 8); bouche(c, o, 88, 48);
  },
  faure(c, o, K) {
    c.beginPath(); c.moveTo(-200, 10); c.bezierCurveTo(-230, -190, -110, -270, 10, -262); c.bezierCurveTo(150, -262, 228, -180, 200, 10); c.closePath(); trait(c, grad(c, -260, 0, ['#fff7d8', '#d9b85a']));
    c.beginPath(); c.moveTo(0, -178); c.lineTo(172, -10); c.quadraticCurveTo(184, 6, 170, 24); c.lineTo(26, 180); c.quadraticCurveTo(0, 200, -26, 180); c.lineTo(-170, 24); c.quadraticCurveTo(-184, 6, -172, -10); c.closePath(); trait(c, grad(c, -170, 180, K.peau));
    c.beginPath(); c.moveTo(-190, -10); c.bezierCurveTo(-180, -170, -60, -210, 40, -190); c.bezierCurveTo(-20, -130, -110, -90, -190, -10); c.closePath(); trait(c, '#e8ca72', 10); c.beginPath(); c.moveTo(190, -10); c.bezierCurveTo(180, -150, 100, -200, 30, -192); c.bezierCurveTo(80, -130, 130, -90, 190, -10); c.closePath(); trait(c, '#e8ca72', 10);
    for (const s of [-1, 1]) { ell(c, s * 178, 46, 16, 16); trait(c, '#fff', 8); }
    yeux(c, o, { iris: K.iris, ey: -4, r: 42, ex: 62, lid: '#8f9ab8', paup: o.humeur === 'choc' ? 0 : .2, sourcil: '#8a6a20' }); ell(c, 0, 48, 13, 11); trait(c, '#8f9ab8', 8); c.save(); bouche(c, o, 92, 50); c.restore();
  },
  anim(c, o, K) {
    ell(c, 0, -60, 210, 176); trait(c, grad(c, -230, 60, ['#ff6fb0', '#c92f7a'])); rr(c, -204, -70, 80, 230, 40); trait(c, '#c92f7a'); rr(c, 124, -70, 80, 230, 40); trait(c, '#c92f7a');
    rr(c, -140, -150, 280, 320, 124); trait(c, grad(c, -150, 170, K.peau)); c.beginPath(); c.moveTo(-146, -30); c.bezierCurveTo(-150, -210, 150, -210, 146, -30); c.bezierCurveTo(110, -110, 60, -120, -40, -124); c.bezierCurveTo(-100, -110, -130, -80, -146, -30); c.closePath(); trait(c, '#ff6fb0', 10);
    for (const s of [-1, 1]) { ell(c, s * 98, 56, 26, 16); c.fillStyle = 'rgba(255,60,110,.35)'; c.fill(); poly(c, [[s * 160, 100], [s * 142, 128], [s * 160, 156], [s * 178, 128]]); trait(c, '#ffd23c', 7); }
    yeux(c, o, { iris: K.iris, ey: -10, r: 48, ex: 62, lid: '#22b8d8', paup: o.humeur === 'choc' ? 0 : .14, sourcil: '#a3205e' }); ell(c, 0, 40, 13, 11); trait(c, '#d98a3a', 8); bouche(c, o, 80, 70);
  },
  iris(c, o, K) {
    c.beginPath(); c.moveTo(-206, 150); c.bezierCurveTo(-270, -170, -120, -300, 20, -312); c.bezierCurveTo(140, -290, 262, -150, 206, 150); c.quadraticCurveTo(0, 230, -206, 150); c.closePath(); trait(c, grad(c, -300, 180, ['#5b6280', '#2b2f42']));
    ell(c, 0, 8, 156, 166); trait(c, '#14131c'); ell(c, 0, 20, 140, 150); trait(c, grad(c, -130, 160, K.peau), 9); c.beginPath(); c.moveTo(-134, -20); c.bezierCurveTo(-110, -150, 60, -160, 136, -30); c.bezierCurveTo(60, -80, 0, -60, -60, 10); c.bezierCurveTo(-90, -30, -120, -30, -134, -20); c.closePath(); trait(c, '#e9edff', 9);
    yeux(c, o, { iris: K.iris, ey: 6, r: 44, ex: 60, lid: K.peau[1], sourcil: '#e9edff' }); poly(c, [[92, 44], [122, 44], [106, 74], [126, 74], [84, 118], [96, 84], [76, 84]]); trait(c, '#ffe34d', 6); ell(c, 0, 58, 13, 10); trait(c, '#59659e', 8); bouche(c, o, 96, 46);
  },
  duval(c, o, K) {
    for (const s of [-1, 1]) { ell(c, s * 170, 10, 30, 42); trait(c, K.peau[1]); } c.beginPath(); c.moveTo(-150, -160); c.lineTo(150, -160); c.quadraticCurveTo(176, -40, 186, 60); c.quadraticCurveTo(150, 190, 0, 190); c.quadraticCurveTo(-150, 190, -186, 60); c.quadraticCurveTo(-176, -40, -150, -160); c.closePath(); trait(c, grad(c, -160, 190, K.peau));
    c.beginPath(); c.moveTo(-166, -70); c.bezierCurveTo(-190, -210, -60, -230, 30, -250); c.bezierCurveTo(150, -300, 240, -230, 170, -70); c.bezierCurveTo(140, -130, 60, -150, -20, -136); c.bezierCurveTo(-90, -130, -140, -120, -166, -70); c.closePath(); trait(c, grad(c, -270, -70, ['#f6d06a', '#b8862a']));
    yeux(c, o, { iris: K.iris, ey: -16, r: 46, ex: 70, lid: K.peau[1], paup: o.humeur === 'choc' ? 0 : .3, sourcil: '#8a6018' }); ell(c, 0, 42, 32, 24); trait(c, '#e08850', 9); bouche(c, o, 98, 84); ell(c, 40, 112, 0.1, 0.1); poly(c, [[-30, 172], [30, 172], [0, 200]]); trait(c, '#b8862a', 8);
  },
  karim(c, o, K) {
    for (const s of [-1, 1]) { ell(c, s * 150, 6, 28, 38); trait(c, K.peau[1]); } rr(c, -146, -186, 292, 372, 130); trait(c, grad(c, -180, 180, K.peau)); c.beginPath(); c.moveTo(-150, -60); c.bezierCurveTo(-170, -250, 170, -250, 150, -60); c.bezierCurveTo(110, -130, -110, -130, -150, -60); c.closePath(); trait(c, '#241a16');
    c.beginPath(); c.moveTo(-140, 50); c.bezierCurveTo(-120, 210, 120, 210, 140, 50); c.bezierCurveTo(100, 80, 60, 66, 0, 66); c.bezierCurveTo(-60, 66, -100, 80, -140, 50); c.closePath(); trait(c, '#3a2a22', 9); ell(c, 0, 108, 74, 34); c.fillStyle = K.peau[1]; c.fill();
    yeux(c, o, { iris: K.iris, ey: -20, r: 46, ex: 62, lid: K.peau[1], sourcil: '#241a16' }); ell(c, 0, 36, 22, 17); trait(c, '#b87a4a', 8); bouche(c, o, 94, 46);
  },
  garde(c, o, K) {
    rr(c, -170, -150, 340, 330, 60); trait(c, grad(c, -150, 180, K.peau)); rr(c, -184, -190, 368, 96, 30); trait(c, '#181a22'); rr(c, -206, -112, 412, 30, 14); trait(c, '#0c0d12'); poly(c, [[-26, -176], [26, -176], [0, -122]]); trait(c, '#bfe8ff', 7);
    rr(c, -146, -62, 292, 78, 30); trait(c, '#0c0d14'); rr(c, -126, -50, 90, 16, 8); c.fillStyle = 'rgba(160,220,255,.6)'; c.fill(); ell(c, 0, 46, 28, 20); trait(c, '#8a8272', 9); bouche(c, { ...o, humeur: 'dur' }, 100, 60);
  },
  hotesse(c, o, K) {
    ell(c, 0, -20, 186, 196); trait(c, '#d8362f'); for (const s of [-1, 1]) { rr(c, s * 150 - 42, -40, 84, 200, 42); trait(c, '#d8362f'); }
    ell(c, 0, 0, 146, 168); trait(c, grad(c, -160, 160, K.peau)); c.beginPath(); c.moveTo(-148, -20); c.bezierCurveTo(-150, -200, 150, -200, 148, -20); c.bezierCurveTo(90, -104, 10, -110, -30, -128); c.bezierCurveTo(-60, -90, -120, -70, -148, -20); c.closePath(); trait(c, '#d8362f', 10);
    for (const s of [-1, 1]) { ell(c, s * 100, 62, 28, 18); c.fillStyle = 'rgba(255,70,110,.35)'; c.fill(); }
    yeux(c, o, { iris: K.iris, ey: -8, r: 46, ex: 60, lid: K.peau[1], sourcil: '#8c1f1a' }); ell(c, 0, 44, 14, 11); trait(c, '#dc962a', 8); bouche(c, o, 84, 66);
    c.beginPath(); c.moveTo(-160, 10); c.quadraticCurveTo(-150, 110, -60, 112); c.strokeStyle = NOIR; c.lineWidth = 14; c.stroke(); ell(c, -56, 112, 15, 12); trait(c, '#fff', 7);
  },
  oeuf(c, o, K) { ell(c, 0, -10, 150, 184); trait(c, grad(c, -190, 170, K.peau)); c.beginPath(); c.arc(0, -96, 126, Math.PI, 0); c.closePath(); trait(c, '#2453a8'); rr(c, -166, -112, 332, 34, 17); trait(c, '#ffd23c'); yeux(c, o, { iris: K.iris, ey: -10, r: 46, ex: 62, lid: K.peau[1] }); bouche(c, o, 90, 56); },
  long(c, o, K) { for (const s of [-1, 1]) { rr(c, s * 142 - 46, -150, 92, 330, 44); trait(c, '#3a1d2a'); } rr(c, -132, -200, 264, 390, 116); trait(c, grad(c, -200, 190, K.peau)); c.beginPath(); c.moveTo(-134, -60); c.bezierCurveTo(-140, -260, 140, -260, 134, -60); c.bezierCurveTo(60, -120, -60, -120, -134, -60); c.closePath(); trait(c, '#3a1d2a'); yeux(c, o, { iris: K.iris, ey: 0, r: 46, ex: 58, lid: K.peau[1] }); bouche(c, o, 104, 48); },
  rond(c, o, K) { ell(c, 0, 0, 180, 164); trait(c, grad(c, -160, 160, K.peau)); for (const s of [-1, 1]) { ell(c, s * 150, -90, 46, 46); trait(c, '#f2f0ea'); } yeux(c, o, { iris: K.iris, ey: -24, r: 46, ex: 64, lunettes: true, lid: K.peau[1], sourcil: '#f2f0ea' }); bouche(c, o, 78, 60); },
};
/** o : {x, y, s, humeur, parle, regard, cligne, g:[a1,a2], d:[a1,a2], foudre, marche, t, objet, pench} — renvoie la position du sommet du crâne. */
function perso(c, nom, o) {
  const K = CAST[nom], T = K.haut_t, L = K.larg, t = o.t;
  o = { humeur: 'ok', parle: 0, regard: [0, 0], g: [10, -6], d: [10, -6], pench: 0, ...o };
  const ph = (t + nom.charCodeAt(0) * .37 + nom.length) % 3.4; o.cligne = ph < .14 ? Math.sin(ph / .14 * Math.PI) : 0;
  const resp = Math.sin(t * 2.6 + nom.length) * 5, pas = o.marche ? t * o.marche : 0, saut = o.marche ? -Math.abs(Math.sin(pas)) * 14 : 0;
  c.save(); c.translate(o.x, o.y); c.scale(o.s, o.s);
  if (!o.sansOmbre) { c.save(); c.filter = 'blur(14px)'; ell(c, 0, 4, L * 1.35, 34); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); c.restore(); }
  c.translate(0, saut); c.rotate(o.pench);
  const JH = nom === 'ZERO' ? 300 : 230;
  for (const s of [-1, 1]) { const a = o.marche ? Math.sin(pas + (s > 0 ? 0 : Math.PI)) * .42 : 0; c.save(); c.translate(s * L * .45, -JH - 20); c.rotate(a); rr(c, -36, 0, 72, JH, 14); trait(c, K.jambe); rr(c, s > 0 ? -40 : -62, JH - 24, 102, 46, 22); trait(c, nom === 'NINO' ? '#fff' : nom === 'ZAK' ? '#ff7a2e' : '#1d1a24'); c.restore(); }
  c.translate(0, resp * .6); const yb = -JH - 6, yh = yb - T, sy = yh + 46, sx = L - 4;
  const ordre = o.devant ? [] : ['g', 'd']; const M = {};
  const faire = k => { const s = k === 'g' ? -1 : 1, B = o[k]; M[k] = bras(c, K.manche, s * sx, sy, s, B[0] + Math.sin(t * 2.1 + s) * 2, B[1], K.peau); };
  ordre.forEach(faire);
  // buste
  const bas = nom === 'ZERO' ? 190 : nom === 'MAMAN' || nom === 'MARIEE' ? 110 : 0;
  c.beginPath(); c.moveTo(-L + 34, yh); c.lineTo(L - 34, yh); c.quadraticCurveTo(L, yh, L + 2, yh + 40); c.lineTo(L + 12 + bas * .16, yb + bas); c.quadraticCurveTo(0, yb + bas + 22, -L - 12 - bas * .16, yb + bas); c.lineTo(-L - 2, yh + 40); c.quadraticCurveTo(-L, yh, -L + 34, yh); c.closePath();
  trait(c, grad(c, yh, yb + bas, K.haut)); c.save(); c.clip(); c.lineJoin = 'round';
  if (nom === 'NINO') { c.fillStyle = '#ffd23c'; c.fillRect(-300, yh + 170, 600, 40); c.strokeStyle = NOIR; c.lineWidth = 8; c.strokeRect(-300, yh + 170, 600, 40); c.beginPath(); c.moveTo(0, yh); c.lineTo(0, yb + 30); c.stroke(); poly(c, [[-70, yh], [70, yh], [0, yh + 86]]); trait(c, '#fff', 9); }
  if (nom === 'ZAK') { c.font = '150px Anton'; c.textAlign = 'center'; c.lineWidth = 16; c.strokeStyle = NOIR; c.strokeText('Z', 0, yh + 226); c.fillStyle = '#c8ff4d'; c.fillText('Z', 0, yh + 226); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 34, yh + 20); c.lineTo(s * 40, yh + 96); c.strokeStyle = '#fff'; c.lineWidth = 9; c.stroke(); } }
  if (nom === 'PATRON') { rr(c, -120, yh + 110, 240, 400, 20); trait(c, '#c3202c', 10); c.beginPath(); c.moveTo(-118, yh - 10); c.quadraticCurveTo(0, yh + 170, 118, yh - 10); c.strokeStyle = NOIR; c.lineWidth = 24; c.stroke(); c.strokeStyle = '#ffd23c'; c.lineWidth = 13; c.setLineDash([16, 6]); c.stroke(); c.setLineDash([]); ell(c, 0, yh + 92, 27, 27); trait(c, '#ffd23c', 8); }
  if (nom === 'MAMAN') { rr(c, -92, yh + 74, 184, 600, 24); trait(c, '#2fa58f', 10); for (let i = 0; i < 14; i++) { ell(c, -62 + (i % 4) * 42 + (i >> 2) % 2 * 18, yh + 110 + (i >> 2) * 66, 8, 8); c.fillStyle = '#fff'; c.fill(); } for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 74, yh + 76); c.lineTo(s * 86, yh - 6); c.strokeStyle = NOIR; c.lineWidth = 30; c.stroke(); c.strokeStyle = '#2fa58f'; c.lineWidth = 14; c.stroke(); } }
  if (nom === 'ZERO') { poly(c, [[-54, yh], [54, yh], [0, yh + 210]]); trait(c, '#f4f1ea', 9); poly(c, [[-15, yh + 4], [15, yh + 4], [22, yh + 130], [0, yh + 170], [-22, yh + 130]]); trait(c, '#14121a', 6); for (const s of [-1, 1]) { poly(c, [[s * 54, yh - 6], [s * 118, yh + 60], [s * 66, yh + 104], [0, yh + 226]], false); c.strokeStyle = '#4a4860'; c.lineWidth = 7; c.stroke(); } }
  if (nom === 'VICTOR') { poly(c, [[-62, yh], [62, yh], [0, yh + 220]]); trait(c, '#fffaf0', 9); poly(c, [[-18, yh + 4], [18, yh + 4], [28, yh + 140], [0, yh + 186], [-28, yh + 140]]); trait(c, '#ff8a2a', 7); for (const s of [-1, 1]) { poly(c, [[s * 62, yh - 6], [s * 132, yh + 60], [s * 74, yh + 108], [0, yh + 236]], false); c.strokeStyle = '#6f7bb8'; c.lineWidth = 8; c.stroke(); } rr(c, 84, yh + 140, 62, 12, 4); c.fillStyle = '#ff8a2a'; c.fill(); }
  if (nom === 'HOTESSE') { poly(c, [[-50, yh], [50, yh], [0, yh + 110]]); trait(c, '#fff', 9); rr(c, 20, yh + 130, 92, 44, 8); trait(c, '#ffd23c', 7); }
  if (nom === 'LENA') { poly(c, [[-52, yh], [52, yh], [0, yh + 90]]); trait(c, '#fff', 9); c.beginPath(); c.moveTo(-90, yh); c.lineTo(90, yb); c.strokeStyle = NOIR; c.lineWidth = 34; c.stroke(); c.strokeStyle = '#c98a3a'; c.lineWidth = 18; c.stroke(); }
  if (nom === 'FAURE') { poly(c, [[-56, yh], [56, yh], [0, yh + 150]]); trait(c, '#2458c8', 9); for (const s of [-1, 1]) { poly(c, [[s * 58, yh - 6], [s * 116, yh + 60], [0, yh + 210]], false); c.strokeStyle = '#8f9ab8'; c.lineWidth = 8; c.stroke(); } for (const [i, k] of ['#2458c8', '#fff', '#e0142f'].entries()) { c.fillStyle = k; c.fillRect(-118 + i * 14, yh + 120, 14, 34); } }
  if (nom === 'ANIM') { poly(c, [[-58, yh], [58, yh], [0, yh + 130]]); trait(c, '#fff', 9); ell(c, 0, yh + 150, 16, 16); trait(c, '#ffd23c', 7); }
  if (nom === 'IRIS') { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 30, yh + 20); c.lineTo(s * 36, yh + 120); c.strokeStyle = '#fff'; c.lineWidth = 8; c.stroke(); } rr(c, -86, yh + 200, 172, 120, 24); trait(c, '#363b52', 9); }
  if (nom === 'DUVAL') { poly(c, [[-62, yh], [62, yh], [0, yh + 210]]); trait(c, '#8c3fd0', 9); for (const s of [-1, 1]) { poly(c, [[s * 62, yh - 6], [s * 130, yh + 60], [0, yh + 230]], false); c.strokeStyle = '#8a8168'; c.lineWidth = 8; c.stroke(); } ell(c, 0, yh + 70, 22, 22); trait(c, '#ffd23c', 8); }
  if (nom === 'KARIM') { c.beginPath(); c.moveTo(0, yh); c.lineTo(0, yb); c.strokeStyle = NOIR; c.lineWidth = 8; c.stroke(); poly(c, [[-56, yh], [56, yh], [0, yh + 80]]); trait(c, '#f2ede2', 9); }
  if (nom === 'GARDE') { rr(c, 40, yh + 90, 104, 56, 8); trait(c, '#bfe8ff', 8); c.fillStyle = '#0c0d12'; c.fillRect(-300, yb - 56, 600, 40); }
  if (nom[0] === 'P' && nom.length === 2) { c.beginPath(); c.moveTo(0, yh); c.lineTo(0, yb); c.strokeStyle = 'rgba(20,18,26,.6)'; c.lineWidth = 7; c.stroke(); }
  const og = c.createLinearGradient(-L, 0, L, 0); og.addColorStop(0, 'rgba(255,255,255,.13)'); og.addColorStop(.55, 'rgba(0,0,0,0)'); og.addColorStop(1, 'rgba(0,0,0,.26)'); c.fillStyle = og; c.fillRect(-400, yh - 10, 800, 900); c.restore();
  if (o.devant) ['g', 'd'].forEach(faire);
  if (o.objet) { c.save(); o.objet(c, M, yh); c.restore(); }
  // tête
  const ht = { nino: 172, zak: 162, patron: 180, maman: 168, zero: 208, bebe: 165, lena: 172, faure: 178, anim: 170, iris: 172, duval: 184, karim: 180, garde: 172, victor: 182, hotesse: 168, oeuf: 172, long: 188, rond: 162 }[K.tete];
  rr(c, -36, yh - 34, 72, 60, 10); trait(c, K.peau[1], 11);
  const hy = yh - 16 - ht + resp * .5 - o.parle * 12; c.save(); c.translate(0, hy); c.rotate(Math.sin(t * 1.7 + nom.length) * .022 + o.parle * .03 * Math.sin(t * 9) + (o.tilt || 0)); TETES[K.tete](c, o, K); c.restore(); c.restore();
  const top = { nino: o.foudre ? 335 : 250, zak: 320, patron: 420, maman: 342, zero: 334, bebe: 250, lena: 228, faure: 266, anim: 240, iris: 314, duval: 280, karim: 226, garde: 194, victor: 264, hotesse: 220, oeuf: 226, long: 215, rond: 168 }[K.tete];
  return { x: o.x + Math.sin(o.pench) * 700 * o.s, y: o.y + (saut + hy - top) * o.s, tete: o.y + (saut + hy) * o.s };
}
module.exports = { perso, rr, trait, poly, ell, grad, NOIR, CAST };
