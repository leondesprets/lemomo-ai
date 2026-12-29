const plan = (p, T, L) => { const c = p.c, e = p.pop(p.apres(p.t0, .3)); c.save(); c.translate(540, 830); c.rotate(-.03); c.scale(e, e); p.P.rr(c, -430, -480, 860, 960, 14); p.P.trait(c, '#2a5fb8', 14); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 3; for (let i = -400; i <= 400; i += 80) { c.beginPath(); c.moveTo(i, -470); c.lineTo(i, 470); c.moveTo(-420, i); c.lineTo(420, i); c.stroke(); }
  [[-330, -380, 200, 260], [-80, -400, 180, 200], [150, -370, 230, 300], [-340, 0, 240, 180], [140, 40, 240, 340], [-330, 230, 200, 190]].forEach(([x, y, w, h]) => { c.strokeStyle = '#eaf2ff'; c.lineWidth = 8; c.strokeRect(x, y, w, h); }); const k = p.apres(T('une'), .4); c.fillStyle = `rgba(255,60,60,${.75 * k})`; c.fillRect(-60, -110, 170, 420); c.strokeStyle = '#fff'; c.strokeRect(-60, -110, 170, 420); p.texte('N° 12', 25, 100, { t: 60, alpha: k, bord: 8 }); p.texte('À DÉMOLIR', 0, 420, { t: 76, coul: '#ff6a6a', bord: 10 }); c.restore(); };
module.exports = require('../moteur/regie')(11, "L'OFFRE", { VICTOR: 1000000, DUVAL: 31250, ZAK: 4816 }, [
  ['NINO', "Mon père me propose un million d'euros par mois. Pour faire une seule chose : regarder les gens.", .4, [{ f: 'bureau', q: 'VICTOR:content', main: { VICTOR: 'contrat' } }], { m: 'enquete' }],
  ['NINO', "Je suis monté au quarantième étage pour une seule raison. Rends-moi Zak !", .4, [{ f: 'ascenseur', q: 'NINO:dur', main: { NINO: 'bonnet' } }, { a: 'Rends', f: 'bureau', q: 'NINO:dur+VICTOR:ok', boum: 'Rends' }], { m: 'menace' }],
  ['VICTOR', "Ton ami est vivant. Il est nourri. Et personne ne lui a fait de mal.", .4, [{ f: 'bureau', q: 'VICTOR:ok', vrai: '$' }]],
  ['NINO', "Vrai. Mais il ne dit pas où. Écoute bien tout ce qu'il ne dit pas.", .4, [{ f: 'bureau', q: 'NINO:louche', pil: ["CE QU'IL NE DIT PAS", 'Écoute', 'orange'] }]],
  ['VICTOR', "Travaille avec moi. Dans chaque réunion, tu regardes les chiffres. Et tu me dis qui ment.", .4, [{ f: 'bureau', q: 'VICTOR:content', main: { VICTOR: 'contrat' }, pil: ['1 000 000 € / MOIS', 'chaque', 'vert'] }], { m: 'enquete' }],
  ['NINO', "Pourquoi moi ? Toi aussi, tu les vois.", .4, [{ f: 'bureau', q: 'NINO:dur+VICTOR:ok' }]],
  ['VICTOR', "De moins en moins. Mes yeux s'éteignent, Nino. Et toi, tu es le plus fort de tous.", .5, [{ f: 'bureau', q: 'VICTOR:triste', gc: 1 }], { m: 'triste' }],
  ['VICTOR', "Un million par mois. Et tu reverras ton ami.", .4, [{ f: 'bureau', q: 'NINO:peur+VICTOR:content' }]],
  ['NINO', "Il ne dit pas quand. D'accord. Une seule réunion. Juste pour me rapprocher de Zak.", .4, [{ f: 'bureau', q: 'NINO:louche' }], { m: 'enquete' }],
  ['NINO', "Le premier client entre. Costume beige, sourire en or.", .3, [{ f: 'bureau', q: 'DUVAL:content', z: [1, 1.2] }]],
  ['DUVAL', "Duval, immobilier ! Je construis pour les familles. Et pas un seul habitant ne sera expulsé !", .9, [{ f: 'bureau', q: 'DUVAL:content', gc: 1, plus: [['DUVAL', 'familles'], ['DUVAL', '$+.1']] }]],
  ['NINO', "Plus un. Plus un. Je regarde son plan. Les rues. Les numéros. Et là, une adresse.", .5, [{ f: 'bureau', q: 'NINO:dur+DUVAL:content' }, { a: 'Je', f: 'bureau', fl: 18, so: .5, dessin: plan }], { m: 'menace' }],
  ['NINO', "C'est l'immeuble de maman.", .7, [{ f: 'bureau', q: 'NINO:choc', z: [1.05, 1.25], boum: '$' }]],
  ['VICTOR', "Alors, Nino ? Est-ce qu'il ment ?", .5, [{ f: 'bureau', q: 'NINO:peur+VICTOR:louche+DUVAL:peur' }]],
  ['NINO', "Si je dis oui, je travaille pour mon père. Si je dis non, je perds un souvenir. Et maman perd sa maison.", .5, [{ f: 'bureau', q: 'NINO:peur', te: 'violet', carte: [['OUI : JE SUIS À LUI', 'orange'], ['NON : MAMAN PERD TOUT', 'rouge'], 'Si'], amb: 'coeur' }]],
  ['VICTOR', "Le contrat est là. Il ne manque que ton nom.", .7, [{ f: 'bureau', q: 'VICTOR:louche', main: { VICTOR: 'contrat' }, z: [1.05, 1.22], amb: 'coeur' }]],
  ['NINO', "Et toi, tu signes, ou tu claques la porte ?", 1.8, [{ f: 'bureau', q: 'NINO:peur+VICTOR:content', main: { VICTOR: 'contrat' }, carte: [['A : JE SIGNE', 'vert'], ['B : JE PARS', 'rouge'], 0] }]],
]);
