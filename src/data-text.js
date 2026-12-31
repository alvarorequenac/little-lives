/* Clover Bay in words: its places, its people and their hours, what can be found lying about, and what a loft can hold. */
(function (LW) {
'use strict';
LW.PLACES = { town: 'Clover Bay', woods: 'The Woods', shore: 'The Shore', clinic: 'The Clinic', shelter: 'The Shelter', shop: 'Bea\u2019s Pet Supplies', loft: 'Your Loft', home_hester: 'Hester\u2019s House', home_ada: 'Ada and Remy\u2019s House', home_linus: 'Linus\u2019s House', home_ottoline: 'Ottoline\u2019s House', home_sol: 'Sol\u2019s House' };
/* at = where it turns up; s = seasons; p = what Bea pays */
LW.COLLECT = {
  daisy: { t: 'Daisy', b: 'Closes at night, like a small shop.', at: 'town', s: [0, 1], p: 1 }, marigold: { t: 'Marigold', b: 'Bea dries them for rabbit salads.', at: 'town', s: [1, 2], p: 2 }, lavender: { t: 'Lavender', b: 'Calms cats, dogs, and most vets.', at: 'town', s: [0, 1, 2], p: 2 }, feather: { t: 'Blue feather', b: 'Dropped by somebody in a hurry.', at: 'town', s: [0, 1, 2, 3], p: 3 }, button: { t: 'Coat button', b: 'Red, four holes. A magpie is probably looking for it.', at: 'town', s: [0, 1, 2, 3], p: 3 },
  pinecone: { t: 'Pine cone', b: 'Open means dry weather. Shut means take a coat.', at: 'woods', s: [0, 1, 2, 3], p: 2 }, acorn: { t: 'Acorn', b: 'An oak, folded very small.', at: 'woods', s: [2, 3], p: 2 }, mushroom: { t: 'Lilac mushroom', b: 'For looking at. Tobias is firm about this.', at: 'woods', s: [0, 2], p: 4 }, bluebell: { t: 'Bluebell', b: 'The woods are full of them, and nobody has counted.', at: 'woods', s: [0], p: 2 }, leaf: { t: 'Amber leaf', b: 'It came down slowly, and landed facing you.', at: 'woods', s: [2, 3], p: 1 },
  scallop: { t: 'Scallop shell', b: 'Fits exactly in a palm, or under a chin.', at: 'shore', s: [0, 1, 2, 3], p: 3 }, moonsnail: { t: 'Moon snail', b: 'Somebody lived here, and left it very tidy.', at: 'shore', s: [0, 1, 2, 3], p: 4 }, seaglass: { t: 'Sea glass', b: 'A bottle, after the sea had finished explaining.', at: 'shore', s: [0, 1, 2, 3], p: 5 }, stone: { t: 'Striped pebble', b: 'One white line, all the way round.', at: 'shore', s: [0, 1, 2, 3], p: 2 },
};
LW.KEEP = {
  treat: { t: 'Fish treat', b: 'For somebody with whiskers.' }, biscuit: { t: 'Dog biscuit', b: 'Shaped like a bone, in case of doubt.' },
  key: { t: 'The clinic key', b: 'Brass, on a green ribbon. Dr. Marsh carried it for thirty-one years.' },
};
LW.SLOTS = { wall: 'Wallpaper', rug: 'Rug', picA: 'Picture on the left', picB: 'Picture on the right', plantA: 'Plant by the wardrobe', plantB: 'Plant by the bed', lamp: 'Lamp', chairs: 'Chair', garland: 'Over the window', cat: 'For whoever is staying' };
LW.DECOR = {
  loft: { t: 'Lavender sprigs', slot: 'wall' }, loft_rose: { t: 'Rose stripes', slot: 'wall', cost: 24 }, loft_sea: { t: 'Little waves', slot: 'wall', cost: 24 }, loft_night: { t: 'Night with stars', slot: 'wall', cost: 32 },
  rug_moss: { t: 'Moss rug', slot: 'rug' }, rug_burg: { t: 'Berry rug', slot: 'rug', cost: 18 }, rug_moon: { t: 'Midnight rug', slot: 'rug', cost: 18 },
  pic_sea: { t: 'The bay at dusk', slot: 'picA' }, pic_pet0: { t: 'Portrait of a serious cat', slot: 'picA', cost: 12 }, pic_pet1: { t: 'Portrait of a cheerful dog', slot: 'picA', cost: 12 }, pic_moon: { t: 'Moon over the pines', slot: 'picB', cost: 12 }, pic_fern: { t: 'Pressed fern', slot: 'picB', cost: 10 }, pic_pet2: { t: 'Portrait of a rabbit, thinking', slot: 'picB', cost: 12 },
  fern: { t: 'Fern', slot: 'plantA', cost: 10 }, monstera: { t: 'Big-leaved plant', slot: 'plantA', cost: 16 }, ficus: { t: 'Little tree', slot: 'plantB', cost: 16 }, floorlamp: { t: 'Standing lamp', slot: 'lamp', cost: 20 },
  armchair: { t: 'Berry armchair', slot: 'chairs' }, armchair_g: { t: 'Midnight armchair', slot: 'chairs', cost: 22 },
  garland_ivy: { t: 'Ivy garland', slot: 'garland', cost: 12 }, garland_lights: { t: 'Fairy lights', slot: 'garland', cost: 18 }, garland_leaves: { t: 'Leaf garland', slot: 'garland', cost: 12 },
  cattree: { t: 'Climbing post', slot: 'cat', cost: 24 }, toychest: { t: 'Box of toys', slot: 'cat', cost: 20 },
};

/* ---------- people ---------- */
LW.NAMES = { marsh: 'Dr. Marsh', bea: 'Bea Larkin', ines: 'Captain Ines', tobias: 'Tobias Ash', hester: 'Hester Crane', ada: 'Ada Brook', remy: 'Remy Brook', linus: 'Linus Hale', ottoline: 'Ottoline Fay', sol: 'Sol Merriden', perrin: 'Perrin Lowe', dot: 'Dot Applegarth', wilma: 'Wilma Reyes', gus: 'Gus Tolliver', noor: 'Noor Haddad', elio: 'Elio Banks', basil: 'Basil Quince', mae: 'Mae Tolliver' };
LW.ROLES = { marsh: 'The old vet. You are the new one', bea: 'Keeps the pet supply shop', ines: 'Runs the lighthouse and the jetty', tobias: 'Looks after the woods', hester: 'Mends clocks', ada: 'Carries the parcels', remy: 'Ada\u2019s son, aged seven', linus: 'Gardener', ottoline: 'Tunes bells', sol: 'Baker, by night' };
LW.first = id => /^(marsh|ines)$/.test(id) ? LW.NAMES[id] : LW.NAMES[id].split(' ')[0];
/* hour, place, x, y, how far they wander, facing */
LW.PEOPLE_PLAN = {
  marsh: [[0, 'clinic', 100, 102, 5, 'down'], [13, 'clinic', 270, 196, 18, 'left'], [15, 'clinic', 100, 102, 5, 'down']],
  bea: [[0, 'shop', 144, 98, 3, 'down']],
  ines: [[0, 'shore', 610, 200, 10, 'down'], [7, 'shore', 520, 216, 14, 'down'], [19, 'shore', 610, 200, 10, 'down']],
  tobias: [[0, 'woods', 236, 286, 14, 'up'], [8, 'woods', 236, 270, 24, 'down'], [18, 'woods', 236, 286, 14, 'up']],
  hester: [[0, 'home_hester', 150, 104, 6, 'down'], [10, 'shop', 96, 146, 10, 'left'], [12, 'home_hester', 150, 104, 10, 'up'], [16, 'town', 486, 414, 10, 'down'], [18, 'home_hester', 150, 104, 8, 'down']],
  ada: [[0, 'home_ada', 156, 126, 6, 'down'], [8, 'town', 480, 270, 40, 'down'], [11.5, 'shore', 240, 126, 30, 'down'], [13, 'home_ada', 156, 126, 14, 'down'], [15, 'town', 300, 506, 30, 'down'], [18, 'home_ada', 156, 126, 10, 'down']],
  remy: [[0, 'home_ada', 96, 150, 16, 'down'], [9, 'town', 548, 430, 26, 'down'], [12.5, 'home_ada', 96, 150, 20, 'down'], [15, 'shore', 250, 220, 40, 'down'], [18, 'home_ada', 96, 150, 16, 'down']],
  linus: [[0, 'home_linus', 104, 108, 8, 'down'], [7, 'town', 820, 610, 24, 'up'], [12, 'home_linus', 104, 108, 14, 'up'], [14, 'town', 220, 420, 24, 'down'], [16.5, 'home_linus', 104, 108, 12, 'down']],
  ottoline: [[0, 'home_ottoline', 158, 110, 8, 'up'], [11, 'town', 730, 506, 20, 'down'], [12, 'home_ottoline', 158, 110, 8, 'up'], [17, 'shore', 420, 146, 14, 'down'], [18.5, 'home_ottoline', 158, 110, 10, 'down']],
  sol: [[0, 'home_sol', 112, 104, 8, 'up'], [14, 'town', 900, 506, 20, 'down'], [16, 'home_sol', 112, 104, 14, 'down']],
};
/* on the first morning, Dr. Marsh is waiting outside */
LW.planOverride = id => id === 'marsh' && LW.S && !LW.S.flags.key ? (LW.planOverride.at = LW.planOverride.at || [0, 'town', 566, 264, 0, 'right']) : null;
const say = (id, text) => ({ run: () => LW.say(id, text) });
LW.PEOPLE_DATA = {
  marsh: { small: ['Hands first, then eyes, then questions. Animals do it in that order too.', 'You do not have to fix everything today. Some of it is only waiting to be sat with.', 'There is a kettle. There is always a kettle. It is the most important instrument here.', 'Write things down. In a year you will want to know what the weather was like.', 'Close the sign at five, and mean it. The bay will still be here.'], beats: [] },
  bea: { small: ['Everything on the left squeaks. Everything on the right is delicious.', 'If you find shells or feathers on your walks, bring them in. I pay fairly, and I ask no questions of the feather.', 'I test all the beds myself. It is the best part of the job.'], beats: [say('bea', ['You are the new vet! I am Bea. If it is chewed, thrown, slept on or licked, I sell it.', 'And if you find pretty things lying about, I buy those. The children make necklaces of them.'])] },
  ines: { small: ['The light goes round every eleven seconds. I count it in my sleep.', 'Tide is coming in. Or going out. It is always one of the two.', 'Never argue with a gull. They have all day.'], beats: [say('ines', ['Captain Ines. No ship these days, only the light. The light does not go anywhere, which suits my knees.', 'Things wash up here. Mostly rope. Now and then somebody who needs a vet.'])] },
  tobias: { small: ['Keep to the path until the path knows you.', 'There is a deer who thinks this is her campfire. I have not corrected her.', 'Quiet, isn\u2019t it? That is the woods being polite. Give them a minute.'], beats: [say('tobias', ['Tobias. I look after the woods, or they look after me. We have never settled which.', 'Sit by the fire whenever you like. If anything out here is limping, I will tell you.'])] },
  hester: { small: ['It is twenty past, somewhere.', 'That one runs slow. I have never had the heart to correct it.', 'A clock only asks to be wound and left in peace. I understand them.'], beats: [say('hester', ['Hester Crane. I mend clocks. Mind the pendulum.', 'You are the new vet. If you ever have somebody who needs a quiet room, I have several.'])] },
  ada: { small: ['Nine miles before lunch. My boots have opinions.', 'If you hear shouting, that is only Remy, being happy.', 'I know every gate in this town, and which ones bite.'], beats: [say('ada', ['Ada. Parcels. And that blur is Remy.', 'He has asked for a dog every day for a year. I have started keeping a tally on the door.'])] },
  remy: { small: ['I can run to the lighthouse and back in one breath. Nearly one.', 'Did you know a dog can smell what day it is?', 'I am very good at being quiet. I did it on Thursday.'], beats: [say('remy', 'If a dog came to live with us I would tell it everything. I have a list.')] },
  linus: { small: ['You cannot hurry a bean. I have tried.', 'The soil is talking to itself today. That is a good sign.', 'Sit down, if you like. The sitting is free.'], beats: [say('linus', ['Linus. I would shake hands, but look at them.', 'There is a rabbit hutch in my front room. No rabbit. I built it, and then I lost my nerve.'])] },
  ottoline: { small: ['That gate is a perfect fourth. I will not have it oiled.', 'Listen. No, before that. There.', 'I have a bell that only rings when it is about to snow. It is wrong a great deal.'], beats: [say('ottoline', ['Ottoline Fay. I tune bells. You have a very even footstep, has anyone told you?', 'It is a lovely quiet house when I stop. Rather too lovely.'])] },
  sol: { small: ['Good morning. It is morning for me.', 'The first loaf is always for whoever is awake.', 'You learn a lot about a town from which windows are lit at four.'], beats: [say('sol', ['Sol. I bake for the town, in the night, while it is not looking.', 'I would like somebody to come home to. Or somebody who would like me to.'])] },
};
})(window.LW = window.LW || {});
