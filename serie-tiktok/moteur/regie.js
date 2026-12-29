// Mise en scène compacte : un épisode = une liste de répliques, chacune avec ses plans.
// [QUI, texte, pause, plan | [plans], { v: vitesse, m: musique }]   — dans le texte, {dit|écrit} sépare la voix du sous-titre.
// plan : { a: repère, f: décor, q: 'NINO:choc+ZAK:ok', z: [zoom, zoom], te: teinte, pil, carte, hud, vrai, plus, boum, foudre, pluie, amb, t: {NINO:'tel'}, dos, dessin, sur }
// repère : 'mot' (début du mot), 'mot#2' (2e fois), '$' (fin de la réplique), nombre (secondes après le début) ; décalage possible : 'mot+.2'
const fs = require('fs'), path = require('path');
const norm = s => s.normalize('NFD').replace(/[^\w]/g, '').toLowerCase();
const C = { or: '#ffd23c', rouge: '#ff4055', vert: '#3df08a', rose: '#ff9cc0', orange: '#ff9d3c', bleu: '#bfe8ff', violet: '#d9a2ff', blanc: '#ffffff', feu: '#ff7a2a', corail: '#ff9a86', argent: '#dfe6f5' };
const CC = { or: '#a86a00', rouge: '#c3202c', vert: '#1a8a4e', violet: '#7a45ae', bleu: '#1d5fb0', noir: '#22202c', orange: '#c25a08', rose: '#c22561' };
const TE = { sepia: 'rgba(255,180,70,.75)', nuit: 'rgba(60,70,160,.55)', rouge: 'rgba(255,30,40,.6)', violet: 'rgba(150,60,255,.55)', feu: 'rgba(255,80,0,.6)', froid: 'rgba(60,150,255,.5)' };
const CPT = { ZAK: C.vert, PATRON: C.violet, MAMAN: C.rose, ZERO: C.bleu, VICTOR: C.orange, LENA: C.corail, FAURE: C.argent, HOTESSE: C.rose, ANIM: C.rose };
const BOUCHE = { NINO: 574, ZAK: 572, PATRON: 566, MAMAN: 590, ZERO: 748, VICTOR: 580, HOTESSE: 596, LENA: 590, FAURE: 600, ANIM: 596, IRIS: 590, DUVAL: 580, KARIM: 600, GARDE: 584, BEBE: 400, P1: 584, P2: 616, P3: 576 };
const SANS = new Set(['NINO', 'BEBE']);

