// la vidéo laissée par Nino à lui-même, dans un vieux téléphone
const video = (h, extra) => ({ f: 'cuisine', fl: 18, so: .6, nc: 1, dessin: (p, T) => { const c = p.c, P = p.P; c.save(); P.rr(c, 150, 330, 780, 1070, 60); P.trait(c, '#14151d', 16); c.save(); P.rr(c, 184, 366, 712, 998, 34); c.clip(); c.filter = 'saturate(.7)'; c.drawImage(p.img.antenne, 184, 366, 712, 1266); c.filter = 'none'; c.fillStyle = 'rgba(10,20,60,.25)'; c.fillRect(184, 366, 712, 1000); p.acteur('NINO', { x: 540, y: 1700, s: .98, foudre: 1, humeur: h, sansOmbre: 1 }); for (let i = 0; i < 1000; i += 12) { c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(184, 366 + i, 712, 5); } c.fillStyle = `rgba(200,220,255,${.05 + .05 * Math.sin(p.t * 40)})`; c.fillRect(184, 366, 712, 1000); c.restore(); if (Math.floor(p.t * 2) % 2) { P.ell(c, 236, 420, 15, 15); c.fillStyle = '#ff2030'; c.fill(); } p.texte('REC', 306, 422, { t: 46, bord: 6 }); c.restore(); }, ...extra });
module.exports = require('../moteur/regie')(22, 'LE CHIFFRE DE NINO', { MAMAN: 3, VICTOR: 1000000 }, [
  ['NINO', "Pour la première fois de ma vie, quelqu'un va me dire mon chiffre.", .4, [{ f: 'cuisine', q: 'NINO:peur', te: 'nuit', o: { NINO: { cpt: ['?', 0] } } }], { m: 'menace' }],
  ['NINO', "Maman et moi, on est rentrés, en cachette. Ce soir, à minuit, l'antenne s'allume. Mais avant, je veux savoir.", .4, [{ f: 'cuisine', q: 'NINO:ok+MAMAN:triste', te: 'nuit', nc: 1 }, { a: 'Ce', f: 'antenne', fl: 2, z: [1, 1.2] }, { a: 'Mais', f: 'cuisine', q: 'NINO:dur', te: 'nuit', o: { NINO: { cpt: ['?', -1] } } }]],
  ['MAMAN', "Tu es sûr de vouloir savoir ?", .5, [{ f: 'cuisine', q: 'NINO:peur+MAMAN:triste', te: 'nuit', o: { NINO: { cpt: ['?', -1] } } }]],
  ['MAMAN', "La nuit de l'orage, tu étais à {six cent onze|611}. Ce soir, tu es à {six cent cinquante-trois|653}.", .7, [{ f: 'cuisine', q: 'NINO:peur', te: 'nuit', o: { NINO: { cpt: [611, '611'] } } }, { a: 'Ce', f: 'cuisine', q: 'NINO:choc', te: 'nuit', o: { NINO: { cpt: [653, '653'] } }, boum: '$', sfx: [['plus', '653', .6]] }]],
  ['NINO', "Quarante-deux mensonges, depuis la foudre. Moi, je ne me souviens que de trois.", .5, [{ f: 'cuisine', q: 'NINO:peur', te: 'violet', carte: [['MENSONGES : 42', 'rouge'], ['DONT JE ME SOUVIENS : 3', 'violet'], 0] }], { m: 'enquete' }],
  ['NINO', "Il me manque trente-neuf souvenirs. Qu'est-ce que j'ai fait, maman ?", .5, [{ f: 'miroirs', q: 'NINO:choc', te: 'violet' }]],
  ['MAMAN', "Un matin, tu es rentré à l'aube. Tu m'as donné ce téléphone. Et tu m'as fait promettre de me taire.", .5, [{ f: 'cuisine', q: 'MAMAN:triste', te: 'nuit', main: { MAMAN: 'tel' } }], { m: 'triste' }],
  ['NINO', "Une seule vidéo. J'appuie.", .6, [{ f: 'cuisine', q: 'NINO:peur', te: 'nuit', main: { NINO: 'tel' }, z: [1.05, 1.22], amb: 'coeur' }], { m: 'menace' }],
  ['NINO', "Salut, Nino. C'est toi. Si tu regardes ça, c'est que tu as tout oublié.", .5, [video('dur')]],
  ['NINO', "Les chiffres pour tout le monde. Le plan de minuit. Ce n'est pas papa qui l'a inventé.", .5, [video('triste')]],
  ['NINO', "C'est moi. C'est nous.", 1.0, [video('dur', { z: [1.05, 1.22], boum: '$' })], { m: 'silence' }],
  ['NINO', "Non. Non, non, non.", .4, [{ f: 'cuisine', q: 'NINO:choc', te: 'rouge', tremble: 4, z: [1.08, 1.28] }], { m: 'menace' }],
  ['VICTOR', "C'est la plus belle idée qu'on m'ait jamais donnée.", .5, [{ f: 'antenne', q: 'VICTOR:louche', te: 'sepia', nc: 1 }]],
  ['NINO', "J'en avais marre qu'on me mente. Alors je suis monté le voir, et je lui ai donné l'idée.", .4, [video('triste')], { m: 'triste' }],
  ['NINO', "Et puis, j'ai compris ce que ça allait détruire. L'antenne ne supporte que la vérité. Un énorme mensonge, en direct, et elle grille.", .6, [video('peur', { pil: ['UN ÉNORME MENSONGE', 'énorme', 'rouge', 256] })], { m: 'enquete' }],
  ['NINO', "La vidéo s'arrête. Le monstre de cette histoire, ce n'était pas mon père. C'était moi.", .5, [{ f: 'cuisine', q: 'NINO:triste', te: 'nuit', so: .45 }], { m: 'triste' }],
  ['MAMAN', "Un monstre n'aurait pas laissé de message.", .6, [{ f: 'cuisine', q: 'NINO:triste+MAMAN:content', te: 'nuit', halo: 'or' }]],
  ['NINO', "Il est vingt-trois heures. Il nous reste une heure.", .5, [{ f: 'tour', q: 'NINO:dur', pil: ['23 H 00', 0, 'rouge'], amb: 'coeur' }], { m: 'menace' }],
  ['NINO', "Et toi, tu l'avais deviné ?", 1.8, [{ f: 'tour', q: 'NINO:dur+MAMAN:ok', carte: [['A : DEPUIS LE DÉBUT', 'vert'], ['B : JE SUIS CHOQUÉ', 'rouge'], 0] }]],
]);
