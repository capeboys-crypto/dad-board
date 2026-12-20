// Board logic. Settings live in config.js, look and layout in style.css.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r0 = n => Math.round(n);

// Render a tile on a timer. Keeps the last good content if a refresh fails (flaky wifi).
function tile(id, ms, load) {
  const el = document.getElementById(id);
  const go = async () => {
    try { el.innerHTML = await load(); el.dataset.ok = 1; }
    catch (e) { console.warn(id, e); if (!el.dataset.ok) el.innerHTML = `<p class="dim">${esc(e.message)}</p>`; }
  };
  go(); setInterval(go, ms);
}

async function proxied(url) {
  if (!CONFIG.proxy) throw Error('Needs the free proxy (see README)');
  const r = await fetch(CONFIG.proxy + '?url=' + encodeURIComponent(url));
  if (!r.ok) throw Error('Error ' + r.status);
  return r;
}

function lineSvg(vals, { labels = false, stretch = false, zero = false } = {}) {
  const w = 300, h = 100, pad = labels ? 18 : 2;
  let min = Math.min(...vals), max = Math.max(...vals);
  if (zero) { min = Math.min(min, 0); max = Math.max(max, 0); }
  const rng = max - min || 1, X = i => pad + i * (w - 2 * pad) / (vals.length - 1 || 1), Y = v => h - pad - (v - min) / rng * (h - 2 * pad);
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" ${stretch ? 'preserveAspectRatio="none"' : ''}>`;
  if (zero) s += `<line x1="0" x2="${w}" y1="${Y(0)}" y2="${Y(0)}" stroke="#555" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`;
  s += `<polyline fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke" points="${vals.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/>`;
  if (labels) vals.forEach((v, i) => s += `<text x="${X(i)}" y="${Y(v) - 5}" text-anchor="middle">${v.toFixed(1)}°</text>`);
  return s + '</svg>';
}

/* ---------- dates & holidays ---------- */
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysUntil = d => Math.round((startOfDay(d) - startOfDay(new Date())) / 864e5);
// nth weekday of month (m 0-based, dow 0=Sun); n = -1 means last
function nth(y, m, dow, n) {
  if (n < 0) { const d = new Date(y, m + 1, 0); d.setDate(d.getDate() - (d.getDay() - dow + 7) % 7); return d; }
  const d = new Date(y, m, 1); d.setDate(1 + (dow - d.getDay() + 7) % 7 + 7 * (n - 1)); return d;
}
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1);
}
const holidays = y => [
  ["New Year's Day", new Date(y, 0, 1)], ['Martin Luther King Jr. Day', nth(y, 0, 1, 3)], ["Valentine's Day", new Date(y, 1, 14)],
  ["Presidents' Day", nth(y, 1, 1, 3)], ["St. Patrick's Day", new Date(y, 2, 17)], ['Easter', easter(y)],
  ["Mother's Day", nth(y, 4, 0, 2)], ['Memorial Day', nth(y, 4, 1, -1)], ["Father's Day", nth(y, 5, 0, 3)],
  ['Juneteenth', new Date(y, 5, 19)], ['Independence Day', new Date(y, 6, 4)], ['Labor Day', nth(y, 8, 1, 1)],
  ['Columbus Day', nth(y, 9, 1, 2)], ['Halloween', new Date(y, 9, 31)], ['Veterans Day', new Date(y, 10, 11)],
  ['Thanksgiving', nth(y, 10, 4, 4)], ['Christmas Eve', new Date(y, 11, 24)], ['Christmas Day', new Date(y, 11, 25)],
  ["New Year's Eve", new Date(y, 11, 31)],
].map(([name, date]) => ({ name, date }));
console.assert(
  ymd(nth(2026, 10, 4, 4)) === '2026-11-26' && ymd(nth(2026, 4, 1, -1)) === '2026-05-25' &&
  ymd(nth(2026, 9, 1, 2)) === '2026-10-12' && ymd(easter(2026)) === '2026-04-05' && ymd(easter(2025)) === '2025-04-20',
  'holiday math broken');

const calBox = d => `<div class="cal"><small>${d.toLocaleDateString('en-US', { month: 'short' })}</small><b>${d.getDate()}</b></div>`;

