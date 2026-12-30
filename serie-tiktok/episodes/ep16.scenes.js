const voile = (p, c) => { c.save(); c.globalAlpha = .75; p.P.poly(c, [[150, -200], [40, 300], [330, 300], [205, -200]]); c.fillStyle = '#fff'; c.fill(); c.restore(); };
const mariage = { f: 'parc', leg: 'NOTRE MARIAGE', q: [['ZERO', -165, 'content', .68], ['MARIEE', 170, 'content', .76]], dy: 200, plus: (p, c) => { for (const [x, y, k] of [[170, 215, '#fff'], [140, 235, '#ff9cc0'], [200, 238, '#ffd23c']]) { p.P.ell(c, x, y, 34, 30); p.P.trait(c, k, 6); } } };
module.exports = require('../moteur/regie')(16, 'CE QUE VEUT DIRE ZÉRO', { ZERO: 0 }, [
  ['NINO', "J'avais tort, depuis le début. Zéro, ça ne veut pas dire honnête.", .5, [{ f: 'voiture', q: 'ZERO:ok', z: [1, 1.14] }], { m: 'menace' }],
  ['NINO', "Je le retrouve dans sa voiture, sous la pluie. Il m'attendait.", .4, [{ f: 'rue', q: 'NINO:dur', marche: 9, main: { NINO: 'chapeau' }, pluie: 200, amb: 'pluie' }]],
  ['NINO', "Où est ma mère ?", .5, [{ f: 'voiture', q: 'NINO:dur+ZERO:ok', boum: 0 }]],
  ['ZERO', "En sécurité. Je ne l'ai pas enlevée. Je l'ai cachée. De ton père.", .5, [{ f: 'voiture', q: 'ZERO:ok', gc: 1 }]],
  ['NINO', "Zéro. Il dit vrai. Mais comment tu fais, pour ne jamais mentir ?", .5, [{ f: 'voiture', q: 'NINO:louche', vrai: 'vrai' }], { m: 'enquete' }],
  ['ZERO', "Tu n'as pas compris. J'ai menti, Nino. Plus que tous les autres.", .5, [{ f: 'voiture', q: 'ZERO:ok', gc: 1, z: [1.04, 1.24] }], { m: 'menace' }],
  ['NINO', "Impossible. Ton chiffre est à zéro.", .5, [{ f: 'voiture', q: 'NINO:choc+ZERO:ok' }]],
  ['ZERO', "La foudre m'a frappé, moi aussi. Et j'ai continué à mentir. Un mensonge, un souvenir. Un mensonge, un souvenir.", .5, [{ f: 'rue', q: 'ZERO:ok', nc: 1, te: 'sepia', foudre: 'foudre', pluie: 200, amb: 'pluie' }, { a: 'Un', f: 'miroirs', q: 'ZERO:ok', nc: 1, te: 'violet', carte: [['1 MENSONGE', 'rouge'], ['= 1 SOUVENIR', 'violet'], 'Un'], coup: 'Un#2' }]],
  ['ZERO', "Un matin, il ne restait plus rien. Ni mon nom. Ni mon visage. Et le compteur est reparti à zéro.", .7, [{ f: 'miroirs', q: 'ZERO:ok', te: 'violet', nc: 1, sur: (p, T) => { const k = p.clamp((p.t - T(.5)) / (T('Et') - T(.5))), v = p.t > T('compteur') ? 0 : Math.round(948213 + k * 51000); p.compteur(v, 540, 440, { t: 110, coul: v ? '#ff9d3c' : '#bfe8ff', ech: v ? 1 : 1 + .4 * Math.exp(-(p.t - T('compteur')) / .15) }); }, boum: 'zéro' }], { m: 'triste' }],
  ['NINO', "Zéro, ce n'est pas un homme honnête. C'est un homme effacé.", .6, [{ f: 'voiture', q: 'ZERO:ok', gc: 1, pil: ['EFFACÉ', 'effacé', 'bleu'], boum: '$' }]],
  ['NINO', "Et c'est exactement ce qui m'attend. Mais alors, pourquoi tu as payé Zak ?", .4, [{ f: 'voiture', q: 'NINO:peur', te: 'violet' }]],
  ['ZERO', "J'avais un mot, dans ma poche. C'était mon écriture. Veille sur le petit Nino.", .5, [{ f: 'voiture', q: 'ZERO:triste', main: { ZERO: 'lettre' } }, { a: 'Veille', f: 'voiture', papier: { l: [['Veille sur', 0], ['LE PETIT NINO', 'petit', 'bleu', 130], ['Ne demande pas pourquoi.', '$']], h: 720 } }], { m: 'enquete' }],
  ['ZERO', "Alors j'ai veillé. J'ai payé ton ami. J'ai travaillé pour ton père, pour garder un œil sur lui.", .4, [{ f: 'rue', q: 'ZERO:ok', te: 'sepia', nc: 1, main: { ZERO: 'enveloppe' } }, { a: "J'ai#3", f: 'bureau', q: 'ZERO:ok+VICTOR:louche', nc: 1, te: 'nuit' }]],
  ['NINO', "Sans même savoir pourquoi.", .4, [{ f: 'voiture', q: 'NINO:triste+ZERO:ok' }]],
  ['ZERO', "Et il y avait ceci. Je l'ai sur moi depuis vingt ans. Je ne sais pas ce que c'est.", .5, [{ f: 'voiture', q: 'ZERO:ok', main: { ZERO: 'photo' } }]],
  ['NINO', "Une vieille photo. Un jeune homme au chapeau noir. Une femme en robe blanche.", .5, [{ f: 'voiture', photo: { ...mariage, leg: '' } }], { m: 'triste' }],
  ['NINO', "C'est un mariage. C'est lui... et maman.", 1.0, [{ f: 'voiture', photo: mariage, z: [1.08, 1.26], boum: '$', amb: 'coeur' }], { m: 'menace' }],
  ['NINO', "Alors, à ton avis, c'est qui, mon père ?", 1.8, [{ f: 'voiture', q: 'VICTOR:ok+NINO:choc+ZERO:ok', o: { VICTOR: { nc: 1 }, NINO: { r: [0, -.3] } }, carte: [['A : VICTOR', 'orange'], ["B : L'HOMME AU ZÉRO", 'bleu'], 0] }]],
]);
