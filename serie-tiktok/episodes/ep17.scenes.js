const minut = (a) => (p) => { const s = Math.max(0, Math.round(a - p.e * 2)); p.pilule(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), 540, 256, { t: 96, police: 'Anton', coul: '#ff4055', bord: '#ff4055', rayon: 14 }); };
const enveloppe = (vide) => (p, T, L) => { const c = p.c, P = p.P, e = p.pop(p.apres(p.t0, .35)), k = vide ? p.doux(p.apres(p.t0 + .3, .5)) : 0; c.save(); c.translate(540, 860); c.rotate(-.03); c.scale(e, e); if (vide) { P.poly(c, [[-420, -270], [0, -270 - 330 * k], [420, -270]]); P.trait(c, '#e8d4a4', 14); } P.rr(c, -420, -270, 840, 560, 20); P.trait(c, vide ? '#cdb888' : '#fff3d6', 14); if (vide) { P.rr(c, -390, -262, 780, 120, 8); c.fillStyle = '#4a3a28'; c.fill(); P.poly(c, [[-420, -200], [0, 60], [420, -200], [420, 290], [-420, 290]]); P.trait(c, '#fff3d6', 14); p.texte('VIDE', 0, 150, { t: 170, coul: '#c3202c', bord: 0, alpha: p.apres(T('Vide'), .15) }); } else { P.poly(c, [[-420, -260], [0, 60], [420, -260]], false); c.stroke(); p.texte('NINO', 0, 180, { t: 130, coul: '#22202c', bord: 0 }); } c.restore(); };
module.exports = require('../moteur/regie')(17, 'DEUX PÈRES', { VICTOR: 1000000, ZERO: 0, LENA: 212 }, [
  ['NINO', "L'un a un million de mensonges. L'autre, zéro. Et l'un des deux est mon père.", .4, [{ f: 'miroirs', q: 'VICTOR:dur+ZERO:ok', z: [1, 1.08] }], { m: 'menace' }],
  ['NINO', "Léna connaît un laboratoire. Un test {A.D.N.|ADN}. Résultat en trois minutes.", .35, [{ f: 'labo', z: [1, 1.18], fl: 0 }, { a: 'Résultat', f: 'labo', q: 'NINO:peur+LENA:ok', nc: 1 }], { m: 'enquete' }],
  ['NINO', "Un cheveu de Victor, pris sur son fauteuil. Un cheveu de Monsieur Zéro, dans son chapeau. Et ma salive.", .4, [{ f: 'bureau', q: 'VICTOR:louche', te: 'nuit', nc: 1, pil: ['ÉCHANTILLON A', 'Victor', 'orange'] }, { a: 'Un#2', f: 'labo', q: 'NINO:dur', main: { NINO: 'chapeau' }, pil: ['ÉCHANTILLON B', 'Un#2', 'bleu'] }]],
  ['LENA', "C'est parti. Trois minutes, Nino. Respire.", .4, [{ f: 'labo', q: 'LENA:ok', sur: minut(180), sfx: [['ding', 0, .5]] }]],
  ['NINO', "Victor. Il a mes yeux. Il a ma peau. Il m'a cherché pendant vingt ans. Mais il ne m'a jamais dit pourquoi.", .5, [{ f: 'bureau', q: 'NINO:ok+VICTOR:ok', z: [1, 1.12] }]],
  ['NINO', "Monsieur Zéro. Il a épousé ma mère. Il a veillé sur moi. Et il ne sait même plus qui je suis.", .5, [{ f: 'voiture', q: 'NINO:triste+ZERO:ok' }], { m: 'triste' }],
  ['LENA', "Deux minutes.", .4, [{ f: 'labo', q: 'NINO:peur+LENA:peur', nc: 1, sur: minut(120), amb: 'coeur' }]],
  ['NINO', "J'appelle maman. Encore. Messagerie.", .5, [{ f: 'labo', q: 'NINO:triste', main: { NINO: 'tel' } }]],
  ['MAMAN', "Vous êtes bien chez Rosa. Laissez un message. Et si c'est toi, Nino, mange quelque chose.", .7, [{ f: 'cuisine', q: 'MAMAN:content', te: 'sepia', nc: 1 }]],
  ['LENA', "Une minute. Tu préfères lequel ?", .7, [{ f: 'labo', q: 'LENA:ok', sur: minut(60), amb: 'coeur' }], { m: 'enquete' }],
  ['NINO', "Je ne sais pas. Et ça, c'est la vérité.", .5, [{ f: 'labo', q: 'NINO:triste', z: [1.05, 1.22] }]],
  ['LENA', "Tu sais, un père, c'est pas forcément un résultat de laboratoire.", .4, [{ f: 'labo', q: 'NINO:ok+LENA:content', vrai: '$' }]],
  ['NINO', "La machine s'arrête. Une enveloppe nous attend. Fermée. Avec mon nom dessus.", .4, [{ f: 'labo', fl: 16, so: .35, dessin: enveloppe(false), sfx: [['ding', 0, .7]] }], { m: 'menace' }],
  ['NINO', "Mes mains tremblent. Je déchire. J'ouvre.", .7, [{ f: 'labo', q: 'NINO:peur', main: { NINO: 'enveloppe' }, tremble: 3, amb: 'coeur' }]],
  ['NINO', "Vide. Il n'y a rien dedans.", .6, [{ f: 'labo', fl: 16, so: .45, dessin: enveloppe(true), boum: 0 }]],
  ['LENA', "C'est impossible. Personne n'est entré !", .4, [{ f: 'labo', q: 'NINO:choc+LENA:choc' }]],
  ['NINO', "Elle le croit. Mais la fenêtre est ouverte. Et par terre, il y a un fil de laine. Jaune.", .7, [{ f: 'labo', q: 'NINO:louche', o: { NINO: { r: [.5, .6] } }, z: [1.05, 1.25], pil: ['UN FIL JAUNE ?', 'fil'], coup: 'Jaune' }]],
  ['NINO', "Quelqu'un ne veut pas que je sache. Quelqu'un qui porte du jaune.", .6, [{ f: 'labo', q: 'NINO:dur', te: 'nuit', amb: 'coeur' }]],
  ['NINO', "Et toi, t'es team Victor, ou team Zéro ?", 1.8, [{ f: 'labo', q: 'VICTOR:ok+NINO:peur+ZERO:ok', carte: [['A : TEAM VICTOR', 'orange'], ['B : TEAM ZÉRO', 'bleu'], 0] }]],
]);
