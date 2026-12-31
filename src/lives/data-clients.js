/* The waiting room: twelve pets of the town, whose people bring them in, and the small things that go wrong with them.
   A case is what the owner says, what can be found by looking, three remedies, and which of them helps. All of it is invented. */
(function (LW) {
'use strict';
LW.PATIENTS = {
  crumpet: { name: 'Crumpet', sp: 'dog', look: 'biscuit', who: 'mae' }, ginger: { name: 'Marmalade', sp: 'cat', look: 'ginger', who: 'perrin' }, button: { name: 'Button', sp: 'rabbit', look: 'ash', who: 'perrin' },
  duchess: { name: 'Duchess', sp: 'cat', look: 'snow', who: 'dot' }, bosun: { name: 'Bosun', sp: 'bird', look: 'leaf', who: 'dot' }, truffle: { name: 'Truffle', sp: 'dog', look: 'cocoa', who: 'wilma' }, boots: { name: 'Boots', sp: 'dog', look: 'coal', who: 'gus' }, ember: { name: 'Ember', sp: 'dog', look: 'fox', who: 'gus' },
  pudding: { name: 'Pudding', sp: 'rabbit', look: 'cloud', who: 'noor' }, pico: { name: 'Pico', sp: 'bird', look: 'sky', who: 'elio' }, professor: { name: 'Professor', sp: 'cat', look: 'smoke', who: 'basil' }, olive: { name: 'Olive', sp: 'cat', look: 'ink', who: 'basil' },
};
/* the first place named in look is the one that matters; o lists the remedies, r is the one that helps, step is what your hands do */
LW.REMEDY = {
  comb: ['Comb the burrs out', 'i_comb'], wrap: ['Clean it and wrap it', 'i_wrap'], drops: ['Eye drops', 'i_bottle'], syrup: ['A spoon of syrup', 'i_bottle'], tonic: ['A little tonic', 'i_diet'], warm: ['Warm them through', 'i_rest'], sips: ['Water, in small sips', 'i_scope'], salve: ['Cool green salve', 'i_salve'], wash: ['A warm wash', 'i_bath'], ears: ['Clean the ears', 'i_brush'], praise: ['Say so, and mean it', 'heart'], company: ['An extra hour of company a day', 'heart'],
};
const CATDOG = ['cat', 'dog'], FUR = ['cat', 'dog', 'rabbit'], ALL = ['cat', 'dog', 'rabbit', 'bird'];
LW.CASES = {
  burrs: { sp: FUR, say: n => `${n} went into a hedge yesterday, and brought most of it home.`, look: { coat: 'Burrs. Six of them, holding hands.', paws: 'Muddy, and very proud of it.' }, o: ['tonic', 'comb', 'drops'], r: 'comb', step: 'comb', ok: n => `Look at that. I had forgotten what shape ${n} was.` },
  sorepaw: { sp: CATDOG, say: n => `${n} has been walking on three legs since breakfast. I counted.`, look: { paws: 'A small cut on one pad. Clean, but sore.', coat: 'A tidy coat, apart from one biscuit crumb.' }, o: ['wrap', 'syrup', 'comb'], r: 'wrap', step: 'wrap', ok: n => `Four legs again! I will tell ${n} to keep that one dry. ${n} will not listen.` },
  dustyeye: { sp: ALL, say: n => `${n} keeps winking at me. At first I was flattered.`, look: { eyes: 'One eye is pink and watery. There is a grain of sand in the corner.', chest: 'Steady as a clock.' }, o: ['wrap', 'warm', 'drops'], r: 'drops', step: 'drops', ok: n => `Both eyes! Hello, ${n}. Hello, all of you.` },
  cough: { sp: ALL, say: n => `There is a small cough in the night. I thought it was the stairs. It is ${n}.`, look: { chest: 'A tickle at the top of each breath, like a page turning.', mouth: 'Pink and healthy. A very good yawn.' }, o: ['syrup', 'comb', 'salve'], r: 'syrup', step: 'syrup', ok: () => 'It smells of honey. May I have some? No. Quite right.' },
  belly: { sp: CATDOG, say: n => `${n} has eaten something. I do not know what. I am missing a sock.`, look: { mouth: 'A thread of blue wool, and a strong smell of cheese.', chest: 'Calm breathing. The rumbling is from lower down.' }, o: ['drops', 'tonic', 'wrap'], r: 'tonic', step: 'tonic', ok: n => `So it was the sock. ${n}, we will talk about this at home.` },
  chilly: { sp: ['rabbit', 'bird', 'cat'], say: n => `The window blew open in the night. ${n} has been very quiet since.`, look: { paws: 'Cold little feet. All of them.', coat: 'Fluffed up, to keep the warm in.' }, o: ['warm', 'ears', 'tonic'], r: 'warm', step: 'warm', ok: n => `${n} is purring, or something very like it. I will mend that window today.` },
  thirsty: { sp: ['rabbit', 'dog', 'bird'], say: n => `${n} did not touch breakfast. That has never happened in the history of breakfast.`, look: { mouth: 'Dry. Much too dry.', water: 'Drinks a whole spoonful before you have finished offering it.' }, o: ['salve', 'sips', 'wrap'], r: 'sips', step: 'sips', ok: () => 'The bowl had a leaf stuck in it! I feel dreadful. I shall buy a second bowl.' },
  itchy: { sp: FUR, say: n => `Scratch, scratch, scratch. ${n} is wearing a hole in the rug.`, look: { coat: 'A patch of pink skin under the fur. Nettles, by the look of it.', ears: 'Clean, and turning to follow a fly.' }, o: ['syrup', 'salve', 'drops'], r: 'salve', step: 'salve', ok: n => `No scratching. Listen to that. ${n} looks as surprised as I am.` },
  ears: { sp: FUR, say: n => `${n} keeps tilting to the left. The house is straight. I checked.`, look: { ears: 'Dusty inside, on the left. You could plant a radish in there.', eyes: 'Bright and clear, if a little sideways.' }, o: ['tonic', 'wrap', 'ears'], r: 'ears', step: 'earwash', ok: n => `Straight as a lamp post. Can you hear me, ${n}? Oh, you could always hear me. I see.` },
  tar: { sp: CATDOG, say: n => `We went to look at the boats. ${n} went to look at the bottom of the boats.`, look: { paws: 'Boat tar, between the toes. It smells like an adventure.', coat: 'Salty, with a little seaweed behind one ear.' }, o: ['wash', 'syrup', 'drops'], r: 'wash', step: 'wash', ok: () => 'Clean! I give it until Thursday.' },
  checkup: { sp: ALL, say: n => `Nothing is wrong with ${n}. I would only like somebody to tell me so.`, look: {}, o: ['tonic', 'praise', 'wrap'], r: 'praise', ok: n => `There. I knew it. Did you hear, ${n}? Perfect, and it is official.` },
  lonely: { sp: ALL, say: n => `I started a new job last week. ${n} has been sitting by the door ever since.`, look: { eyes: 'Clear, and fixed on the door.', coat: 'Perfectly good, and a little neglected on the left side.', chest: 'One long sigh. There is nothing wrong with the lungs.' }, o: ['company', 'syrup', 'comb'], r: 'company', ok: n => `An hour a day. Yes. I think I have missed it as much as ${n} has.` },
};
LW.STEPS.earwash = { t: 'Clean the ear gently', kind: 'spots', at: 'ears', n: 5, dot: 'dust', say: 'Touch each speck to wipe it away. Small strokes.', ok: 'Clean. The ear flicks twice, to test it.' };
/* what the clinic can be given; each one can be seen, and each one changes how a day goes */
LW.UPGRADES = {
  bench: { t: 'A second bench', b: 'Four can wait instead of two.', c: 60, pic: 'waitbench' }, lens: { t: 'The good lamp and lens', b: 'The places worth a closer look are lit up.', c: 70, pic: 'lenslamp' },
  heat: { t: 'A heat lamp', b: 'Rescued animals get well in little more than half the time.', c: 80, pic: 'heatlamp' }, yard: { t: 'A proper play yard', b: 'A tunnel and a jump beside the shelter. Trust grows faster.', c: 50, pic: 'tunnel' },
};
})(window.LW = window.LW || {});
