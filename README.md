# Dad's Board

A free wall dashboard for the Galaxy Tab A9+.

## Changing your board

**Everyday changes: tap the ⚙️ in the bottom-right corner of the board.**
Change the weather city, world clocks, stocks, countdowns, calendar events, shortcut buttons, quotes and night dimming, then tap **Save**. These are saved on the tablet. If something goes wrong, use **Reset to original**.

**Anything else (bigger text, colors, moving or removing tiles, new tiles), with Claude or ChatGPT (free is fine), right on the tablet:**
1. Tap ⚙️, then **1. Copy for AI**.
2. Open the Claude app (or ChatGPT), paste, and type what you want at the end. For example: *"Make the world clocks bigger and remove the search bar."*
3. Tap the **copy button under the AI's reply**. Go back to the board, tap ⚙️ → **3. Paste reply** → **Apply**.
4. Doesn't look right? Tell the AI what's wrong ("the clocks are cut off") and paste its new reply, or tap **Undo all AI changes**.

These changes are saved on the tablet. **Copy for AI** also works as a backup: paste it into an email to yourself.
If the board ever gets so messed up you can't reach ⚙️, open Chrome and go to `capeboys-crypto.github.io/dad-board/?safe`, then tap ⚙️ → **Reset to original**.

**Permanent changes to the main page (rarely needed), with ChatGPT or Claude:**
1. On github.com, open your `dad-board` repo → `index.html` → click the **Copy raw file** button (two overlapping squares).
2. Paste it into Claude or ChatGPT: *"This is my dashboard web page. Please [make the clocks bigger / add a tile showing the Bears schedule / …]. Give me back the complete file."*
3. Back on GitHub, click the **pencil ✏️** on `index.html`, select everything (Ctrl+A), paste the new version, then click **Commit changes**.
4. Wait about a minute, then close and reopen the board on the tablet.
If it breaks, GitHub keeps every version: open **History** on the file to go back. If the AI's answer cuts off partway, ask it to "continue" and paste both parts together.

## 1. Put it online (free, GitHub Pages)
1. Create a GitHub repo and upload `index.html`, `manifest.json`, `icon.svg`, `icon-192.png` and `icon-512.png`.
2. Go to Settings → Pages → Deploy from branch → `main` / root.
3. The board will be at `https://<you>.github.io/<repo>/`.

## 2. Stocks + news proxy (free, Cloudflare Workers, ~5 min)
Weather, clocks, agenda, countdowns and to-do work without it.
1. Sign up at dash.cloudflare.com → Workers & Pages → Create → Worker.
2. Replace the code with `worker.js` and click Deploy.
3. Copy the worker URL into `proxy: '...'` in `index.html`.

## 3. Set up the tablet
1. Open the board URL in Chrome → ⋮ → **Add to Home screen** → **Install**. Launch it from the new icon to get full screen.
2. Settings → About tablet → Software information → tap **Build number** 7 times. Then Settings → Developer options → **Stay awake** ON. Keep the tablet plugged in.
3. Optional: Settings → Security → **Pin windows**, so nobody swipes out of it by accident.

Edits go live when the board reloads. It reloads itself every 6 hours, or you can close and reopen the app.
