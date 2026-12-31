"""The four first patients of Little Lives: Thimble (cat), Barley (dog), Nutmeg (rabbit), Quaver (bird).
Small sprites are named  life_<look>_<state>_<pose>,  state being ill, mend or well. Every look also has a large portrait for
the examination table and the journal, with the places a vet would check (FACES), so new species only need the same set."""
from px import *
import animals, friends

# ------------------------------------------------------------------ shared tricks
def tilt(s, x0, dy, base):
    """Lean the front half down, for eating and for play bows. Nothing goes below the ground line."""
    o = Spr(s.w, s.h)
    for x in range(s.w):
        k = 0 if x < x0 else min(dy, round((x-x0)*.7)+1)
        for y in range(s.h):
            c = s.get(x, y)
            if c[3] and y+k <= base: o.set(x, y+k, c)
    return o
def recolour(s, frm, fn):
    b = C(frm)[:3]
    for y in range(s.h):
        for x in range(s.w):
            if s.a[y, x, 3] == 255 and tuple(int(v) for v in s.a[y, x][:3]) == b:
                c = fn(x, y)
                if c: s.set(x, y, c)
    return s

CUR = {}                                     # which coat is being drawn
def coat(sp): return CUR.get(sp, LOOKS[sp])
# ------------------------------------------------------------------ the cat
CATF = dict(tortie=("#3f2f38", "#c87a42", "#ecd0aa", "#7a4a38", "#b9d08a"), ginger=("#d98a48", "#c06c30", "#f7dfb8", "#e8a868", "#8fb56a"), smoke=("#7d8296", "#686c82", "#dfe0e6", "#979cae", "#e8b84c"), snow=("#eee6dc", "#dccfc2", "#fffaf2", "#e4d8cc", "#6fb0d0"), ink=("#322c40", "#262032", "#efe8e4", "#443c56", "#e0c050"))
for n, (b, o, c, p, e) in CATF.items():
    if n != "tortie": animals.COATS[n] = dict(B=b, H=b, L=c, P=p, Q=o, M=c, F=c if n in ("ink", "ginger") else b, T=o, S=dark(b, .25), hi=mix(b, "cream4", .25), E=e)
animals.COATS["tortie"] = dict(B="#3f2f38", H="#3f2f38", L="#e9c9a0", P="#5a3a35", Q="#c87a42", M="#e9c9a0", F="#3f2f38", T="#5a3a35", S="#2c2029", hi="#6a4c4c", E="#b9d08a")
N1, N2 = noise2(24, 20, 4, 31), noise2(24, 20, 5, 8)
def cat(state, pose, f):
    if pose == "hide":                       # two eyes and two ears, over the edge of something
        s = Spr(22, 18); k = dict(animals.COATS[coat("cat")]); k.pop("hi"); k.update(I="#c98a8e", N="#c0707a"); s.art(5, 9, animals.FRONT[:6], k)
        for x in (9, 14):
            if f: s.set(x, 13, "#3f2f38"); s.set(x, 14, "#2c2029")
        s.outline(.7)
    else:
        src = {"eat": "walk", "play": "walk"}.get(pose, pose); s = animals.cat(coat("cat"), src, f if pose != "eat" else 0)
        if pose == "eat": s = tilt(s, 13, 6+f, 16)
        if pose == "play": s = tilt(s, 6, 4 if f % 2 == 0 else 3, 16)
    if coat("cat") == "tortie": recolour(s, "#3f2f38", lambda x, y: "#c87a42" if N1[y % 20, x] > .62 else "#7a4a38" if N2[y % 20, x] > .64 else None)
    if state == "ill":
        for px, py in {"sit": [(12, 7)], "loaf": [(11, 9)], "walk": [(17, 5+(1 if f in (1, 3) else 0))], "down": [(14, 7+(f % 2))], "hide": [(14, 13)]}.get(pose, []):
            s.set(px, py, "#3f2f38"); s.set(px, py+1, "#d8808a"); s.set(px, py+2, "#b9d3da")
    return s

