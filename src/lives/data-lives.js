/* Who there is: four animals, five households, a vet, and what they all have to say.
   Text that carries a name is written as a small function, so that both languages can place the name where they like. */
(function (LW) {
'use strict';
Object.assign(LW.KEEP, {
  leafy: { t: 'Dandelion leaves', b: 'Fresh. Rabbits speak of little else.' }, seedcake: { t: 'Seed cake', b: 'On a loop of red string. For someone with a beak.' },
  ball: { t: 'A good red ball', b: 'A present for an animal who has a home to lose it in.' }, blanket: { t: 'A knitted blanket', b: 'A present. Lavender wool, already soft.' }, petbell: { t: 'A little brass bell', b: 'A present. It has one note, and is proud of it.' },
});
LW.GIFTS = ['ball', 'blanket', 'petbell'];

/* fav.act is one of: quiet, hand, toy. exam holds only what is unusual. traits are found out one at a time, by living with someone. */
LW.LIVES = {
  thimble: {
    name: 'Thimble', sp: 'cat', look: 'tortie', coat: 'Tortoiseshell', age: 'About two', born: 7, temper: 'shy', also: 'curious', fav: { food: 'treat', act: 'quiet', place: 'high places with a view of the door' }, cond: 'dustyeye',
    call: 'Something in the hedge', where: 'the hedge by the square', kind: 'found while exploring',
    story: 'Two eyes in a hedge, one of them shut. The whole town had walked past her. She had let them.',
    exam: { watch: ['She keeps one eye shut, and turns her head to see you with the other.', ['shuteye']], history: ['The hedge backs on to an empty house with an open attic window.', []], eyes: ['The left eye is weepy, and there is fine grey dust in the lashes.', ['weepy', 'dust']], coat: ['A little cobweb behind one ear. Good fur underneath.', []], chest: ['Quick, because of you. Steady, underneath.', []] },
    traits: { watch: 'Always finds the highest place in a room, and then the second highest.', trust: 'Blinks slowly at people she has decided about.', food: 'Eats only when you look at something else.', play: 'Will pretend a ribbon is beneath her for nearly a minute.', friend: 'Sits near others. Not with them. Near them.' },
    need: 'Needs a quiet house, and someone in no hurry.',
  },
  barley: {
    name: 'Barley', sp: 'dog', look: 'wheat', coat: 'Wheat-coloured, and scruffy on purpose', age: 'Nearly three', born: 12, temper: 'energetic', also: 'affectionate', fav: { food: 'biscuit', act: 'toy', place: 'wherever the ball is' }, cond: 'briarpaw',
    call: 'A dog in the brambles', where: 'the brambles in the woods', kind: 'reported by Tobias',
    story: 'Tobias heard barking from the brambles at the south end of the woods: cheerful, regular, and not getting any closer.',
    exam: { watch: ['He limps on a front paw, and wags about it.', ['limp']], history: ['Tobias says the barking started before breakfast. It is a very thick bramble.', []], paws: ['There is a shallow scratch on the front paw. He offers you the other one too, to be fair.', ['scratch']], coat: ['More burr than dog, in places.', ['burrs']], mouth: ['A healthy pink. You are licked, thoroughly, as part of the examination.', []] },
    traits: { watch: 'Carries things to people. Any things. Any people.', trust: 'Brings the ball back every time, and is surprised by it every time.', food: 'Eats as if someone had started a clock.', play: 'Runs in a circle first, to warm up the running.', friend: 'Introduces himself to everybody, twice.' },
    need: 'Needs room to run, and somebody to run with, every single day.',
  },
  nutmeg: {
    name: 'Nutmeg', sp: 'rabbit', look: 'lop', coat: 'Brown and cream, with ears that gave up', age: 'About one', born: 3, temper: 'gentle', also: 'affectionate', fav: { food: 'leafy', act: 'quiet', place: 'under things, looking out' }, cond: 'parched',
    call: 'A box on the clinic step', where: 'the clinic step', kind: 'left in a box, with a note',
    story: 'A cardboard box on the clinic step, with a pink towel, a note, and somebody very quiet inside it.',
    exam: { watch: ['She sits low, ears flat, and does not look about her.', ['droopy']], history: ['The note says she had a long journey. It does not mention water.', []], mouth: ['Dry, when it should not be.', ['drygums']], water: ['She finds the bowl by smell, and drinks as if it might be taken away.', ['thirsty']], coat: ['Soft, but dull, like a coin that wants polishing.', ['dullcoat']], ears: ['Long, warm, and full of small worries.', []] },
    traits: { watch: 'Thumps once at loud noises, on behalf of everybody.', trust: 'Puts her chin on things that belong to her now.', food: 'Eats a dandelion from the stalk up, saving the flower.', play: 'Leaps sideways when happy, then looks round to see who did that.', friend: 'Tidies the fur of anyone who sits still.' },
    need: 'Needs calm, a bit of garden, and gentle hands.',
  },
  quaver: {
    name: 'Quaver', sp: 'bird', look: 'canary', coat: 'Yellow, with lavender wings', age: 'Under a year', born: 17, temper: 'curious', also: 'mischievous', fav: { food: 'seedcake', act: 'toy', place: 'the edge of any cup' }, cond: 'stormchest',
    call: 'Somebody on the lobster pots', where: 'the lobster pots, after the storm', kind: 'reported by Captain Ines',
    story: 'After the storm, Captain Ines found something small and yellow on top of the lobster pots, asleep, with the whole sea behind it.',
    exam: { watch: ['Fluffed up into a ball, as if wearing two coats.', ['fluffed']], history: ['It blew all night, and the wind came from the sea.', []], chest: ['There is a small whistle at the end of each breath. It is not a song.', ['wheeze']], paws: ['The feet are cold as teaspoons.', ['chilled']], coat: ['The wings are whole. Tired, but whole.', []], eyes: ['Half shut, but following your pencil.', []] },
    traits: { watch: 'Moves pencils. Only a little. Only yours.', trust: 'Sings your own tune back to you with one note changed.', food: 'Hides seeds, and is astonished to find them.', play: 'Has discovered bells.', friend: 'Rides on whoever is walking slowest.' },
    need: 'Needs company in the daytime, and something to listen to.',
  },
};
LW.LIVES_ORDER = ['thimble', 'barley', 'nutmeg', 'quaver'];

/* gives = what a household can offer, 0 to 2, against what an animal wants */
LW.ADOPTERS = {
  hester: { home: 'home_hester', place: 'A narrow stone house, full of clocks', life: 'Mends clocks at home. Early to bed.', years: 'Has lived with cats all her life', why: 'The house has been too punctual since old Minim died. I would like someone in it who ignores the time.', gives: { quiet: 2, space: 0, time: 1, exp: 2 }, likes: ['cat'], hello: 'So this is you. Do not get up on my account.', yes: 'Then that is settled. I shall stop the loud clock.', low: n => `${n} is still under the bed. I read aloud to the bed. We are getting through the book.`, mid: n => `${n} came out for the nine o’clock chimes, sat through all nine, and went back in. I count that as an evening together.`, high: n => `${n} sleeps on the workbench now, on whatever I am mending. Half the town is late, and nobody has complained.` },
  ada: { home: 'home_ada', place: 'The blue house, always with its door open', life: 'Delivers parcels on foot, all over the bay. Her son Remy is seven.', years: 'Grew up with farm dogs', why: 'I walk nine miles a day, and Remy talks for all nine. We could use someone else to listen.', gives: { quiet: 0, space: 2, time: 2, exp: 1 }, likes: ['dog'], kids: 1, hello: 'Oh, hello. Remy, breathe. Let them come to you.', yes: 'Remy? You can shout now. No, outside. Outside!', low: n => `${n} does not know what to make of us yet. We are rather loud. We are practising being less.`, mid: n => `${n} did half the round with me today, and Remy did the talking for both of them.`, high: n => `${n} knows every gate on the round. People have started asking for parcels just to say hello.` },
  linus: { home: 'home_linus', place: 'The green house, with more seedlings than chairs', life: 'Gardens for half the town. Slow, and proud of it.', years: 'Kept rabbits as a boy', why: 'I plant a row of lettuces every year that I do not need. This year I would like to need it.', gives: { quiet: 2, space: 2, time: 1, exp: 1 }, likes: ['rabbit'], hello: 'Well now. I will just sit here on the floor a while. Do not mind me.', yes: 'I have kept the sunny corner clear since Tuesday. I did not like to say.', low: n => `${n} has not touched the lettuces. I am trying not to take it personally.`, mid: n => `${n} follows me down the rows now, one row behind, like a small inspector.`, high: n => `${n} has eaten the lettuces, the parsley and a corner of my hat. I have never been so pleased with a garden.` },
  ottoline: { home: 'home_ottoline', place: 'The lavender house, which hums', life: 'Tunes bells at home, all day long, and sings to check them.', years: 'New to animals, and reading about it', why: 'I listen for a living. It would be nice if something answered.', gives: { quiet: 1, space: 0, time: 2, exp: 1 }, likes: ['bird'], hello: 'Oh! You are a slightly sharp A. How lovely.', yes: 'I shall leave the middle bell uncovered. That one is theirs.', low: n => `${n} is very quiet. I hum, and wait. One should always leave a rest.`, mid: n => `${n} corrected me this morning. I was flat. I was, in fact, flat.`, high: n => `${n} starts at seven and I join in at eight. The post arrives in the middle, and hums on the way out.` },
  sol: { home: 'home_sol', place: 'The brick house with two chimneys', life: 'Bakes all night, sleeps all morning, home the rest of the day.', years: 'First time', why: 'It is quiet at four in the morning. I do not mind quiet. I would only like to share it.', gives: { quiet: 1, space: 1, time: 1, exp: 0 }, likes: ['cat', 'dog'], hello: 'I washed my hands twice. I still smell of bread. I hope that is all right.', yes: 'I have told the oven. It is the only one who was awake.', low: n => `${n} and I keep different hours. We pass each other in the kitchen, very politely.`, mid: n => `${n} waits up for me now. Somebody has been teaching them what time the first tray comes out.`, high: n => `${n} sits by the oven while I work. The bread rises better. I have no other explanation.` },
};
/* what looking after someone well looks like, by temper: seen on visits, one at a time */
LW.SEEN = {
  shy: [n => `${n} looked at the door when you came in, and did not leave through it.`, n => `${n} sat where you could see, on purpose.`, n => `${n} fell asleep with their back to you. That is a very great compliment.`],
  affectionate: [n => `${n} leaned on you until you had to put a hand out for balance.`, n => `${n} has a lap in this house, and will show you which.`], playful: [n => `${n} brought out every toy, in order of importance.`, n => `${n} has invented a game with the rug.`],
  curious: [n => `${n} went through your pockets, and approved.`, n => `${n} showed you a shelf, and everything that used to be on it.`], independent: [n => `${n} nodded to you from another room.`, n => `${n} was out when you came, and back when you left. They wanted you to know both.`],
  energetic: [n => `${n} met you at the door, then at the gate, then at the door again.`, n => `${n} ran a lap of the house in your honour.`], gentle: [n => `${n} sat on your foot, very lightly, so as not to bother it.`, n => `${n} breathed out when you sat down. So did you.`], mischievous: [n => `${n} has your glove. ${n} has always had your glove.`, n => `${n} looked at the cup, and at you, and at the edge of the table.`],
};
/* the scrapbook's sentences */
LW.LOG = {
  found: (n, w) => `Found ${n}: ${w}.`, brought: n => `Brought ${n} in to the clinic.`, named: n => `Wrote “${n}” on the card.`, examined: n => `Examined ${n}, slowly.`, diagnosed: (n, c) => `It was ${c}. Now we know.`, treated: n => `${n} had the first treatment, and was very brave.`, dose: n => `Second dose for ${n}. Half way there.`, cleared: n => `${n} is well. Moved over to the shelter, with a blanket.`,
  trait: (n, t) => `Noticed: ${t}`, friend: (n, m) => `${n} and ${m} have become friends.`, hearts: n => `${n} trusts you now. It happened on an ordinary afternoon.`, listed: n => `Wrote ${n}’s page for the families to read.`, met: (n, w) => `${n} met ${w}.`, adopted: (n, w) => `${n} went home with ${w}.`, visit: n => `Went to see ${n}.`, gift: (n, g) => `Took a present for ${n}: ${g}.`, letter: (n, w) => `A letter came from ${w}, about ${n}.`,
  helped: (n, w) => `Helped ${w} to understand ${n} a little better.`, back: n => `${n} came back to the shelter. It was the right thing, and it was sad.`, year: (n, y) => `${n} has been home for a whole year. That makes ${y}.`, birthday: n => `${n}’s birthday, as near as anyone can guess.`, check: n => `A check-up for ${n}. All well.`,
};
LW.LETTER = {
  first: (n, w) => `We are home, and ${n} has looked into every corner, and I think some of the corners passed.\n\nThank you for writing everything down. I have your notes on the kitchen wall.\n\n${w}`,
  week: (n, w) => `${n} has a place by the window now. Nobody gave it to them. It was simply theirs one morning.\n\nCome and see us. There is always a chair.\n\n${w}`,
  later: (n, w) => `Nothing to report, which is the best kind of letter. ${n} is well, and asleep, and I am writing quietly.\n\n${w}`,
  trouble: (n, w) => `I do not like to write this. ${n} is not settling, and I think it may be something I am doing, or not doing.\n\nWould you come and look? I would rather ask than guess.\n\n${w}`,
  year: (n, w) => `One year today. I baked something. ${n} had the first slice, and possibly the second.\n\nI cannot remember what the house sounded like before.\n\n${w}`,
};
/* what the town says about it, once there is something to say */
LW.TALK = {
  sick: [n => `I hear there is a patient up at the clinic. ${n}, is it? Tell them the whole town is being quiet.`, n => `How is ${n} today? I asked Dr. Marsh, and she said “ask the one with the gentle hands.” So I am asking.`],
  well: [n => `${n} is looking for a family, they say. I looked at my house, and then at my shoes, and I am still thinking.`, n => `I walked past the shelter, and ${n} looked at me. I have not been the same since.`],
  home: [(n, w) => `I saw ${n} in ${w}’s window this morning. I waved. I would do it again.`, (n, w) => `${w} is a different person since ${n} came. Hums, you know. In the street.`, (n, w) => `You are the one who found ${n} a home, are you not? ${w} tells everybody.`],
  good: ['This road used to go past the clinic. Now it goes to it.', 'If I were lost in a hedge, I should want it to be your hedge.'],
};
})(window.LW = window.LW || {});
/* how word of each animal reaches you */
(function (LW) {
'use strict';
LW.CALLS = {
  thimble: ['Two Eyes in the Hedge', 'In the short hedge on the east side of the square, near the pet shop. One of the eyes is shut.'],
  barley: ['A Dog in the Brambles', 'Tobias has heard barking at the south end of the woods. It is cheerful, and it is not getting any closer.'],
  nutmeg: ['A Box on the Step', 'Somebody has left a box beside the door of the clinic.'],
  quaver: ['Somebody on the Lobster Pots', 'After the storm, Captain Ines found something small and yellow asleep on her lobster pots, down on the shore.'],
};
LW.REPORT = {
  barley: ['tobias', ['There you are. There is a dog in the brambles, down at the south end.', 'He has been barking since before breakfast. Not frightened. More as if he were telling the brambles a story.']],
  quaver: ['ines', ['Come over here, and walk softly. I have a passenger.', 'It came in on the wind last night, and landed on the pots. It is no bigger than a lemon. I have been standing between it and the gulls.']],
};
})(window.LW = window.LW || {});
