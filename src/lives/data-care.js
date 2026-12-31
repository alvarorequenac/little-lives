/* What an animal can be, feel and catch. Everything here is a table: a new species, temper or ailment is a new entry, not new code.
   The ailments and their cures are invented for this world. None of it is advice about a real animal. */
(function (LW) {
'use strict';
/* base = how far below the top of the sprite the ground is; wants = what this kind of animal asks of a home, 0 to 2 */
LW.SPECIES = {
  cat: { t: 'Cat', w: 22, base: 17, move: 'walk', sp: 27, run: 84, voice: 'meow', treat: 'treat', trust: 'blink', act: 'Sit with them, and blink slowly', play: 'bat a ribbon about', wants: { quiet: 1, space: 0, time: 0 }, idle: ['sit', 'loaf', 'groom', 'sit'] },
  dog: { t: 'Dog', w: 26, base: 18, move: 'walk', sp: 40, run: 112, voice: 'woof', treat: 'biscuit', trust: 'fetch', act: 'Throw the ball', play: 'play fetch', walks: 1, yard: 1, wants: { quiet: 0, space: 1, time: 1 }, idle: ['sit', 'sit', 'sleep'] },
  rabbit: { t: 'Rabbit', w: 24, base: 19, move: 'hop', sp: 62, run: 96, voice: 'thump', treat: 'leafy', trust: 'leaf', act: 'Hold out a leaf, and wait', play: 'leap sideways for no reason', yard: 1, wants: { quiet: 1, space: 1, time: 0 }, idle: ['sit', 'groom', 'flop', 'up'] },
  bird: { t: 'Bird', w: 18, base: 16, move: 'fly', sp: 40, run: 96, voice: 'tweet', treat: 'seedcake', trust: 'tune', act: 'Whistle to them', play: 'ring a small bell', wants: { quiet: 0, space: 0, time: 1 }, idle: ['sit', 'groom', 'sing', 'sit'] },
};
/* near = how close you may come at first, in pixels; pet = hearts needed before a hand is welcome; the rest are leanings, 0 to 1 */
LW.TEMPERS = {
  shy: { t: 'Shy', b: 'Watches first. Decides later.', near: 62, pet: 2, startle: 1, greet: .15, play: .3, roam: .3, social: .2, sleep: .6, touch: 1, best: 'quiet', wants: { quiet: 1, exp: 1 }, no: 'That was a little soon. They step back, and look at your hand as if it were weather.' },
  affectionate: { t: 'Affectionate', b: 'Leans on people, and on furniture that smells of people.', near: 16, pet: 0, startle: .2, greet: .9, play: .5, roam: .4, social: .8, sleep: .5, touch: .2, best: 'hand', wants: { time: 1 }, no: 'They would rather you stayed than hurried.' },
  playful: { t: 'Playful', b: 'Believes that everything is a game that has not been explained yet.', near: 24, pet: 1, startle: .2, greet: .6, play: 1, roam: .7, social: .8, sleep: .3, touch: .5, best: 'toy', wants: { time: 1 }, no: 'They dodge, delighted. They think you started something.' },
  curious: { t: 'Curious', b: 'Has to know what is in the bag.', near: 28, pet: 1, startle: .35, greet: .7, play: .6, roam: 1, social: .6, sleep: .3, touch: .5, best: 'toy', wants: { time: 1, exp: 0 }, no: 'They inspect your fingers, one at a time, and are not convinced yet.' },
  independent: { t: 'Independent', b: 'Fond of you, on a timetable they have not shared.', near: 40, pet: 2, startle: .3, greet: .25, play: .4, roam: .8, social: .1, sleep: .6, touch: .7, best: 'quiet', wants: { space: 1 }, no: 'They allow one second of it, and move exactly one arm’s length away.' },
  energetic: { t: 'Energetic', b: 'Starts running, and thinks of a reason on the way.', near: 14, pet: 0, startle: .1, greet: .9, play: 1, roam: .9, social: .7, sleep: .2, touch: .3, best: 'toy', wants: { space: 1, time: 1 }, no: 'They are too busy being pleased to be petted.' },
  gentle: { t: 'Gentle', b: 'Does everything as if someone were asleep in the next room.', near: 44, pet: 1, startle: .7, greet: .4, play: .4, roam: .4, social: .6, sleep: .5, touch: .6, best: 'quiet', wants: { quiet: 1 }, no: 'They go very still. Not yet, then.' },
  mischievous: { t: 'Mischievous', b: 'If it is missing, ask them first.', near: 26, pet: 1, startle: .15, greet: .6, play: .9, roam: .9, social: .5, sleep: .3, touch: .5, best: 'toy', wants: { exp: 1, time: 1 }, no: 'They are holding your sleeve button. You did not see how.' },
};
/* where a vet looks, and what is usually there */
LW.CHECKS = {
  watch: { t: 'Watch from a distance', far: 1, ok: 'Nothing unusual in the way they hold themselves.' },
  history: { t: 'Where they came from', far: 1, ok: 'Nobody knows much. That is a fact too.' },
  eyes: { t: 'Eyes', ok: 'Bright and clear, and looking straight back.' },
  ears: { t: 'Ears', ok: 'Clean and warm. One of them turns to listen to you.' },
  mouth: { t: 'Mouth', ok: 'A healthy pink, and a very good view of a yawn.' },
  coat: { t: 'Skin and coat', ok: 'A bit dusty, and quite sound underneath.' },
  paws: { t: 'Feet', ok: 'All present, all sound.' },
  chest: { t: 'Breathing', ok: 'Slow and even. In, and out, and in.' },
  water: { t: 'Thirst', ok: 'They have had enough to drink.' },
};
LW.SIGNS = {
  shuteye: 'One eye kept shut', weepy: 'A weepy eye', dust: 'Fine grey dust in the lashes', limp: 'A limp', scratch: 'A shallow scratch', burrs: 'Burrs in the coat', drygums: 'A dry mouth', dullcoat: 'A dull coat', droopy: 'Low spirits', thirsty: 'Very thirsty', fluffed: 'Feathers or fur fluffed up', wheeze: 'A small whistle in the breath', chilled: 'Cold to the touch', thin: 'Lighter than they should be', itchy: 'Scratching', specks: 'Tiny dark specks', redskin: 'Patches of pink skin', gurgle: 'A noisy stomach', pickyfood: 'Not interested in food', jumpy: 'Startles at everything', sleepy: 'Sleeps wherever they are put down',
};
/* test = the one thing that turns "possibly" into "yes" */
LW.CONDITIONS = {
  dustyeye: { t: 'Dusty-eye', b: 'Attic dust or road dust that got into an eye and stayed.', signs: ['shuteye', 'weepy', 'dust'], test: 'Look at the eye under the green lamp', yes: 'Under the green lamp the dust lights up like a very small galaxy. That is certain, then.', no: 'Under the green lamp there is nothing at all.', treat: ['wipe', 'drops'] },
  briarpaw: { t: 'Briar paw', b: 'A scratch from a thorn, usually with half the bush still attached.', signs: ['limp', 'scratch', 'burrs'], test: 'Part the fur and look between the toes', yes: 'There it is: one shallow scratch, and the tip of a thorn looking guilty.', no: 'You look between every toe. No thorn, no scratch.', treat: ['comb', 'wash', 'wrap'] },
  parched: { t: 'The parches', b: 'Too long without water. It makes everything else seem worse than it is.', signs: ['drygums', 'thirsty', 'droopy', 'dullcoat'], test: 'Offer a spoonful of water and count', yes: 'The spoon is empty before you reach two. That settles it.', no: 'They look at the spoon politely. They are not thirsty.', treat: ['sips', 'tonic'] },
  stormchest: { t: 'Storm chest', b: 'What small lungs do after a night of flying through weather.', signs: ['wheeze', 'fluffed', 'chilled'], test: 'Listen with the little brass trumpet', yes: 'Through the trumpet it sounds like a kettle in a distant house. Storm chest, no doubt.', no: 'Through the trumpet there is only breathing, and it is good breathing.', treat: ['warm', 'syrup'] },
  thinseason: { t: 'Thin season', b: 'Too many missed dinners in a row.', signs: ['thin', 'dullcoat', 'sleepy'], test: 'Weigh them against the kitchen book', yes: 'The scale goes up hopefully, and stops too soon.', no: 'The scale is perfectly satisfied with them.', treat: ['sips', 'tonic'] },
  hitchers: { t: 'Hitchers', b: 'Very small passengers who did not ask.', signs: ['itchy', 'specks', 'redskin'], test: 'Run the fine comb over white paper', yes: 'Three small passengers land on the paper, surprised.', no: 'The paper stays white.', treat: ['comb', 'wash'] },
  nettleskin: { t: 'Nettle skin', b: 'The skin has argued with a plant and lost.', signs: ['redskin', 'itchy', 'scratch'], test: 'Dab a little oat water on it', yes: 'The pink fades where the oat water touches it. Nettles, then.', no: 'The oat water makes no difference, apart from the smell of porridge.', treat: ['wash', 'salve'] },
  tumbletum: { t: 'Tumble-tum', b: 'Something was eaten that was not, strictly, food.', signs: ['gurgle', 'pickyfood', 'droopy'], test: 'Listen to the stomach', yes: 'It says a great deal, none of it calm.', no: 'The stomach has nothing to report.', treat: ['tonic', 'warm'] },
  worrywind: { t: 'The worries', b: 'Nothing is wrong except everything that has happened lately.', signs: ['jumpy', 'pickyfood', 'fluffed'], test: 'Turn down the lamp and wait a minute', yes: 'With the lamp low, they breathe out for the first time.', no: 'The lamp goes down. Nothing changes.', treat: ['warm', 'tonic'] },
  longroad: { t: 'Long road', b: 'Simply worn out, from the ears down.', signs: ['sleepy', 'droopy', 'limp'], test: 'Offer the good blanket', yes: 'They are asleep before it has landed.', no: 'They step off the blanket. Tired, perhaps, but not that tired.', treat: ['warm', 'sips'] },
};
/* the things your hands do. kind says which small game it is */
LW.STEPS = {
  wipe: { t: 'Clean gently around it', kind: 'spots', at: 'eyes', n: 5, dot: 'dust', say: 'Touch each speck to wipe it away. Small strokes.', ok: 'Clean. They blink at you, in stages.' },
  comb: { t: 'Ease the burrs out', kind: 'spots', at: 'coat', n: 6, dot: 'burr', say: 'Touch each burr to work it loose.', ok: 'All out. You put them in a saucer, where they look much less impressive.' },
  wash: { t: 'Wash it', kind: 'warm', say: 'Hold for warmer water, let go for cooler. Keep it in the amber band.', ok: 'Warm, not hot. They have decided to put up with it.' },
  wrap: { t: 'Wrap the bandage', kind: 'wrap', say: 'Round, and round. Not too tight.', ok: 'A very respectable bandage. They lift it up to show you.' },
  drops: { t: 'Give the drops', kind: 'band', say: 'Hold to fill the dropper. Let go in the amber band.', ok: 'In it goes, before anyone has time to discuss it.' },
  sips: { t: 'Offer water in small sips', kind: 'sip', say: 'Hold for a short sip, then let go. Too much at once is worse than none.', ok: 'Slowly does it. The ears come up a little, like flowers.' },
  tonic: { t: 'Measure the tonic', kind: 'band', say: 'Hold to pour the tonic. Let go in the amber band.', ok: 'It smells of apples and old cupboards. It goes down without complaint.' },
  syrup: { t: 'Measure the syrup', kind: 'band', say: 'Hold to pour the syrup. Let go in the amber band.', ok: 'Honey, thyme, and something nobody will tell you. Swallowed.' },
  warm: { t: 'Warm them through', kind: 'warm', say: 'Hold to turn the lamp up, let go to cool it. Keep it in the amber band.', ok: 'The shivering slows, and stops, and is replaced by a small opinion about the lamp.' },
  salve: { t: 'Smooth on the salve', kind: 'band', say: 'Hold to warm a little salve. Let go in the amber band.', ok: 'Cool and green. They sniff it, and allow it.' },
};
LW.STAGES = ['wild', 'escort', 'waiting', 'known', 'recovering', 'well', 'listed', 'adopted'];
LW.STAGE_TEXT = { wild: 'Not caught up with yet', escort: 'On the way to the clinic', waiting: 'Waiting to be examined', known: 'Waiting for treatment', recovering: 'Recovering at the clinic', well: 'Living at the shelter', listed: 'Looking for a family', adopted: 'Home' };
})(window.LW = window.LW || {});
