"""Musique, ambiances et bruitages synthétisés (aucun droit d'auteur), puis mixage. son.py <dossier travail> <sortie.wav>"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
D, out = sys.argv[1:3]; SR = 44100; J = json.load(open(f'{D}/sons.json')); rng = np.random.default_rng(3)
v, _ = sf.read(f'{D}/voix.wav', dtype='float32'); N = int(J['duree'] * SR) + SR // 20; v = np.pad(v, (0, max(0, N - len(v))))[:N]
T = lambda d: np.arange(int(d * SR)) / SR
def filt(x, f, k='low', o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x)
bruit = lambda d: rng.standard_normal(int(d * SR))
def pose(b, x, t, g=1.0):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, len(b) - i)]; b[i:i + len(x)] += x * g
def rampe(x, a=.4, r=.6):
    a, r = int(a * SR), int(r * SR); x = x.copy(); x[:a] *= np.linspace(0, 1, a); x[-r:] *= np.linspace(1, 0, r); return x
def coup(n):
    if n == 'boum': t = T(1.5); return np.sin(2*np.pi*(42*t + 16*(1-np.exp(-t*9))))*np.exp(-t*3.2)*.8 + filt(bruit(1.5), 160)*np.exp(-t*9)*1.2
    if n == 'pop': t = T(.12); return np.sin(2*np.pi*(420*t + 2600*t*t))*np.exp(-t*34)*.55
    if n == 'woosh': t = T(.45); return filt(bruit(.45), [500, 3800], 'band')*np.sin(np.pi*t/.45)**2*.5
    if n == 'tonnerre': t = T(3.4); return filt(bruit(3.4), 210)*np.exp(-t*1.25)*(1+.7*np.sin(t*17)*np.exp(-t))*2.0 + filt(bruit(3.4), 2200, 'high')*np.exp(-t*17)*.55
    if n == 'zap': t = T(.9); return np.sign(np.sin(2*np.pi*(95+45*np.sin(t*71))*t))*(rng.random(len(t)) > .35)*np.exp(-t*3.4)*.2
    if n == 'tampon': t = T(.4); return np.sin(2*np.pi*88*t)*np.exp(-t*16)*.9 + filt(bruit(.4), 1800)*np.exp(-t*40)*.8
    if n == 'ding': t = T(1.3); return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f, a, k in ((1318, .3, 4), (2637, .14, 6), (3951, .06, 9)))
    if n == 'plus':  # +1 mensonge : signature de la série
        t = T(.9); a = sum(np.sin(2*np.pi*f*t)*np.exp(-t*5) for f in (466, 659))*.26; b = np.zeros_like(a); k = int(.11*SR); b[k:] = (sum(np.sin(2*np.pi*f*t)*np.exp(-t*4) for f in (311, 440))*.34)[:-k]; return a*(t < .13) + b
    if n == 'sonnette':
        y = np.zeros(int(2.6*SR)); [pose(y, sum(a*np.sin(2*np.pi*f*m*T(1.9))*np.exp(-T(1.9)*k) for m, a, k in ((1, .4, 2.2), (2.01, .14, 4), (3.02, .08, 6))), d) for f, d in ((659, 0), (523, .45))]; return y
sfx = np.zeros(N); [pose(sfx, coup(n), t, g * .62) for n, t, g in J['coups']]; [pose(sfx, coup('woosh'), t - .16, .26) for t in J['coupes']]
amb = np.zeros(N)
for n, a, b, g in J['ambiance']:
    d = b - a
    if n == 'pluie': x = filt(bruit(d), [700, 7000], 'band')*.05 + filt(bruit(d), 500)*.035
    elif n == 'moteur': t = T(d); x = filt(sum(np.sign(np.sin(2*np.pi*f*t)) for f in (41, 55.5)), 130)*.10 + filt(bruit(d), 320)*.09
    elif n == 'bourdon': t = T(d); x = sum(np.sin(2*np.pi*f*t + 2*np.sin(t*.7*k)) for k, f in enumerate((55, 58.3, 82.5, 110.6)))*.05*(1+.4*np.sin(t*2*np.pi*.4))
    else:
        x = np.zeros(int(d*SR)); t = T(.22); p = np.sin(2*np.pi*(52*t+3*np.exp(-t*30)))*np.exp(-t*17); q = 0
        while q < d - .6: pose(x, p, q, .9); pose(x, p, q+.24, .6); q += .86
    pose(amb, rampe(x, .25, .35), a, g)
# musique
f0 = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d=.5, b=7): t = T(d); f = f0(m); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(b+k*3))/k for k in (1, 2, 3, 4))*.3
def nappe(ms, d): t = T(d); return rampe(filt(sum(np.sign(np.sin(2*np.pi*f0(m)*(1+e)*t)) for m in ms for e in (-.003, .003)), 750)*.035, min(.8, d/3), min(.9, d/3))
def basse(m, d=.4): t = T(d); return np.tanh(2.2*np.sin(2*np.pi*f0(m)*t))*np.exp(-t*5)*.33
def kick(): t = T(.3); return np.sin(2*np.pi*(48*t+7*(1-np.exp(-t*28))))*np.exp(-t*11)*.75
def clap(): t = T(.2); return filt(bruit(.2), [900, 5000], 'band')*np.exp(-t*24)*.5
def hat(): t = T(.06); return filt(bruit(.06), 7500, 'high')*np.exp(-t*70)*.2
K, C, Hh = kick(), clap(), hat(); mus = np.zeros(N)
for a, b, st in J['musique']:
    x = np.zeros(int((b - a) * SR)); d = b - a; bpm = {'enquete': 104, 'triste': 66, 'menace': 84}[st]; n = 60 / bpm; i = 0
    ACC = {'enquete': [(45, 57, 60, 64), (41, 57, 60, 65), (43, 55, 59, 62), (40, 56, 59, 64)], 'triste': [(45, 57, 60, 64), (43, 55, 59, 64), (41, 53, 57, 60), (40, 52, 56, 59)], 'menace': [(33, 57, 58, 64), (33, 56, 57, 63)]}[st]
    while i * n / 2 < d:
        t = i * n / 2; A = ACC[(i // 8) % len(ACC)]
        if i % 8 == 0: pose(x, nappe(A[1:], min(4*n, max(.3, d - t))), t, .9 if st != 'enquete' else .55)
        if st == 'enquete':
            pose(x, pluck(A[1 + [0, 2, 1, 2, 0, 2, 1, 2][i % 8]] + 12, .4, 9), t, .5)
            if i % 8 in (0, 3, 6): pose(x, basse(A[0]), t)
            if i % 4 == 0: pose(x, K, t, .8)
            if i % 4 == 2: pose(x, C, t, .55)
            pose(x, Hh, t, .8); pose(x, Hh, t + n / 4, .35)
        elif st == 'triste': pose(x, pluck(A[1 + [0, 1, 2, 1][i % 4]] + 12, 1.5, 2.4), t, .55)
        else:
            if i % 4 in (0, 1): pose(x, basse(A[0] + 12, .7), t, .9)
            if i % 8 == 0: pose(x, K, t, 1)
            if i % 2: pose(x, pluck(A[1 + i % 3] + 24, .9, 4), t, .22)
        i += 1
    pose(mus, rampe(x, .02 if a == 0 else .15, .12), a)
ir = bruit(1.4) * np.exp(-T(1.4) * 4.5); ir = filt(ir, 4000) / np.sqrt((ir**2).sum()); mouille = lambda x, g: x + g * fftconvolve(x, ir)[:N]
# la musique s'efface sous la voix
e = np.convolve(np.abs(v), np.ones(SR // 8) / (SR // 8), 'same'); duck = 1 - .52 * np.clip(e / .045, 0, 1); duck = np.convolve(duck, np.ones(SR // 10) / (SR // 10), 'same')
# un bruitage ne couvre jamais un mot : pendant une réplique, il reste au moins 9 dB sous la voix
lisse = lambda x, s: np.convolve(x, np.ones(int(SR * s)) / int(SR * s), 'same')
effets = .85 * mouille(sfx, .22) * (.6 + .4 * duck); parle = np.zeros(N, 'float32')
for l in json.load(open(f'{D}/calage.json'))['lignes']:
    a, b = int(l['t0'] * SR), int(l['t1'] * SR); parle[a:b] = np.sqrt((v[a:b] ** 2).mean())
es = np.sqrt(lisse(effets ** 2, .12)); g = np.where(parle > 0, np.minimum(1, .33 * parle / (es + 1e-6)), 1); effets = effets * lisse(g, .04)
fondm = mouille(mus, .3) * .19 * duck + amb * .5 * (.45 + .55 * duck) + effets
L = v * .95 + fondm; R = v * .95 + np.roll(fondm, 330) * .97
y = np.tanh(np.stack([L, R], 1) * 1.35) / 1.2; f = int(.35 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]
sf.write(out, y.astype('float32'), SR); print('voix/fond dB', round(20*np.log10(np.sqrt((v[np.abs(v)>.01]**2).mean())/np.sqrt((fondm**2).mean())), 1))
