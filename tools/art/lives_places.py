"""Furniture for the clinic, the shelter, the shop, the loft and five homes, and the small icons that go with them."""
from px import *
import outdoors, furniture

# ------------------------------------------------------------------ furniture
def bowl(c, full, water=False):
    s = Spr(14, 9); s.disc(6.5, 5, 6, 3, dark(c, .2)); s.rect(1, 3, 12, 3, c); s.disc(6.5, 3, 6, 2, mix(c, "cream4", .3)); s.disc(6.5, 3, 4.6, 1.3, ("water3" if water else "wood3") if full else "ink1")
    if full and not water: [s.set(x, y, "amber1") for x, y in ((4, 2), (7, 3), (9, 2), (6, 1))]
    if full and water: s.h_(4, 3, 3, "water5")
    return s.outline(.6)
def petbed(c):
    a, b, d = C(c+"1"), C(c+"2"), C(c+"3"); s = Spr(36, 20); s.disc(17.5, 11, 16, 7.5, a); s.disc(17.5, 9, 16, 7.5, b); s.disc(17.5, 10, 12.5, 5, "cream2"); s.disc(17.5, 11, 11.5, 4, "cream3")
    for i in range(6): s.set(9+i*3, 9+i % 2, "cream1")
    for x in range(4, 32, 4): s.set(x, 14+(1 if 9 < x < 26 else 0), d)
    s.outline(.6); return s.shadow(18, 18, 15, 1.3)
def examtable():
    s = Spr(58, 36); s.rect(4, 14, 4, 18, "stone2"); s.rect(50, 14, 4, 18, "stone2"); s.v_(4, 14, 18, "stone4"); s.v_(50, 14, 18, "stone4"); s.rect(8, 25, 42, 2, "stone2"); s.rect(2, 9, 54, 6, "wood4"); s.h_(2, 14, 54, "wood2"); s.rect(2, 3, 54, 7, "cream3"); s.h_(2, 3, 54, "cream4"); s.rect(8, 4, 42, 5, "#b9cdbb"); s.h_(8, 4, 42, "#d3e0cf"); s.rect(18, 20, 9, 5, "burg2"); s.rect(30, 21, 12, 4, "cream2"); s.h_(30, 21, 12, "cream4"); s.outline(.6); return s.shadow(29, 33, 26, 1.8)
def medcab():
    s = Spr(40, 56); s.rect(1, 2, 38, 52, "wood3"); s.rect(0, 0, 40, 4, "wood5"); s.h_(0, 3, 40, "wood1"); r = random.Random(5)
    for k in range(3):
        y = 6+k*12; s.rect(3, y, 34, 10, "#31443c"); x = 5
        while x < 33:
            w, h = r.choice([(3, 6), (4, 5), (3, 7), (5, 4)]); c = r.choice(["water3", "amber2", "green4", "rose3", "lav2", "cream3", "burg3"]); s.rect(x, y+10-h, w, h, c); s.v_(x, y+10-h, h, mix(c, "cream4", .4)); s.h_(x, y+9-h, w, "wood5"); x += w+r.choice([1, 2, 2])
        s.h_(2, y+10, 36, "wood5")
    s.rect(3, 43, 16, 10, "wood4"); s.rect(21, 43, 16, 10, "wood4"); s.set(17, 48, "amber3"); s.set(22, 48, "amber3"); s.outline(.6); return s.shadow(20, 53, 18, 1.4)
def washstand():
    s = Spr(44, 40); s.rect(2, 16, 40, 21, "wood4"); s.h_(2, 16, 40, "wood5"); s.v_(21, 20, 16, "wood2"); s.set(18, 27, "amber3"); s.set(24, 27, "amber3"); s.rect(0, 12, 44, 5, "stone4"); s.h_(0, 12, 44, "stone5"); s.disc(15, 13, 9, 2.4, "water4"); s.disc(15, 13, 7, 1.4, "water3"); s.rect(14, 3, 2, 8, "amber2"); s.h_(14, 3, 6, "amber2"); s.v_(19, 3, 3, "amber1"); s.rect(29, 6, 9, 7, "cream3"); s.h_(29, 8, 9, "rose3"); s.h_(29, 11, 9, "rose3"); s.outline(.6); return s.shadow(22, 37, 19, 1.4)