/* ---------- weather (Open-Meteo, free, no key) ---------- */
function wxIcon(code, day = 1) {
  if (code === 0) return day ? '☀️' : '🌙';
  if (code <= 2) return day ? '🌤️' : '☁️';
  if (code === 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 57) return '🌦️';
  if (code <= 67 || (code >= 80 && code <= 82)) return '🌧️';
  if (code <= 86) return '🌨️';
  return '⛈️';
}
const wxText = c => c === 0 ? 'Clear' : c === 1 ? 'Mostly clear' : c === 2 ? 'Partly cloudy' : c === 3 ? 'Cloudy' : c <= 48 ? 'Fog' :
  c <= 55 ? 'Drizzle' : c <= 57 ? 'Freezing drizzle' : c <= 65 ? 'Rain' : c <= 67 ? 'Freezing rain' : c <= 77 ? 'Snow' :
  c <= 82 ? 'Showers' : c <= 86 ? 'Snow showers' : 'Thunderstorms';
const compass = deg => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8];
const hourIdx = (h, c) => Math.max(0, h.time.indexOf(c.time.slice(0, 13) + ':00'));
const dayName = (s, i) => i === 0 ? 'Today' : parseYmd(s).toLocaleDateString('en-US', { weekday: 'short' });
const radarSrc = () => `https://radar.weather.gov/ridge/standard/${CONFIG.radar}_loop.gif?t=${Math.floor(Date.now() / 3e5)}`;