# ------------------------------------------------------------------ the dog
DOGF = dict(wheat=("#c9a36c", "#d3b07a", "#f0dfb8", "#8a6240", "burg3"), cocoa=("#7d4f38", "#8d5c42", "#d9b48c", "#553226", "water3"), coal=("#3c3848", "#4a4558", "#c9a37c", "#282434", "rose2"), biscuit=("#ead9bc", "#f2e4ca", "#fffaf0", "#c9a882", "green3"), fox=("#c0683a", "#cc7845", "#f8e6cc", "#8c4426", "lav2"))
for n, (b, h, l, e, c) in DOGF.items(): friends.DOGS[n] = dict(B=b, H=h, R=e, M=l, L=l, F=mix(h, "cream4", .4), S=dark(b, .28), T=mix(b, "cream4", .25), C=c)
friends.DOGS["wheat"] = dict(B="#c9a36c", H="#d3b07a", R="#8a6240", M="#ecd9b0", L="#ecd9b0", F="#e2c897", S="#94703f", T="#dcbc88", C="burg3")
def scruff(s):
    src = s.a.copy()
    for x in range(s.w):
        ys = [y for y in range(s.h) if src[y, x, 3]]
        if not ys: continue
        t, b = ys[0], ys[-1]; c = tuple(int(v) for v in src[t, x])
        if (x*7) % 5 in (0, 2) and t > 0: s.set(x, t-1, mix(c, "cream4", .18))
        for y in ys[1:-1]:
            if (x*5+y*3) % 11 == 0 and tuple(int(v) for v in src[y, x][:3]) in (C("#c9a36c")[:3], C("#d3b07a")[:3]): s.set(x, y, "#b08a54" if y % 2 else "#e2c08c")
    return s
def dog(state, pose, f):
    keep = friends.finish; friends.finish = (lambda s, b, t=.68: keep(scruff(s), b, t)) if coat("dog") == "wheat" else keep
    try: s = friends.dog(coat("dog"), {"eat": "walk", "play": "walk"}.get(pose, pose), f if pose != "eat" else 0)
    finally: friends.finish = keep
    if pose == "eat": s = tilt(s, 18, 7+f, 17)
    if pose == "play": s = tilt(s, 9, 5 if f % 2 == 0 else 4, 17)
    if state == "ill":
        for x, y in ((6, 9), (10, 12), (14, 10), (8, 13)) if pose != "sit" else ((9, 12), (17, 14), (15, 12)):
            if s.get(x, y)[3] == 255: s.rect(x, y, 2, 2, "#4d5a34"); s.set(x, y, "#7d8a4a")
    if state == "mend" and pose in ("sit", "walk", "play"):
        for y in range(s.h-9, s.h):          # a bandage on the front paw
            for x in range(15, 23) if pose != "sit" else range(8, 11):
                c = s.get(x, y)
                if c[3] == 255 and y >= (15 if pose != "sit" else 16) and sum(c[:3]) > 330: s.set(x, y, "cream4" if y % 2 else "#d9c6c0")
    return s

