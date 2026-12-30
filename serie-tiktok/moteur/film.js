// Moteur : node film.js <scenes.js> <dossier travail> <decors> <sortie.mp4> | --image t1,t2,... planche.jpg
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const { spawn, execFileSync } = require('child_process'); const fs = require('fs'), path = require('path');
const P = require('./persos'); const { rr, trait, poly, ell, NOIR } = P;
for (const [f, n] of [['anton-latin-400', 'Anton'], ['oswald-latin-700', 'Oswald']]) GlobalFonts.registerFromPath(path.join(__dirname, '../polices', f + '-normal.woff2'), n);
const W = 1080, H = 1920, FPS = 30, OR = '#ffd23c', ROUGE = '#e0142f';
const [scn, trav, decors, ...rest] = process.argv.slice(2);
const cal = JSON.parse(fs.readFileSync(path.join(trav, 'calage.json'))); const DUREE = cal.duree, N = Math.round(DUREE * FPS);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const doux = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const pop = k => { k = clamp(k); return k >= 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); };  // dépasse puis revient
const nb = n => typeof n === 'string' ? n : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const ligne = id => cal.lignes.find(l => l.id === id), mot = (id, i) => ligne(id).mots[i][1];
const COUL = { NINO: OR, ZAK: '#b9f24a', PATRON: '#d9a2ff', MAMAN: '#ff9cc0', ZERO: '#bfe8ff', VICTOR: '#ff9d3c', HOTESSE: '#ff8fbd', LENA: '#ff9a86', FAURE: '#dfe6f5', ANIM: '#7fe3f7', IRIS: '#c3cdff', DUVAL: '#ffbe8a', KARIM: '#e8c08f', GARDE: '#c9c3b4', P1: '#ffb45e', P2: '#ff9a8c', P3: '#a9c4ff' };

