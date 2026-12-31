"""python tools/art/build.py  ->  regenerates every image, the sprite index and the map data."""
import json, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import *
import people, animals, furniture, items, coast, lives_animals, lives_places, places
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); P = lambda *a: os.path.join(ROOT, *a)
def save(s, *a): s.img().save(P(*a), optimize=True)
def keep(atlas, names):                      # the kit can draw far more than this game uses
    for n in list(atlas.items):
        if n in names: atlas.items.pop(n)

world = Atlas(); lights = {}; furniture.add_furniture(world); coast.add(world, lights); lives_places.add_world(world); places.add_world(world)
keep(world, {"espresso", "grinder", "cakedome", "cupshelf", "fireplace", "gramophone", "pedestal", "dome", "orrery", "innerdoor", "curtaindoor", "ladder", "drybunch", "flowerstand", "bucket0", "bucket1", "counter", "globe", "shelfw0", "shelfw1", "shelfw2", "shelflow", "candle", "mirror", "pic_cat", "garland_paper", "stool", "table_cloth"})
sheet, wd = world.pack(1024); save(sheet, "art/sprites/world.png")
small = Atlas(); animals.add_critters(small); items.add_items(small); lives_animals.add(small); lives_animals.add_faces(small); lives_places.add_small(small)
keep(small, {n for n in small.items if n.startswith(("curio", "cup_", "i_book", "i_mark")) or n in ("i_beans", "i_chocolate", "i_vanilla", "i_cinnamon", "i_honey", "i_lavjar", "i_ginger", "i_pumpkin", "i_rosejar", "i_peach", "i_milk", "i_sheet", "i_fragment", "i_childmap", "i_candle", "i_penny", "i_glasses", "u_cat", "b_order", "i_bun", "i_journalpage")})
sh2, sd = small.pack(512); save(sh2, "art/sprites/small.png")

# people: townsfolk stacked, then the layers the player is dressed from
names = list(people.NPCS); COLS = 4; cw, ch = people.W*7, people.H*3
npc = Spr(cw*COLS, ch*math.ceil(len(names)/COLS)); pd = {}
for i, n in enumerate(names): x, y = i % COLS*cw, i//COLS*ch; npc.paste(people.sheet(people.NPCS[n]), x, y); pd[n] = [x, y]
save(npc, "art/sprites/people.png")
skins, tops = list(people.SKIN), ["burgundy", "forest", "midnight", "lavender", "rose", "cream", "amber"]
styles, hairs = ["long", "bob", "bun", "curly", "short"], list(people.HAIR); outfits = [(t, c) for c in ("trousers", "skirt") for t in tops]
# a white coat over whatever they like best
layers = [("body", dict(skin=k)) for k in skins]+[("outfit", dict(top="white", vest=t, bottom={"cream": "wood", "midnight": "stone"}.get(t, "midnight") if c == "trousers" else t if t != "cream" else "stone", cut=c, coat=c != "skirt", collar="cream4", key=t+"/"+c)) for t, c in outfits]+[("hair", dict(style=s, hair=h)) for s in styles for h in hairs]
pl = Spr(cw*8, ch*math.ceil(len(layers)/8)); ld = {}
for i, (l, sp) in enumerate(layers): x, y = i % 8*cw, i//8*ch; pl.paste(people.sheet(sp, l), x, y); ld[l+":"+(sp.get("key") or sp.get("skin") or sp["style"]+"/"+sp["hair"])] = [x, y]
save(pl, "art/sprites/player.png")

for f in os.listdir(P("art/backgrounds")): os.remove(P("art/backgrounds", f))
water = {}; backs = []
for k in places.MAPS:
    for se in range(4): v, water[k] = places.ground(k, se); save(v, f"art/backgrounds/{k}_{se}.png"); backs.append(f"{k}_{se}")
for t, w, h, d in places.ROOMS: save(places.room(w, h, t, 64, d), f"art/backgrounds/{t}.png"); backs.append(t)
sky, fg = places.title(); save(sky, "art/backgrounds/title_sky.png"); save(fg, "art/backgrounds/title_front.png"); backs += ["title_sky", "title_front"]
maps = places.layouts(wd, lights, water)

# interface pieces: painted wood and paper, with soft corners
def rounded(w, h, r, c, s=None, x0=0, y0=0):
    s = s or Spr(w, h)
    for y in range(h):
        for x in range(w):
            dx, dy = max(r-x-.5, x+.5-(w-r), 0), max(r-y-.5, y+.5-(h-r), 0)
            if dx*dx+dy*dy <= r*r: s.set(x0+x, y0+y, c)
    return s
def panel():
    s = rounded(48, 48, 8, "green2"); rounded(46, 46, 7, "green4", s, 1, 1); rounded(44, 44, 6, "cream4", s, 2, 2); rounded(40, 40, 5, "rose3", s, 4, 4); rounded(38, 38, 4, "cream4", s, 5, 5); return s
def texture(base, a, b, seed, n=1.0):
    s = Spr(96, 96, base); r = random.Random(seed)
    for i in range(int(400*n)): x, y = r.randrange(96), r.randrange(96); s.set(x, y, mix(base, a if i % 2 else b, r.uniform(.1, .3)))
    return s
def gingham():
    s = Spr(96, 96, "green2")
    for y in range(96):
        for x in range(96): a, b = (x//8) % 2, (y//8) % 2; s.set(x, y, mix("green2", "green3", .55 if a and b else .25 if a or b else 0))
    return s
def button(c, edge):
    s = rounded(24, 24, 7, edge); rounded(22, 20, 6, c, s, 1, 1); s.h_(6, 2, 12, mix(c, "cream4", .5)); s.h_(5, 19, 14, dark(c, .2)); return s
save(panel(), "art/ui/panel.png"); save(texture("#fdf8ec", "cream3", "#ffffff", 1), "art/ui/paper.png"); save(gingham(), "art/ui/leather.png")
save(button("#4f7d5c", "green2"), "art/ui/button.png"); save(button("#c9808f", "#8f4a63"), "art/ui/button_on.png")
for q in (192, 512): places.icon().img().resize((q, q), 0).convert("RGB").save(P(f"art/ui/icon-{q}.png"), optimize=True)

J = lambda o: json.dumps(o, separators=(",", ":"))
with open(P("src/data-art.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("/* Generated by tools/art/build.py. Edit the python files, not this one. */\n(function(LW){\n")
    f.write(f"LW.ATLAS={{world:{J(wd)},small:{J(sd)}}};\nLW.BACKS={J(backs)};\nLW.PEOPLE={J(pd)};\nLW.PLAYER_LAYERS={J(ld)};\nLW.PERSON={{w:{people.W},h:{people.H}}};\nLW.LOOKS={J(dict(skin=skins, style=styles, hair=hairs, outfit=[a+'/'+b for a, b in outfits]))};\nLW.MAPS={J(maps)};\nLW.FACE_SPOTS={J({k: v[1] for k, v in lives_animals.FACES.items()})};\nLW.LIFE_STATES={J({k: v[1] for k, v in lives_animals.SETS.items()})};\nLW.CLIENT_COATS={J(lives_animals.CLIENTS)};\n}})(window.LW=window.LW||{{}});\n")
used = {o["s"] for m in maps.values() for o in m["objs"]}; miss = [n for n in used if n not in wd and n[:-1]+"1" not in wd and n[:-1]+"3" not in wd]
print("sheets", sheet.w, sheet.h, sh2.w, sh2.h, npc.w, npc.h, pl.w, pl.h, "missing", miss)