def clinicdesk():
    s = Spr(60, 36); s.rect(2, 14, 56, 19, "wood3"); s.rect(4, 16, 52, 16, "wood4"); [s.v_(x, 16, 16, "wood3") for x in (17, 30, 43)]; s.rect(0, 10, 60, 5, "wood5"); s.h_(0, 10, 60, "wood6"); s.h_(0, 14, 60, "wood2")
    s.rect(8, 7, 16, 4, "cream3"); s.v_(16, 7, 4, "cream1"); [s.h_(9, y, 6, "stone3") for y in (8,)]; s.h_(18, 9, 5, "stone3"); s.rect(32, 4, 6, 7, "burg2"); s.disc(35, 3, 3, 2.4, "green3"); s.set(33, 1, "rose3"); s.set(37, 2, "rose3"); s.disc(49, 8, 4, 2.4, "amber2"); s.rect(48, 4, 2, 2, "amber3"); s.outline(.6); return s.shadow(30, 33, 27, 1.6)
def hutch():
    s = Spr(54, 40); s.poly([(1, 10), (8, 2), (46, 2), (53, 10)], "green2"); s.h_(8, 2, 38, "green4"); s.h_(1, 10, 53, "green1"); s.rect(4, 11, 46, 25, "wood4"); s.rect(6, 13, 27, 18, "wood1")
    for x in range(8, 33, 4): s.v_(x, 13, 18, "stone3")
    for y in range(16, 31, 5): s.h_(6, y, 27, "stone3")
    s.rect(6, 29, 27, 3, "amber2"); [s.set(x, 28, "amber3") for x in range(7, 33, 3)]; s.disc(42, 23, 5, 6, "ink1"); s.rect(37, 23, 11, 8, "ink1"); s.rect(35, 31, 15, 2, "wood5"); s.rect(6, 36, 3, 2, "wood2"); s.rect(45, 36, 3, 2, "wood2"); s.outline(.6); return s.shadow(27, 37, 24, 1.5)
def aviary():
    s = Spr(46, 62)
    s.poly([(4, 14), (23, 1), (42, 14)], "lav1"); s.line(4, 14, 23, 1, "lav3"); s.h_(4, 14, 39, "lav0"); s.rect(3, 50, 40, 6, "wood4"); s.h_(3, 50, 40, "wood5"); s.rect(6, 56, 3, 4, "wood2"); s.rect(37, 56, 3, 4, "wood2")
    for x in (4, 41): s.rect(x, 14, 2, 37, "amber1")
    for x in range(9, 40, 5): s.v_(x, 15, 35, "amber0")
    s.rect(15, 15, 16, 36, (0, 0, 0, 0)); s.v_(14, 15, 36, "amber2"); s.v_(31, 15, 36, "amber2"); s.h_(6, 27, 34, "wood5"); s.h_(6, 28, 34, "wood3"); s.h_(10, 40, 26, "wood5"); s.h_(10, 41, 26, "wood3"); s.outline(.6); return s.shadow(23, 60, 20, 1.4)
def perch():
    s = Spr(30, 40); s.rect(13, 6, 3, 30, "wood4"); s.v_(13, 6, 30, "wood5"); s.rect(2, 5, 26, 3, "wood5"); s.h_(2, 7, 26, "wood3"); s.rect(6, 18, 18, 2, "wood5"); s.disc(14.5, 36, 8, 2.4, "wood3"); s.rect(24, 8, 1, 5, "stone4"); s.disc(24.5, 15, 1.8, 1.8, "amber3"); s.outline(.6); return s.shadow(15, 37, 9, 1.3)
def toychest():
    s = Spr(34, 26); s.rect(2, 10, 30, 13, "wood4"); s.h_(2, 10, 30, "wood6"); s.v_(12, 11, 12, "wood3"); s.v_(22, 11, 12, "wood3"); s.disc(9, 8, 4, 4, "burg3"); s.set(8, 6, "burg4"); s.disc(24, 8, 3.4, 3.4, "water3"); s.rect(14, 4, 7, 6, "lav2"); s.rect(15, 2, 2, 3, "lav2"); s.rect(19, 2, 2, 3, "lav2"); s.set(16, 6, "ink0"); s.set(19, 6, "ink0"); s.rect(2, 9, 30, 2, "wood5"); s.outline(.6); return s.shadow(17, 23, 14, 1.4)
def groomstand():
    s = Spr(30, 32); s.rect(3, 13, 24, 3, "wood5"); s.rect(5, 16, 2, 13, "wood3"); s.rect(23, 16, 2, 13, "wood3"); s.rect(5, 23, 20, 2, "wood3"); s.rect(5, 9, 8, 4, "rose2"); [s.v_(x, 7, 2, "stone4") for x in range(5, 13, 2)]; s.rect(16, 5, 4, 8, "water3"); s.rect(17, 3, 2, 2, "cream3"); s.rect(8, 19, 13, 4, "cream3"); s.h_(8, 21, 13, "lav3"); s.outline(.6); return s.shadow(15, 29, 12, 1.3)