class Plan {   // boîte à outils passée à chaque scène
  constructor(c, t, a, b, img) { Object.assign(this, { c, t, t0: a, t1: b, k: (t - a) / (b - a), e: t - a, img }); this.sec = 0; this.cam = { z: 1, x: 0, y: 0 }; }
  apres(te, d = .35) { return clamp((this.t - te) / d); }
  secousse(te, f = 26, d = .5) { if (this.t >= te && this.t < te + d) this.sec = Math.max(this.sec, f * (1 - (this.t - te) / d)); }
  camera(z0, z1, x = 0, y = 0) { this.cam = { z: lerp(z0, z1, doux(this.k)), x, y }; }
  coup(te, f = .1, d = .3) { if (this.t >= te) this.cam.z *= 1 + f * Math.exp(-(this.t - te) / d); }
  fond(nom, { flou = 5, sombre = .12, z = 1, x = 0, y = 0, teinte } = {}) {
    const c = this.c, s = (1 + (this.cam.z - 1) * .45) * 1.05 * z, i = this.img[nom], w = W * s, h = H * s;
    c.save(); if (flou) c.filter = `blur(${flou}px)`; c.drawImage(i, (W - w) / 2 + this.cam.x * .4 + x + this.sx * .5, (H - h) / 2 + this.cam.y * .4 + y + this.sy * .5, w, h); c.restore();
    if (teinte) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = teinte; c.fillRect(0, 0, W, H); c.restore(); }
    if (sombre) { c.fillStyle = `rgba(6,7,16,${sombre})`; c.fillRect(0, 0, W, H); }
  }
  get sx() { return this.sec * Math.sin(this.t * 97); } get sy() { return this.sec * Math.cos(this.t * 83); }
  monde(f) { const c = this.c, m = this.cam; c.save(); c.translate(W / 2 + m.x + this.sx, H * .5 + m.y + this.sy); c.scale(m.z, m.z); c.translate(-W / 2, -H * .5); f(); c.restore(); }
  acteur(nom, o) {
    const l = cal.lignes.find(q => this.t >= q.t0 && this.t < q.t1); const parle = !o.muet && l && l.qui === nom ? (cal.bouche[Math.floor(this.t * FPS)] || 0) : 0;
    if (o.lumiere) { const c = this.c; c.save(); c.shadowColor = o.lumiere; c.shadowBlur = 46; const r = P.perso(c, nom, { t: this.t, parle, ...o }); c.restore(); }
    return P.perso(this.c, nom, { t: this.t, parle, ...o });
  }
  texte(s, x, y, { t = 60, coul = '#fff', bord = 12, police = 'Anton', al = 'center', esp = 1, rot = 0, ech = 1, alpha = 1, ombre = true } = {}) {
    const c = this.c; if (ech <= 0 || alpha <= 0) return; c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); c.scale(ech, ech); c.font = `${t}px ${police}`; c.letterSpacing = esp + 'px'; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (bord) { if (ombre) { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 16; c.shadowOffsetY = 6; } c.strokeStyle = NOIR; c.lineWidth = bord; c.strokeText(s, 0, 0); c.shadowColor = 'transparent'; } c.fillStyle = coul; c.fillText(s, 0, 0); c.restore();
  }
  larg(s, t, police = 'Anton', esp = 1) { const c = this.c; c.save(); c.font = `${t}px ${police}`; c.letterSpacing = esp + 'px'; const w = c.measureText(s).width; c.restore(); return w; }
  pilule(s, x, y, { t = 44, coul = OR, fond = 'rgba(18,16,24,.95)', bord = OR, ech = 1, rot = 0, rayon = 99, police = 'Oswald', alpha = 1 } = {}) {
    if (ech <= 0 || alpha <= 0) return; const c = this.c, w = this.larg(s, t, police, 2) + t * 1.1, h = t * 1.5; c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); c.scale(ech, ech);
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 18; c.shadowOffsetY = 7; rr(c, -w / 2, -h / 2, w, h, Math.min(rayon, h / 2)); c.fillStyle = fond; c.fill(); c.shadowColor = 'transparent'; if (bord) { c.strokeStyle = bord; c.lineWidth = Math.max(4, t * .1); c.stroke(); } c.restore();
    this.texte(s, x, y + t * .02, { t, coul, bord: 0, police, esp: 2, ech, rot, alpha });
  }
  // compteur au-dessus d'une tête. change : [instant, nouvelle valeur]
  compteur(v, x, y, { t = 62, coul = OR, change, ech = 1, etiq = 'MENSONGES' } = {}) {
    if (ech <= 0) return; const c = this.c; let k = 0, ch = change && this.t >= change[0]; if (ch) { k = this.apres(change[0], .28); ech *= 1 + .38 * Math.exp(-(this.t - change[0]) / .16); }
    const A = nb(v), B = ch ? nb(change[1]) : A, w = Math.max(this.larg(B, t, 'Anton', 2) + t * 1.1, t * 2.3), h = t * 1.5, rg = ch && this.t < change[0] + .9 ? '#ff4055' : coul; c.save(); c.translate(x, y - h / 2); c.scale(ech, ech);
    c.shadowColor = rg; c.shadowBlur = 34; rr(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = 'rgba(16,14,22,.96)'; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = rg; c.lineWidth = t * .11; c.stroke();
    c.save(); rr(c, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, h / 2); c.clip(); const dy = doux(k) * h; if (k < 1) this.texte(A, 0, 3 - dy, { t, coul: rg, bord: 0, esp: 2 }); if (ch) this.texte(B, 0, 3 + h - dy, { t, coul: rg, bord: 0, esp: 2 }); c.restore();
    if (etiq) { const tt = t * .42, ww = this.larg(etiq, tt, 'Oswald', 2) + tt * 1.1; rr(c, -ww / 2, -h / 2 - tt * 1.55, ww, tt * 1.6, 10); trait(c, rg, 5); this.texte(etiq, 0, -h / 2 - tt * .72, { t: tt, coul: NOIR, bord: 0, police: 'Oswald', esp: 2 }); } c.restore();
    if (ch) { const q = (this.t - change[0]) / 1.1; if (q < 1) this.texte('+1', x + w * .5 * ech + 30, y - h / 2 - 90 * doux(q), { t: t * 1.35, coul: '#ff4055', bord: 14, ech: pop(q * 5), alpha: 1 - Math.pow(q, 4) }); }
  }
  hud(s, val, coul = OR) { const c = this.c, t = 36, e = pop(this.apres(this.t0, .3)), a = this.larg(s + ' ', t, 'Oswald', 2), b = this.larg(val, t, 'Oswald', 2), w = a + b + 56; c.save(); c.translate(W / 2, 236); c.scale(e, e); rr(c, -w / 2, -33, w, 66, 33); c.fillStyle = 'rgba(16,14,22,.92)'; c.fill(); c.strokeStyle = coul; c.lineWidth = 4; c.stroke(); this.texte(s, -w / 2 + 28, 1, { t, bord: 0, police: 'Oswald', esp: 2, al: 'left' }); this.texte(val, -w / 2 + 28 + a, 1, { t, coul, bord: 0, police: 'Oswald', esp: 2, al: 'left' }); c.restore(); }
  carte(ls, x, y, { w = 640, rot = -.04, ech = 1, fond = '#fffaf0', t = 58 } = {}) { if (ech <= 0) return; const c = this.c, h = ls.length * t * 1.45 + 70; c.save(); c.translate(x, y); c.rotate(rot); c.scale(ech, ech); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetY = 14; rr(c, -w / 2, -h / 2, w, h, 18); c.fillStyle = fond; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = NOIR; c.lineWidth = 9; c.stroke(); ls.forEach(([s, k], i) => this.texte(s, 0, -h / 2 + 35 + t * .74 + i * t * 1.45, { t, coul: k || '#22202c', bord: 0, police: 'Oswald' })); c.restore(); }
  halo(x, y, r, coul, a = .5) { const c = this.c, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, coul); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
  flash(te, d = .4, coul = '#fff') { if (this.t >= te && this.t < te + d) { this.c.save(); this.c.globalAlpha = Math.pow(1 - (this.t - te) / d, 1.5); this.c.fillStyle = coul; this.c.fillRect(0, 0, W, H); this.c.restore(); } }
  pluie(n = 150, a = .4) { const c = this.c; c.save(); c.strokeStyle = `rgba(190,215,255,${a})`; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const v = 1700 + (i * 97 % 900), x = (i * 211.7) % (W + 300) - 60, y = ((i * 347.3 + this.t * v) % (H + 300)) - 200, l = 40 + i % 5 * 16; c.lineWidth = 2 + i % 3; c.beginPath(); c.moveTo(x - y * .12, y); c.lineTo(x - y * .12 - l * .12, y + l); c.stroke(); } c.restore(); }
  eclair(x, y0, y1, g = 1) { const c = this.c, k = Math.floor(this.t * 24), R = i => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v) - .5; }, p = []; for (let i = 0; i <= 12; i++) p.push([x + (i < 12 ? R(i) * 170 * g : 0), lerp(y0, y1, i / 12)]); for (const [l, k2] of [[60 * g, 'rgba(120,180,255,.35)'], [30 * g, 'rgba(190,225,255,.8)'], [12 * g, '#fff']]) { poly(c, p, false); c.strokeStyle = k2; c.lineWidth = l; c.lineJoin = 'miter'; c.stroke(); } }
  fumee(x, y, n = 9) { const c = this.c; for (let i = 0; i < n; i++) { const q = (this.t * .55 + i / n) % 1; ell(c, x + Math.sin(i * 2.3 + q * 5) * 40, y - q * 230, 16 + q * 46, 16 + q * 46); c.fillStyle = `rgba(210,210,220,${.32 * (1 - q)})`; c.fill(); } }
  vitesse(a = .35) { const c = this.c; c.save(); for (let i = 0; i < 26; i++) { const y = (i * 173.3) % H, l = 260 + i % 5 * 120, x = W - ((this.t * 3200 + i * 431) % (W + 900)) + 300; c.fillStyle = `rgba(255,255,255,${a * (i % 3 + 1) / 3})`; c.fillRect(x, y, l, 3 + i % 4 * 2); } c.restore(); }
  fleche(x, y, coul = OR) { const c = this.c, d = Math.sin(this.t * 9) * 12; c.save(); c.translate(x, y + d); poly(c, [[-20, -90], [20, -90], [20, -20], [52, -20], [0, 46], [-52, -20], [-20, -20]]); trait(c, coul, 10); c.restore(); }
}
Object.assign(Plan.prototype, { P, doux, pop, lerp, clamp, nb, ligne, mot, W, H, OR, ROUGE });

