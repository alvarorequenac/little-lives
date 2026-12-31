# Little Lives: A Place to Belong

*Every little life deserves a place to belong.*

You are the new vet in Clover Bay, a small town between the woods and the sea. Dr. Marsh hands you the only key, and from then on the clinic is yours: neighbours bring in their pets, somebody is always limping in the woods, and the red barn next door is a shelter for animals who have nobody.

It is a small pixel-art game for the browser. Plain HTML, CSS and JavaScript, with nothing to install or build. After the first visit it works with no internet. In English and Spanish: the switch is on the title screen and in Settings.

## What is here now

- **Days at the clinic.** Turn the sign to OPEN and people come in with their pets: twelve regulars, twelve complaints. Listen, look closely, choose what would help, and do it by hand. All the illnesses are invented.
- **Four rescues, all the way through.** Thimble the cat, Barley the dog, Nutmeg the rabbit and Quaver the canary. Each is found in a different way, has its own nature and its own trouble, and learns to trust in its own way.
- **A family.** Write the animal's page, read the letters that come, arrange a first meeting, and decide. A poor match shows, and can be helped or undone.
- **Afterwards.** Letters arrive, animals live in their new homes and walk about with their people, and you can visit, bring presents and take photographs.
- **The scrapbook.** A page for every animal, from the day you met.
- **A town.** Clover Bay, the woods and the shore, with ten neighbours who keep their own hours, five homes to visit, and fourteen things to find on walks.
- **A tin of coins.** Visits, donations and grants come in. Dinners go out. It buys four improvements for the clinic, treats and toys, and furniture for your loft.
- **Your loft.** Wallpaper, rugs, pictures, plants and chairs, chosen from the notebook. One animal from the shelter may spend the evening there.
- **Days that differ.** Four seasons, weather, birthdays and anniversaries. It saves by itself.

**Not built yet:** the rehabilitation centre, the sanctuary, wildlife release and returning lost pets. The clinic page of the notebook says so plainly.

## Playing

| | Keyboard | Touch |
|---|---|---|
| Walk | WASD or arrows (Shift to hurry) | Drag anywhere, or tap where to go |
| Look closer, talk, carry on | E or Space | Tap the thing, or the round button |
| Notebook | J (also I, M, C) | The green book |
| Scrapbook | L | The book with the paw |
| Pause | P or Esc | The two bars |

## Running it on your computer

Double-click `index.html`. That is enough to play and to save.

To try it exactly as it will be online, including offline play, run this in the folder and open the address it prints:

```
node tests/serve.js
```

## Changing or adding words

The English is in `src/`, mostly in `data-text.js` and in the `data-` files of `src/lives/`. The Spanish is in `src/data-es.js` and `src/lives/data-es-lives.js`, one line for each piece of text. If you change the English, change the left side of that line to match. `node tools/strings.js` lists anything without a translation.

## Adding your own music

The game composes its own music as it plays. To use a recording for any place, put the file in `art/audio/` and name it in `content/music.js`. It will be kept for offline play too. Only use music you have the right to share.

## Putting it on GitHub Pages

1. Create a repository on GitHub and upload **the contents of this folder**, so that `index.html` sits at the top level.
2. In the repository, open **Settings**, then **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then the `main` branch and the `/ (root)` folder. Save.
4. After a minute or two the page shows the address.

For offline play, open the address once with a connection and wait for the title screen and a few seconds more. After that it opens without one. On a phone, "Add to Home Screen" gives it an icon and a full screen.

Saves live in the browser they were made in. Clearing site data, or using a private window, forgets them. Some iPhones also clear sites that have not been opened for a while, unless they were added to the Home Screen.

### Publishing a new version

Run `node tools/stamp.js` after changing any file, then publish. It marks `sw.js`, which is how devices learn that something is new. A device that already has the game may show the old version once more, fetch the new one quietly, and open it the next time. Saved games carry over, because the save lives in the browser, under the same address. **Changing the address of the site would leave the saves behind.**

## How it is put together

`ARCHITECTURE.md` explains the animals, the clinic and the saves in more detail.

| Folder | What is in it |
|---|---|
| `content/` | The music list |
| `src/data-*.js` | Words, people, furniture, maps |
| `src/` | One file for each part of the game; `main.js` ties them together |
| `art/` | The finished drawings |
| `tools/art/` | The Python that draws them. `python tools/art/build.py` redraws everything (needs Pillow and numpy). |
| `src/lives/` | Everything about the clinic, rescue, adoption and the scrapbook |
| `tests/` | `node tests/run.js` plays the game in Chrome and checks it (Node 22 or later) |
| `sw.js` | Offline play. If you add a new file to the game, add its name to the list there. |

The drawings, stories and music were all made for this game. The engine underneath (movement, drawing, sound, saving, menus) comes from an earlier game, *Little World*. Its places, people and stories are not here.
