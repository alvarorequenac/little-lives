"""Clover Bay: every room, every stretch of ground, what stands where, and the picture on the title page."""
from px import *
import coast
from PIL import ImageDraw, ImageFilter

# ------------------------------------------------------------------ rooms
# paper: two stripes and the little motif; panel: the boards below the rail; floor: kind and its two colours
THEMES = {
 "clinic":       dict(paper=("#c4dfcd", "#d3e8d8", "#a4cbb2"), motif="paw", panel=("#f7efdf", "#e6d8bf"), floor=("tile", "#f3e9d6", "#b9d3c1")),
 "shelter":      dict(paper=("#e9c9a4", "#f0d5b4", "#d3a67c"), motif="board", panel=("#a8625a", "#8b4c48"), floor=("plank", "#d9b48c", "#c79f76")),
 "shop":         dict(paper=("#f0c6c6", "#f6d8d5", "#e09aa2"), motif="dot", panel=("#fbf3e6", "#ead9c4"), floor=("tile", "#f8ecdc", "#e8b9b6")),
 "loft":         dict(paper=("#cfc3e6", "#dbd1ee", "#ad9bd2"), motif="sprig", panel=("#fbf4e8", "#e4d8ce"), floor=("plank", "#caa07c", "#b98d6b")),
 "loft_rose":    dict(paper=("#f2cfc8", "#f7ddd6", "#dc9a98"), motif="sprig", panel=("#fbf4e8", "#ecd9cc"), floor=("plank", "#d2a884", "#c09370")),
 "loft_sea":     dict(paper=("#b9dbe2", "#c9e6ea", "#86b9c8"), motif="wave", panel=("#fbf6ec", "#dfe3de"), floor=("plank", "#dcc09a", "#ccab84")),
 "loft_night":   dict(paper=("#3c4576", "#454f84", "#e8cf8c"), motif="star", panel=("#8d86b4", "#746d9c"), floor=("plank", "#a57f70", "#94705f")),
 "home_hester":  dict(paper=("#4a5a86", "#526392", "#c9a35c"), motif="star", panel=("#d8cdbd", "#bfb19f"), floor=("herring", "#a8785a", "#936548")),
 "home_ada":     dict(paper=("#f0d694", "#f6e2ac", "#d9a850"), motif="dot", panel=("#8fb8c4", "#74a0ae"), floor=("plank", "#d3a87c", "#c2946a")),
 "home_linus":   dict(paper=("#c3d8a8", "#d0e2b8", "#7fa868"), motif="leaf", panel=("#c98f6a", "#b27a58"), floor=("tile", "#d99a78", "#c98564")),
 "home_ottoline":dict(paper=("#d9c6ea", "#e4d5f0", "#a98acb"), motif="note", panel=("#fbf2ec", "#e3d2dc"), floor=("herring", "#c99a78", "#b58564")),
 "home_sol":     dict(paper=("#f3dcc0", "#f8e6d0", "#d98a5c"), motif="wheat", panel=("#e8ecea", "#c9d2d0"), floor=("tile", "#f2e6d4", "#d08a68")),
}
def motif(s, x, y, k, c):
    if k == "paw": s.rect(x, y+2, 3, 2, c); [s.set(x+a, y+b, c) for a, b in ((-1, 1), (0, 0), (2, 0), (3, 1))]
    if k == "dot": s.rect(x, y, 2, 2, c)
    if k == "sprig": s.v_(x+1, y, 5, "green4"); s.rect(x, y, 3, 2, c); s.set(x+2, y+3, "green4"); s.set(x, y+2, "green4")
    if k == "wave": [s.set(x+a, y+b, c) for a, b in ((0, 1), (1, 0), (2, 0), (3, 1), (4, 1), (5, 0))]
    if k == "star": s.set(x+1, y, c); s.h_(x, y+1, 3, c); s.set(x+1, y+2, c)
    if k == "leaf": s.line(x, y+4, x+4, y, c); s.set(x+1, y+1, c); s.set(x+3, y+3, c); s.set(x+4, y+2, c); s.set(x+2, y, c)
    if k == "note": s.v_(x+2, y, 4, c); s.rect(x, y+3, 2, 2, c); s.set(x+3, y, c)
    if k == "wheat": s.v_(x+1, y, 6, c); [s.set(x+a, y+b, c) for a, b in ((0, 0), (2, 1), (0, 2), (2, 3))]
