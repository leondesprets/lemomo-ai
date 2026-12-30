"""Voix + calage mot à mot. Usage : voix.py episodes/ep01.json sortie/
Pour utiliser une vraie voix : déposer voix/ep01/01.wav (ou .mp3/.m4a), même numéro que la réplique."""
import glob, json, os, re, subprocess, sys, difflib, unicodedata
import numpy as np, sherpa_onnx as so, soundfile as sf
MOD = os.environ['MODELES']
CAST = json.load(open(os.path.join(os.path.dirname(__file__), 'distribution.json')))
SR = 44100

def tts():
    d = glob.glob(f'{MOD}/*supertonic-3*')[0]
    c = so.OfflineTtsSupertonicModelConfig(**{k: f'{d}/{k}.int8.onnx' for k in
        ('duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder')},
        tts_json=f'{d}/tts.json', unicode_indexer=f'{d}/unicode_indexer.bin', voice_style=f'{d}/voice.bin')
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=c, num_threads=int(os.environ.get('FILS', 4)))))

def asr():
    d = glob.glob(f'{MOD}/*parakeet*')[0]; g = lambda p: glob.glob(f'{d}/{p}*.onnx')[0]
    return so.OfflineRecognizer.from_transducer(g('encoder'), g('decoder'), g('joiner'), f'{d}/tokens.txt',
                                                num_threads=int(os.environ.get('FILS', 4)), model_type='nemo_transducer')

def ecoute(R, x):
    y = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype('float32')
    y = np.concatenate([np.zeros(4800, 'float32'), y, np.zeros(8000, 'float32')])
    s = R.create_stream(); s.accept_waveform(16000, y); R.decode_stream(s)
    out = []
    for t, ts in zip(s.result.tokens, s.result.timestamps):
        if t[0] in ' ▁' or not out: out.append([t.strip(' ▁'), max(0, ts - .3)])
        else: out[-1][0] += t
    return s.result.text, [w for w in out if w[0]]

def norm(w):
    w = unicodedata.normalize('NFD', w.lower().replace('’', "'"))
    return re.sub(r'[^a-z0-9]', '', w)

def rogne(x):
    e = np.convolve(np.abs(x), np.ones(441) / 441, 'same'); i = np.where(e > .006)[0]
    return x[max(0, i[0] - 900): i[-1] + 2600] if len(i) else x

def cale(mots, entendus, dur):
    """Un temps par mot écrit : exact si reconnu, sinon interpolé au prorata des lettres."""
    a, b = [norm(m) for m in mots], [norm(w) for w, _ in entendus]
    t = [None] * len(mots)
    for i, j, n in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(n):
            if a[i + k]: t[i + k] = entendus[j + k][1]
    t[0] = 0.0; k = 0; t.append(dur)
    while k < len(mots):
        if t[k + 1] is None:
            f = next(q for q in range(k + 1, len(t)) if t[q] is not None)
            poids = np.cumsum([len(a[q]) + 1 for q in range(k, f)])
            for q in range(k + 1, f): t[q] = t[k] + (t[f] - t[k]) * poids[q - k - 1] / poids[-1]
        k += 1
    return [round(float(v), 3) for v in t[:-1]]

def main(ep, out):
    d = json.load(open(ep)); cod = f"ep{d['numero']:02d}"; os.makedirs(out, exist_ok=True)
    T, R = None, asr(); t = .15; piste = []; lignes = []; acc = []
    for r in d['repliques']:
        c = CAST[r['qui']]
        reel = [f for f in glob.glob(f"{os.path.dirname(ep)}/../voix/{cod}/{r['id']}.*")]
        if reel:
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', reel[0], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout
            x = rogne(np.frombuffer(raw, 'float32').copy()); txt, w = ecoute(R, x)
        else:
            T = T or tts(); best = None
            attendu = [norm(m) for m in r['texte'].split() if norm(m)]
            for essai in range(4):   # plusieurs prises, on garde la mieux articulée
                g = so.GenerationConfig(); g.sid = c['voix']; g.num_steps = 24
                ton = c.get('ton', 1); g.speed = r.get('vitesse', c['vitesse']) / ton; g.extra = {'lang': 'fr'}
                x = np.array(T.generate(r['texte'], g).samples, 'float32')
                if ton != 1: x = np.interp(np.arange(0, len(x) - 1, ton), np.arange(len(x)), x).astype('float32')   # voix plus grave ou plus aiguë
                x = rogne(x); txt, w = ecoute(R, x)
                s = difflib.SequenceMatcher(None, attendu, [norm(q) for q, _ in w]).ratio()
                if best is not None and abs(s - best[0]) < .02: break   # même résultat deux fois : l'écart vient de l'écriture (chiffres), pas de la voix
                if best is None or s > best[0]: best = (s, x, txt, w)
                if s > .97: break
            s, x, txt, w = best; acc.append(s)
        x = x / (np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)) + 1e-6) * .13
        x = np.tanh(x * 1.1) / 1.1
        mots = [m for m in r['texte'].split()]
        # ponctuation isolée ( ? ! : ) collée au mot d'avant
        g2 = []
        for m in mots:
            if norm(m) or not g2: g2.append(m)
            else: g2[-1] += ' ' + m
        dur = len(x) / SR; tm = cale(g2, w, dur)
        paires = [[m, round(t + a, 3)] for m, a in zip(g2, tm)]
        for i0, i1, rem in sorted(r.get('ecrit', []), reverse=True): paires[i0:i1 + 1] = [[rem, paires[i0][1]]]
        lignes.append(dict(id=r['id'], qui=r['qui'], t0=round(t, 3), t1=round(t + dur, 3), reel=bool(reel),
                           mots=paires))
        print(f"{r['id']} {t:6.2f} {dur:5.2f}s {r['qui']:7}", txt)
        piste.append((t, x)); t += dur + r['pause']
    y = np.zeros(int((t + .1) * SR), 'float32')
    for a, x in piste: i = int(a * SR); y[i:i + len(x)] += x
    sf.write(f'{out}/voix.wav', y, SR)
    f = SR // 30; n = len(y) // f; env = np.sqrt((y[:n * f].reshape(n, f) ** 2).mean(1)); env = np.clip(env / .2, 0, 1)
    json.dump(dict(bouche=[round(float(v), 2) for v in env], numero=d['numero'], titre=d['titre'], duree=round(t, 3), lignes=lignes),
              open(f'{out}/calage.json', 'w'), ensure_ascii=False, indent=1)
    print('durée', round(t, 1), 'mots', sum(len(l['mots']) for l in lignes), 'fidélité', np.mean(acc) if acc else '-')
if __name__ == '__main__': main(*sys.argv[1:3])