function groupes() {   // sous-titres : 1 à 4 mots courts, coupés à la ponctuation
  const g = []; for (const l of cal.lignes) { let b = []; const pousse = () => { if (b.length) g.push({ m: b, qui: l.qui }); b = []; };
    l.mots.forEach((m, i) => { if (b.length && b.map(q => q[0]).join(' ').length + m[0].length > 15) pousse(); b.push(m); if (/[.,?!:]$/.test(m[0]) && !/,$/.test(m[0]) || (/,$/.test(m[0]) && b.map(q => q[0]).join(' ').length > 7)) pousse(); }); pousse(); g[g.length - 1].fin = l.t1 + .22; }
  g.forEach((q, i) => { q.a = q.m[0][1]; q.b = q.fin ?? g[i + 1].m[0][1]; if (g[i + 1]) q.b = Math.min(q.b, g[i + 1].m[0][1]); }); return g;
}
const GR = groupes();
function sousTitres(p) {
  const g = GR.find(q => p.t >= q.a - .03 && p.t < q.b - .03); if (!g) return; const c = p.c, T = 88, ms = g.m.map(m => m[0].toUpperCase()), esp = 24;
  const e = .82 + .18 * pop((p.t - g.a + .03) / .16), ws = ms.map(m => p.larg(m, T, 'Anton', 1)), tot = ws.reduce((a, b) => a + b, 0) + esp * (ms.length - 1), k = Math.min(1, 930 / tot) * e;
  let x = -tot / 2; c.save(); c.translate(W / 2, 1478); c.scale(k, k);
  const act = g.m.reduce((a, m, i) => p.t >= m[1] - .03 ? i : a, 0);
  ms.forEach((m, i) => { const on = i === act; p.texte(m, x + ws[i] / 2, on ? -5 : 0, { t: T, bord: 20, coul: on ? COUL[g.qui] : '#fff', ech: on ? 1.07 : 1 }); x += ws[i] + esp; }); c.restore();
}
const SC = require(path.resolve(scn))({ ligne, mot, DUREE });
const vig = (() => { const v = createCanvas(W, H), c = v.getContext('2d'), g = c.createRadialGradient(W / 2, H * .46, H * .3, W / 2, H * .5, H * .66); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(3,3,12,.68)'); c.fillStyle = g; c.fillRect(0, 0, W, H); return v; })();
function rendre(c, t, img) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  let i = SC.plans.length - 1; while (i > 0 && t < SC.plans[i].a) i--; const s = SC.plans[i], b = SC.plans[i + 1]?.a ?? DUREE, p = new Plan(c, t, s.a, b, img);
  s.f(p); c.drawImage(vig, 0, 0); if (s.dessus) s.dessus(p); if (i && p.e < .1 && !s.sec) { c.fillStyle = `rgba(255,255,255,${.3 * (1 - p.e / .1)})`; c.fillRect(0, 0, W, H); }
  if (SC.dessus) SC.dessus(p); sousTitres(p);
}
async function main() {
  const img = {}; for (const f of fs.readdirSync(decors)) if (f.endsWith('.png')) img[f.slice(0, -4)] = await loadImage(path.join(decors, f));
  const cv = createCanvas(W, H), c = cv.getContext('2d');
  if (rest[0] === '--image') { const ts = rest[1].split(',').map(Number), k = +(rest[3] || .3), col = Math.min(7, ts.length), pl = createCanvas(col * W * k, Math.ceil(ts.length / col) * H * k), q = pl.getContext('2d'); ts.forEach((t, i) => { rendre(c, t, img); q.drawImage(cv, i % col * W * k, Math.floor(i / col) * H * k, W * k, H * k); }); fs.writeFileSync(rest[2], pl.toBuffer('image/jpeg', 88)); return; }
  if (rest[0] === '--lot') { const [, a, b, out] = rest, ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-threads', '1', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = +a; i < +b; i++) { rendre(c, i / FPS, img); if (!ff.stdin.write(Buffer.from(cv.data()))) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise((r, x) => ff.on('close', k => k ? x(new Error('ffmpeg ' + k)) : r())); return; }
  fs.writeFileSync(path.join(trav, 'sons.json'), JSON.stringify({ duree: DUREE, ...SC.sons })); if (rest[0] === '--sons') return;
  const n = 4, seg = []; await Promise.all([...Array(n)].map((_, j) => { const f = path.join(trav, `lot${j}.mp4`); seg.push(f); return new Promise((r, x) => spawn(process.execPath, [__filename, scn, trav, decors, '--lot', Math.round(j * N / n), Math.round((j + 1) * N / n), f], { stdio: 'inherit' }).on('close', k => k ? x(new Error('lot ' + j)) : r())); }));
  fs.writeFileSync(path.join(trav, 'l.txt'), [...Array(n)].map((_, j) => `file 'lot${j}.mp4'`).join('\n')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', path.join(trav, 'l.txt'), '-c', 'copy', rest[0]]); console.log(rest[0], N, 'images');
}
main().catch(e => { console.error(e); process.exit(1); });