def bramble():
    s = Spr(52, 34); r = random.Random(3)
    for i in range(26):
        x, y = r.randint(3, 46), 31; a = r.uniform(-1.9, -1.2); px_, py = x, y
        for k in range(r.randint(8, 22)): px_ += math.cos(a)*1.2; py += math.sin(a)*1.2; a += r.uniform(-.1, .22)*(1 if x < 26 else -1); c = r.choice(["wood3", "green2", "wood2"]); s.rect(px_, py, 1, 2, c); (s.set(px_+1, py-1, "cream2") if k % 5 == 3 else None)
    for i in range(64): x, y = r.randint(4, 46), r.randint(8, 30); c = r.choice(["green2", "green3", "green1"]); s.rect(x, y, 3, 2, c); s.set(x, y, "green4")
    for i in range(12): x, y = r.randint(5, 44), r.randint(8, 28); s.rect(x, y, 2, 2, r.choice(["burg1", "burg2", "lav0"])); s.set(x, y, "burg4")
    s.outline(.6); return s.shadow(26, 31, 22, 1.6)
def box(o):
    s = Spr(32, 24); s.rect(4, 8, 24, 13, "wood5"); s.v_(4, 8, 13, "wood6"); s.v_(27, 8, 13, "wood3"); s.h_(4, 20, 24, "wood3"); s.rect(6, 6, 20, 5, "wood2"); s.rect(7, 7, 18, 4, "rose3"); s.h_(8, 7, 5, "rose4"); s.poly([(4, 8), (0, 12), (2, 13), (5, 11)], "wood6"); s.poly([(27, 8), (31, 12), (29, 13), (26, 11)], "wood4"); s.rect(12, 13, 9, 6, "cream4"); s.h_(13, 15, 7, "stone3"); s.h_(13, 17, 5, "stone3")
    if o: s.disc(11, 6, 3, 2, "#a2714d"); s.disc(20, 6, 3, 2, "#a2714d"); s.disc(15.5, 5, 4, 3, "#ac7b55"); s.set(14, 5, "ink0"); s.set(18, 5, "ink0"); s.h_(15, 7, 2, "rose2")
    s.outline(.6); return s.shadow(16, 21, 13, 1.3)
def famwall():
    s = Spr(116, 32)
    for i in range(4): x = i*29; s.rect(x+1, 1, 27, 28, "amber0"); s.frame(x+1, 1, 27, 28, "amber2"); s.h_(x+1, 28, 27, "wood1"); s.rect(x+4, 4, 21, 21, "cream3"); s.frame(x+4, 4, 21, 21, "cream1")
    return s.outline(.6)
def longclock(f):
    s = Spr(22, 58); s.rect(4, 14, 14, 40, "wood3"); s.v_(4, 14, 40, "wood5"); s.rect(2, 2, 18, 15, "wood4"); s.h_(2, 2, 18, "wood6"); s.poly([(2, 2), (11, -3), (19, 2)], "wood5"); s.disc(10.5, 9, 5.4, 5.4, "cream4"); s.line(10, 9, 10, 5, "ink0"); s.line(10, 9, 13, 10, "ink0"); s.rect(7, 20, 8, 24, "ink1"); x = 10+(-1, 0, 1, 0)[f]; s.line(10, 20, x, 36, "amber2"); s.disc(x+.5, 38, 2, 2, "amber3"); s.rect(2, 50, 18, 5, "wood4"); s.outline(.6); return s.shadow(11, 55, 9, 1.3)
def wallclocks():
    s = Spr(60, 30)
    for x, y, q, c in ((8, 9, 7, "wood5"), (27, 14, 9, "burg3"), (49, 9, 8, "green3"), (12, 24, 4, "amber2")): s.disc(x, y, q, q, c); s.disc(x, y, q-2, q-2, "cream4"); s.line(x, y, x, y-q+4, "ink0"); s.line(x, y, x+q-5, y+1, "ink0")
    return s.outline(.6)