let wx; // latest forecast, shared by the tile and the close-up view
tile('wx', 15 * 60e3, async () => {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${CONFIG.lat}&longitude=${CONFIG.lon}` +
    '&current=temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m' +
    '&hourly=temperature_2m,weather_code,is_day,precipitation_probability' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max' +
    '&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=8';
  const res = await fetch(u); if (!res.ok) throw Error('Weather error ' + res.status);
  wx = await res.json();
  const { current: c, hourly: h, daily: d } = wx;
  const i0 = hourIdx(h, c), idx = [0, 6, 12, 18, 24].map(k => i0 + k);
  const hour = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric' });
  return `<div class="row"><span class="big">${wxIcon(c.weather_code, c.is_day)} ${r0(c.temperature_2m)}°</span>
      <div><b style="font-size:1.2rem">${esc(CONFIG.city)}</b><br><small>${wxText(c.weather_code)}<br>↑ ${r0(d.temperature_2m_max[0])}° &nbsp;↓ ${r0(d.temperature_2m_min[0])}°</small></div>
      <small class="dim" style="margin-left:auto;align-self:flex-start">Details ›</small></div>
    <small class="dim" style="margin:.3rem 0 .6rem">Feels like ${r0(c.apparent_temperature)}° · Rain ${d.precipitation_probability_max[0]}% · Wind ${r0(c.wind_speed_10m)} mph</small>
    <div class="ticks">${idx.map(i => `<span>${wxIcon(h.weather_code[i], h.is_day[i])}</span>`).join('')}</div>
    ${lineSvg(idx.map(i => h.temperature_2m[i]), { labels: true })}
    <div class="ticks">${idx.map((i, k) => `<small>${k ? hour(h.time[i]) : 'Now'}</small>`).join('')}</div>
    <div class="days">${[1, 2, 3, 4, 5].map(i => `<div><small>${dayName(d.time[i], i).toUpperCase()}</small>
      <span>${wxIcon(d.weather_code[i])}</span><small>${r0(d.temperature_2m_max[i])}° <span class="dim">${r0(d.temperature_2m_min[i])}°</span></small></div>`).join('')}</div>`;
});

// Radar tile: National Weather Service animated loop, refreshed every 5 minutes
$('#radar').innerHTML = `<img alt="Weather radar" src="${radarSrc()}"><span>Radar · tap to enlarge</span>`;
setInterval(() => { $('#radar img').src = radarSrc(); }, 5 * 60e3);

// Close-up view: tap the weather or radar tile
let wxdTimer;
function openWx(toRadar) {
  if (!wx) return;
  const { current: c, hourly: h, daily: d } = wx, i0 = hourIdx(h, c), days = [0, 1, 2, 3, 4, 5, 6];
  const t = s => new Date(s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const lo = Math.min(...days.map(i => d.temperature_2m_min[i])), hi = Math.max(...days.map(i => d.temperature_2m_max[i])), span = hi - lo || 1;
  const stats = [['Rain chance', d.precipitation_probability_max[0] + '%'], ['Humidity', c.relative_humidity_2m + '%'],
    ['Wind', `${r0(c.wind_speed_10m)} mph ${compass(c.wind_direction_10m)}`], ['Gusts', r0(c.wind_gusts_10m) + ' mph'],
    ['UV index', r0(d.uv_index_max[0])], ['Sunrise', t(d.sunrise[0])], ['Sunset', t(d.sunset[0])]];
  $('#wxdBody').innerHTML = `
    <div class="row" style="gap:1.2rem"><span style="font-size:4.5rem">${wxIcon(c.weather_code, c.is_day)}</span>
      <div><div style="font-size:3.8rem;font-weight:300;line-height:1">${r0(c.temperature_2m)}°</div>
      <div style="font-size:1.2rem">${wxText(c.weather_code)} · Feels like ${r0(c.apparent_temperature)}°</div>
      <small class="dim">${esc(CONFIG.city)} · High ${r0(d.temperature_2m_max[0])}° · Low ${r0(d.temperature_2m_min[0])}°</small></div></div>
    <div class="stats">${stats.map(([k, v]) => `<div><small class="dim">${k}</small><b>${v}</b></div>`).join('')}</div>
    <h3>Next 24 hours</h3>
    <div class="hourly">${Array.from({ length: 24 }, (_, k) => i0 + k).map(i => `<div><small>${i === i0 ? 'Now' : new Date(h.time[i]).toLocaleTimeString('en-US', { hour: 'numeric' })}</small>
      <span>${wxIcon(h.weather_code[i], h.is_day[i])}</span><b>${r0(h.temperature_2m[i])}°</b><small class="rain">${h.precipitation_probability[i] ? h.precipitation_probability[i] + '%' : ''}</small></div>`).join('')}</div>
    <h3>7 days</h3>
    ${days.map(i => { const a = d.temperature_2m_min[i], b = d.temperature_2m_max[i];
      return `<div class="day"><span>${dayName(d.time[i], i)}</span><span>${wxIcon(d.weather_code[i])}</span><span>${wxText(d.weather_code[i])}</span>
        <small class="rain">${d.precipitation_probability_max[i] ? d.precipitation_probability_max[i] + '%' : ''}</small><span class="dim">${r0(a)}°</span>
        <div class="bar"><i style="left:${(a - lo) / span * 100}%;width:${(b - a) / span * 100}%"></i></div><span>${r0(b)}°</span></div>`; }).join('')}
    <h3>Radar</h3><img id="radarBig" class="radarBig" alt="Weather radar" src="${radarSrc()}">`;
  $('#wxd').showModal();
  $('#wxd').scrollTop = 0;
  if (toRadar) $('#radarBig').scrollIntoView();
  clearTimeout(wxdTimer); wxdTimer = setTimeout(() => $('#wxd').close(), 3 * 60e3); // don't cover the board forever
}
$('#wx').onclick = () => openWx(false);
$('#radar').onclick = () => openWx(true);
$('#wxdClose').onclick = () => $('#wxd').close();
$('#wxd').onclick = e => { if (e.target.id === 'wxd') $('#wxd').close(); }; // tap outside to close

/* ---------- to-do (saved on the tablet) ---------- */
let todos = JSON.parse(localStorage.todos || '[]');
function renderTodos() {
  $('#todoL').innerHTML = todos.map((t, i) => ({ t, i })).sort((a, b) => a.t.done - b.t.done)
    .map(({ t, i }) => `<li class="${t.done ? 'done' : ''}"><label><input type="checkbox" data-i="${i}" ${t.done ? 'checked' : ''}>${esc(t.text)}</label><button data-del="${i}">✕</button></li>`)
    .join('') || '<li class="dim">Nothing to do 🎉</li>';
}
function saveTodos() { localStorage.todos = JSON.stringify(todos); renderTodos(); }
$('#todoF').onsubmit = e => { e.preventDefault(); const v = $('#todoIn').value.trim(); if (v) { todos.push({ text: v, done: false }); $('#todoIn').value = ''; saveTodos(); } };
$('#todoL').onclick = e => { const d = e.target.dataset; if (d.del) { todos.splice(+d.del, 1); saveTodos(); } else if (d.i) { todos[+d.i].done = e.target.checked; saveTodos(); } };
$('#clearDone').onclick = () => { todos = todos.filter(t => !t.done); saveTodos(); };
renderTodos();

/* ---------- clock ---------- */
function tick() {
  const n = new Date();
  CONFIG.clocks.forEach((c, i) => {
    const el = document.getElementById('c' + i); if (!el) return;
    let t; try { t = n.toLocaleTimeString('en-US', { timeZone: c.tz, hour: '2-digit', minute: '2-digit' }); } catch { t = '--:--'; }
    const date = n.toLocaleDateString('en-US', { timeZone: c.tz, weekday: 'long', month: 'long', day: 'numeric' });
    el.innerHTML = `<div class="time">${t}</div><div class="city">${esc(c.city)} · ${date}</div>`;
  });
}
tick(); setInterval(tick, 1000);

addEventListener('online', () => location.reload());

/* ---------- agenda (holidays computed on the tablet + Google Calendar) ---------- */
// Google Calendar events, fetched by the proxy (see README). If anything goes wrong we just skip them.
async function calendarEvents() {
  if (!CONFIG.proxy) return [];
  try {
    const r = await fetch(CONFIG.proxy + '?cal=1');
    if (!r.ok) return [];
    return ((await r.json()).events || []).map(e => e.allDay
      ? { name: e.name, allDay: true, from: parseYmd(e.start), to: parseYmd(e.end) }
      : { name: e.name, allDay: false, from: new Date(e.start), to: new Date(e.end) });
  } catch { return []; }
}
const clock12 = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

tile('ag', 10 * 60e3, async () => {
  const now = new Date(), t0 = startOfDay(now), y = t0.getFullYear(), seen = new Set(), ev = [];
  const add = e => { const k = e.name + ymd(e.date) + (e.from && !e.allDay ? e.from.getTime() : ''); if (!seen.has(k)) { seen.add(k); ev.push(e); } };
  for (const yr of [y, y + 1]) {
    holidays(yr).forEach(h => add({ name: h.name, date: h.date, allDay: true }));
    CONFIG.events.forEach(e => add({ name: e.name, date: e.date.length > 5 ? parseYmd(e.date) : parseYmd(yr + '-' + e.date), allDay: true }));
  }
  for (const c of await calendarEvents()) {
    if (c.allDay ? c.to <= t0 : c.to < now) continue; // already over
    add({ ...c, date: c.from < t0 ? t0 : startOfDay(c.from) });
  }
  const up = ev.filter(e => { const n = daysUntil(e.date); return n >= 0 && n <= 120; })
    .sort((a, b) => a.date - b.date || (b.allDay - a.allDay) || ((a.from || 0) - (b.from || 0)));
  const today = up.filter(e => daysUntil(e.date) === 0);
  const when = e => e.allDay ? 'All day' : clock12(e.from) + (e.to - e.from > 0 ? ' – ' + clock12(e.to) : '');
  return `<div class="today">${calBox(t0)}<div><h2>Agenda</h2><small>${t0.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</small></div></div>
    ${today.length ? '' : '<small class="dim" style="margin-bottom:.3rem">Nothing else today</small>'}
    <ul>${up.map(e => `<li>${calBox(e.date)}<div>${esc(e.name)}<br><small class="dim">${daysUntil(e.date) === 0 ? 'Today · ' : ''}${when(e)}</small></div></li>`).join('')}</ul>`;
});

/* ---------- markets + news (need the proxy) ---------- */
const yahoo = async (sym, interval) => {
  const j = await (await proxied(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=1d&interval=${interval}`)).json();
  return j.chart.result[0];
};
const change = m => { const p = m.regularMarketPrice, pc = m.chartPreviousClose ?? m.previousClose, ch = p - pc; return { p, ch, pct: ch / pc * 100, cls: ch >= 0 ? 'up' : 'down', sign: ch >= 0 ? '+' : '' }; };
CONFIG.indexes.slice(0, 2).forEach((ix, n) => tile('idx' + n, 5 * 60e3, async () => {
  const r = await yahoo(ix.symbol, '5m'), c = change(r.meta), pc = r.meta.chartPreviousClose ?? r.meta.previousClose;
  const pts = r.indicators.quote[0].close.filter(v => v != null).map(v => (v / pc - 1) * 100);
  return `<div class="idx row between"><b>${esc(ix.name)}</b><span class="pct ${c.cls}">${c.sign}${c.pct.toFixed(2)}%</span></div>
    <div class="${c.cls}" style="flex:1;display:flex;min-height:0;padding:.3rem 0">${pts.length > 1 ? lineSvg(pts, { stretch: true, zero: true }) : ''}</div>
    <small class="dim">${c.p.toLocaleString('en-US', { maximumFractionDigits: 2 })} <span class="${c.cls}">${c.sign}${c.ch.toFixed(2)}</span></small>`;
}));
tile('stk', 5 * 60e3, async () => {
  if (!CONFIG.proxy) await proxied('');
  const rows = await Promise.all(CONFIG.stocks.map(async ([name, sym]) => {
    try {
      const c = change((await yahoo(sym, '1d')).meta);
      return `<tr><td>${esc(name)}</td><td class="${c.cls}">${c.ch >= 0 ? '▲' : '▼'} ${Math.abs(c.ch).toFixed(2)} (${c.sign}${c.pct.toFixed(2)}%)</td><td>${c.p.toFixed(2)}</td></tr>`;
    } catch { return `<tr><td>${esc(name)}</td><td class="dim">—</td><td></td></tr>`; }
  }));
  return `<div class="row between" style="margin-bottom:.4rem"><h2>Stocks · today</h2><small class="dim">Change&nbsp;&nbsp;&nbsp;Last</small></div><table>${rows.join('')}</table>`;
});
// Read a Google News feed into simple story objects
async function stories(feed) {
  const xml = new DOMParser().parseFromString(await (await proxied(feed)).text(), 'text/xml');
  return [...xml.querySelectorAll('item')].map(it => {
    const g = t => it.querySelector(t)?.textContent || '', src = g('source');
    let title = g('title'); if (src && title.endsWith(' - ' + src)) title = title.slice(0, -(src.length + 3));
    return { title, src, srcUrl: it.querySelector('source')?.getAttribute('url') || '', link: g('link'), date: new Date(g('pubDate')) };
  });
}
const siteFeed = site => `https://news.google.com/rss/search?q=site:${site} when:3d&hl=en-US&gl=US&ceid=US:en`;
async function headlines(n) {
  let list;
  if (n.sites) { // a few from each local site, skipping stories other stations republished there
    const per = await Promise.all(n.sites.map(site => stories(siteFeed(site))
      .then(s => s.filter(x => x.srcUrl.includes(site)).slice(0, 7), () => [])));
    list = per.flat().sort((a, b) => b.date - a.date);
  } else list = await stories(n.feed);
  return list.slice(0, 20).map(s => {
    const when = s.date.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' });
    return `<a ${s.link.startsWith('https://') ? `href="${esc(s.link)}" target="_blank"` : ''}><b>${esc(s.title)}</b><small class="dim">${when} · ${esc(s.src)}</small></a>`;
  }).join('') || '<p class="dim">No stories right now</p>';
}
tile('news', 15 * 60e3, async () => {
  if (!CONFIG.proxy) await proxied('');
  const cols = await Promise.all(CONFIG.news.map(async n => {
    let body; try { body = await headlines(n); } catch { body = '<p class="dim">Couldn\'t load right now</p>'; }
    return `<div class="col"><h2>${esc(n.name)}</h2>${body}</div>`;
  }));
  return cols.join('');
});