function lire(txt) {   // sépare ce qui est dit de ce qui est écrit
  const dits = [], ecrit = []; const comp = m => /[\p{L}\d]/u.test(m);
  let n = 0; for (const b of txt.split(/(\{[^}]*\}[^\s]*)/)) {
    const k = b.match(/^\{([^|]*)\|([^}]*)\}(\S*)$/); const mots = (k ? k[1] + k[3] : b).split(/\s+/).filter(Boolean), nb = mots.filter(comp).length;
    if (k) ecrit.push([n, n + nb - 1, k[2] + k[3]]); dits.push(...mots); n += nb;
  } return { texte: dits.join(' '), ecrit };
}
// ---------- accessoires tenus en main ----------
const OBJ = {
  tel: (p, c) => { p.P.rr(c, -52, -92, 104, 184, 18); p.P.trait(c, '#22242f'); p.P.rr(c, -40, -76, 80, 144, 8); c.fillStyle = '#9fe6ff'; c.fill(); },
  lettre: (p, c) => papier(p, 190, 140, false), brulee: (p, c) => papier(p, 190, 140, true),
  billets: (p, c) => { for (let i = 0; i < 4; i++) { c.save(); c.rotate(-.3 + i * .2); p.P.rr(c, -84, -130, 100, 170, 8); p.P.trait(c, i % 2 ? '#7fd08a' : '#5fb873', 8); p.P.ell(c, -34, -45, 24, 30); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.restore(); } },
  cartes: (p, c) => { [['A', '♠', '#14121a'], ['A', '♥', '#d8202f']].forEach(([v, s, k], i) => { c.save(); c.rotate(-.22 + i * .36); p.P.rr(c, -55 + i * 20, -140, 110, 160, 12); p.P.trait(c, '#fffdf6', 8); p.texte(v, i * 20, -85, { t: 66, coul: k, bord: 0 }); p.P.ell(c, i * 20, -30, 14, 14); c.fillStyle = k; c.fill(); c.restore(); }); },
  contrat: (p, c) => { papier(p, 170, 220, false); for (let i = 0; i < 6; i++) { c.fillStyle = '#6b6478'; c.fillRect(-60, -76 + i * 24, i === 5 ? 60 : 120, 7); } },
  enveloppe: (p, c) => { p.P.rr(c, -105, -70, 210, 140, 8); p.P.trait(c, '#fff3d6', 10); p.P.poly(c, [[-105, -66], [0, 18], [105, -66]], false); c.strokeStyle = '#14121a'; c.lineWidth = 9; c.stroke(); },
  photo: (p, c) => { p.P.rr(c, -75, -90, 150, 180, 6); p.P.trait(c, '#fffaf0', 9); c.fillStyle = '#b98d5a'; c.fillRect(-58, -72, 116, 115); },
  carnet: (p, c) => { p.P.rr(c, -65, -90, 130, 175, 10); p.P.trait(c, '#2a6fd0', 10); for (let i = 0; i < 5; i++) { p.P.ell(c, -45 + i * 23, -90, 7, 12); c.fillStyle = '#eee'; c.fill(); } p.P.rr(c, -46, -50, 92, 100, 4); c.fillStyle = '#fff'; c.fill(); },
  micro: (p, c) => { p.P.rr(c, -17, -40, 34, 130, 14); p.P.trait(c, '#2a2a34', 9); p.P.ell(c, 0, -68, 40, 44); p.P.trait(c, '#c9ced8', 10); },
  pizza: (p, c) => { p.P.rr(c, -130, -40, 260, 50, 8); p.P.trait(c, '#e6cfa0', 10); p.texte('PIZZA', 0, -14, { t: 34, coul: '#c3202c', bord: 0 }); },
  chapeau: (p, c) => { p.P.ell(c, 0, 0, 130, 26); p.P.trait(c, '#16151d', 10); p.P.poly(c, [[-72, -4], [-62, -110], [62, -110], [72, -4]]); p.P.trait(c, '#2a2834', 10); c.fillStyle = '#f4f1ea'; c.fillRect(-69, -34, 138, 14); },
  bonnet: (p, c) => { p.P.rr(c, -90, -100, 180, 130, 40); p.P.trait(c, '#ff7a2e', 11); for (const x of [-40, 0, 40]) { c.fillStyle = 'rgba(20,18,26,.35)'; c.fillRect(x - 4, -80, 8, 90); } p.P.rr(c, -102, 0, 204, 44, 20); p.P.trait(c, '#d14a12', 10); },
  fleurs: (p, c) => { p.P.poly(c, [[-60, -40], [60, -40], [0, 110]]); p.P.trait(c, '#fff3d6', 9); [['#ff4f7f', -50, -70], ['#ffd23c', 0, -100], ['#ff9a86', 50, -70], ['#c77dff', -8, -52]].forEach(([k, x, y]) => { for (let i = 0; i < 5; i++) { p.P.ell(c, x + Math.cos(i * 1.257) * 20, y + Math.sin(i * 1.257) * 20, 17, 17); c.fillStyle = k; c.fill(); } p.P.ell(c, x, y, 12, 12); p.P.trait(c, '#fff8d0', 4); }); },
  sac: (p, c) => { p.P.rr(c, -110, -20, 220, 150, 34); p.P.trait(c, '#3d5a3a', 11); p.texte('€', 0, 56, { t: 92, coul: '#ffd23c', bord: 10 }); },
};
function papier(p, w, h, brule) {
  const c = p.c, P = p.P, pts = [[-w / 2, -h / 2], [w / 2, -h / 2]], n = 16; for (let i = 0; i <= n; i++) pts.push([w / 2 - w * i / n, h / 2 - (brule ? (Math.sin(i * 2.7) * .5 + Math.sin(i * 5.1) * .5) * h * .05 : 0)]);
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; P.poly(c, pts); const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#fff6df'); g.addColorStop(.62, '#f4e2b8'); g.addColorStop(brule ? .84 : 1, brule ? '#8a5a2c' : '#ecd6a6'); if (brule) g.addColorStop(1, '#1c1210'); c.fillStyle = g; c.fill(); c.shadowColor = 'transparent'; c.lineJoin = 'round'; c.strokeStyle = '#14121a'; c.lineWidth = Math.max(5, w * .012); c.stroke(); c.restore();
  if (brule) for (let i = 1; i < n; i++) { const [x, y] = pts[i + 2]; P.ell(c, x, y, w * .012, w * .009); c.fillStyle = `rgba(255,${110 + 60 * Math.sin(p.t * 7 + i)},30,.95)`; c.fill(); }
}
// ---------- grands objets plein cadre ----------
const GRAND = {
  papier(p, o, T) { const c = p.c, e = p.pop(p.apres(p.t0, .35)), n = o.l.length, h = o.h || 200 + n * 165; c.save(); c.translate(540, o.y || 830); c.rotate(-.025); c.scale(e, e); papier(p, 860, h, o.brule);
    o.l.forEach(([s, quand, coul, t], i) => { const y = -h / 2 + 140 + i * 165, tt = Math.min(t || 92, 780 / p.larg(s, 100, coul ? 'Anton' : 'Oswald') * 100); p.texte(s, 0, y, { t: tt, coul: coul ? CC[coul] : '#2b2340', bord: 0, police: coul ? 'Anton' : 'Oswald', alpha: p.apres(T(quand) - .05, .25) }); }); c.restore(); },
  tel(p, o, T) { const c = p.c, P = p.P, coul = CPT[o.qui] || '#9fe6ff'; c.save(); c.translate(540, 800); c.rotate(-.02); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 60; P.rr(c, -330, -600, 660, 1180, 70); P.trait(c, '#14151d'); c.shadowColor = 'transparent'; P.rr(c, -296, -564, 592, 1108, 46); c.fillStyle = '#f2f3fa'; c.fill(); c.save(); c.clip(); c.fillStyle = coul; c.fillRect(-300, -570, 600, 190);
    if (o.qui) { const k = .235, tete = { ZERO: 930, PATRON: 752 }[o.qui] || 740; c.save(); c.beginPath(); c.rect(-300, -570, 600, 188); c.clip(); p.acteur(o.qui, { x: -195, y: -450 + tete * k, s: k, sansOmbre: 1, muet: 1, foudre: 1 }); c.restore(); } c.restore();
    p.texte(o.nom || o.qui, 50, -470, { t: Math.min(72, 380 / p.larg(o.nom || o.qui, 100) * 100), coul: '#22202c', bord: 0 });
    let y = -300; for (const [s, quand, r] of o.b) { const e = p.pop(p.apres(T(quand) - .05, .25)), w = p.larg(s, 50, 'Oswald') + 70, w2 = Math.min(w, 540); if (e > 0) { c.save(); c.translate(-268, y); c.scale(e, e); P.rr(c, 0, 0, w2, 116, 38); c.fillStyle = r ? CC[r] : '#fff'; c.fill(); c.strokeStyle = '#14121a'; c.lineWidth = 6; c.stroke(); p.texte(s, w2 / 2, 60, { t: 50 * w2 / w, coul: r ? '#fff' : '#22202c', bord: 0, police: 'Oswald' }); c.restore(); } y += 152; } c.restore(); },
  photo(p, o) { const c = p.c, P = p.P, e = p.pop(p.apres(p.t0, .35)); c.save(); c.translate(540, 780); c.rotate(o.rot ?? -.04); c.scale(e, e); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 50; P.rr(c, -420, -520, 840, 1060, 10); P.trait(c, '#fffaf0'); c.shadowColor = 'transparent'; c.save(); P.rr(c, -370, -470, 740, 790, 4); c.clip(); c.filter = 'sepia(.55)'; const im = p.img[o.f], kw = im.width, kh = im.height; c.drawImage(im, kw * .08, kh * .1, kw * .84, kw * .84 * 790 / 740, -370, -470, 740, 790); c.filter = 'none';
    o.q.forEach(([n, x, h, s = .82], i) => p.acteur(n, { x, y: 330 + (o.dy || 210), s, humeur: h || 'content', muet: 1, cligne: 0, foudre: o.foudre, sansOmbre: 1 })); if (o.plus) o.plus(p, c); c.fillStyle = 'rgba(160,110,50,.22)'; c.fillRect(-370, -470, 740, 790); c.restore(); p.texte(o.leg, 0, 425, { t: Math.min(84, 760 / p.larg(o.leg, 100, 'Oswald') * 100), coul: '#2b2340', bord: 0, police: 'Oswald' }); c.restore(); },
};
const LIB = { papier, C, CC, OBJ,
  braises(p, n = 36, f = 1) { const c = p.c; for (let i = 0; i < n; i++) { const q = (p.t * (.3 + i % 5 * .06) + i * .137) % 1; p.P.ell(c, (i * 173) % 1080 + Math.sin(q * 9 + i) * 40, 1920 - q * 1700, 7 - q * 5, 7 - q * 5); c.fillStyle = `rgba(255,${150 + i * 2},60,${f * (1 - q)})`; c.fill(); } },
  billets(p, t0, n = 46) { const c = p.c; for (let i = 0; i < n; i++) { const e = p.t - t0 - (i % 9) * .07; if (e < 0) continue; const y = -200 + e * (620 + i % 5 * 150), x = (i * 197) % 1080 + Math.sin(e * 3 + i) * 60; if (y > 2050) continue; c.save(); c.translate(x, y); c.rotate(Math.sin(e * 4 + i) * .9); c.scale(1, .55 + .45 * Math.cos(e * 5 + i)); p.P.rr(c, -62, -34, 124, 68, 6); p.P.trait(c, i % 3 ? '#6fc57f' : '#9ad8a2', 6); p.P.ell(c, 0, 0, 18, 18); c.fillStyle = '#e8fbe9'; c.fill(); c.restore(); } },
};

