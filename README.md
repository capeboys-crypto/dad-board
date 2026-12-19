# Dad's Board

A free, self-hosted wall dashboard for the Galaxy Tab A9+. Everything you'd want to change is in the `CONFIG` block at the top of `index.html`: city, clocks, stocks, countdowns, quotes, links and night-dim hours.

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