/* ---------- always-on display behaviour ---------- */
async function keepAwake() { try { await navigator.wakeLock?.request('screen'); } catch {} }
keepAwake();
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && keepAwake());
// If opened in a normal browser tab, the first tap goes full screen
document.addEventListener('click', () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {}); }, { once: true });
function night() {
  const h = new Date().getHours(), { from, to, dim } = CONFIG.night;
  $('#dim').style.opacity = (from > to ? h >= from || h < to : h >= from && h < to) ? dim : 0;
}
night(); setInterval(night, 60e3);
setTimeout(() => location.reload(), 6 * 3600e3); // fresh start every 6h (also picks up your edits)

// Auto-update: every 5 minutes, check GitHub for changed board files and reload if anything changed.
const BOARD_FILES = ['index.html', 'config.js', 'app.js', 'style.css'];
const snapshot = async () => (await Promise.all(BOARD_FILES.map(async f => {
  const r = await fetch(`${f}?check=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw Error(f + ' ' + r.status);
  return r.text();
}))).join('\n');
let loadedFiles = null;
snapshot().then(s => { loadedFiles = s; }, () => {});
setInterval(async () => {
  try { const s = await snapshot(); if (loadedFiles === null) loadedFiles = s; else if (s !== loadedFiles) location.reload(); } catch {}
}, 5 * 60e3);