# ------------------------------------------------------------------ the rabbit
RAB = dict(b="#a2714d", h="#ac7b55", e="#6d4531", l="#f0dfc2", s="#7d5439")
RABS = dict(lop=RAB, cloud=dict(b="#e6ddd4", h="#f0e8e0", e="#cfc0b6", l="#fffaf4", s="#c4b6ac"), ash=dict(b="#8a8696", h="#9894a4", e="#66627a", l="#e0dce4", s="#6e6a7c"))
def rabbit(state, pose, f):
    s = Spr(24, 20); k = dict(RABS[coat("rabbit")]); ill = state == "ill"
    if ill and coat("rabbit") != "lop": k = {a: mix(v, "#8a7a70", .2) for a, v in k.items()}
    elif ill: k.update(b="#93725a", h="#9b7a62", e="#6a4f42", l="#dccdb8", s="#75594a")
    b, h, e, l, sh = (k[i] for i in "bhels"); g = 17                                      # ground line
    def head(x, y, eye=True, ear=0, low=0):
        s.disc(x, y, 3.6, 3.1, h); s.disc(x+2, y+1.4, 1.8, 1.5, l); s.set(x+4, y+1, "rose2")
        if eye and not ill: s.rect(x+1, y-1, 1, 2, "ink0")
        elif eye: s.h_(x+1, y, 2, "ink0")
        else: s.h_(x, y, 2, sh)
        s.disc(x-2-ear, y+1+low, 1.6, 3.8-(1 if ear else 0), e); s.v_(x-2-ear, y-1+low, 3, mix(e, "rose3", .35))
    ry = 4 if ill else 4.8
    if pose == "sit":
        s.disc(3, g-4, 1.8, 1.8, l); s.disc(9, g-5, 6, ry, b); s.disc(7, g-4, 3.6, 3.4, mix(b, h, .6)); s.disc(13, g-4, 2, 3, l); s.rect(5, g-1, 6, 2, sh); s.rect(12, g-1, 4, 2, l)
        head(15, g-9+(1 if f == 1 or ill else 0), f != 3, 0, 1 if f == 2 else 0)
        if f == 2: s.set(19, g-8, "rose3")
    elif pose == "walk":                     # one hop: gather, push, fly, land
        L, y, st = [(5.6, 0, 0), (6.4, 2, 1), (7, 5, 2), (6.2, 1, 1)][f]
        s.disc(3-st*.5, g-5-y, 1.7, 1.7, l); s.disc(9, g-5-y, L, 3.9, b); s.disc(6, g-4-y, 3.2, 3, mix(b, h, .6)); s.disc(13, g-4-y, 2, 2.4, l)
        if st == 2: s.line(3, g-2-y, 0, g-y, sh, 2); s.line(15, g-3-y, 18, g-1-y, l, 2)
        elif st: s.line(5, g-2-y, 2, g, sh, 2); s.line(14, g-2-y, 16, g, l, 2)
        else: s.rect(4, g-1, 6, 2, sh); s.rect(12, g-1, 4, 2, l)
        head(15+st*.5, g-8-y, True, st)
    elif pose == "sleep":
        s.disc(3, g-3, 1.7, 1.7, l); s.disc(9, g-3.4, 7, 3.4+(.6 if f else 0), b); s.rect(3, g-1, 12, 2, sh); s.disc(16, g-3, 3.4, 2.8, h); s.disc(18, g-2, 1.7, 1.4, l); s.h_(16, g-3, 2, "ink0"); s.disc(13, g-2, 3.2, 1.4, e)
    elif pose == "eat":
        s.disc(3, g-4, 1.8, 1.8, l); s.disc(9, g-5, 6, ry, b); s.rect(5, g-1, 6, 2, sh); s.disc(13, g-4, 2, 3, l); s.rect(12, g-1, 4, 2, l); head(15, g-6+(f % 2)); n = [6, 4, 2, 5][f]; s.line(20, g-4, 20+n//2, g-4-n, "green4"); s.set(20+n//2, g-5-n, "amber3")
    elif pose == "groom":
        s.disc(3, g-4, 1.8, 1.8, l); s.disc(9, g-5, 6, ry, b); s.rect(5, g-1, 6, 2, sh); s.disc(12, g-5, 2.4, 4, l); head(14, g-10, False); s.rect(16, g-8+(f % 2)*2, 2, 3, l)
    elif pose == "up":                       # tall as possible, to see who is there
        s.disc(5, g-2, 1.7, 1.7, l); s.disc(10, g-4, 4.6, 4, b); s.rect(8, g-12, 6, 9, b); s.disc(12, g-7, 2, 4, l); s.rect(7, g-1, 7, 2, sh); s.rect(14, g-9+(f % 2), 2, 3, l); head(13, g-13)
    elif pose == "flop":
        s.disc(9, g-3, 7, 3, b); s.disc(9, g-1.6, 5.6, 1.6, l); s.line(3, g-3, 0, g-5, sh, 2); s.line(5, g-1, 1, g, sh, 2); s.disc(17, g-3, 3.2, 2.8, h); s.h_(17, g-3, 2, "ink0"); s.disc(18, g-6+(f % 2), 2.6, 1.3, e)
    elif pose == "thump":
        s.disc(3, g-5, 1.8, 1.8, l); s.disc(9, g-6, 6, 4.8, b); s.disc(13, g-4, 2, 3, l); s.rect(12, g-1, 4, 2, l); s.rect(3, g-1-(3 if f % 2 else 0), 8, 2, sh); head(15, g-11, True, 1, -1)
    hi = mix(b, "cream4", .25); src = s.a.copy(); base = C(b)[:3]
    for x in range(s.w):
        col = [y for y in range(s.h) if src[y, x, 3]]
        if col and tuple(int(v) for v in src[col[0], x][:3]) == base: s.set(x, col[0], hi)
    return s.outline(.66)

# ------------------------------------------------------------------ the bird
BIRDS = dict(canary=("#f2ca58", "#fbeaa8", "#9a86c4", "#6d5b9c", "#e08a4a"), leaf=("#8cc46a", "#d8eaa0", "#4f9a6a", "#35705a", "#e0a04a"), sky=("#7fb4dc", "#e6f0f6", "#4d7fb8", "#345a90", "#d9a060"))
def birdc(ill):
    if coat("bird") == "canary": return ("#d9c078", "#ece0b4", "#8d83a6", "#6a6284", "#c98f5e") if ill else BIRDS["canary"]
    return [mix(c, "#8f8a94", .3 if ill else 0) for c in BIRDS[coat("bird")]]
def bird(state, pose, f):
    s = Spr(18, 16); ill = state == "ill"; b, bl, w, wd, o = birdc(ill); g = 14
    def legs(x=8, y=0): s.v_(x-1, g-2-y, 2, "#a5594e"); s.v_(x+2, g-2-y, 2, "#a5594e"); s.h_(x-1, g-y, 2, "#a5594e"); s.h_(x+2, g-y, 2, "#a5594e")
    def head(x, y, eye=1, beak=0):
        s.disc(x, y, 2.6, 2.5, b); s.set(x-1, y-3, b); s.set(x, y-4, b); s.set(x-2, y-3, mix(b, w, .5)); s.disc(x+1, y+1, 1.2, 1, bl)
        if eye == 1: s.set(x+1, y-1, "ink0")
        elif eye == 0: s.h_(x, y-1, 2, wd)
        s.h_(x+3, y-(1 if beak else 0), 2, o); 
        if beak: s.h_(x+3, y+1, 1, o)
    if ill and pose in ("sit", "sleep"):     # puffed into a ball
        s.disc(8, g-6, 5.4, 5, b); s.disc(9, g-4, 3.4, 3, bl); s.disc(5, g-5, 2.6, 3, w); s.line(3, g-3, 1, g-1, wd, 2); s.h_(10, g-8 if f % 2 else g-8, 2, "ink0" if pose == "sit" and f != 3 else wd); s.h_(13, g-7, 2, o); s.h_(6, g, 2, "#a5594e"); s.h_(9, g, 2, "#a5594e")
        return s.outline(.6)
    if pose == "sit":
        y = 1 if f == 1 else 0; s.line(3, g-4, 0, g-1, wd, 2); s.disc(7, g-5+y, 4, 3.2, b); s.disc(9, g-4+y, 2.6, 2.2, bl); s.disc(5, g-5+y, 2.8, 1.9, w); s.h_(3, g-5+y, 4, wd); legs(); head(10, g-9+y+(1 if f == 2 else 0), 0 if f == 3 else 1)
    elif pose == "walk":                     # a hop, both feet at once
        y = [0, 2, 3, 1][f]; s.line(3, g-5-y, 0, g-4-y, wd, 2); s.disc(7, g-5-y, 4, 3, b); s.disc(9, g-4-y, 2.4, 2, bl); s.disc(5, g-5-y, 2.8, 1.8, w); legs(8, y); head(11, g-8-y)
    elif pose == "fly":
        s.line(4, 8, 0, 9, wd, 2); s.disc(8, 8, 4.2, 2.4, b); s.disc(9, 9, 2.6, 1.4, bl); head(12, 6)
        if f == 0: s.poly([(5, 8), (10, 8), (4, 0)], w); s.line(4, 0, 6, 6, wd)
        elif f == 2: s.poly([(5, 8), (10, 8), (4, 15)], w); s.line(4, 14, 6, 9, wd)
        else: s.poly([(4, 7), (10, 7), (1, 4 if f == 1 else 11)], w)
    elif pose == "sleep":
        s.line(3, g-4, 1, g-1, wd, 2); s.disc(8, g-5, 4.6, 4+(.5 if f else 0), b); s.disc(9, g-3, 2.8, 2, bl); s.disc(6, g-6, 3, 2.2, w); s.h_(8, g-8, 2, wd); s.set(5, g-8, o); legs()
    elif pose == "sing":
        s.line(3, g-3, 0, g, wd, 2); s.disc(7, g-5, 4, 3.4, b); s.disc(9, g-5, 2.8, 2.8, bl); s.disc(5, g-4, 2.8, 1.8, w); legs(); head(10, g-10-(f % 2), 1, 1)
    elif pose == "eat":
        y = f % 2; s.line(4, g-7, 0, g-8, wd, 2); s.disc(7, g-5, 4, 3, b); s.disc(9, g-4, 2.4, 2, bl); s.disc(5, g-6, 2.8, 1.8, w); legs(); head(11, g-5+y*2)
    elif pose == "groom":
        s.line(3, g-4, 0, g-1, wd, 2); s.disc(7, g-5, 4.2, 3.4, b); s.disc(9, g-4, 2.6, 2.2, bl); legs(); s.disc(9, g-9, 2.5, 2.4, b); s.h_(5, g-8+(f % 2), 2, o); s.disc(4, g-6, 3, 1.8 if f % 2 else 2.4, w); s.h_(8, g-10, 2, wd)
    return s.outline(.6)

SETS = {"cat": (cat, ("ill", "well"), dict(sit=4, walk=4, sleep=2, loaf=2, down=4, up=4, groom=2, eat=2, play=2, hide=2)),
        "dog": (dog, ("ill", "mend", "well"), dict(sit=4, walk=4, sleep=2, eat=2, play=2)),
        "rabbit": (rabbit, ("ill", "well"), dict(sit=4, walk=4, sleep=2, eat=4, groom=2, up=2, flop=2, thump=2)),
        "bird": (bird, ("ill", "well"), dict(sit=4, walk=4, fly=4, sleep=2, sing=2, eat=2, groom=2))}
LOOKS = {"cat": "tortie", "dog": "wheat", "rabbit": "lop", "bird": "canary"}

# ------------------------------------------------------------------ large portraits, 96 x 80
PW, PH = 96, 80
def fur(s, x0, y0, x1, y1, base, seed, tones, n=260):
    """Short strokes that follow the shape, only over the base colour."""
    r = random.Random(seed); b = [C(c)[:3] for c in ([base] if isinstance(base, (str, tuple)) else base)]
    for i in range(n):
        x, y = r.randint(x0, x1), r.randint(y0, y1); d = 1 if x > (x0+x1)/2 else -1; c = r.choice(tones)
        for q in range(r.randint(2, 4)):
            xx, yy = x+(q*d)//2, y+q
            if 0 <= xx < s.w and 0 <= yy < s.h and tuple(int(v) for v in s.a[yy, xx][:3]) in b and s.a[yy, xx, 3]: s.set(xx, yy, c)
def lump(s, cx, cy, rx, ry, c, t=.24):
    s.disc(cx, cy, rx, ry, dark(c, t)); s.disc(cx-rx*.06, cy-ry*.08, rx*.93, ry*.9, c); 
def eye(s, x, y, r, col, shut=False, sore=False, lid="ink0"):
    if shut:
        for a in range(-r, r+1): s.rect(x+a, y+1+round((1-(a/r)**2)*1.6), 1, 2, lid)
        if sore: s.disc(x, y+4, r-1, 1.2, "#c9707a"); s.v_(x+r-2, y+5, 5, "#b9dbe2"); s.v_(x+r-1, y+6, 3, "#e6f4f2")
        return
    s.disc(x, y, r+1, r+1, lid); s.disc(x, y, r, r, col); s.disc(x, y+.5, r*.55, r*.75, "ink0"); s.rect(x-r//2, y-r//2-1, 2, 2, "cream4"); s.set(x+r//2, y+r//2, mix(col, "cream4", .5))
def smile(s, x, y, r, c, sad):
    for m in (-1, 1): s.line(x, y+(0 if sad else 2), x+m*r, y+(2 if sad else 0), c)
def blot(s, base, col, seed, cut, cell=11):
    q = noise2(PW, PH, cell, seed); b = C(base)[:3]
    for y in range(PH):
        for x in range(PW):
            if s.a[y, x, 3] and q[y, x] > cut and tuple(int(v) for v in s.a[y, x][:3]) == b: s.set(x, y, col)

def cat_face(state, f):
    s = Spr(PW, PH); b, o, c, p, iris = CATF[coat("cat")]; tort = coat("cat") == "tortie"; ill = state == "ill"; dy = 3 if ill else 0
    lump(s, 48, 74, 25, 24, b); s.disc(48, 70, 11, 17, c); s.poly([(70, 79), (84, 60), (88, 50), (92, 54), (88, 70), (76, 79)], b)
    e = 3 if ill else 0
    for m in (-1, 1): s.poly([(48+m*6, 22+dy), (48+m*(19+e), 4+dy+e*2), (48+m*23, 30+dy)], b); s.poly([(48+m*11, 20+dy), (48+m*(18+e), 9+dy+e*2), (48+m*20, 26+dy)], "#a8737a")
    lump(s, 48, 36+dy, 24, 19, b); blot(s, b, o, 41, .58 if tort else .74, 11 if tort else 7); blot(s, b, p, 12, .66, 8)
    fur(s, 24, 16, 72, 79, [b, o, p], 5, ["#58414a", "#e09a5c", "#332630"] if tort else [mix(b, "cream4", .3), dark(b, .16), p], 330)
    s.disc(48, 47+dy, 10, 6.5, c); s.disc(43, 45+dy, 5.5, 4.5, c); s.disc(53, 45+dy, 5.5, 4.5, c); s.poly([(45, 41+dy), (52, 41+dy), (48.5, 45+dy)], "#c0707a"); s.v_(48, 45+dy, 3, "#7a4a4c"); smile(s, 48, 48+dy, 4, "#7a4a4c", ill)
    shut = f == 1; eye(s, 37, 35+dy, 5, iris, shut); eye(s, 59, 35+dy, 5, iris, shut or ill, ill)
    for m in (-1, 1): lump(s, 48+m*11, 78, 8, 5, c, .16); s.v_(48+m*11, 76, 4, "#a88a74")
    s.outline(.72)
    for m in (-1, 1):
        for a in (0, 1, 2): s.line(48+m*12, 46+a*2+dy, 48+m*32, 42+a*5+dy, "#cbbcc0")
    return s
def dog_face(state, f):
    s = Spr(PW, PH); b, h, l, e, col = DOGF[coat("dog")]; W_ = coat("dog") == "wheat"; ill = state == "ill"; dy = 2 if ill else 0
    lump(s, 48, 76, 27, 24, b); s.disc(48, 72, 12, 16, l); lump(s, 48, 33+dy, 23, 19, h)
    for m in (-1, 1): s.poly([(48+m*14, 16+dy), (48+m*27, 18+dy), (48+m*32, 40+dy), (48+m*25, 48+dy), (48+m*19, 34+dy)], e); fur(s, 48+m*24-9, 16, 48+m*24+9, 50, e, 7+m, ["#a57850", "#6f4c30"] if W_ else [mix(e, "cream4", .2), dark(e, .2)], 70)
    r = random.Random(9)
    for i in range(46): x = r.randint(28, 68); yy = 16+dy+int(abs(x-48)*.24); s.line(x, yy+3, x+r.randint(-3, 3), yy-r.randint(1, 5), r.choice([h, l, "#b98f58"] if W_ else [h, b]))
    fur(s, 26, 16, 70, 79, [b, h], 3, ["#e6ca98", "#b08a54", "#a57f4c"] if W_ else [mix(h, "cream4", .25), dark(b, .14)], 420)
    lump(s, 48, 47+dy, 13, 10, l, .12); fur(s, 34, 40, 62, 60, l, 21, ["#fbf4e0", "#d9bf8e"] if W_ else [mix(l, "cream4", .5), dark(l, .14)], 130)
    for i in range(22): x = r.randint(36, 60); s.v_(x, 54+dy, r.randint(2, 6), r.choice([l, dark(l, .12)]))
    s.disc(48, 41+dy, 5, 3.4, "ink0"); s.h_(45, 39+dy, 3, "#655a70"); s.v_(48, 44+dy, 5, "wood1"); smile(s, 48, 49+dy, 7, "wood1", ill)
    if not ill: s.disc(49, 54, 3.4, 4, "#d8808a"); s.v_(49, 51, 5, "#b9606c")
    eye(s, 38, 32+dy, 4, "#6b4326", f == 1); eye(s, 58, 32+dy, 4, "#6b4326", f == 1)
    for m in (-1, 1): s.line(48+m*7, 24+dy-(2 if ill else 0), 48+m*13, 24+dy+(1 if ill else 0), dark(b, .25), 2)
    s.poly([(28, 60), (68, 60), (60, 67), (48, 73), (36, 67)], col); s.h_(29, 60, 39, mix(col, "cream4", .3)); [s.rect(x, y, 2, 2, "cream3") for x, y in ((36, 63), (44, 65), (52, 63), (59, 62), (47, 69))]
    for m in (-1, 1): lump(s, 48+m*15, 78, 8, 5, l, .16); s.v_(48+m*15, 76, 4, dark(l, .3))
    if ill:
        for x, y in ((27, 66), (70, 70), (24, 74), (66, 58), (74, 63)): s.disc(x, y, 2.6, 2.4, "#4d5a34"); s.set(x-1, y-1, "#8d9a58"); [s.set(x+a, y+b_, "#3b4428") for a, b_ in ((-3, 0), (3, 1), (0, -3), (1, 3))]
        s.rect(60, 74, 6, 2, "#b04a50"); s.set(61, 76, "#b04a50")
    if state == "mend": s.rect(55, 72, 17, 7, "cream4"); s.h_(55, 74, 17, "#d9c6c0"); s.h_(55, 77, 17, "#d9c6c0")
    return s.outline(.68)
def rabbit_face(state, f):
    s = Spr(PW, PH); ill = state == "ill"; b, h, e, l = ("#93725a", "#9b7a62", "#6a4f42", "#dccdb8") if ill else ("#a2714d", "#ac7b55", "#6d4531", "#f0dfc2"); b, h, e, l = (b, h, e, l) if coat("rabbit") == "lop" else [mix(RABS[coat("rabbit")][q], "#8a7a70", .2 if ill else 0) for q in "bhel"]; dy = 3 if ill else 0
    lump(s, 48, 72, 25 if not ill else 22, 22, b); s.disc(48, 70, 12, 15, l); lump(s, 48, 36+dy, 19, 18, h); s.disc(48, 24+dy, 5, 8, l); s.disc(48, 44+dy, 11, 8, l)
    for m in (-1, 1): s.disc(48+m*22, 44+dy, 7.5, 21, e); s.disc(48+m*22.5, 46+dy, 4, 16, mix(e, "rose3", .45)); s.disc(48+m*17, 24+dy, 7, 5, e)
    fur(s, 26, 18, 70, 79, [b, h], 11, [mix(h, "cream4", .25), mix(b, "ink0", .16)], 420); fur(s, 36, 36, 60, 79, l, 4, ["cream4", mix(l, "wood5", .4)], 110); fur(s, 18, 20, 78, 66, e, 6, [mix(e, "cream4", .16)], 120)
    s.poly([(45, 39+dy), (52, 39+dy), (48.5, 43+dy)], "rose2"); s.v_(48, 43+dy, 3, "#8a5a50"); smile(s, 48, 46+dy, 3, "#8a5a50", ill)
    for m in (-1, 1):
        eye(s, 48+m*12, 33+dy, 4, "#4a2f28", f == 1)
        if ill and f != 1: s.rect(48+m*12-5, 28+dy, 11, 4, h); s.h_(48+m*12-5, 32+dy, 11, "ink0")
        lump(s, 48+m*8, 78, 7, 4, l, .16); s.v_(48+m*8, 77, 3, mix(l, "wood3", .5))
    s.outline(.68)
    for m in (-1, 1):
        for a in (0, 1): s.line(48+m*8, 44+a*3+dy, 48+m*22, 42+a*6+dy, "#e4d8d0")
    return s
def bird_face(state, f):
    s = Spr(PW, PH); ill = state == "ill"; b, bl, w, wd, o = birdc(ill); q = 4 if ill else 0
    s.rect(10, 74, 76, 5, "wood3"); s.h_(10, 74, 76, "wood5"); s.poly([(42, 70), (54, 70), (57, 79), (39, 79)], wd)
    lump(s, 48, 50, 21+q, 24, b); s.disc(48, 56, 13+q*.6, 16, bl)
    for m in (-1, 1): s.disc(48+m*(20+q), 52, 7, 17, w); [s.line(48+m*(17+q+i*3), 48+i*4, 48+m*(16+q+i*3), 66-i*2, wd) for i in range(3)]
    lump(s, 48, 26+q, 16+q*.4, 14, b); [s.poly([(48+a-2, 14+q), (48+a+2, 14+q), (48+a+a//2, 4+q+(5 if ill else 0)+abs(a))], b if a else mix(b, w, .35)) for a in (-5, 0, 5)]
    fur(s, 22, 10, 74, 74, b, 2, [mix(b, "cream4", .35), mix(b, "amber0", .24)], 300); fur(s, 30, 40, 66, 73, bl, 8, ["cream4", mix(bl, b, .6)], 170)
    if ill: [s.line(48+a, 60+abs(a)//3, 48+a+(2 if a > 0 else -2), 64+abs(a)//3, mix(b, "ink0", .3)) for a in range(-18, 19, 6)]
    s.poly([(43, 28+q), (54, 28+q), (48.5, 37+q)], o); s.h_(44, 31+q, 9, dark(o, .4)); s.disc(38, 32+q, 3, 2, mix(b, "rose2", .5)); s.disc(58, 32+q, 3, 2, mix(b, "rose2", .5))
    for m in (-1, 1):
        eye(s, 48+m*8, 24+q, 3, "#3b2226", f == 1)
        if ill and f != 1: s.rect(48+m*8-4, 20+q, 9, 4, b); s.h_(48+m*8-4, 24+q, 9, "ink0")
        for a in (-3, 0, 3): s.rect(48+m*7+a, 72, 2, 5, "#a5594e")
    return s.outline(.62)
FACES = {"cat": (cat_face, dict(eyes=[59, 37], ears=[31, 15], mouth=[48, 48], coat=[27, 62], paws=[37, 77], chest=[48, 64], water=[66, 60])),
         "dog": (dog_face, dict(eyes=[38, 33], ears=[75, 34], mouth=[48, 50], coat=[27, 68], paws=[63, 77], chest=[48, 71], water=[68, 62])),
         "rabbit": (rabbit_face, dict(eyes=[36, 34], ears=[70, 48], mouth=[48, 46], coat=[30, 68], paws=[56, 77], chest=[48, 66], water=[64, 64])),
         "bird": (bird_face, dict(eyes=[56, 25], mouth=[48, 33], coat=[25, 52], paws=[41, 74], chest=[48, 52], water=[60, 62]))}

CLIENTS = {"cat": ("ginger", "smoke", "snow", "ink"), "dog": ("cocoa", "coal", "biscuit", "fox"), "rabbit": ("cloud", "ash"), "bird": ("leaf", "sky")}
def add(at):
    for sp, coats in CLIENTS.items():        # visitors only ever sit, walk and doze
        for c in coats:
            CUR[sp] = c; fn = SETS[sp][0]
            for st in ("ill", "well"):
                for p, n in (("sit", 4), ("walk", 4), ("sleep", 2)): at.add(f"life_{c}_{st}_{p}", [fn(st, p, i) for i in range(n)])
        CUR.pop(sp)
    for sp, (fn, states, poses) in SETS.items():
        for st in states:
            for p, n in poses.items(): at.add(f"life_{LOOKS[sp]}_{st}_{p}", [fn(st, p, i) for i in range(n)])
def add_faces(at):
    for sp, coats in CLIENTS.items():
        for c in coats: CUR[sp] = c; [at.add(f"face_{c}_{st}", [FACES[sp][0](st, 0), FACES[sp][0](st, 1)]) for st in ("ill", "well")]
        CUR.pop(sp)
    for sp, (fn, _) in FACES.items():
        for st in SETS[sp][1]: at.add(f"face_{LOOKS[sp]}_{st}", [fn(st, 0), fn(st, 1)])

if __name__ == "__main__":
    import sys
    o = Spr(26*14, 22*20, "green3"); y = 0
    for sp, (fn, states, poses) in SETS.items():
        for st in states:
            x = 0
            for p, n in poses.items():
                for i in range(n):
                    q = fn(st, p, i)
                    if x+q.w > o.w: x = 0; y += 21
                    o.paste(q, x, y); x += q.w+1
            y += 21
    o.img().resize((o.w*4, o.h*4), 0).save(sys.argv[1])
    o = Spr(97*4, 81*3, "#6b5a5c")
    for i, (sp, (fn, _)) in enumerate(FACES.items()):
        for j, st in enumerate(SETS[sp][1]): o.paste(fn(st, 0), i*97, j*81)
    o.paste(cat_face("well", 1), 0, 162); o.img().resize((o.w*4, o.h*4), 0).save(sys.argv[2])
