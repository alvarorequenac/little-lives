"""Clover Bay out of doors: painted boards, white trim, pantiles and sand. Buildings, trees, street things and the ground itself."""
from px import *
import outdoors
from outdoors import snowcap, roofsnow, pane, foliage

TRIM = "cream4"
def boards(s, x, y, w, h, c, seed=1, step=4):
    n = noise2(w+2, h+2, 9, seed); c = C(c)
    for j in range(h):
        k = j % step
        for i in range(w):
            q = mix(c, "cream4", .16) if k == 0 else dark(c, .2) if k == step-1 else c
            if n[j, i] > .72: q = mix(q, "cream4", .08)
            s.set(x+i, y+j, q)
    r = random.Random(seed)
    for i in range(w*h//150): a, b = x+r.randrange(w), y+r.randrange(h//step)*step; s.v_(a, b, step-1, dark(c, .16))
def shingles(s, x, y, w, h, c, seed=1):
    for j in range(h):
        row, k = j//5, j % 5
        for i in range(w):
            m = (i+(3 if row % 2 else 0)) % 6; cc = mix(c, "cream4", (random.Random((i+(3 if row % 2 else 0))//6*13+row*7+seed).random()-.5)*.2) if True else c
            s.set(x+i, y+j, dark(cc, .32) if k == 4 or m == 0 else mix(cc, "cream4", .14) if k == 0 else cc)
def bricks(s, x, y, w, h, c, seed=1):
    outdoors.wall(s, x, y, w, h, "brick", seed)
WALLS = dict(boards=boards, shingles=shingles, bricks=bricks)
def tiles(s, x0, y0, x1, y1, c, inside, seed=0):
    """Rounded pantiles wherever inside(x, y)."""
    a, b, d, e = [C(q) for q in c]
    for y in range(y0, y1):
        for x in range(x0, x1):
            if not inside(x, y): continue
            row, k = (y-y0)//5, (y-y0) % 5; m = (x+(3 if row % 2 else 0)) % 6; t = random.Random(((x+(3 if row % 2 else 0))//6)*31+row*17+seed).random(); cc = b if t < .6 else d if t < .85 else mix(b, a, .4)
            if k == 4 and m in (2, 3, 4): cc = mix(cc, a, .35)
            elif k == 4 or (k == 3 and m in (0, 5)): cc = a
            elif k == 0 and m in (1, 2, 3, 4): cc = mix(cc, e, .55)
            s.set(x, y, cc)
def trimwin(s, lit, x, y, w, h, box=None, shut=None, round_=False):
    if round_:
        q = w//2; s.disc(x+q, y+q, q+2, q+2, TRIM); s.disc(x+q, y+q, q, q, "water2"); lit.disc(x+q, y+q, q, q, "amber3")
        for ss in (s, lit): ss.v_(x+q, y, w, TRIM); ss.h_(x, y+q, w, TRIM)
        return
    s.rect(x-3, y-3, w+6, h+6, TRIM); s.h_(x-3, y+h+2, w+6, "cream2"); s.rect(x-4, y-4, w+8, 2, "cream3")
    for j in range(h): s.h_(x, y+j, w, mix("water2", "water4", j/h)); lit.h_(x, y+j, w, mix("amber4", "amber2", j/h))
    s.line(x+1, y+h-3, x+min(w, h)-3, y+1, "water5")
    for ss in (s, lit):
        for k in range(1, max(1, w//9)+(0 if w > 9 else 1)): ss.v_(x+k*w//max(1, w//9), y, h, TRIM)
        if h > 9: ss.h_(x, y+h//2, w, TRIM)
    if shut:
        for a in (x-9, x+w+4): s.rect(a, y-3, 5, h+6, shut); s.v_(a, y-3, h+6, mix(shut, "cream4", .3)); [s.h_(a+1, b, 3, dark(shut, .28)) for b in range(y, y+h, 3)]
    if box:
        r = random.Random(x*7+y); s.rect(x-4, y+h+2, w+8, 5, "cream3"); s.h_(x-4, y+h+6, w+8, "cream1")
        for a in range(x-4, x+w+4, 2): s.rect(a, y+h-r.randint(0, 2), 2, 3, r.choice(["green3", "green4"])); s.rect(a, y+h-r.randint(0, 4), 2, 2, r.choice(box))
def paintdoor(s, lit, x, base, h, c, w=16, double=False, arch=False):
    y = base-h; W_ = w*2 if double else w; s.rect(x-3, y-3, W_+6, h+3, TRIM); s.h_(x-4, y-4, W_+8, "cream3")
    if arch: s.rect(x-1, y-7, W_+2, 5, TRIM); s.rect(x+2, y-6, W_-4, 3, "water3"); lit.rect(x+2, y-6, W_-4, 3, "amber3")
    for i in range(2 if double else 1):
        a = x+i*w; s.rect(a, y, w-(1 if double else 0), h, c); s.v_(a, y, h, mix(c, "cream4", .3)); s.rect(a+3, y+3, w-7, h//2-2, "water3"); lit.rect(a+3, y+3, w-7, h//2-2, "amber3"); s.frame(a+3, y+h//2+4, w-7, h//2-7, dark(c, .3)); s.rect(a+(w-5 if not (double and i) else 2), y+h//2+1, 2, 2, "amber3")
    s.rect(x-6, base, W_+12, 3, "stone5"); s.h_(x-6, base+2, W_+12, "stone3")
def awning(s, x, y, w, c1, c2="cream4"):
    for j in range(10):
        for i in range(-j//3, w+j//3): cc = c1 if ((i+40)//6) % 2 else c2; s.set(x+i, y+j, mix(cc, "cream4", .25) if j == 0 else cc)
    for i in range(-3, w+3):
        cc = dark(c1 if ((i+40)//6) % 2 else c2, .16); m = (i+40) % 6; s.set(x+i, y+10, cc); (s.set(x+i, y+11, cc) if 1 <= m <= 4 else None); (s.set(x+i, y+12, cc) if m in (2, 3) else None)
def emblem(s, x, y, k, r=11):
    """A round painted sign."""
    s.disc(x, y, r+1.5, r+1.5, "wood3"); s.disc(x, y, r, r, "cream4"); s.disc(x, y, r-1.5, r-1.5, "cream3" if k != "paw" else "cream4")
    if k == "paw":
        s.disc(x, y+3, 4.6, 3.6, "green2"); [s.disc(x+a, y+b, 1.7, 2.1, "green2") for a, b in ((-6, -1), (-2.4, -5), (2.4, -5), (6, -1))]
    if k == "heart":
        c = "burg3"; s.disc(x-2.7, y-2, 3, 3, c); s.disc(x+2.7, y-2, 3, 3, c); s.poly([(x-6, y-1), (x+6.5, y-1), (x+.5, y+7)], c); s.set(x-4, y-3, "rose3")
    if k == "bone":
        c = "rose2"; s.rect(x-4, y-1, 9, 3, c); [s.disc(x+a, y+b, 2, 2, c) for a, b in ((-5, -2), (-5, 2), (5, -2), (5, 2))]

RED = ("burg1", "burg2", "burg3", "rose2"); GRN = ("green1", "green2", "green3", "green4"); BLU = ("water0", "water1", "water2", "water4"); TER = ("#7d3f35", "#a85a45", "#bf6f54", "#e0a07c"); LAV = ("lav0", "lav1", "lav2", "lav3"); SLT = ("stone0", "stone1", "stone2", "stone3"); PNK = ("rose0", "rose1", "rose2", "rose3")
PK = ["rose2", "rose3", "cream4", "burg4"]; YL = ["amber3", "cream4", "amber4"]; LV = ["lav2", "lav3", "cream4"]

def canvas(w, h): return Spr(w, h), Spr(w, h)
def slope(s, x0, y0, x1, y1, c, t=5):
    n = abs(x1-x0)
    for i in range(int(n)+1):
        x = x0+(x1-x0)*i/n; y = y0+(y1-y0)*i/n
        s.v_(x, y-t, t, c[1]); s.set(x, y-t, c[3]); s.set(x, y-t+1, c[2]); s.set(x, y, "cream4"); s.set(x, y+1, "cream2")
def gablehouse(w, wallh, gh, kind, col, rc, seed, feats, extra=0):
    """The pointed end faces the street."""
    H = wallh+gh+16; s, lit = canvas(w+12+extra, H); x, base = 6, H-3; top = base-wallh; mid = x+w/2; li = []
    WALLS[kind](s, x, top, w, wallh, col, seed); g = Spr(s.w, s.h); WALLS[kind](g, x, top-gh, w, gh, col, seed+1)
    for j in range(gh):
        hw = (j/gh)*w/2
        for xx in range(int(mid-hw), int(mid+hw)+1): s.set(xx, top-gh+j, g.get(xx, top-gh+j))
    for xx in (x, x+w-3): s.rect(xx, top, 3, wallh, TRIM); s.v_(xx+2, top, wallh, "cream2")
    s.rect(x, base-4, w, 4, "stone3"); s.h_(x, base-4, w, "stone5")
    slope(s, mid, top-gh, x-5, top+5, rc); slope(s, mid, top-gh, x+w+4, top+5, rc)
    return s, lit, x, top, base, mid, li, feats
def finish(s, lit, li, season, seed, roofbox=None):
    s.outline(.66); on = s.copy(); on.paste(lit, 0, 0)
    if season == 3:
        for q in (s, on):
            if roofbox: roofsnow(q, roofbox, seed)
            snowcap(q, 4, seed)
    return s, on, li

def clinic(season):
    w, H = 208, 132; s, lit = canvas(w+12, H); x, base = 6, H-3; wh = 52; top = base-wh; li = []
    [s.rect(a, 14, 11, 26, "#a85a45") or s.h_(a, 22, 11, "#7d3f35") or s.h_(a, 30, 11, "#7d3f35") or s.rect(a-1, 12, 13, 3, "stone4") for a in (30, 178)]
    boards(s, x+3, top, w-6, wh, "#f0e2c6", 3)
    ins = lambda a, b: x-4+max(0, (top-2-b))*.45 <= a <= x+w+3-max(0, (top-2-b))*.45
    tiles(s, x-4, top-46, x+w+4, top+2, GRN, ins, 4); s.h_(x-4, top+2, w+8, TRIM); s.h_(x-4, top+3, w+8, "cream2"); s.h_(x+17, top-47, w-34, "green4"); s.h_(x+17, top-46, w-34, "green1")
    for a in (x+30, x+w-48):                       # dormers
        s.poly([(a-4, top-22), (a+9, top-36), (a+22, top-22)], "green2"); boards(s, a, top-23, 18, 17, "#f0e2c6", 5); s.line(a-5, top-22, a+9, top-37, "green4", 2); s.line(a+9, top-37, a+22, top-22, "green1", 2); trimwin(s, lit, a+5, top-19, 8, 9); li.append((a+9, top-14))
    m = x+w//2; g = 40                             # the big middle gable, with the sign
    for j in range(48): hw = min(g, j*1.0); s.rect(m-hw, top-46+j, hw*2, 1, "#f7ecd6" if j % 4 else "#e2d2b2")
    boards(s, m-36, top-6, 72, wh+6, "#f7ecd6", 7); slope(s, m, top-46, m-g-6, top+0, GRN); slope(s, m, top-46, m+g+6, top+0, GRN); emblem(s, m, top-20, "paw", 12)
    s.rect(m-41, base-31, 82, 4, "green2"); s.h_(m-41, base-31, 82, "green4"); s.h_(m-41, base-28, 82, TRIM)      # porch
    for a in (m-39, m+35): s.rect(a, base-28, 4, 28, TRIM); s.v_(a+3, base-28, 28, "cream2")
    paintdoor(s, lit, m-15, base, 25, "green2", 15, True); trimwin(s, lit, m-33, base-23, 10, 13); trimwin(s, lit, m+24, base-23, 10, 13)
    for a, bx in ((x+14, PK), (x+42, LV), (x+w-34, PK), (x+w-62, LV)): trimwin(s, lit, a, top+16, 18, 17, bx); li.append((a+9, top+24))
    li.append((m, base-20)); s.rect(x+3, base-4, m-41-x-3, 4, "stone4"); s.rect(m+41, base-4, x+w-3-m-41, 4, "stone4")
    return finish(s, lit, li, season, 3, (0, top-46, s.w, top))
def shelter(season):
    w, H = 176, 126; s, lit = canvas(w+12, H); x, base = 6, H-3; wh = 50; top = base-wh; m = x+58; li = []
    boards(s, x+100, top+8, 74, wh-8, "#9d4a4a", 4); ins = lambda a, b: x+100 <= a <= x+w+3-max(0, top+8-b)*.4
    tiles(s, x+98, top-18, x+w+4, top+10, SLT, ins, 2); s.h_(x+98, top+10, 80, TRIM)
    boards(s, x, top, 116, wh, "#8f3f45", 5); prof = lambda j: 26+j*1.5 if j < 16 else 50+(j-16)*.5             # barn roof
    for j in range(38): hw = min(58, prof(j)); boards(s, int(m-hw), top-38+j, int(hw*2), 1, "#8f3f45" if j % 4 else "#a85558", j)
    for sg in (-1, 1):
        pts = [(m, top-42), (m+sg*26, top-38), (m+sg*50, top-22), (m+sg*63, top+4)]
        for (a, b), (c, d) in zip(pts, pts[1:]): slope(s, a, b, c, d, SLT, 5)
    trimwin(s, lit, m-7, top-30, 15, 15, round_=True); li.append((m, top-22)); emblem(s, m, top+5, "heart", 10)
    y = base-29; s.rect(m-20, y-3, 40, 32, TRIM); s.rect(m-17, y, 34, 29, "#b56a5c"); s.v_(m, y, 29, TRIM)
    for a in (m-17, m+1): s.line(a, y, a+15, y+28, TRIM); s.line(a+15, y, a, y+28, TRIM)
    s.rect(m-8, y+6, 16, 23, "#7a2f3a"); s.rect(m-5, y+9, 10, 8, "water3"); lit.rect(m-5, y+9, 10, 8, "amber3"); s.rect(m+4, y+19, 2, 2, "amber3"); s.rect(m-22, base, 44, 3, "stone5")
    for a in (x+10, x+92): trimwin(s, lit, a, top+20, 13, 14); li.append((a+6, top+26))
    trimwin(s, lit, x+126, top+22, 34, 13, YL); li.append((x+143, top+28))
    for a in (x, x+113): s.rect(a, top, 3, wh, TRIM)
    s.rect(x, base-3, 174, 3, "stone3"); return finish(s, lit, li, season, 5, (0, 0, s.w, top))
def shop(season):
    w, H = 150, 112; s, lit = canvas(w+12, H); x, base = 6, H-3; wh = 58; top = base-wh; li = []
    boards(s, x+2, top, w-4, wh, "#d99aa0", 6); s.rect(x-2, top-34, w+4, 36, "#c57f8a"); s.h_(x-2, top-34, w+4, TRIM); s.rect(x-4, top-37, w+8, 4, "cream3"); s.h_(x-4, top-37, w+8, TRIM); s.rect(x-4, top, w+8, 4, "cream3"); s.h_(x-4, top+3, w+8, "cream1")
    s.rect(x+46, top-44, w-92, 9, "#c57f8a"); s.rect(x+44, top-47, w-88, 4, "cream3"); s.frame(x+8, top-29, w-16, 24, "cream3"); emblem(s, x+w//2, top-19, "bone", 13)
    for a in (x+30, x+w-31):                       # a cat and a dog, painted on the boards
        c = "cream4"; s.disc(a, top-15, 6, 5, c); s.poly([(a-6, top-17), (a-5, top-25), (a, top-19)], c); s.poly([(a+6, top-17), (a+5, top-25), (a, top-19)], c); s.set(a-2, top-16, "burg2"); s.set(a+2, top-16, "burg2"); s.set(a, top-13, "burg2")
    for a in (x+10, x+w-54): trimwin(s, lit, a, base-37, 44, 24); r = random.Random(a); [s.rect(a+2+i*6, base-14-h, 5, h, c) or lit.rect(a+2+i*6, base-14-h, 5, h, dark(c, .2)) for i, (h, c) in enumerate((r.randint(5, 14), r.choice(["burg3", "lav2", "green3", "amber2", "cream3", "water3"])) for _ in range(7))]; li.append((a+22, base-26)); awning(s, a-4, top+7, 52, "green3")
    paintdoor(s, lit, x+w//2-8, base, 31, "lav1", arch=True); s.rect(x+2, base-4, w//2-18, 4, "stone4"); s.rect(x+w//2+16, base-4, w//2-18, 4, "stone4"); return finish(s, lit, li, season, 6)
def home_h(season):          # tall, narrow, midnight blue, with a clock in the gable
    s, lit, x, top, base, m, li, _ = gablehouse(76, 58, 42, "boards", "#4a5a86", SLT, 13, 0); s.disc(m, top-14, 9, 9, TRIM); s.disc(m, top-14, 7.5, 7.5, "cream3"); s.line(m, top-14, m, top-19, "ink0"); s.line(m, top-14, m+3, top-12, "ink0")
    for a in (x+9, x+53): trimwin(s, lit, a, top+8, 13, 14, shut="night2"); li.append((a+6, top+14))
    paintdoor(s, lit, int(m)-8, base, 29, "rose2", arch=True); trimwin(s, lit, x+10, base-26, 11, 13); trimwin(s, lit, x+55, base-26, 11, 13); return finish(s, lit, li, season, 13)
def home_a(season):          # butter yellow with a wide porch
    s, lit, x, top, base, m, li, _ = gablehouse(100, 46, 36, "boards", "#e8c078", RED, 14, 0); trimwin(s, lit, int(m)-6, top-17, 13, 13); li.append((m, top-10))
    s.poly([(x-5, top+16), (x+6, top+7), (x+94, top+7), (x+105, top+16)], "burg2"); s.h_(x+6, top+7, 88, "rose2"); s.h_(x-5, top+16, 110, TRIM); [s.rect(a, top+17, 3, 29, TRIM) for a in (x-1, x+30, x+67, x+98)]
    for a in (x+10, x+74): trimwin(s, lit, a, top+24, 14, 13, PK); li.append((a+7, top+30))
    paintdoor(s, lit, int(m)-8, base, 26, "water2"); return finish(s, lit, li, season, 14)
def home_l(season):          # moss shingles and a glasshouse on the side
    s, lit, x, top, base, m, li, _ = gablehouse(84, 46, 36, "shingles", "#8ba37a", TER, 15, 0, 44); trimwin(s, lit, int(m)-6, top-17, 12, 12, round_=True)
    for a in (x+8, x+60): trimwin(s, lit, a, top+15, 15, 14, YL if a < 40 else PK); li.append((a+7, top+22))
    paintdoor(s, lit, int(m)-8, base, 28, "green2"); X = x+86; s.poly([(X, top+6), (X+40, top+18), (X+40, base-12), (X, base-12)], "water4"); lit.poly([(X, top+6), (X+40, top+18), (X+40, base-12), (X, base-12)], "#e8d9a0"); r = random.Random(3)
    for ss in (s, lit):
        r = random.Random(3); [ss.rect(X+r.randint(2, 36), r.randint(top+20, base-15), 3, 3, r.choice(["green3", "green4", "rose3", "amber3"])) for _ in range(40)]
        [ss.v_(X+k*10, top+6+int(k*3), base-12-top-6-int(k*3), TRIM) for k in range(5)]; ss.line(X, top+6, X+40, top+18, TRIM, 2); ss.h_(X, top+26, 41, TRIM)
    s.rect(X, base-12, 41, 12, "#a85a45"); s.h_(X, base-12, 41, TRIM); li.append((X+20, top+26)); return finish(s, lit, li, season, 15)
def home_o(season):          # lavender, with a round music room
    w, H = 100, 116; s, lit = canvas(w+12, H); x, base = 6, H-3; wh = 48; top = base-wh; li = []; boards(s, x, top, 72, wh, "#a993c9", 16); tiles(s, x-4, top-34, x+76, top+2, LAV, lambda a, b: a >= x-4+max(0, top-b)*.5, 3); s.h_(x-4, top+2, 78, TRIM)
    X = x+58; [s.v_(X+i, top-8, wh+8, mix("#c9b6e0", "#7d68a5", abs(i-15)/26)) for i in range(40)]; [s.h_(X, j, 40, mix(s.get(X+2, j), "ink0", .16)) for j in range(top-4, base, 5)]
    for j in range(36): hw = j*.66; [s.set(X+20+i, top-44+j, LAV[2] if i < -hw*.3 else LAV[1] if i < hw*.5 else LAV[0]) for i in range(-int(hw), int(hw)+1)]
    s.h_(X-4, top-8, 48, TRIM); s.rect(X+19, top-50, 2, 7, "amber2"); s.disc(X+20, top-51, 2, 2, "amber3")
    for a in (X+5, X+16, X+27): trimwin(s, lit, a, top+2, 7, 17)
    trimwin(s, lit, X+11, top+28, 18, 11, LV); li += [(X+20, top+10), (x+14, top+22)]; trimwin(s, lit, x+9, top+16, 14, 15, LV); paintdoor(s, lit, x+34, base, 28, "cream2", arch=True); s.rect(x, base-4, 28, 4, "stone4"); return finish(s, lit, li, season, 16, (0, top-34, x+60, top))
def home_s(season):          # low brick bakehouse, two chimneys, bread-coloured door
    w, H = 112, 102; s, lit = canvas(w+12, H); x, base = 6, H-3; wh = 42; top = base-wh; li = []
    for a in (16, 92): s.rect(a, 4, 13, 34, "#8f4a40"); s.rect(a-1, 2, 15, 4, "stone4"); [s.h_(a, b, 13, "#6d3439") for b in range(10, 36, 5)]
    outdoors.wall(s, x+2, top, w-4, wh, "brick", 17); tiles(s, x-4, top-32, x+w+4, top+2, TER, lambda a, b: x-4+max(0, top-b)*.8 <= a <= x+w+3-max(0, top-b)*.8, 5); s.h_(x-4, top+2, w+8, TRIM); s.h_(x+22, top-33, w-44, "#e0a07c")
    for a in (x+12, x+w-30): trimwin(s, lit, a, top+13, 18, 14, YL); li.append((a+9, top+20))
    paintdoor(s, lit, x+w//2-8, base, 28, "#c69767", arch=True); awning(s, x+w//2-18, top+3, 36, "amber2"); return finish(s, lit, li, season, 17, (0, top-32, s.w, top))
def lighthouse(season):
    s, lit = canvas(66, 158); m = 33; base = 153
    for y in range(40, base):
        hw = 11+(y-40)*.085; c = "burg3" if (y-40)//23 % 2 else "cream4"
        for i in range(-int(hw), int(hw)+1): s.set(m+i, y, mix(c, "ink0", max(0, i/hw)*.3) if i > -hw*.5 else mix(c, "cream4", .2))
    s.rect(m-15, 36, 31, 4, "stone2"); s.h_(m-15, 36, 31, "stone4"); [s.v_(m+i, 28, 8, "stone1") for i in range(-14, 16, 4)]; s.h_(m-15, 28, 31, "stone1"); s.rect(m-8, 20, 17, 16, "water3"); lit.rect(m-8, 20, 17, 16, "amber4"); s.v_(m, 20, 16, "stone1"); s.disc(m, 28, 3, 4, "amber3")
    s.poly([(m-11, 20), (m, 8), (m+12, 20)], "burg2"); s.line(m-11, 19, m, 8, "rose2"); s.rect(m, 3, 1, 6, "ink1"); trimwin(s, lit, m-3, 70, 6, 9); trimwin(s, lit, m-3, 100, 6, 9); paintdoor(s, lit, m-7, base, 23, "green2", 14); s.outline(.66); on = s.copy(); on.paste(lit, 0, 0)
    if season == 3: [snowcap(q, 3, 2) for q in (s, on)]
    return s, on, [(m, 28), (m, 74)]
BUILD = dict(clinic=clinic, shelter=shelter, shop=shop, home_h=home_h, home_a=home_a, home_l=home_l, home_o=home_o, home_s=home_s, lighthouse=lighthouse)
DOORX = dict(clinic=6+104, shelter=6+58, shop=6+75, home_h=6+38, home_a=6+50, home_l=6+42, home_o=6+42, home_s=6+56)        # middle of each front door, in the sprite

# ------------------------------------------------------------------ trees
FOL = {"apple": [("#5a7a4a", "#82a862", "#aacb7c", "#d8e6a4"), ("#2c5a3c", "#46834c", "#6aa65c", "#a0cb78"), ("#7a5a2c", "#b0843a", "#d8ac4c", "#f0d27c"), None],
       "birch": [("#5d8a56", "#86b26c", "#b3d488", "#dcedae"), ("#33674a", "#4f9058", "#7ab56c", "#b2d88a"), ("#a3702c", "#d19a3c", "#efc255", "#fbe08c"), None],
       "umbrella": [("#1f4a3f", "#2f6a50", "#4a8a60", "#7fb27c"), ("#1c443c", "#2a624c", "#43825c", "#76aa76"), ("#1f4a3f", "#2f6a50", "#4a8a60", "#7fb27c"), ("#23483f", "#36645a", "#4c7f70", "#86a898")]}
def tree(k, se):
    t = FOL[k][se]
    if k == "umbrella":
        s = Spr(76, 88); s.poly([(35, 34), (40, 34), (43, 84), (34, 84)], "#8a5a44"); s.v_(36, 34, 50, "#b07a5c"); s.v_(41, 40, 44, "#5a342f"); s.line(37, 44, 22, 28, "#8a5a44", 2); s.line(39, 42, 54, 27, "#8a5a44", 2); foliage(s, [(14, 24, 10), (28, 20, 13), (46, 19, 13), (61, 24, 10), (37, 14, 13), (38, 26, 11)], t, 11)
        s.outline(.6); (snowcap(s, 3, 3) if se == 3 else None); return s.shadow(38, 84, 18, 3)
    s = Spr(56, 78 if k == "birch" else 66); g = s.h-5; x = 27
    if k == "birch":
        for dx in (-6, 5): s.poly([(x+dx, 30), (x+dx+4, 30), (x+dx+4, g), (x+dx-1, g)], "cream4"); s.v_(x+dx+3, 32, g-32, "stone4"); [s.h_(x+dx, y, 2+y % 2, "stone1") for y in range(38+dx % 3, g-2, 7)]
        b = [(15, 34, 10), (39, 32, 10), (27, 36, 10), (18, 20, 11), (37, 19, 11), (27, 11, 10), (28, 25, 12)]
    else:
        s.poly([(24, 38), (31, 38), (32, g-2), (36, g), (19, g), (23, g-2)], "wood3"); s.v_(25, 40, g-42, "wood5"); s.v_(30, 40, g-42, "wood2"); b = [(16, 32, 12), (39, 32, 12), (27, 35, 13), (18, 19, 12), (37, 18, 12), (27, 13, 12), (27, 25, 14)]
    if t:
        foliage(s, b, t, 7+se)
        r = random.Random(5)
        if k == "apple" and se < 3:
            for i in range(26 if se == 0 else 11): a, c = r.randint(9, 46), r.randint(6, 42); (s.rect(a, c, 2, 2, "rose4" if i % 2 else "rose3") if se == 0 else s.rect(a, c, 3, 3, "#c94f4a") or s.set(a, c, "#f0a08c")) if s.get(a, c)[3] else None
    else:
        for i in range(9): a = -1.57+(i-4)*.26; X, Y = x+math.cos(a)*24, 34+math.sin(a)*27; s.line(x, 40, X, Y, "wood3" if k == "apple" else "cream2", 2 if i % 2 else 1); s.line(x+(X-x)*.6, 40+(Y-40)*.6, X+(4 if i > 4 else -4), Y+4, "wood2" if k == "apple" else "stone3")
    s.outline(.6); (snowcap(s, 2, 4) if se == 3 else None); return s.shadow(27, g, 15, 2.6)
def bloom(se, c):            # a round border plant in flower
    s = Spr(30, 24); t = [("#3f6e4a", "#5f9558", "#8ab86c", "#bcd98c"), ("#2f5f44", "#4a8850", "#74ad62", "#aad080"), ("#6a5a34", "#927a3e", "#b89c50", "#d8c076"), ("#33504a", "#4c6c60", "#6c8c7c", "#94ac9c")][se]; foliage(s, [(9, 14, 7.5), (20, 14, 7.5), (14.5, 10, 8)], t, 3); r = random.Random(6)
    if se < 3: [s.rect(x, y, 3, 3, c) or s.set(x+1, y+1, "amber3") or s.set(x, y, mix(c, "cream4", .6)) for x, y in ((r.randint(4, 23), r.randint(4, 16)) for _ in range(9))]
    s.outline(.6); (snowcap(s, 3, 2) if se == 3 else None); return s.shadow(15, 20, 12, 2)

# ------------------------------------------------------------------ street and shore things
def globelamp(on, se):
    s = Spr(18, 48); s.rect(8, 15, 2, 28, "green2"); s.v_(8, 15, 28, "green4"); s.rect(6, 40, 6, 4, "green1"); s.h_(6, 40, 6, "green3"); s.rect(5, 14, 8, 2, "green2"); s.disc(8.5, 9, 5, 5, "amber4" if on else "stone5"); s.disc(7.5, 8, 2.4, 2.4, "cream4"); s.rect(8, 2, 2, 2, "green2"); s.h_(5, 24, 8, "green2"); s.rect(3, 24, 3, 6, "rose2"); s.rect(12, 24, 3, 6, "rose2"); s.outline(.5); (snowcap(s, 2, 1) if se == 3 else None); return s.shadow(9, 44, 5, 1.4)
def bench(se):
    s = Spr(44, 27)
    for y in (4, 8, 12): s.rect(4, y, 36, 3, "cream4"); s.h_(4, y+2, 36, "cream2")
    s.rect(2, 15, 40, 4, "cream4"); s.h_(2, 18, 40, "cream1"); [s.rect(x, 3, 3, 22, "green2") for x in (2, 39)]; [s.rect(x, 19, 2, 5, "green1") for x in (10, 32)]; s.outline(.6); (snowcap(s, 2, 1) if se == 3 else None); return s.shadow(22, 24, 19, 1.6)
def picket():
    s = Spr(32, 20)
    for y in (7, 13): s.rect(0, y, 32, 2, "cream2")
    for x in (1, 7, 13, 19, 25): s.rect(x, 4, 4, 13, "cream4"); s.rect(x+1, 3, 2, 1, "cream4"); s.v_(x+3, 4, 13, "cream2")
    return s.outline(.55)
def gate():
    s = Spr(34, 26); [s.rect(x, 2, 4, 22, "cream4") or s.disc(x+1.5, 2, 2.4, 2, "green3") for x in (1, 29)]; return s.outline(.55)
def dogstatue(se):
    s = Spr(72, 70); s.disc(35.5, 52, 33, 13, "stone2"); s.disc(35.5, 50, 33, 13, "stone4"); s.disc(35.5, 50, 29, 10.6, "wood2"); r = random.Random(8); cl = [["rose3", "cream4", "amber3", "lav3"], ["burg3", "amber3", "rose2", "cream4"], ["amber2", "burg3", "amber1"], ["cream4", "green2"]][se]
    for i in range(170):
        a, q = r.uniform(0, 6.28), r.uniform(.45, .97); x, y = 35.5+math.cos(a)*28*q, 49+math.sin(a)*10*q; s.rect(x, y-1, 2, 3, r.choice(["green3", "green4"])); (s.rect(x, y-3, 2, 2, r.choice(cl)) if i % 2 else None)
    s.rect(24, 34, 24, 18, "stone3"); s.rect(22, 31, 28, 4, "stone5"); s.v_(24, 35, 17, "stone5"); s.rect(29, 39, 14, 7, "amber1"); s.h_(31, 41, 10, "amber3"); s.h_(31, 43, 8, "amber3")
    b, h, d = "#9a7a45", "#c9a560", "#6d5232"; s.disc(33, 24, 7, 8, b); s.rect(37, 20, 4, 12, b); s.rect(27, 28, 13, 4, b); s.disc(38, 13, 6, 5.4, b); s.rect(42, 13, 5, 4, b); s.set(46, 13, "ink0"); s.disc(34, 14, 2.4, 5, d); s.line(26, 27, 21, 21, b, 2); s.v_(38, 20, 11, h); s.h_(35, 8, 6, h); s.set(41, 12, "ink0"); s.disc(31, 20, 3, 3, h); s.outline(.6)
    if se == 3: snowcap(s, 3, 3)
    return s.shadow(36, 63, 32, 3)
def notice():
    s = Spr(44, 46); [s.rect(x, 12, 3, 31, "green2") for x in (5, 36)]; s.poly([(1, 11), (22, 2), (43, 11), (43, 14), (1, 14)], "green2"); s.line(1, 11, 22, 2, "green4"); s.rect(5, 14, 34, 19, "wood5"); s.frame(5, 14, 34, 19, "cream4"); s.rect(9, 17, 8, 11, "cream4"); s.rect(20, 16, 7, 8, "rose4"); s.rect(30, 18, 6, 11, "cream3"); s.rect(20, 26, 8, 4, "lav4"); [s.set(x, y, "burg3") for x, y in ((12, 17), (23, 16), (32, 18), (23, 26))]; [s.h_(10, y, 5, "stone3") for y in (20, 22, 24)]; s.disc(23, 20, 1.6, 1.4, "burg3"); s.outline(.6); return s.shadow(22, 43, 18, 1.4)
def fingerpost():
    s = Spr(40, 44); s.rect(18, 4, 4, 37, "cream3"); s.v_(18, 4, 37, "cream4"); s.disc(19.5, 3, 2.6, 2.4, "green3"); s.poly([(20, 8), (34, 8), (38, 12), (34, 16), (20, 16)], "green2"); s.h_(20, 8, 14, "green4"); s.h_(23, 12, 9, "cream4"); s.poly([(20, 19), (6, 19), (2, 23), (6, 27), (20, 27)], "water2"); s.h_(6, 19, 14, "water4"); s.h_(8, 23, 9, "cream4"); s.outline(.6); return s.shadow(20, 41, 6, 1.4)
def busstop():
    s = Spr(24, 50); s.rect(10, 12, 3, 35, "stone2"); s.v_(10, 12, 35, "stone4"); s.disc(11, 9, 8.5, 8.5, "water2"); s.disc(11, 9, 6.8, 6.8, "cream4"); s.rect(7, 6, 9, 6, "water2"); s.h_(8, 8, 7, "water5"); s.set(8, 12, "ink0"); s.set(14, 12, "ink0"); s.rect(6, 22, 11, 8, "cream3"); [s.h_(8, y, 7, "stone3") for y in (24, 26, 28)]; s.outline(.6); return s.shadow(11, 47, 6, 1.3)
def hut(c1):
    s = Spr(46, 62); s.poly([(2, 24), (22.5, 3), (44, 24)], "cream4")
    for x in range(5, 41): s.v_(x, max(8, int(24-min(x-3, 43-x)*1.0)), 58-max(8, int(24-min(x-3, 43-x)*1.0)), c1 if (x//4) % 2 else "cream4")
    s.line(2, 23, 22, 3, "wood5", 3); s.line(22, 3, 42, 23, "wood4", 3); s.rect(15, 32, 16, 26, "wood4"); s.frame(15, 32, 16, 26, "cream4"); s.v_(23, 33, 25, "wood3"); s.set(27, 45, "amber3"); s.disc(22.5, 20, 4, 4, "cream4"); s.disc(22.5, 20, 2.5, 2.5, "water3"); s.rect(4, 57, 37, 2, "wood3"); s.outline(.6); return s.shadow(23, 59, 20, 1.5)
def surf(f):
    s = Spr(96, 12)
    for x in range(96):
        y = 5+math.sin((x/96)*6.283*2+f*1.57)*2; a = [(255, 252, 240, 235), (211, 235, 230, 200), (147, 191, 202, 150)]
        for k in range(3): s.set(x, y+k, a[k])
        if (x+f*5) % 7 == 0: s.set(x, y-1, a[0])
    return s
def pots():
    s = Spr(46, 40)
    for x, y in ((3, 18), (23, 18), (13, 3)):
        s.rect(x, y+4, 20, 13, "wood3"); s.disc(x+9.5, y+5, 9.5, 4.5, "wood4"); [s.v_(x+a, y+3, 14, "wood5") for a in (0, 5, 10, 15, 19)]; [s.h_(x, y+b, 20, "wood5") for b in (7, 12, 16)]; s.disc(x+9.5, y+9, 3, 3, "ink1")
    s.disc(40, 14, 3, 3, "burg3"); s.disc(6, 13, 2.6, 2.6, "amber2"); s.outline(.6); return s.shadow(23, 36, 20, 1.6)
def rowboat():
    s = Spr(64, 30); s.poly([(2, 9), (62, 7), (55, 24), (10, 24)], "cream4"); s.poly([(3, 12), (61, 10), (59, 15), (6, 16)], "green3"); s.poly([(8, 10), (56, 8), (52, 14), (13, 15)], "wood3"); s.rect(20, 9, 4, 6, "wood5"); s.rect(38, 8, 4, 6, "wood5"); s.line(28, 4, 50, 14, "wood5", 2); s.outline(.6); return s
def campfire(f):
    s = Spr(34, 34); [s.disc(16.5+math.cos(a)*13, 26+math.sin(a)*4.4, 2.6, 2, "stone3") or s.set(16+math.cos(a)*13, 25+math.sin(a)*4.4, "stone5") for a in [i*.63 for i in range(10)]]; s.line(8, 27, 25, 23, "wood3", 3); s.line(9, 23, 25, 27, "wood4", 3); r = random.Random(f)
    for x in range(10, 24): h = max(1, 15-abs(x-16)*2+r.randint(-3, 3)); s.v_(x, 25-h, h, "burg4"); s.v_(x, 25-int(h*.75), int(h*.75), "amber2"); s.v_(x, 25-int(h*.4), int(h*.4), "amber4")
    return s.shadow(17, 29, 15, 2)
def tent():
    s = Spr(70, 52); s.poly([(4, 48), (30, 6), (56, 48)], "#c9a565"); s.poly([(30, 6), (44, 10), (67, 44), (56, 48)], "#a07c46"); s.poly([(22, 48), (30, 18), (38, 48)], "ink1"); s.poly([(22, 48), (30, 18), (27, 48)], "#e0c084"); s.line(4, 48, 30, 6, "cream4"); s.rect(29, 2, 2, 5, "wood4"); [s.set(x, y, "#8a6a3a") for x, y in ((14, 40), (18, 34), (46, 40), (50, 44))]; s.outline(.6); return s.shadow(35, 48, 31, 2)
def stump():
    s = Spr(26, 22); s.rect(4, 8, 17, 10, "wood3"); s.v_(4, 8, 10, "wood5"); s.v_(18, 8, 10, "wood2"); s.disc(12.5, 7, 9, 4, "wood6"); s.disc(12.5, 7, 6, 2.4, "wood5"); s.disc(12.5, 7, 3, 1.2, "wood6"); s.disc(21, 17, 2, 2, "green3"); s.outline(.6); return s.shadow(13, 18, 11, 1.5)
def foxglove():
    s = Spr(14, 24)
    for x, h, c in ((4, 18, "rose2"), (9, 14, "lav2")): s.v_(x, 23-h, h, "green3"); [s.rect(x-(k % 2)*2, 23-h+k*2, 3, 2, c) or s.set(x-(k % 2)*2, 23-h+k*2, mix(c, "cream4", .4)) for k in range(5)]
    [s.h_(x, 21, 4, "green4") for x in (1, 8)]; return s.outline(.6)
def dunegrass():
    s = Spr(18, 18); [s.line(9, 17, x, y, c) for x, y, c in ((1, 7, "#8fa06a"), (4, 2, "#a9b87c"), (8, 0, "#8fa06a"), (12, 2, "#c5cc92"), (16, 6, "#a9b87c"), (6, 5, "#c5cc92"))]; return s.outline(.45)
def daisies():
    s = Spr(16, 14); [s.v_(x, y+2, 12-y, "green4") or s.rect(x-1, y, 3, 3, "cream4") or s.set(x, y+1, "amber3") for x, y in ((3, 5), (8, 2), (12, 6))]; return s.outline(.45)
def clovers():
    s = Spr(16, 8); [s.rect(x, y, 2, 2, "#5a9a58") or s.rect(x+2, y+1, 2, 2, "#74b266") or s.rect(x+1, y-1, 2, 2, "#8cc678") for x, y in ((1, 4), (7, 2), (11, 5))]; return s
def tunnel():
    s = Spr(54, 32); [s.disc(10+i*4, 17, 7, 11, ("lav2", "cream4")[(i//2) % 2]) for i in range(9)]; s.disc(43, 17, 7.5, 11.5, "lav1"); s.disc(43.5, 17.5, 5.5, 9, "ink1"); s.outline(.6); return s.shadow(27, 28, 23, 1.6)
def hurdle():
    s = Spr(36, 24); [s.rect(x, 3, 3, 18, "cream4") for x in (2, 31)]; [s.rect(5+i*4, 8, 4, 3, ("burg3", "cream4")[i % 2]) for i in range(7)]; s.outline(.6); return s.shadow(18, 21, 15, 1.3)
def hedge(se):
    s = Spr(34, 30); t = [("#33684a", "#4a8a56", "#6fae68", "#a4d084"), ("#2a5a42", "#3f7a4e", "#5f9c5c", "#92c278"), ("#4a5c38", "#6c7c42", "#949c50", "#c0bc6c"), ("#2f4f48", "#436a5c", "#608876", "#8caa98")][se]; n = noise2(34, 30, 4, 9)
    for y in range(3, 27):
        for x in range(1, 33):
            if (y < 5 and (x % 11 in (0, 10))): continue
            l = (.8 if y < 10 else .32)+(n[y, x]-.5)*.8; s.set(x, y, t[0 if l < .2 else 1 if l < .5 else 2 if l < .85 else 3])
    if se in (0, 1): r = random.Random(4); [s.rect(r.randint(3, 28), r.randint(6, 22), 2, 2, "cream4" if se else "rose3") for _ in range(8)]
    s.outline(.6); (snowcap(s, 4, 4) if se == 3 else None); return s

def add(A, lights):
    for n, f in BUILD.items():
        for se in (1, 2, 3): s, on, li = f(se); A.add(f"{n}_{se}", [s, on]); lights[n] = li
    for se in range(4):
        for k in FOL: A.add(f"{k}_{se}", tree(k, se))
        A.add(f"pine_{se}", outdoors.pine(se)); A.add(f"hedge_{se}", hedge(se)); A.add(f"dogstatue_{se}", dogstatue(se))
        for n, c in (("rosebush", "rose2"), ("goldbush", "amber3"), ("bluebush", "lav2")): A.add(f"{n}_{se}", bloom(se, c))
    for se in (1, 3): A.add(f"lamp_{se}", [globelamp(0, se), globelamp(1, se)]); A.add(f"bench_{se}", bench(se))
    for n, f in (("picket", picket), ("gate", gate), ("board", notice), ("fingerpost", fingerpost), ("busstop", busstop), ("lobsterpots", pots), ("rowboat", rowboat), ("tent", tent), ("stump", stump), ("plant_foxglove", foxglove), ("plant_dune", dunegrass), ("plant_daisy", daisies), ("clovers", clovers), ("tunnel", tunnel), ("hurdle", hurdle), ("barrel", outdoors.barrel), ("postbox", outdoors.postbox), ("lily", outdoors.lily)): A.add(n, f())
    for i, c in enumerate(("water2", "rose2", "amber2")): A.add(f"beachhut{i}", hut(c))
    A.add("surf", [surf(f) for f in range(4)]); A.add("campfire", [campfire(f) for f in range(5)]); A.add("shroom", [outdoors.shroom(0), outdoors.shroom(1)]); A.add("paperlantern", [outdoors.paperlantern(f) for f in range(3)])
    [A.add("plant_"+k, outdoors.plant(k)) for k in ("lavender", "reeds", "grass", "flowers")]

# ------------------------------------------------------------------ the ground
from PIL import ImageDraw, ImageFilter
GRASS = [("#5c9a5a", "#74b066", "#8cc274", "#a8d488", "#c8e6a0"), ("#4a8a56", "#5fa05e", "#77b46a", "#94c87c", "#b8de98"), ("#8a8a4c", "#a29c54", "#b8ae60", "#cfc274", "#e4d890"), ("#a4b4d4", "#c4d0e4", "#dce4ee", "#ecf0f4", "#fbfbfa")]
def ground(w, h, se, draw, seed=5, shade=1):
    """draw: dict of functions name -> ImageDraw callback, for brick, dirt, water, sand and plank (planks run up and down) or plankh."""
    r = random.Random(seed); s = Spr(w, h); G = [C(g) for g in GRASS[se]]
    def mask(k, blur, rough, sd, cell):
        if k not in draw: return np.zeros((h, w), bool)
        im = Image.new("L", (w, h), 0); draw[k](ImageDraw.Draw(im)); a = np.asarray(im.filter(ImageFilter.GaussianBlur(blur))).astype(float)/255 if blur else np.asarray(im).astype(float)/255
        return a+(noise2(w, h, cell, sd)-.5)*rough > .5
    brick, dirt, water, sand = mask("brick", 1.2, .1, 4, 9), mask("dirt", 3, .5, 6, 7), mask("water", 4, .3, 8, 16), mask("sand", 6, .4, 10, 18); plank = mask("plank", 0, 0, 1, 9); plankh = mask("plankh", 0, 0, 1, 9)
    n = noise2(w, h, 46, 2)*.62+noise2(w, h, 9, 3)*.38; q = np.digitize(n+(np.indices((h, w)).sum(0) % 2-.5)*.05, [.36, .52, .7]); s.a[:] = np.array(G, np.uint8)[q]
    for i in range(w*h//(110 if se != 3 else 500)):
        x, y = r.randrange(w-3), r.randrange(4, h-2); c = G[r.choice([0, 0, 3, 4])]; s.set(x, y, c); s.set(x+1, y-1, c); s.set(x+2, y, c)
    if se < 3:                         # clover and small flowers, in drifts
        for i in range(w*h//2600):
            cx, cy = r.randrange(w), r.randrange(h); c = r.choice([("cream4", "amber3"), ("rose3", "cream4"), ("lav3", "cream4"), (G[4], G[3])]) if se < 2 else r.choice([("amber2", "burg3"), ("amber1", "amber3")])
            for k in range(r.randint(4, 11)): x, y = int(cx+r.gauss(0, 11)), int(cy+r.gauss(0, 6)); s.set(x, y, c[0]); s.set(x+1, y, c[0]); s.set(x, y+1, c[0]); s.set(x+1, y+1, c[1])
    # sand
    if sand.any():
        S_ = [C(c) for c in (("#d9bd8c", "#e6cd9c", "#f0dcb0", "#f8eaca") if se != 3 else ("#c9c4cc", "#dcd8dc", "#e8e6e8", "#f6f5f3"))]; m = noise2(w, h, 26, 31)*.6+noise2(w, h, 5, 32)*.4; k = np.digitize(m, [.34, .55, .76]); s.a[sand] = np.array(S_, np.uint8)[k][sand]; ys, xs = np.where(sand)
        for i in range(len(ys)//70): j = r.randrange(len(ys)); s.h_(xs[j], ys[j], r.randint(2, 6), S_[r.choice([0, 3])])
        for i in range(len(ys)//900): j = r.randrange(len(ys)); s.rect(xs[j], ys[j], 2, 2, r.choice(["cream4", "rose3", "stone4", "#c9a06c"]))
        ed = sand & ~(np.roll(sand, 2, 0) & np.roll(sand, 1, 1) & np.roll(sand, -1, 1)); s.a[ed] = S_[0]
    # trodden earth
    D = [C(c) for c in (("#a07a58", "#b58e68", "#c9a57c") if se != 3 else ("#b4acc0", "#cac4d2", "#dedae2"))]; n2 = noise2(w, h, 6, 12); dd = dirt & ~brick; s.a[dd] = np.array(D, np.uint8)[np.digitize(n2, [.3, .7])][dd]; ys, xs = np.where(dd)
    for i in range(len(ys)//40): j = r.randrange(len(ys)); s.set(xs[j], ys[j], dark(D[0], .15) if i % 2 else D[2]); 
    # warm brick, laid in a basket weave
    if brick.any():
        pal = [C(c) for c in ("#c98f74", "#d39c80", "#bd8068", "#dba98c", "#c68a78", "#cf9a88")]; mort = C("#9c6a5c")
        if se == 3: pal = [mix(c, "#e8e8f0", .55) for c in pal]; mort = C("#b4a4b0")
        L = np.zeros((h, w, 4), np.uint8); L[:] = mort
        for by in range(0, h//8+1):
            for bx in range(0, w//8+1):
                x, y = bx*8, by*8
                for k in (0, 1):
                    c = r.choice(pal); hi, lo = mix(c, "cream4", .25), dark(c, .16)
                    if (bx+by) % 2: L[y+k*4:y+k*4+3, x:x+7] = c; L[y+k*4:y+k*4+1, x:x+7] = hi; L[y+k*4+2:y+k*4+3, x:x+7] = lo
                    else: L[y:y+7, x+k*4:x+k*4+3] = c; L[y:y+7, x+k*4:x+k*4+1] = hi; L[y+6:y+7, x+k*4:x+k*4+3] = lo
        s.a[brick] = L[brick]
        inn = brick.copy()
        for k in range(3): inn &= np.roll(inn, 1, 0) & np.roll(inn, -1, 0) & np.roll(inn, 1, 1) & np.roll(inn, -1, 1)
        curb = brick & ~inn; ys, xs = np.where(curb); a, b = (C("#e9d7bf"), C("#c4a98f")) if se != 3 else (C("#f3f1f4"), C("#cfccd8"))
        for y, x in zip(ys, xs): s.a[y, x] = b if (x+y) % 9 == 0 else a
        out = ~brick & (np.roll(brick, 1, 0) | np.roll(brick, 1, 1) | np.roll(brick, -1, 1) | np.roll(brick, -1, 0)); s.a[out & ~water] = dark(G[0], .2)
    # water
    if water.any():
        im = Image.fromarray((water*255).astype(np.uint8)); pad = np.pad(water, 40, mode="edge"); depth = np.asarray(Image.fromarray((pad*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(float)[40:-40, 40:-40]/255
        wp = [C(c) for c in ("#bfe6dc", "#8ccfd0", "#62b2c2", "#4596b2", "#377fa2")] if se != 3 else [C(c) for c in ("#dcecf0", "#b8d6e2", "#94bcd2", "#789fc0", "#6488b0")]; n3 = noise2(w, h, 15, 20); v = depth+(n3-.5)*.14+(np.indices((h, w)).sum(0) % 2)*.02; k = np.digitize(v, [.56, .68, .84, .96]); s.a[water] = np.array(wp, np.uint8)[k][water]
        ys, xs = np.where(water & (depth > .7))
        for i in range(len(ys)//260): j = r.randrange(len(ys)); s.h_(xs[j], ys[j], r.randint(3, 9), mix(wp[2], "cream4", .3))
        if not sand.any():
            top = water & ~np.roll(water, 1, 0); ys, xs = np.where(top)
            for y, x in zip(ys, xs):
                for t in range(5): (s.a.__setitem__((y+t, x), C([D[1], D[0], dark(D[0], .3), "#4596b2", "#bfe6dc"][t])) if y+t < h and water[y+t, x] else None)
                s.set(x, y-1, G[4])
            rim = ~water & (np.roll(water, 1, 0) | np.roll(water, 1, 1) | np.roll(water, -1, 1)) & ~top; s.a[rim] = G[0]; ys, xs = np.where(rim)
            for i in range(len(ys)//16): j = r.randrange(len(ys)); q_ = r.choice([1.5, 2, 3]); s.disc(int(xs[j]), int(ys[j]), q_, q_*.7, "stone4"); s.h_(int(xs[j])-1, int(ys[j])-1, 2, "stone5")
    for m, up in ((plank, 1), (plankh, 0)):
        ys, xs = np.where(m)
        for y, x in zip(ys, xs): t = (y if up else x); k = t % 6; c = C(("#b98a64", "#c69872", "#ad7e5a")[(t//6*7) % 3]); s.a[y, x] = C("#6d4a3c") if k == 5 else mix(c, "cream4", .25) if k == 0 else c
        if len(ys):
            ed = m & ~(np.roll(m, 2, 1) & np.roll(m, -2, 1)) if up else m & ~(np.roll(m, 2, 0) & np.roll(m, -2, 0)); s.a[ed] = C("#8a5e48"); sh = np.roll(m, 4, 0) & ~m; s.a[sh] = (s.a[sh].astype(int)*np.array([.6, .6, .7, 1])).astype(np.uint8)
    if shade:
        yy, xx = np.indices((h, w)); e = np.minimum(np.minimum(xx, w-1-xx), h-1-yy).astype(float); t = np.clip((26-e)/26, 0, 1)*.3; t[brick | water | sand] = 0; s.a[:, :, :3] = (s.a[:, :, :3]*(1-t[..., None])+np.array([28, 36, 50])*t[..., None]).astype(np.uint8)
    return s, water & ~plank & ~plankh