def bellrack():
    s = Spr(50, 46); s.rect(3, 4, 3, 38, "wood3"); s.rect(44, 4, 3, 38, "wood3"); s.rect(1, 3, 48, 4, "wood5"); s.rect(3, 24, 44, 3, "wood5"); r = 0
    for i, (x, y, q) in enumerate(((11, 8, 5), (22, 8, 4), (32, 8, 3), (40, 8, 2), (13, 28, 3), (23, 28, 4), (35, 28, 5))): s.v_(x, y-1, 3, "stone4"); s.poly([(x-q//2, y+2), (x+q//2, y+2), (x+q, y+2+q*2), (x-q, y+2+q*2)], ("amber2", "amber3")[i % 2]); s.h_(x-q, y+2+q*2, q*2+1, "amber0"); s.set(x, y+4+q*2, "ink0")
    s.outline(.6); return s.shadow(25, 43, 21, 1.4)
def seedtable():
    s = Spr(62, 34); s.rect(3, 14, 56, 5, "wood5"); s.h_(3, 14, 56, "wood6"); [s.rect(x, 19, 3, 12, "wood3") for x in (5, 54)]; r = random.Random(2)
    for i in range(5): x = 5+i*11; furniture.pot(s, x, 9, 8, 6); [s.rect(x+r.randint(0, 5), r.randint(1, 8), 2, 3, r.choice(["green3", "green4", "green5"])) for _ in range(9)]; (s.rect(x+2, 1, 3, 3, ("rose3", "amber3", "lav3")[i % 3]) if i % 2 == 0 else None)
    s.outline(.6); return s.shadow(31, 31, 27, 1.4)
def bed(c):
    s = Spr(40, 52); s.rect(2, 2, 36, 12, "wood4"); s.h_(2, 2, 36, "wood6"); s.rect(3, 12, 34, 36, c+"2"); s.rect(3, 11, 34, 9, "cream3"); s.rect(8, 11, 24, 7, "cream4"); s.h_(8, 17, 24, "cream2"); s.rect(3, 20, 34, 3, c+"3"); [s.rect(x, y, 5, 5, c+"3") for x in (6, 18, 30) for y in (27, 38)]; s.rect(3, 45, 34, 4, "wood3"); s.outline(.6); return s.shadow(20, 50, 17, 1.3)
def stove(f):
    s = Spr(46, 50); s.rect(3, 14, 40, 32, "stone1"); s.h_(3, 14, 40, "stone3"); s.rect(1, 11, 44, 4, "stone2"); s.h_(1, 11, 44, "stone4"); s.rect(32, 0, 6, 11, "stone1"); s.v_(32, 0, 11, "stone3"); s.rect(8, 22, 20, 13, "ink0"); s.rect(9, 27, 18, 7, "burg2"); r = random.Random(f)
    for x in range(10, 27, 2): h = r.randint(2, 6); s.v_(x, 34-h, h, r.choice(["amber2", "amber3", "amber1"]))
    s.disc(13, 9, 6, 3, "burg3"); s.rect(8, 5, 11, 4, "burg3"); s.h_(7, 5, 13, "burg4"); s.rect(12, 3, 3, 2, "amber2"); s.rect(33, 22, 7, 8, "stone2"); s.set(36, 26, "amber2"); s.outline(.6); return s.shadow(23, 46, 20, 1.4)
def photoframe():
    s = Spr(26, 26); s.rect(1, 1, 24, 23, "wood4"); s.frame(1, 1, 24, 23, "wood6"); s.rect(4, 4, 18, 17, "cream3"); return s.outline(.6)
def waitbench():
    s = Spr(64, 28); s.rect(2, 2, 60, 9, "green3"); s.h_(2, 2, 60, "green4"); [s.v_(x, 3, 8, "green2") for x in range(12, 60, 10)]; s.rect(1, 11, 62, 6, "wood5"); s.h_(1, 11, 62, "wood6"); s.h_(1, 16, 62, "wood3"); [s.rect(x, 17, 3, 8, "wood3") for x in (4, 30, 57)]; s.outline(.6); return s.shadow(32, 25, 28, 1.5)
def opensign(o):
    s = Spr(24, 26); s.rect(11, 0, 2, 4, "wood3"); s.line(4, 9, 12, 3, "wood3"); s.line(19, 9, 12, 3, "wood3"); c = "green2" if o else "burg2"; s.rect(1, 9, 22, 14, c); s.frame(2, 10, 20, 12, "cream4")
    if o: s.disc(11.5, 17, 2.6, 2, "cream4"); [s.rect(x, y, 2, 2, "cream4") for x, y in ((7, 14), (10, 12), (13, 12), (16, 14))]
    else: s.disc(12, 16, 4, 4, "cream4"); s.disc(14, 14.6, 3.4, 3.4, c)
    return s.outline(.6)
def heatlamp():
    s = Spr(30, 56); s.rect(6, 6, 2, 46, "stone3"); s.v_(6, 6, 46, "stone5"); s.rect(6, 5, 14, 2, "stone3"); s.poly([(14, 7), (26, 7), (29, 16), (11, 16)], "burg3"); s.h_(14, 7, 12, "burg4"); s.rect(12, 16, 16, 2, "amber4"); s.rect(1, 50, 13, 3, "stone2"); s.outline(.6)
    for k in range(3, 18): [s.set(x, 16+k, (253, 214, 140, 60)) for x in range(12-k//4, 28+k//4) if s.get(x, 16+k)[3] == 0]
    return s
def lenslamp():
    s = Spr(28, 50); s.rect(5, 12, 2, 34, "stone3"); s.v_(5, 12, 34, "stone5"); s.line(6, 12, 16, 5, "stone3", 2); s.disc(19, 10, 7, 7, "green2"); s.disc(19, 10, 5, 5, "water5"); s.disc(17.5, 8.5, 2, 2, "cream4"); s.rect(1, 44, 11, 3, "stone2"); s.outline(.6); return s.shadow(7, 46, 7, 1.3)
def stairs():
    s = Spr(38, 60); s.rect(0, 0, 38, 60, "wood1"); 
    for k in range(8): y = 52-k*6; x = 3+k*2; s.rect(x, y, 32-k*2, 3, "wood6"); s.rect(x, y+3, 32-k*2, 4, "wood4"); s.v_(35, y, 7, "wood2")
    s.line(4, 40, 20, 4, "cream4", 2); [s.v_(4+k*4, 40-k*9, 12, "cream4") for k in range(4)]; s.frame(0, 0, 38, 60, "cream4"); s.frame(1, 1, 36, 58, "cream2"); return s.outline(.5)
def hatch():
    s = Spr(44, 30); s.rect(0, 0, 44, 28, "wood3"); s.rect(3, 3, 38, 22, "ink1"); [s.rect(5+k, 6+k*5, 34-k*2, 3, ("wood5", "wood4", "wood3", "wood2")[k]) for k in range(4)]; s.h_(0, 0, 44, "wood5"); s.v_(2, -1, 8, "cream4"); s.v_(41, -1, 8, "cream4"); return s.outline(.6)
def mybed():
    s = Spr(50, 62); s.rect(1, 1, 48, 16, "cream4"); s.h_(1, 1, 48, "stone5"); [s.v_(x, 3, 12, "cream2") for x in range(8, 48, 8)]; s.rect(3, 15, 44, 42, "lav2"); s.rect(3, 14, 44, 11, "cream3"); s.rect(6, 14, 17, 9, "cream4"); s.rect(27, 14, 17, 9, "cream4"); s.h_(6, 22, 17, "cream2"); s.h_(27, 22, 17, "cream2"); pal = ("rose3", "green4", "cream3", "water4", "amber3", "lav3")
    for j in range(5):
        for i in range(7): x, y = 4+i*6, 26+j*6; s.rect(x, y, 6, 6, pal[(i*2+j*3) % 6]); s.frame(x, y, 6, 6, mix(pal[(i*2+j*3) % 6], "wood3", .3)); s.set(x+2, y+2, "cream4")
    s.rect(1, 56, 48, 4, "cream3"); s.h_(1, 59, 48, "cream1"); s.outline(.6); return s.shadow(25, 60, 21, 1.4)
def wardrobe():
    s = Spr(42, 62); s.rect(1, 2, 40, 56, "green3"); s.rect(0, 0, 42, 4, "green4"); s.h_(0, 3, 42, "green1"); [s.frame(x, 8, 16, 44, "green2") or s.rect(x+3, 11, 10, 16, "water4") or s.line(x+4, 25, x+11, 13, "water5") for x in (4, 22)]; s.rect(18, 30, 2, 5, "amber3"); s.rect(22, 30, 2, 5, "amber3"); s.outline(.6); return s.shadow(21, 58, 18, 1.4)
def goods(k):
    s = Spr(56, 58); s.rect(0, 0, 56, 56, "cream3"); s.rect(2, 2, 52, 52, "cream1"); r = random.Random(k)
    for j in range(3):
        y = 5+j*17; s.rect(3, y, 50, 14, "#9a7a62"); x = 5
        while x < 48:
            t = r.randrange(4); c = r.choice(["burg3", "green3", "lav2", "amber2", "water3", "rose2"])
            if t == 0: s.rect(x, y+3, 9, 11, c); s.rect(x+2, y+6, 5, 5, "cream4"); s.set(x+4, y+8, "ink1"); s.h_(x, y+3, 9, mix(c, "cream4", .4)); x += 11
            elif t == 1: s.disc(x+3, y+10, 3.4, 3.4, c); s.set(x+2, y+8, "cream4"); x += 9
            elif t == 2: s.rect(x, y+8, 7, 6, "stone4"); s.rect(x, y+9, 7, 3, c); x += 9
            else: s.rect(x, y+6, 8, 8, c); s.h_(x, y+8, 8, "cream4"); s.h_(x, y+11, 8, "cream4"); x += 10
        s.rect(2, y+14, 52, 3, "cream4"); s.h_(2, y+16, 52, "cream1")
    s.outline(.6); return s.shadow(28, 55, 25, 1.4)
def till():
    s = Spr(80, 38); s.rect(2, 14, 76, 20, "rose2"); [s.v_(x, 16, 18, "rose1") for x in range(12, 76, 11)]; s.rect(0, 10, 80, 5, "cream4"); s.h_(0, 14, 80, "cream1"); s.rect(8, 2, 14, 9, "green2"); s.rect(10, 4, 10, 3, "cream4"); s.disc(35, 7, 4.4, 4, "water5"); [s.set(x, y, "wood4") for x, y in ((33, 7), (35, 8), (37, 7), (35, 6))]; s.h_(32, 3, 7, "wood5"); s.rect(50, 6, 18, 5, "amber2"); s.h_(50, 6, 18, "amber3"); s.outline(.6); return s.shadow(40, 34, 36, 1.5)
def petframe(k):
    s = Spr(26, 22); s.rect(0, 0, 26, 22, "cream4"); s.frame(0, 0, 26, 22, "wood4"); s.rect(3, 3, 20, 16, ("#bcd8b0", "#f0c8c0", "#c8c0e0")[k]); c = ("#7d4c3b", "cream4", "#e09a45")[k]; s.disc(13, 13, 5.4, 4.6, c); e = {0: 5, 1: 9, 2: 3}[k]; [s.rect(13+m*4-1, 12-e, 3, e, c) for m in (-1, 1)]; s.set(11, 12, "ink0"); s.set(15, 12, "ink0"); s.set(13, 14, "burg3"); return s.outline(.6)

def add_world(A):
    for k, c in (("a", "burg3"), ("b", "water3")): A.add("bowl_food" if k == "a" else "bowl_water", [bowl(c, 0, k == "b"), bowl(c, 1, k == "b")])
    for c in ("burg", "green", "lav", "water"): A.add("petbed_"+c, petbed(c))
    for n, f in (("examtable", examtable), ("medcab", medcab), ("washstand", washstand), ("clinicdesk", clinicdesk), ("hutch", hutch), ("aviary", aviary), ("perch", perch), ("toychest", toychest), ("groomstand", groomstand), ("bramble", bramble), ("famwall", famwall), ("wallclocks", wallclocks), ("bellrack", bellrack), ("seedtable", seedtable), ("photoframe", photoframe), ("waitbench", waitbench), ("heatlamp", heatlamp), ("lenslamp", lenslamp), ("stairs", stairs), ("hatch", hatch), ("mybed", mybed), ("wardrobe", wardrobe), ("till", till)): A.add(n, f())
    A.add("opensign", [opensign(0), opensign(1)]); [A.add(f"goods{k}", goods(k)) for k in range(3)]; [A.add(f"pic_pet{k}", petframe(k)) for k in range(3)]
    A.add("foundbox", [box(0), box(1)]); A.add("longclock", [longclock(f) for f in range(4)]); A.add("stove", [stove(f) for f in range(4)]); A.add("bed_green", bed("green")); A.add("bed_burg", bed("burg"))
def ic(): return Spr(16, 16)
def add_small(at):
    A = lambda n, s: at.add("i_"+n, s)
    s = ic(); s.poly([(1, 7), (4, 3), (11, 3), (14, 7), (8, 14), (7, 14)], "peach3"); [s.line(7.5, 13, x, 4, "peach1") for x in (3, 6, 9, 12)]; s.h_(5, 2, 6, "cream4"); s.rect(6, 13, 4, 2, "peach2"); A("scallop", s.outline())
    s = ic(); s.disc(9, 7, 5, 5, "cream3"); s.disc(9, 7, 3.4, 3.4, "wood5"); s.disc(9.5, 7, 2, 2, "cream4"); s.set(9, 7, "wood3"); s.poly([(4, 8), (9, 12), (2, 14)], "cream2"); A("moonsnail", s.outline())
    s = ic(); s.rect(5, 6, 6, 4, "wood6"); [s.disc(x, y, 2, 2, "wood6") for x, y in ((4, 5.5), (4, 10), (11, 5.5), (11, 10))]; s.h_(4, 9, 8, "wood5"); s.set(6, 7, "wood4"); s.set(9, 7, "wood4"); A("biscuit", s.outline())
    s = ic(); s.poly([(3, 6), (8, 3), (13, 6), (12, 12), (6, 13)], "water4"); s.poly([(5, 7), (8, 5), (10, 7), (7, 10)], "water5"); s.h_(6, 12, 5, "water3"); A("seaglass", s.outline())
    A = lambda n, s: at.add(n, s)
    s = ic(); s.poly([(3, 5), (12, 5), (14, 14), (1, 14)], "wood5"); s.rect(4, 2, 8, 4, "wood4"); s.h_(4, 4, 8, "burg3"); s.disc(7.5, 10, 2.4, 1.8, "wood2"); [s.rect(x, y, 1, 1, "wood2") for x, y in ((5, 7), (7, 6), (9, 7))]; A("i_feed", s.outline())
    s = ic(); s.rect(4, 5, 8, 10, "water4"); s.v_(4, 5, 10, "water5"); s.rect(5, 2, 6, 3, "wood5"); s.rect(5, 8, 6, 5, "cream4"); s.rect(7, 9, 2, 3, "burg3"); s.rect(6, 10, 4, 1, "burg3"); A("i_salve", s.outline())
    s = ic(); s.line(3, 14, 12, 3, "green4", 2); [s.line(5+i*2, 12-i*2, 2+i*2, 9-i*2, "green3", 2) or s.line(6+i*2, 11-i*2, 10+i*2, 12-i*2, "green3", 2) for i in range(3)]; s.disc(12, 3, 2, 2, "amber3"); A("i_leafy", s.outline())
    s = ic(); s.disc(7.5, 9, 5.5, 4.5, "wood5"); [s.set(x, y, "cream3") for x, y in ((5, 8), (8, 7), (10, 10), (6, 11), (9, 12), (7, 9))]; s.v_(7, 1, 4, "burg3"); s.set(6, 2, "burg3"); s.set(8, 2, "burg3"); A("i_seedcake", s.outline())
    s = ic(); s.disc(7.5, 8, 5.6, 5.6, "burg3"); s.line(3, 5, 12, 11, "cream3"); s.set(5, 5, "burg4"); s.set(6, 4, "burg4"); A("i_ball", s.outline())
    s = ic(); s.rect(2, 4, 12, 9, "lav2"); s.h_(2, 4, 12, "lav4"); s.h_(2, 7, 12, "cream3"); s.h_(2, 10, 12, "cream3"); [s.v_(x, 13, 2, "lav3") for x in range(2, 14, 2)]; A("i_blanket", s.outline())
    s = ic(); s.poly([(5, 4), (10, 4), (13, 12), (2, 12)], "amber2"); s.v_(5, 5, 7, "amber4"); s.rect(6, 1, 3, 3, "amber1"); s.disc(7.5, 13, 1.5, 1.5, "ink0"); A("i_petbell", s.outline())
    s = ic(); s.rect(1, 1, 14, 14, "wood4"); s.rect(3, 1, 11, 13, "cream3"); s.v_(2, 1, 14, "wood2"); s.disc(8.5, 9, 2.6, 2, "burg3"); [s.rect(x, y, 2, 2, "burg3") for x, y in ((5, 5), (8, 4), (11, 5))]; A("u_album", s.outline())
    s = ic(); s.rect(1, 4, 14, 10, "ink1"); s.rect(5, 2, 6, 3, "stone2"); s.disc(8, 9, 4, 4, "stone4"); s.disc(8, 9, 2.6, 2.6, "water2"); s.set(7, 8, "water5"); s.rect(12, 5, 2, 2, "amber3"); A("u_camera", s.outline())
    s = ic(); s.rect(1, 9, 9, 4, "wood5"); s.h_(1, 9, 9, "wood6"); s.rect(9, 10, 6, 2, "wood4"); [s.v_(x, 5, 4, "cream3") for x in range(2, 10, 2)]; A("i_brush", s.outline())
    s = Spr(9, 9); s.disc(4, 4, 3, 3, "#4d5a34"); [s.set(x, y, "#8d9a58") for x, y in ((3, 2), (5, 4))]; [s.set(x, y, "#3b4428") for x, y in ((0, 4), (8, 4), (4, 0), (4, 8), (1, 1), (7, 7), (7, 1), (1, 7))]; A("burr", s)
    s = Spr(24, 13); s.disc(6, 6, 3, 3, "lav2"); s.disc(5, 5, 1.6, 1.6, "lav4"); s.line(8, 9, 21, 9, "green3"); [s.line(11+i*4, 9, 13+i*4, 6, "green4") for i in range(3)]; s.disc(14, 4, 2, 2, "rose3"); s.set(14, 4, "amber3"); A("pressed", s)
    s = Spr(18, 18); s.disc(8.5, 8.5, 8, 8, "cream4"); s.disc(8.5, 8.5, 7, 7, "burg3"); s.disc(8.5, 10, 3, 2.4, "cream4"); [s.rect(x, y, 2, 2, "cream4") for x, y in ((4, 6), (7, 4), (10, 4), (12, 7))]; A("u_seal", s)
    s = Spr(18, 16); s.rect(1, 1, 16, 11, "cream4"); s.rect(6, 12, 4, 2, "cream4"); s.disc(6, 6, 1, 1, "ink0"); s.disc(9, 6, 1, 1, "ink0"); s.disc(12, 6, 1, 1, "ink0"); A("b_think", s.outline())
    s = ic(); s.disc(7.5, 8, 6, 6, "amber2"); s.disc(7.5, 8, 4.6, 4.6, "amber3"); s.disc(7.5, 9.4, 2, 1.6, "amber1"); [s.set(x, y, "amber1") for x, y in ((4, 7), (6, 5), (9, 5), (11, 7))]; s.h_(5, 3, 4, "amber4"); A("i_coin", s.outline())
    s = ic(); s.rect(3, 1, 10, 14, "cream4"); s.h_(3, 1, 10, "cream3"); [s.h_(5, y, 6, "stone3") for y in (5, 7, 9)]; s.disc(8, 12, 1.6, 1.4, "burg3"); s.rect(6, 0, 4, 2, "green3"); A("u_tasks", s.outline())
    s = ic(); s.poly([(1, 8), (8, 1), (15, 8)], "burg3"); s.rect(3, 8, 10, 7, "cream4"); s.rect(6, 10, 4, 5, "green3"); A("u_home", s.outline())
    s = ic(); s.rect(2, 2, 12, 12, "green3"); s.rect(6, 4, 4, 8, "cream4"); s.rect(4, 6, 8, 4, "cream4"); s.h_(2, 2, 12, "green4"); A("u_clinic", s.outline())
    s = ic(); s.rect(4, 3, 8, 12, "cream4"); s.rect(5, 1, 6, 2, "wood5"); s.rect(4, 6, 8, 5, "lav2"); s.rect(7, 7, 2, 3, "cream4"); s.rect(6, 8, 4, 1, "cream4"); A("i_bottle", s.outline())
    s = ic(); s.disc(7.5, 8, 6, 6, "cream4"); s.disc(7.5, 8, 2.6, 2.6, "cream2"); [s.v_(x, 3, 10, "cream3") for x in (3, 11)]; A("i_wrap", s.outline())
    s = ic(); s.line(4, 2, 4, 9, "stone3"); s.line(11, 2, 11, 9, "stone3"); s.line(4, 9, 8, 12, "green2", 2); s.line(11, 9, 8, 12, "green2", 2); s.disc(11, 13, 2, 2, "stone5"); s.v_(8, 12, 2, "green2"); A("i_scope", s.outline())
    s = ic(); s.rect(3, 6, 10, 8, "water4"); s.h_(3, 6, 10, "cream4"); s.rect(4, 8, 8, 2, "water5"); [s.v_(x, 1, 4, "stone5") for x in (5, 8, 11)]; A("i_bath", s.outline())
    s = ic(); s.rect(2, 11, 12, 3, "burg3"); s.disc(7.5, 8, 5, 3.4, "wood5"); [s.set(x, y, "amber1") for x, y in ((5, 7), (8, 6), (10, 8))]; A("i_diet", s.outline())
    s = ic(); s.rect(1, 6, 9, 3, "stone4"); s.rect(10, 4, 5, 7, "green3"); s.rect(1, 9, 9, 2, "stone3"); [s.v_(x, 9, 3, "stone5") for x in range(1, 10, 2)]; A("i_comb", s.outline())
    s = ic(); s.disc(7.5, 9, 6, 4.6, "cream4"); s.disc(7.5, 6, 4.4, 3.4, "cream3"); s.h_(4, 9, 7, "lav3"); s.rect(3, 13, 9, 2, "burg3"); A("i_rest", s.outline())
