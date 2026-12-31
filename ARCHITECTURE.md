# How Little Lives is put together

Little Lives is its own game. From *Little World* it takes only the engine: input, movement, pathfinding, drawing, light and weather, dialogue, windows, saving, sound and the tools that draw the art. Every place, person, story, piece of music and title screen is its own, and so are its saves.

| Engine (`src/`) | Game |
|---|---|
| `engine`, `camera`, `input`, `world`, `player`, `actors`, `animals`, `audio`, `ui`, `save`, `i18n` | `data-text` (places, people, finds, furniture), `story`, `interactions`, `inventory`, `journal` (the notebook), `main` (title, opening, days), and all of `src/lives/` |

There is no framework and no build step. Every file is a plain script that adds to one shared object, `LW`, so the game also runs by double-clicking `index.html`. The order of the scripts in `index.html` matters: words and data first, `main.js` last.

## One animal, one record

Everything about an animal is in one place: `LW.S.lives.animals['life-1']`. The clinic, the shelter, a family's house, the scrapbook and the map all read that record. None of them keeps a copy.

| Field | What it holds |
|---|---|
| `id`, `def` | A permanent id, and which entry in `LW.LIVES` it came from |
| `name`, `nick` | The names the player chose |
| `stage` | Where it is in its story (below) |
| `needs`, `trust` | Food, water, rest and joy, and how far it trusts the player |
| `mem`, `known`, `rel` | Good and bad moments, traits the player has noticed, friends |
| `med` | What was checked, the signs found, the condition, treatment and doses |
| `apps`, `owner`, `home`, `past` | Letters from families, who it lives with, how it is settling, earlier homes |
| `log`, `photos` | The scrapbook: dated entries and photographs |

Stages go in this order: `wild`, `escort`, `waiting`, `known`, `recovering`, `well`, `listed`, `adopted`. A family that does not work out sends an animal back to `well`, with nothing erased.

Scrapbook entries are saved as a kind and its details, not as sentences. That is why an old entry turns Spanish when the language changes.

## The files in `src/lives/`

| File | What it does |
|---|---|
| `data-care.js` | Species, personalities, symptoms, ten conditions, treatment steps |
| `data-lives.js` | The four animals, the five families, the new neighbours, letters and gifts |
| `data-es-lives.js` | The Spanish for all of it |
| `registry.js` | The records: making, reading, changing and repairing them |
| `creature.js` | The animal you see walking about, and what it decides to do |
| `data-clients.js` | The twelve pets, their complaints and remedies, and the clinic's improvements |
| `clinic.js` | A day at the clinic: the sign, the bench, consultations, coins, evenings, and the list of what to do |
| `rescue.js` | The four first meetings, and the reception card |
| `vet.js` | Examination, diagnosis, treatment, recovery |
| `care.js` | Petting, feeding, brushing, play, and the slow way each species learns to trust |
| `adoption.js` | The animal's page, letters, compatibility, first meeting, ceremony |
| `homes.js` | Life afterwards: settling, post, visits, presents, trouble, anniversaries |
| `town.js` | Signs, desks, bowls, and what the town says |
| `album.js` | The scrapbook and the camera |

The engine calls these at a few fixed points: arriving somewhere, a minute passing, a new day, pressing the action button, saving and loading.

## Adding things

- **An animal:** an entry in `LW.LIVES` and its name in `LW.LIVES_ORDER` (`data-lives.js`), a first meeting in `rescue.js`, and its drawings in `tools/art/lives_animals.py`.
- **A complaint:** an entry in `LW.CASES`, and its remedy in `LW.REMEDY` (`data-clients.js`).
- **A pet:** an entry in `LW.PATIENTS`, with one of the coats in `LW.CLIENT_COATS`.
- **A species:** an entry in `LW.SPECIES` (`data-care.js`), and a slow activity in `care.js`.
- **A condition:** an entry in `LW.CONDITIONS`, made from signs and steps that already exist. All conditions are invented. None is medical advice.
- **A family:** an entry in `LW.ADOPTERS`, a neighbour in `LW.PEOPLE_DATA` and `LW.PEOPLE_PLAN`, and a house in `tools/art/lives_places.py`.

Then: `node tools/strings.js` lists anything without Spanish, `node tools/stamp.js` marks the new version, and `node tests/run.js lives` plays every animal from rescue to a visit at home.

## Saves

| Key in the browser | What it is |
|---|---|
| `little-lives-save` | The game |
| `little-lives-save-bak` | The copy from the day before |
| `little-lives-save-broken` | A save that could not be read, kept and never deleted by the game |
| `little-lives-lang` | The language |

A save has a version number. `MIGRATE` in `save.js` holds one step for each old version, so a new step can be added without touching the earlier ones. After loading, `LW.lives.repair` checks every animal: numbers in range, no animal twice, no family with two animals from one record, no missing home. It mends what it can and keeps the rest.

Little World uses different keys and a different offline cache. Both games can be published under the same address without seeing each other's saves.

## Not here yet

The rehabilitation centre, the sanctuary, returning a lost animal to its family, wildlife release, keeping a rescued animal for good, furnishing the shelter, more than one animal per family, and more species.