module.exports = function episode(n, titre, compteurs, L, extra = {}) {
  const reps = L.map(([qui, txt, pause, , o = {}], i) => { const { texte, ecrit } = lire(txt); return { id: String(i + 1).padStart(2, '0'), qui, texte, pause, ...(ecrit.length ? { ecrit } : {}), ...(o.v ? { vitesse: o.v } : {}) }; });
  const fabrique = ({ ligne, DUREE }) => {
    const plans = [], sons = { ambiance: [], musique: [], coups: [], coupes: [] }, ev = [];
    const repere = (i, r) => { const l = ligne(reps[i].id); if (r === undefined) return i ? l.t0 - .15 : 0; if (typeof r === 'number') return l.t0 + r;
      const k = r.match(/^(.*?)(?:#(\d))?([+-]\.?\d[\d.]*)?$/), d = +(k[3] || 0); if (k[1] === '$') return l.t1 + d; if (k[1] === '') return l.t0 + d;
      let ok = l.mots.filter(m => norm(m[0]).startsWith(norm(k[1]))); if (!ok.length) ok = l.mots.filter(m => m[0].split(/['’]/).slice(1).some(x => norm(x).startsWith(norm(k[1])))); ok = ok[+(k[2] || 1) - 1]; if (!ok) throw new Error(`ép. ${n}, réplique ${reps[i].id} : « ${r} » absent de : ${l.mots.map(m => m[0]).join(' ')}`); return ok[1] + d; };
    const brut = []; L.forEach(([, , , pl], i) => [].concat(pl || []).forEach((s, j) => brut.push({ ...s, i, T: r => repere(i, r), t: repere(i, j ? s.a : s.a) - (s.a !== undefined && typeof s.a === 'string' ? .1 : 0) })));
    brut[0].t = 0;
    for (const s of brut) for (const [qui, r, val] of (s.plus ? (Array.isArray(s.plus[0]) ? s.plus : [s.plus]) : [])) { const t = s.T(r ?? '$+.12'); ev.push({ qui, t, val }); sons.coups.push(['plus', t, .85]); }
    for (const s of brut) for (const [qui, val] of Object.entries(s.mets || {})) ev.push({ qui, t: s.t - .01, val, muet: 1 });
    ev.sort((x, y) => x.t - y.t);
    const valeur = (qui, t) => ev.filter(e => e.qui === qui && e.t < t).reduce((v, e) => e.val ?? v + 1, compteurs[qui]);
    brut.forEach((s, k) => {
      const T = s.T, fin = brut[k + 1]?.t ?? DUREE, qs = (s.q || '').split('+').filter(Boolean).map(x => { const [nom, h = 'ok'] = x.split(':'); return { nom, h, ...(s.o?.[nom] || {}) }; });
      const N = qs.length, z = s.z || (N === 1 ? [1, 1.18] : [1, 1.1]), zm = Math.max(...z), S0 = s.s || (N === 1 ? 1.2 : N === 2 ? .95 : N === 3 ? .74 : .6), X = N === 1 ? [540] : N === 2 ? [272, 806] : N === 3 ? [185, 540, 895] : qs.map((_, i) => 130 + 820 * i / (N - 1));
      const bas = s.bouche || 1392;
      const enTete = s.pil || s.carte || s.hud || k === 0;
      qs.forEach((q, i) => { const gros = { PATRON: .9, ZERO: .9, IRIS: .94, FAURE: .96 }[q.nom] || 1, cpt = !SANS.has(q.nom) && !s.nc && compteurs[q.nom] !== undefined; q.s = q.s || S0 * gros * (N === 1 && enTete && cpt ? .88 : 1); q.x = q.x ?? X[i] - (N === 1 && s.main?.[q.nom] ? (s.main[q.nom][0] === '<' ? -70 : 70) : 0); q.y = q.y ?? 960 + (bas - 960) / zm + BOUCHE[q.nom] * q.s - (N === 3 && i !== 1 && !s.plat ? 90 : 0); q.regard = q.r || (N > 1 ? [q.x < 480 ? .75 : q.x > 600 ? -.75 : 0, 0] : [0, 0]); });
      const te = s.te && (TE[s.te] || s.te), ordre = N === 3 ? [0, 2, 1] : qs.map((_, i) => i);
      const boum = s.boum !== undefined ? T(s.boum) : null, fou = s.foudre !== undefined ? T(s.foudre) : null, vrai = s.vrai !== undefined ? T(s.vrai) : null;
      if (boum !== null) sons.coups.push(['boum', boum, .8]); if (fou !== null) sons.coups.push(['tonnerre', fou, .9], ['zap', fou, .5]); if (vrai !== null) sons.coups.push(['tampon', vrai, .7], ['ding', vrai, .35]);
      if (s.amb) [].concat(s.amb).forEach(a => sons.ambiance.push([a, s.t, fin, { pluie: .28, coeur: .4, bourdon: .5, moteur: .4 }[a]]));
      for (const [nm, r, g = .5] of s.sfx || []) sons.coups.push([nm, T(r), g]);
      const pils = s.pil ? (Array.isArray(s.pil[0]) ? s.pil : [s.pil]) : []; pils.forEach(q => sons.coups.push(['pop', T(q[1]) , .5])); if (s.carte) sons.coups.push(['pop', T(s.carte[s.carte.length - 1]), .5]);
      if (s.tel) s.tel.b.forEach(b => sons.coups.push(['pop', T(b[1]) - .05, .6])); if (s.photo || s.papier) sons.coups.push(['woosh', s.t, .4]); if (s.gros) sons.coups.push(['woosh', T(s.gros[1]) - .1, .4]);
      if (k) sons.coupes.push(s.t);
      plans.push({ a: s.t, f(p) {
        const c = p.c; p.camera(z[0], z[1], ...(s.cam || [])); if (s.coup !== undefined) p.coup(T(s.coup), .09); if (boum !== null) p.secousse(boum, 26); if (fou !== null) { p.secousse(fou, 50, .9); p.coup(fou, .14); } for (const e of ev) if (!e.muet && e.t > s.t && e.t < fin) p.secousse(e.t, 14);
        if (s.tremble) p.sec = Math.max(p.sec, s.tremble); const bob = s.marche ? { x: Math.sin(p.t * s.marche) * 6, y: Math.abs(Math.sin(p.t * s.marche)) * 9 } : {};
        const grand = s.tel || s.papier || s.photo; p.fond(s.f, { flou: s.fl ?? (grand ? 18 : N === 0 ? 0 : N === 1 ? 10 : 5), sombre: s.so ?? (grand ? .5 : N ? .28 : .05), teinte: te, ...bob, ...(s.fond || {}) });
        if (s.halo) p.halo(540, 1000, 950, C[s.halo] || s.halo, .32); if (s.avant) s.avant(p, T, LIB); if (s.billets !== undefined) LIB.billets(p, T(s.billets));
        p.monde(() => {
          if (s.foule) { const n2 = s.foule.n || 5, R = i => { const v = Math.sin((i + 1) * 91.7 + s.i * 7) * 9999; return v - Math.floor(v); }; for (let i = 0; i < n2; i++) { const nm = 'P' + (1 + (i + s.i) % 3), x = 90 + 900 * i / (n2 - 1), q = p.acteur(nm, { x, y: s.foule.y || 1560 + (i % 2) * 70, s: s.foule.s || .56, humeur: s.foule.h || ['ok', 'content', 'louche', 'choc'][Math.floor(R(i) * 4)], regard: [x < 540 ? .7 : -.7, .1], marche: s.foule.marche }); if (s.foule.c) p.compteur(Math.floor(R(i + 9) ** 2 * 60000) + 40, q.x, q.y - 6, { t: 40, etiq: null, ech: p.pop(p.apres(T(s.foule.c) + i * .09)) }); } }
          for (const i of ordre) { const q = qs[i], ob = s.t && s.t2; const tient = s.main?.[q.nom], cote = N > 1 ? (q.x > 600 ? 'g' : 'd') : tient && tient[0] === '<' ? 'g' : 'd', nomO = tient && tient.replace('<', ''), chg = q.puis && p.t > T(q.puis[0]);
            const o = { x: q.x + (q.vx || 0) * p.e, y: q.y, s: q.s, humeur: chg ? q.puis[1] : q.h, regard: chg && q.puis[2] || q.regard, foudre: q.nom === 'NINO' && !s.jeune, marche: q.marche, pench: q.pench || 0, muet: q.muet, tilt: q.tilt, ...(q.g ? { g: q.g } : {}), ...(q.d ? { d: q.d } : {}) };
            if (s.marche && N === 1) o.marche = s.marche; if (nomO) { o[cote] = q[cote] || (N === 1 ? [28, 112] : [14, 128]); o.objet = (c2, H) => { const [x, y] = H[cote]; c2.translate(x, y - 60); c2.rotate(.08 + Math.sin(p.t * 3) * .03); OBJ[nomO](p, c2); }; }
            if (q.cpt && p.t > T(q.cpt[1])) { const r = p.acteur(q.nom, o); p.compteur(q.cpt[0], r.x, r.y - 8, { t: N === 1 ? 92 : 64, etiq: q.cpt[2], ech: p.pop(p.apres(T(q.cpt[1]))) }); } else if (q.dos) { p.acteur(q.nom, { ...o, muet: 1 }); } else { const r = p.acteur(q.nom, o); if (!SANS.has(q.nom) && !s.nc && !q.nc && compteurs[q.nom] !== undefined) { const e = ev.find(x => x.qui === q.nom && !x.muet && x.t > s.t && x.t < fin), v = valeur(q.nom, s.t), v2 = q.defile ? v * Math.min(1, Math.pow(p.clamp((p.t - T(q.defile[0])) / (T(q.defile[1]) - T(q.defile[0]))), 2)) : v; const large = v >= 1e5; let cx = r.x; if (N > 1) { const m = (large ? 175 : 120); cx = p.clamp(cx, m, 1080 - m); }
                p.compteur(v2, cx, r.y - 8, { t: q.ct || (N === 1 ? (s.gc ? 116 : 92) : N === 2 ? 64 : 48), coul: CPT[q.nom] || C.or, change: e && !q.defile ? [e.t, valeur(q.nom, e.t + .001)] : undefined, ech: s.apparait ? p.pop(p.apres(T(s.apparait), .35)) : 1 }); } } }
          if (s.dessin) s.dessin(p, T, LIB); if (fou !== null && p.t > fou && p.t < fou + .8) p.eclair(s.fx ?? 540, -300, s.fy ?? 700, 1.4);
          if (s.tel) GRAND.tel(p, s.tel, T); if (s.papier) GRAND.papier(p, s.papier, T); if (s.photo) GRAND.photo(p, s.photo);
        });
        if (s.pluie) p.pluie(s.pluie, .45); if (s.braises) LIB.braises(p, s.braises); if (fou !== null) p.flash(fou, .5); if (s.flash !== undefined) p.flash(T(s.flash), .4); if (s.noir !== undefined && p.t > T(s.noir)) { c.fillStyle = `rgba(0,0,0,${p.apres(T(s.noir), s.dn || .05)})`; c.fillRect(0, 0, 1080, 1920); }
      }, dessus(p) {
        if (k === 0) { const e = p.pop(p.apres(-.25, .3)); p.pilule('LE COMPTEUR · SAISON 1', 540, 178, { t: 42, coul: '#fff', fond: p.ROUGE, bord: null, rayon: 8, ech: e }); p.texte('ÉPISODE ' + n, 540, 312, { t: 118, bord: 18, ech: e }); p.pilule(titre, 540, 418, { t: 48, bord: null, rayon: 10, ech: e }); }
        if (s.hud) p.hud(s.hud[0] + ' :', s.hud[1], C[s.hud[2] || 'or']);
        const y0 = k === 0 ? 520 : 256; pils.forEach(([txt, r, coul = 'or', y], j) => { const t = Math.min(88, 860 / p.larg(txt, 100, 'Anton', 2) * 100), cc = C[coul]; p.pilule(txt, 540, y || y0 + j * 136, { t, police: 'Anton', coul: cc, bord: cc, rayon: 14, rot: j % 2 ? .02 : -.025, ech: p.pop(p.apres(T(r))) }); });
        if (s.carte) { const r = s.carte[s.carte.length - 1], ls = s.carte.slice(0, -1).map(([t, cl = 'noir']) => [t, CC[cl]]), l = Math.max(...ls.map(q => p.larg(q[0], 100, 'Anton', 2))), t = Math.min(78, 760 / l * 100); p.carte(ls, 540, s.cy || 330, { w: Math.max(520, l * t / 100 + 110), t, rot: -.03, ech: p.pop(p.apres(T(r))) }); }
        if (vrai !== null) { const e = p.apres(vrai, .18); if (e > 0) p.pilule(s.faux ? 'FAUX' : 'VRAI', 850, 400, { t: 100, police: 'Anton', coul: s.faux ? C.rouge : C.vert, bord: s.faux ? C.rouge : C.vert, rayon: 12, rot: -.12, ech: p.lerp(2.2, 1, p.doux(e)), alpha: e }); }
        if (s.sur) s.sur(p, T, LIB);
        if (k === brut.length - 1 && !extra.sansSuite) { p.pilule(extra.suite || `SUITE : ÉPISODE ${n + 1}`, 540, 1478, { t: 82, police: 'Anton', coul: '#fff', fond: p.ROUGE, bord: '#fff', rayon: 14, ech: p.pop(p.apres(T('$+.1'))) }); }
      } });
    });
    sons.coups.push(['boum', .02, .7], ['pop', .1, .5], ['boum', repere(L.length - 1, '$+.1'), .8]);
    // musique : change à chaque réplique qui porte { m: … }
    const ms = L.map((l, i) => l[4]?.m && [repere(i), l[4].m]).filter(Boolean); ms.forEach(([a, st], i) => { const b = ms[i + 1]?.[0] ?? DUREE; if (st !== 'silence') sons.musique.push([a + (i ? .05 : 0), b, st]); });
    return { plans, sons };
  };
  fabrique.script = { numero: n, titre, repliques: reps }; fabrique.decors = [...new Set(L.flatMap(l => [].concat(l[3] || []).flatMap(s => [s.f, s.photo?.f].filter(Boolean))))];
  return fabrique;
};
if (require.main === module) {   // node regie.js episodes/ep06.scenes.js → écrit episodes/ep06.json et liste les décors
  const f = path.resolve(process.argv[2]), m = require(f); if (m.script) { fs.writeFileSync(f.replace('.scenes.js', '.json'), JSON.stringify(m.script, null, 1)); console.log(m.decors.join('\n')); }
}
