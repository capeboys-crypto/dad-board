# Dad's Board

A free wall dashboard for the Galaxy Tab A9+, at **https://capeboys-crypto.github.io/dad-board/**

## What's in here
| File | What it is | When you'd change it |
|---|---|---|
| `config.js` | Your settings: city, clocks, stocks, countdowns, events, links, quotes, night dimming | **Most changes** |
| `style.css` | Colors, text sizes, layout | Making things bigger, smaller, different colors, or moved around |
| `app.js` | How each tile works | Adding new kinds of tiles (Claude will tell you) |
| `index.html` | The list of tiles on the page | Adding or removing tiles (Claude will tell you) |

## How to change the board with Claude

**1. Start a chat in Claude and paste this first message:**

```
I have a dashboard web page on my Samsung tablet, hosted on GitHub Pages from my repo "dad-board". I'm not a programmer. You can't change GitHub yourself, so I'll copy your changes in by hand.
The files are: config.js (settings), style.css (look and layout), app.js (tile logic), index.html (the tiles on the page).
Here is my config.js. If you need another file to make a change, ask me and I'll paste it.
When you give me a change:
- Tell me which file(s) to replace.
- Give me the COMPLETE new contents of each file in its own code block. Never send only part of a file.
- Keep it working. Don't remove things I didn't ask to remove.
- app.js is long. If you can't fit the whole file in one reply, tell me instead of cutting it off. A cut-off file breaks the whole board.

[paste config.js here]
```

To get `config.js` (or any file): on github.com, open **dad-board**, click the file, and click the **copy icon** (two overlapping squares, top right of the file).

**2. Ask for what you want**, e.g. *"Add Ford stock and remove Tesla"*, *"Add my anniversary Sept 14 as a countdown"* or *"Make the clocks bigger."*

**3. Put Claude's change into GitHub:**
1. Click the copy button on Claude's code block.
2. On github.com, open that file and click the **pencil ✏️** (Edit).
3. Select everything (**Ctrl+A**), paste (**Ctrl+V**), and click the green **Commit changes** button twice.
4. If Claude changed more than one file, repeat for each one.

**4. See it on the tablet:** nothing to do. The board checks for changes every 5 minutes and reloads itself. To see it right away, swipe the Board app away in recent apps and open it again.

**Something broke?** On github.com, open the file → **History** → pick the version from before → copy it → paste it back with the pencil, the same way as above. Or tell Claude what went wrong and paste its fix.

---

## Setup notes (already done unless starting over)
- **Hosting:** GitHub repo → Settings → Pages → Deploy from branch `main` / root.
- **Stocks + news proxy (free Cloudflare Worker):** deploy `worker.js` at dash.cloudflare.com → Workers & Pages, then put its URL in `proxy:` in `config.js`.
- **Tablet:** open the site in Chrome → ⋮ → Add to home screen → **Install**. Then Settings → About tablet → Software information → tap Build number 7 times, and in Developer options turn on **Stay awake**. Keep it plugged in.