def room(w, h, theme, wallh=64, door=None):
    t = THEMES[theme]; s = Spr(w, h, "ink0"); r = random.Random(3); a, b, m = [C(q) for q in t["paper"]]; p, q = [C(k) for k in t["panel"]]; kind, f0, f1 = t["floor"]; f0, f1 = C(f0), C(f1); y0 = wallh-20
    if t["motif"] == "board":
        for x in range(8, w-8): s.v_(x, 0, y0, dark(a, .2) if (x-8) % 14 == 0 else b if (x-8) % 14 == 1 else a)
        for i in range(w//5): x, y = r.randint(9, w-14), r.randint(6, y0-4); s.h_(x, y, r.randint(2, 6), mix(a, m, .5))
        for x in range(8, w-8, 98): s.rect(x, 0, 6, y0, "#9a6a4c"); s.v_(x, 0, y0, "#bd8a66"); s.line(x+6, 22, x+22, 4, "#9a6a4c", 3)
    else:
        for x in range(8, w-8): s.v_(x, 0, y0, a if ((x-8)//12) % 2 else b)
        for j, y in enumerate(range(8, y0-5, 11)):
            for x in range(12+(12 if j % 2 else 0), w-14, 24): motif(s, x, y, t["motif"], m)
    s.rect(8, 0, w-16, 3, "cream4"); s.h_(8, 3, w-16, "cream2"); s.h_(8, 4, w-16, dark(a, .18))
    s.rect(8, y0, w-16, 20, p); s.rect(8, y0-1, w-16, 3, mix(p, "cream4", .6)); s.h_(8, y0+2, w-16, dark(q, .12))      # rail and boards
    for x in range(14, w-10, 9): s.v_(x, y0+3, 14, q); s.v_(x+1, y0+3, 14, mix(p, "cream4", .5))
    s.rect(8, wallh-4, w-16, 4, mix(p, "cream4", .3)); s.h_(8, wallh-1, w-16, dark(q, .35))
    H = h-8
    for y in range(wallh, H):
        for x in range(8, w-8):
            if kind == "tile": g = (x-8)//16+(y-wallh)//16; c = f0 if g % 2 else f1; e = (x-8) % 16 == 0 or (y-wallh) % 16 == 0; c = dark(c, .1) if e else mix(c, "cream4", .25) if (y-wallh) % 16 == 1 else c
            elif kind == "herring": u, v = (x-8)//2+(y-wallh), (x-8)//2-(y-wallh); z = ((x-8)//24) % 2; k = (u if z else v); c = f0 if (k//6) % 2 else f1; c = dark(c, .14) if k % 6 == 0 else c
            else: k = (y-wallh)//10; o = (x+k*37) % 74; c = mix(f0, f1, random.Random(k*7+(x+k*37)//74).random()); c = dark(c, .2) if (y-wallh) % 10 == 9 or o == 0 else mix(c, "cream4", .22) if (y-wallh) % 10 == 0 else c
            s.set(x, y, c)
    for i in range(w*h//240): x, y = r.randint(9, w-14), r.randint(wallh, H-2); s.h_(x, y, r.randint(1, 4) if kind == "plank" else 1, dark(s.get(x, y), .09))
    for k in range(7):
        for x in range(8, w-8): s.set(x, wallh+k, dark(s.get(x, wallh+k), .24-k*.032))
    for x in (0, w-8): s.rect(x, 0, 8, h, "cream3"); s.v_(x, 0, h, "cream1"); s.v_(x+7, 0, h, "cream1"); s.v_(x+3, 0, h, "cream4")
    s.rect(0, H, w, 8, "cream3"); s.h_(0, H, w, "cream4"); s.h_(0, H+1, w, "cream2"); s.h_(0, h-1, w, "cream1")
    if door: s.rect(door-16, H, 32, 8, f0); s.rect(door-15, H-12, 30, 14, "green2"); s.frame(door-14, H-11, 28, 12, "green4"); [s.rect(door+k*8-1, H-7+(k % 2), 3, 3, "cream3") for k in (-1, 0, 1)]; s.rect(door-20, H-3, 4, 11, "cream4"); s.rect(door+16, H-3, 4, 11, "cream4")
    return s
ROOMS = [("clinic", 400, 248, 200), ("shelter", 400, 248, 200), ("shop", 288, 208, 144)]+[(k, 304, 208, 152) for k in ("loft", "loft_rose", "loft_sea", "loft_night")]+[("home_"+k, 256, 192, 128) for k in ("hester", "ada", "linus", "ottoline", "sol")]

# ------------------------------------------------------------------ furniture that belongs to these rooms only
def window(w=44, h=42):
    s = Spr(w, h); s.rect(0, 0, w, h, "cream4"); s.frame(0, 0, w, h, "cream2"); s.a[4:4+h-11, 4:4+w-8] = 0; s.rect(w//2-1, 4, 2, h-11, "cream4"); s.rect(4, 4+(h-11)//2-1, w-8, 2, "cream4"); s.frame(3, 3, w-6, h-9, "cream1"); s.rect(0, h-6, w, 4, "cream3"); s.h_(0, h-2, w, "cream1")
    for x in range(0, w):
        d = 7+(1 if (x//5) % 2 else 0)
        for y in range(1, 1+d): s.set(x, y, ("rose3", "cream4", "rose4")[(x//2+y//2) % 3])
        s.set(x, 1+d, "rose2") if x % 5 == 2 else None
    s.h_(0, 0, w, "wood4"); return s
def pendant():
    s = Spr(20, 26); s.v_(10, 0, 9, "stone2"); s.rect(8, 8, 5, 2, "amber2"); s.poly([(6, 10), (14, 10), (19, 17), (1, 17)], "cream4"); s.h_(6, 10, 9, "stone5"); s.h_(1, 17, 18, "cream2"); s.rect(6, 18, 8, 3, "amber4"); s.h_(8, 21, 4, "amber3"); return s
def add_world(A):
    A.add("window", window()); A.add("hanglamp", pendant())

# ------------------------------------------------------------------ ground
def lines(d, pts, w): d.line(pts, 255, w, joint="curve"); [d.ellipse((x-w/2, y-w/2, x+w/2, y+w/2), 255) for x, y in pts]
TW, TH = 1040, 704
def t_brick(d): d.rounded_rectangle((-30, 248, 1070, 292), 10, 255); d.ellipse((410, 300, 650, 452), 255); d.rectangle((510, 280, 552, 496), fill=255); d.rounded_rectangle((60, 486, 980, 522), 10, 255)
def t_dirt(d): lines(d, [(70, 270), (56, 380), (72, 504)], 17); lines(d, [(960, 270), (984, 390), (958, 504)], 17); lines(d, [(420, 510), (408, 570), (440, 620), (560, 640), (640, 600), (646, 510)], 13); d.rounded_rectangle((296, 176, 410, 246), 18, 255); lines(d, [(338, 210), (338, 262)], 20)
def t_water(d): d.ellipse((120, 566, 330, 664), 255)
WW, WH = 720, 464
def w_dirt(d): lines(d, [(740, 248), (640, 240), (560, 226), (500, 238), (390, 238), (320, 250), (210, 250)], 20); d.ellipse((120, 178, 296, 322), 255); lines(d, [(190, 310), (160, 360), (172, 400)], 14); lines(d, [(560, 226), (548, 160), (572, 110)], 12); lines(d, [(560, 230), (580, 320), (540, 376)], 12)
def w_water(d): lines(d, [(470, -10), (452, 60), (430, 140), (442, 238), (424, 320), (440, 400), (420, 480)], 34)
def w_plankh(d): d.rectangle((402, 224, 480, 252), fill=255)
def w_open(d): lines(d, [(740, 248), (640, 240), (560, 226), (500, 238), (390, 238), (320, 250), (210, 250)], 62); d.ellipse((84, 146, 330, 350), 255); lines(d, [(190, 310), (160, 360), (172, 412)], 74); lines(d, [(560, 226), (548, 160), (572, 110)], 56); d.ellipse((500, 74, 640, 150), 255); lines(d, [(560, 230), (580, 320), (540, 376)], 56); d.ellipse((486, 336, 612, 416), 255)
SW, SH = 760, 400
def s_brick(d): d.rounded_rectangle((-30, 70, 556, 104), 10, 255)
def s_sand(d): d.polygon([(-20, 150), (520, 150), (560, 186), (680, 190), (700, 150), (790, 140), (790, 330), (-20, 330)], 255)
def s_water(d): d.polygon([(-40, 296), (160, 290), (330, 296), (520, 288), (700, 296), (820, 288), (820, 460), (-40, 460)], 255)
def s_plank(d): d.rectangle((300, 100, 332, 384), fill=255)
MAPS = {"town": (TW, TH, dict(brick=t_brick, dirt=t_dirt, water=t_water), 5), "woods": (WW, WH, dict(dirt=w_dirt, water=w_water, plankh=w_plankh), 8), "shore": (SW, SH, dict(brick=s_brick, sand=s_sand, water=s_water, plank=s_plank), 11)}
def ground(k, season): w, h, d, seed = MAPS[k]; return coast.ground(w, h, season, d, seed, 0 if k == "shore" else 1)
def cover(w, h, *fs):
    im = Image.new("L", (w, h), 0); d = ImageDraw.Draw(im); [f(d) for f in fs]; return np.asarray(im) > 127
def grid(w, h, f): return ["".join("1" if f(i*8+4, j*8+4) else "0" for i in range(w//8)) for j in range(h//8)]

def O(s, x, y, solid=None, **k):
    """x = centre, y = ground line. solid = (width, depth) measured up from the ground line."""
    d = dict(s=s, x=x, y=y)
    if solid: d["b"] = [x-solid[0]//2, y-solid[1]-2, solid[0], solid[1]]
    d.update(k); return d
HOUSE = dict(clinic=("clinic", 428, 242), shelter=("shelter", 64, 242), shop=("shop", 764, 242), hester=("home_h", 930, 242), ada=("home_a", 84, 480), linus=("home_l", 250, 480), ottoline=("home_o", 690, 480), sol=("home_s", 840, 480))
def layouts(size, lights, water):
    M = {}
    def B(name, x, base, depth=0):
        w, h = size[name+"_1"][2:4]; return dict(s=name+"_*", x=x+w//2, y=base, b=[x+4, base-(depth or h-34)-2, w-8, depth or h-34], win=[[a, b-h] for a, b in lights[name]])
    def door(name, x, base, to, tx, ty): return dict(x=x+coast.DOORX[name]-11, y=base-6, w=22, h=8, to=to, tx=tx, ty=ty)
    def scatter(v, w, h, seed, n, ok, kinds, far=None):
        r = random.Random(seed)
        for _ in range(n):
            x, y = r.randint(16, w-16), r.randint(30, h-8)
            if ok(x, y) and all(abs(x-o["x"]) > 14 or abs(y-o["y"]) > 9 for o in v): v.append(O("plant_"+r.choice(kinds), x, y, None, sway=1))
    # ---- town
    hard = cover(TW, TH, t_brick, t_dirt, t_water); v = [B(*HOUSE[k]) for k in HOUSE]
    v += [O("lamp_*", x, y, (6, 4), lamp=1) for x, y in ((30, 306), (232, 306), (404, 306), (700, 246), (886, 306), (470, 446), (592, 446), (216, 536), (424, 536), (636, 536), (836, 536))]
    v += [O("dogstatue_*", 530, 400, (62, 18), id="statue"), O("board", 446, 332, (38, 6), id="board"), O("fingerpost", 616, 330, (6, 4), id="lanepost"), O("postbox", 676, 248, (12, 6), id="postbox"), O("busstop", 730, 248, (6, 4), id="busstop"), O("bench_*", 452, 392, (40, 8), id="bench"), O("bench_*", 610, 392, (40, 8), id="bench"), O("bench_*", 372, 634, (40, 8), id="bench"), O("bench_*", 700, 622, (40, 8), id="bench")]
    v += [O("picket", x, 241, (32, 4)) for x in (270, 302, 378, 410)]+[O("picket", x, 178, (32, 4)) for x in (270, 302, 334, 366, 398)]+[O("gate", 340, 241)]
    v += [O("bowl_food", 270, 206, None, id="bowl", bowl="food"), O("bowl_water", 287, 206, None, id="bowl", bowl="water")]
    v += [O("hedge_*", x, 318, (32, 14), **({"id": "hidehedge"} if x == 764 else {})) for x in (700, 732, 764)]+[O("hedge_*", x, 318, (32, 14)) for x in (300, 332, 264)]
    v += [O(k+"_*", x, y, (10, 6), sway=1) for k, x, y in (("apple", 140, 350), ("birch", 188, 388), ("birch", 350, 372), ("apple", 690, 372), ("apple", 760, 372), ("birch", 830, 356), ("umbrella", 910, 384), ("apple", 1010, 340), ("umbrella", 24, 420), ("birch", 420, 470), ("birch", 650, 470),
        ("apple", 740, 580), ("apple", 800, 570), ("apple", 860, 584), ("apple", 770, 640), ("apple", 832, 646), ("apple", 894, 636), ("umbrella", 560, 590), ("birch", 356, 566), ("umbrella", 84, 650), ("birch", 480, 672), ("birch", 1000, 560), ("umbrella", 700, 196), ("birch", 690, 170), ("birch", 744, 166), ("birch", 412, 172))]
    r = random.Random(23)
    for x in range(4, TW, 31): v += [O(r.choice(["pine_*", "pine_*", "birch_*", "umbrella_*"]), x+r.randint(-7, 7)+i*11, y+r.randint(-3, 3), None) for i, y in enumerate((62, 92, 122))]
    for x in range(4, TW, 34): v.append(O(r.choice(["pine_*", "birch_*", "umbrella_*"]), x+r.randint(-7, 7), 706+r.randint(-3, 3), None))
    for y in range(320, 690, 44): v += [O(r.choice(["pine_*", "birch_*"]), x+r.randint(-3, 3), y+r.randint(-8, 8), None) for x in (8, 1034)]
    v += [O(k+"_*", x, y, (24, 8)) for k, x, y in (("rosebush", 48, 250), ("bluebush", 420, 262), ("goldbush", 742, 206), ("rosebush", 928, 256), ("bluebush", 76, 484), ("rosebush", 208, 484), ("goldbush", 404, 484), ("bluebush", 680, 484), ("rosebush", 814, 484), ("goldbush", 976, 484), ("rosebush", 430, 366), ("bluebush", 634, 366), ("goldbush", 660, 640), ("rosebush", 930, 590))]
    v += [O("plant_"+("lavender", "foxglove", "flowers")[(i+j) % 3], 480+i*13, 560+j*12, None, sway=1) for i in range(5) for j in range(3)]+[O("plant_reeds", x, y, None, sway=1) for x, y in ((122, 604), (130, 596), (322, 634), (314, 642), (150, 648), (252, 574))]+[O("lily", x, y, None, flat=1) for x, y in ((180, 620), (210, 636), (270, 606))]
    scatter(v, TW, TH, 41, 520, lambda x, y: y > 306 and not hard[max(0, y-9):y+5, max(0, x-9):x+9].any() and not any("b" in o and o["b"][0]-6 < x < o["b"][0]+o["b"][2]+6 and o["b"][1]-4 < y < o["b"][1]+o["b"][3]+12 for o in v[:60]), ["grass", "daisy", "flowers", "grass"])
    lawn = cover(TW, TH, t_water)
    def bad(x, y):
        if lawn[max(0, y-4):y+4, max(0, x-4):x+4].mean() > .3: return True
        if 246 < y < 296: return False
        if y < 246: return not (252 < x < 428 and y > 180)
        return x < 22 or x > 1020 or y > 688
    D = [dict(x=0, y=244, w=14, h=54, side="left", to="woods", tx=686, ty=246), dict(x=1026, y=244, w=14, h=54, side="right", to="shore", tx=34, ty=90), door(*HOUSE["clinic"], "clinic", 200, 222), door(*HOUSE["shelter"], "shelter", 200, 222), door(*HOUSE["shop"], "shop", 144, 182)]+[door(*HOUSE[k], "home_"+k, 128, 168) for k in ("hester", "ada", "linus", "ottoline", "sol")]
    M["town"] = dict(w=TW, h=TH, bg="town_*", outdoor=1, objs=v, doors=D, at=dict(start=[728, 272]), grid=grid(TW, TH, bad), ponds=[[225, 615, 78, 30]], birds=[[480, 320], [590, 440], [140, 520], [860, 270], [600, 620], [300, 330]], flutter=[[500, 570], [530, 580], [800, 600], [100, 380], [900, 420], [320, 220]],
        smoke=[[464, 112], [612, 112], [862, 380], [938, 380]], sea=1, spots=dict(pet=dict(food=[270, 208], water=[287, 208], bed=[[404, 214]], roam=[262, 190, 150, 40], perch=[[302, 241.4, 15], [378, 241.4, 15], [270, 178.4, 15], [398, 178.4, 15]], hide=[[416, 196]], play=[[340, 212]])))
    # ---- woods
    op, wet = cover(WW, WH, w_open), cover(WW, WH, w_water) & ~cover(WW, WH, w_plankh); soft = cover(WW, WH, w_dirt); v = [O("tent", 134, 206, (56, 14), id="tent"), O("campfire", 214, 240, (24, 8), anim=6, fire=1, id="campfire"), O("stump", 176, 266, (18, 6), id="stump"), O("stump", 252, 268, (18, 6), id="stump"), O("fingerpost", 604, 216, (6, 4), id="lanepost"), O("barrel", 176, 196, (16, 7)), O("bench_*", 560, 384, (40, 8), id="bench")]
    r = random.Random(77)
    for y in range(24, WH+44, 19):
        for x in range(-4, WW+20, 27):
            X, Y = x+r.randint(-8, 8)+(13 if (y//19) % 2 else 0), y+r.randint(-5, 5); a, b = max(0, min(WH-1, Y-3)), max(0, min(WW-1, X))
            if op[max(0, a-6):a+7, max(0, b-9):b+10].any() or wet[max(0, a-8):a+6, max(0, b-10):b+11].any(): continue
            v.append(O(r.choice(["pine_*", "pine_*", "birch_*", "pine_*", "apple_*" if 80 < Y < 420 else "pine_*"]), X, Y, (10, 6), **({"sway": 1} if r.random() < .4 else {})))
    v += [O("plant_foxglove", x, y, None, sway=1) for x, y in ((520, 96), (536, 88), (606, 96), (620, 104), (594, 86), (512, 116))]+[O("shroom", x, y, None, glow=1) for x, y in ((506, 356), (518, 364), (598, 356), (112, 300), (100, 290), (630, 118))]+[O("plant_reeds", x, y, None, sway=1) for x, y in ((410, 196), (466, 190), (404, 290), (460, 300), (414, 350))]
    scatter(v, WW, WH, 9, 420, lambda x, y: op[y, x] and not soft[max(0, y-6):y+3, max(0, x-6):x+6].any() and not wet[max(0, y-10):y+4, max(0, x-9):x+9].any(), ["grass", "grass", "foxglove", "flowers"])
    M["woods"] = dict(w=WW, h=WH, bg="woods_*", outdoor=1, wood=1, objs=v, at=dict(start=[686, 246]), doors=[dict(x=706, y=218, w=14, h=58, side="right", to="town", tx=36, ty=272)], grid=grid(WW, WH, lambda x, y: not op[y, x] or wet[max(0, y-4):y+4, max(0, x-4):x+4].mean() > .3), ponds=[], birds=[[560, 120], [250, 300], [550, 380], [300, 220]], flutter=[[570, 104], [540, 366], [120, 260]], smoke=[], spots=dict(pet=dict(food=None, water=None, bed=[[252, 268, 14]], roam=[130, 200, 150, 100], perch=[], hide=[[120, 280]], play=[[220, 290]])))
    # ---- shore
    sea = cover(SW, SH, s_water) & ~cover(SW, SH, s_plank); v = [B("lighthouse", 567, 176, 16)]; v[0]["id"] = "lighthouse"
    v += [O(f"beachhut{i}", 126+i*52, 166, (38, 22)) for i in range(3)]+[O("lobsterpots", 470, 232, (42, 14), id="pots"), O("rowboat", 372, 352, None, id="rowboat", ib=[333, 336, 4, 20]), O("bench_*", 420, 134, (40, 8), id="bench"), O("fingerpost", 60, 122, (6, 4), id="lanepost"), O("barrel", 510, 208, (16, 7)), O("lamp_*", 280, 126, (6, 4), lamp=1), O("lamp_*", 540, 126, (6, 4), lamp=1), O("lamp_*", 40, 66, (6, 4), lamp=1)]
    v += [O("surf", 48+i*96, 302, None, flat=1, anim=2.2) for i in range(8)]; r = random.Random(5)
    for x in range(2, SW, 33): v += [O(r.choice(["umbrella_*", "umbrella_*", "pine_*"]), x+r.randint(-7, 7)+i*12, y+r.randint(-3, 3), None) for i, y in enumerate((28, 58))]
    v += [O("umbrella_*", 690, 134, (10, 6)), O("umbrella_*", 734, 168, (10, 6)), O("umbrella_*", 30, 150, (10, 6))]+[O("bluebush_*", x, 124, (24, 8)) for x in (96, 360, 470)]
    v += [O("plant_dune", x, y, None, sway=1) for x, y in ((20, 164), (84, 158), (92, 166), (270, 160), (344, 158), (400, 162), (452, 160), (520, 172), (548, 196), (660, 200), (640, 204), (716, 166), (740, 210), (24, 230), (740, 262), (700, 176), (506, 156))]
    scatter(v, SW, SH, 3, 160, lambda x, y: 112 < y < 146 and not 296 < x < 336 and not 560 < x < 640, ["grass", "daisy", "dune"])
    M["shore"] = dict(w=SW, h=SH, bg="shore_*", outdoor=1, objs=v, at=dict(start=[40, 90]), doors=[dict(x=0, y=62, w=14, h=48, side="left", to="town", tx=1000, ty=272)], grid=grid(SW, SH, lambda x, y: y < 66 or x > 744 or sea[max(0, y-4):y+4, max(0, x-4):x+4].mean() > .3 or y > 380), ponds=[], birds=[[200, 230], [420, 260], [620, 240], [330, 200]], gulls=1, flutter=[[470, 120], [100, 118]], smoke=[], sea=1,
        spots=dict(pet=dict(food=None, water=None, bed=[[640, 214, 0]], roam=[150, 190, 300, 80], perch=[], hide=[[700, 206]], play=[[240, 230]])))
    # ---- indoors
    def win(x): return dict(s="window", x=x, y=48, wall=1, window=1)
    def wall(s, x, y, **k): return dict(s=s, x=x, y=y, wall=1, **k)
    def out(name): d = next(d for d in D if d["to"] == name); return d["x"]+d["w"]//2, d["y"]+24
    def bowls(x, y, sp=None): return [O("bowl_food", x, y, None, id="bowl", bowl="food", sp=sp), O("bowl_water", x+17, y, None, id="bowl", bowl="water", sp=sp)]
    def exit_(x, h, name): return dict(x=x-14, y=h-8, w=28, h=8, to="town", tx=out(name)[0], ty=out(name)[1])
    beds = [[348, 110], [348, 146], [348, 182], [348, 218]]
    M["clinic"] = dict(w=400, h=248, bg="clinic", wallh=64, table=[216, 142.5], objs=[win(100), win(362), wall("stairs", 37, 64), wall("famwall", 224, 40, id="famwall", ib=[168, 62, 112, 8]), wall("opensign", 67, 50, id="opensign", ib=[58, 62, 18, 8]), O("clinicdesk", 100, 124, (56, 16), id="clinicdesk"), O("medcab", 145, 72, (38, 12), id="medshelf"), O("washstand", 308, 74, (42, 12), id="washstand"), O("examtable", 216, 142, (54, 16), id="examtable"), O("waitbench", 47, 182, (60, 12)), O("fern", 18, 144, (10, 5)), O("ficus", 384, 82, (10, 6))]+[O("petbed_"+c, b[0], b[1]+4, None, flat=1) for c, b in zip(("green", "burg", "water", "lav"), beds)]+bowls(310, 132)+bowls(310, 204), lamps=[[100, 78], [216, 78], [330, 92]],
        seats=[[28, 182, 46, 194], [64, 182, 82, 194], [28, 226, 46, 238], [64, 226, 82, 238]], doors=[exit_(200, 248, "clinic"), dict(x=22, y=64, w=30, h=8, up=1, to="loft", tx=152, ty=182)], spots=dict(pet=dict(food=[310, 132], water=[327, 132], bed=beds, roam=[240, 160, 90, 60], perch=[], hide=[[376, 236]], play=[[270, 190]])))
    M["shelter"] = dict(w=400, h=248, bg="shelter", wallh=64, objs=[win(110), win(290), wall("chalkboard", 200, 40, id="names", ib=[184, 62, 34, 8]), O("desk", 200, 92, (50, 16), id="ledger"), O("cattree", 34, 112, (22, 8)), O("petbed_burg", 72, 98, None, flat=1), O("hutch", 44, 214, (50, 12)), O("petbed_green", 92, 226, None, flat=1), O("aviary", 364, 104, (40, 8)), O("perch", 318, 106, (10, 6)), O("petbed_water", 352, 216, None, flat=1), O("toychest", 148, 84, (30, 10), id="toychest"), O("groomstand", 252, 84, (26, 8), id="groomstand"), O("rug_moss", 200, 172, None, flat=1), O("monstera", 382, 150, (12, 6)), O("coatrack", 236, 240, (8, 4))]+bowls(60, 134, "cat")+bowls(306, 220, "dog")+bowls(28, 176, "rabbit")+bowls(336, 134, "bird"), lamps=[[80, 70], [200, 110], [320, 70]],
        doors=[exit_(200, 248, "shelter")], spots=dict(pet=dict(roam=[70, 130, 260, 80], play=[[200, 166], [160, 180], [240, 176]], dens=dict(cat=dict(food=[60, 136], water=[77, 136], bed=[[72, 96]], perch=[[32, 112.4, 36], [41, 112.4, 21]], hide=[[20, 126]]), dog=dict(food=[306, 222], water=[323, 222], bed=[[352, 214]], perch=[], hide=[]), rabbit=dict(food=[28, 178], water=[45, 178], bed=[[92, 224]], perch=[], hide=[[78, 212]]), bird=dict(food=[336, 136], water=[353, 136], bed=[[364, 104.4]], perch=[[364, 104.4, 21], [364, 104.4, 34], [318, 106.4, 33], [312, 106.4, 20]], hide=[])))))
    M["shop"] = dict(w=288, h=208, bg="shop", wallh=64, objs=[O("goods0", 46, 76, (52, 14), id="goods"), O("goods1", 102, 76, (52, 14), id="goods"), O("goods2", 188, 76, (52, 14), id="goods"), O("goods0", 244, 76, (52, 14), id="goods"), O("till", 144, 122, (76, 16), id="till"), wall("pic_pet0", 145, 34), O("petbed_lav", 48, 142, (30, 8)), O("petbed_water", 48, 170, (30, 8)), O("toychest", 238, 140, (30, 10), id="toychest"), O("basket", 246, 172, (22, 8)), O("rug_small", 144, 168, None, flat=1), O("fern", 270, 108, (10, 5))], lamps=[[80, 92], [208, 92]], doors=[exit_(144, 208, "shop")], spots=dict(pet=dict(food=None, water=None, bed=[[48, 140]], roam=[80, 130, 130, 50], perch=[], hide=[[20, 190]], play=[[144, 160]])))
    M["loft"] = dict(w=304, h=208, bg="loft", wallh=64, objs=[win(152), O("wardrobe", 38, 74, (38, 12), id="mirror"), O("mybed", 262, 128, (46, 44), id="mybed"), O("petbed_burg", 214, 116, None, flat=1), O("basket", 96, 78, (22, 8))]+bowls(28, 190), lamps=[[152, 84]], doors=[dict(x=138, y=200, w=28, h=8, to="clinic", tx=37, ty=86)], slots=dict(rug=[140, 160], picA=[92, 32], picB=[212, 32], plantA=[24, 104], plantB=[204, 78], lamp=[120, 84], chairs=[[66, 122]], garland=[152, 20], cat=[284, 172]),
        spots=dict(pet=dict(food=[28, 192], water=[45, 192], bed=[[214, 114]], perch=[], hide=[[284, 190]], roam=[50, 120, 160, 60], play=[[140, 156]])))
    H = dict(
     hester=[wall("wallclocks", 78, 36), O("longclock", 24, 72, (18, 8), anim=2), win(128), O("desk", 188, 84, (50, 14)), O("shelf3", 236, 72, (28, 14)), O("rug_small", 128, 140, None, flat=1), O("armchair", 88, 112, (28, 10)), O("floorlamp", 60, 104, (6, 4), glowlamp=1), O("petbed_burg", 40, 148, None, flat=1), O("bed_burg", 226, 146, (36, 34))],
     ada=[win(70), win(186), wall("pic_sea", 128, 34), O("sofa", 70, 104, (48, 10)), O("toychest", 128, 80, (30, 10)), O("longtable", 190, 108, (58, 12)), O("rug_moss", 118, 148, None, flat=1), O("petbed_water", 38, 150, None, flat=1), O("coatrack", 160, 184, (8, 4)), O("fern", 240, 90, (10, 5))],
     linus=[win(128), O("seedtable", 52, 80, (58, 12)), O("monstera", 236, 84, (12, 6)), O("stove", 190, 74, (42, 10), anim=5, fire=1), O("table", 190, 124, (24, 10)), O("chair", 168, 125, None), O("hutch", 38, 168, (50, 12)), O("petbed_green", 88, 176, None, flat=1), O("bucket2", 236, 128, (14, 6)), O("rug_small", 124, 136, None, flat=1)],
     ottoline=[win(60), win(206), O("bellrack", 126, 80, (46, 10)), O("perch", 34, 112, (10, 6)), O("piano", 222, 98, (48, 16)), O("armchair_g", 86, 118, (28, 10)), O("rug_burg", 140, 148, None, flat=1), O("petbed_lav", 40, 156, None, flat=1), O("floorlamp", 188, 92, (6, 4), glowlamp=1), O("fern", 238, 170, (10, 5))],
     sol=[O("stove", 40, 74, (42, 10), anim=5, fire=1), O("counter_s", 104, 76, (64, 16)), win(150), O("shelf1", 232, 72, (28, 14)), O("table", 72, 128, (24, 10)), O("chair", 50, 129, None), O("rug_small", 140, 140, None, flat=1), O("bed_green", 224, 150, (36, 34)), O("petbed_green", 172, 112, None, flat=1), O("floorlamp", 196, 92, (6, 4), glowlamp=1)])
    P = dict(hester=dict(bed=[[40, 146], [88, 112.4, 9]], perch=[[188, 84.4, 22], [226, 150.4, 14]], hide=[[24, 128]], owner=[150, 104]), ada=dict(bed=[[38, 148]], perch=[[70, 104.4, 9]], hide=[[20, 128]], owner=[156, 126]), linus=dict(bed=[[88, 174]], perch=[[52, 80.4, 20]], hide=[[72, 164]], owner=[104, 108]), ottoline=dict(bed=[[40, 154]], perch=[[34, 112.4, 33], [28, 112.4, 20], [222, 98.4, 26]], hide=[[20, 136]], owner=[158, 110]), sol=dict(bed=[[172, 110]], perch=[[104, 76.4, 21], [224, 154.4, 14]], hide=[[24, 150]], owner=[112, 104]))
    F = {"hester": (24, 176, 166), "ada": (206, 170, 226), "linus": (150, 176, 90), "ottoline": (74, 176, 164), "sol": (24, 172, 194)}
    for k in H:
        fx, fy, px_ = F[k]; p = P[k]
        M["home_"+k] = dict(w=256, h=192, bg="home_"+k, wallh=64, home=k, objs=H[k]+bowls(fx, fy)+[wall("photoframe", px_, 40, id="homephoto", ib=[px_-12, 62, 24, 8])], lamps=[[128, 66]], doors=[exit_(128, 192, "home_"+k)], spots=dict(pet=dict(food=[fx, fy+2], water=[fx+17, fy+2], bed=p["bed"], perch=p["perch"], hide=p["hide"], roam=[60, 116, 130, 56], play=[[128, 142]], owner=p["owner"], gift=[[108, 172], [150, 158]])))
    for k, n, sd in (("town", 40, 3), ("woods", 70, 4), ("shore", 170, 5)):
        r = random.Random(sd); m = water[k]; ys, xs = np.where(m); g = []; w = MAPS[k][0]
        while len(g) < n:
            j = r.randrange(len(ys)); x, y = int(xs[j]), int(ys[j])
            if x+9 < w and y > 8 and m[y, x+8] and m[y-8, x]: g.append([x, y])
        M[k]["water"] = g
    return M

# ------------------------------------------------------------------ the title page: a morning over the bay
def cloud(s, x, y, w, c0, c1):
    r = random.Random(x*3+y)
    for i in range(w//7): a = x+i*7+r.randint(-2, 2); q = r.uniform(4, 9)*(1-abs(i-w/14)/(w/9)); (s.disc(a, y, 8, max(1, q), c0) if q > 1 else None)
    for i in range(w//8): a = x+i*8+r.randint(-2, 2); q = r.uniform(3, 7)*(1-abs(i-w/16)/(w/10)); (s.disc(a, y-2, 6, max(1, q-1), c1) if q > 1 else None)
    s.rect(x-8, y+3, w+16, 8, (0, 0, 0, 0)) if False else None
def title():
    w, h = 480, 270; sky = Spr(w, h); r = random.Random(4); cols = [C(c) for c in ("#7fb6d6", "#92c4dc", "#a8d2e0", "#c0dfe2", "#d8e8de", "#eeecd6", "#f9e6c8", "#fbd9b8")]; n = noise2(w, h, 40, 5); hor = 158
    for y in range(hor+1):
        for x in range(w): k = y/hor*(len(cols)-1)+(n[y, x]-.5)*.5+((x+y) % 2-.5)*.35; sky.set(x, y, cols[int(max(0, min(len(cols)-1, round(k))))])
    sky.disc(112, 118, 17, 17, "#fdeec4"); sky.disc(112, 118, 13, 13, "#fffaf0")
    sea = [C(c) for c in ("#f6dcb8", "#a8d8d6", "#84c4cc", "#62aec0", "#4c9ab4")]
    for y in range(hor, h):
        for x in range(w): k = min(4, max(1, 1+(y-hor)/22+(n[y, x]-.5)*1.4)); sky.set(x, y, sea[int(k)])
    for y in range(hor, 226, 2): q = r.randint(3, 13); sky.h_(112-q//2+r.randint(-6, 6), y, q, "#fdeec4")
    sky.poly([(0, 158), (0, 147), (30, 142), (64, 148), (98, 158)], "#8fb8ae"); sky.poly([(150, 158), (190, 149), (250, 144), (310, 136), (390, 126), (480, 118), (480, 158)], "#7fae98")
    fg = Spr(w, h); G = coast.GRASS[0]; m = noise2(w, h, 34, 4)*.6+noise2(w, h, 7, 8)*.4; top = [0]*w
    for x in range(w):
        t = 236-54*(1/(1+math.exp(-(x-250)/38)))+3*math.sin(x/17); top[x] = int(t)
        for y in range(int(t), h): v = m[y, x]+(x+y) % 2*.05; fg.a[y, x] = C(G[0 if v < .33 else 1 if v < .52 else 2 if v < .72 else 3])
        fg.set(x, int(t), G[4])
    def put(s, x, y): fg.paste(s, x-s.w//2, y-s.h+2)
    lh = coast.lighthouse(1)[0]; small = Spr(lh.w, lh.h); small.a = lh.a; put(small, 40, 246)
    for x, y, k in ((452, 182, "pine"), (474, 186, "umbrella"), (262, 190, "birch"), (246, 196, "apple")): put(coast.outdoors.pine(0) if k == "pine" else coast.tree(k, 0), x, y)
    put(coast.clinic(1)[0], 356, 204); put(coast.globelamp(0, 1), 230, 222); put(coast.tree("apple", 0), 468, 222)
    for a in range(70):                      # the path down from the door
        c = 356-a*.62; [fg.set(x, 204+a, "#d9b48c" if (x*7+a*3) % 11 else "#c9a27a") for x in range(int(c-9-a*.16), int(c+9+a*.16))]
    for x, y, k in ((300, 214, "rosebush"), (322, 212, "bluebush"), (398, 212, "rosebush"), (424, 214, "goldbush"), (446, 224, "bluebush")): put(coast.bloom(0, {"rosebush": "rose2", "bluebush": "lav2", "goldbush": "amber3"}[k]), x, y)
    for i in range(150):
        x, y = r.randrange(w), r.randint(212, 266)
        if y > top[x]+6 and fg.get(x, y)[3] and not 290 < x < 378: c = r.choice(["cream4", "rose3", "lav3", "amber3"]); fg.rect(x, y, 2, 2, c); fg.set(x, y+2, G[0])
    p = coast.picket()                       # a white fence along the front, where somebody is always sitting
    for x in range(0, w, 32):
        if not 256 < x < 330: fg.paste(p, x, 250)
    return sky, fg
def icon():
    s = Spr(64, 64)
    for y in range(64): s.h_(0, y, 64, mix("#9ccbd8", "#f9e2c4", min(1, y/42)))
    s.rect(0, 48, 64, 16, "#74b066"); s.h_(0, 48, 64, "#a8d488"); s.rect(13, 28, 38, 26, "#f7ecd6"); [s.h_(13, y, 38, "#e2d2b2") for y in range(31, 54, 4)]; s.poly([(6, 31), (32, 7), (58, 31)], "green2"); s.line(6, 30, 32, 6, "green4", 2); s.line(32, 6, 57, 30, "green1", 2); s.disc(31.5, 25, 10, 10, "cream4"); s.disc(31.5, 28, 4.6, 3.6, "burg3"); [s.disc(31.5+a, 25+b, 1.7, 2.1, "burg3") for a, b in ((-6, -1), (-2.4, -5), (2.4, -5), (6, -1))]
    s.rect(26, 40, 12, 14, "green3"); s.frame(26, 40, 12, 14, "cream4"); s.set(35, 47, "amber3"); s.rect(16, 40, 7, 7, "water4"); s.frame(16, 40, 7, 7, "cream4"); s.rect(41, 40, 7, 7, "water4"); s.frame(41, 40, 7, 7, "cream4"); return s
