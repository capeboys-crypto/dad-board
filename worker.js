// Cloudflare Worker (free): lets the board read news feeds and your Google Calendars,
// which block direct browser requests.
// Only forwards to the sites below, so it can't be abused as an open proxy.
const ALLOW = [
  'feeds.npr.org', 'abcnews.go.com', 'www.cbsnews.com', 'feeds.nbcnews.com',   // national news
  'www.14news.com', 'www.tristatehomepage.com',                                  // local news
  'www.espn.com', 'www.cbssports.com', 'sports.yahoo.com',                       // sports
  'query1.finance.yahoo.com',                                                    // stocks (if added back)
];

// Only your own board's web page may ask for your calendar events.
// (Your board is at https://<github-username>.github.io/dad-board/ so this is just the first part.)
const CAL_ORIGIN = 'https://capeboys-crypto.github.io';

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.searchParams.has('cal')) return calendar(req, env);
    let target;
    try { target = new URL(u.searchParams.get('url')); } catch { return new Response('bad url', { status: 400 }); }
    if (target.protocol !== 'https:' || !ALLOW.includes(target.hostname)) return new Response('not allowed', { status: 403 });
    const r = await fetch(target, { headers: { 'User-Agent': 'Mozilla/5.0' }, cf: { cacheTtl: 120 } });
    return new Response(r.body, {
      status: r.status,
      headers: { 'Content-Type': r.headers.get('Content-Type') || 'text/plain', 'Access-Control-Allow-Origin': '*' },
    });
  },
};

/* ================= Google Calendar (private iCal links) ================= */
// The private links are stored in Cloudflare as a secret named CALENDAR_URLS (never in GitHub).
async function calendar(req, env) {
  if (req.headers.get('Origin') !== CAL_ORIGIN) return new Response('not allowed', { status: 403 });
  const headers = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': CAL_ORIGIN };
  const urls = String(env.CALENDAR_URLS || '').split(/[\s,]+/).filter(Boolean);
  const from = Date.now() - 36 * 36e5, to = Date.now() + 75 * 864e5;
  const events = [];
  let failed = 0;
  await Promise.all(urls.map(async (raw, i) => {
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:' || url.hostname !== 'calendar.google.com') throw Error('not a Google Calendar link');
      const r = await fetch(url, { cf: { cacheTtl: 300 } });
      if (!r.ok) throw Error('Error ' + r.status);
      events.push(...expand(parseIcs(await r.text()), from, to));
    } catch (e) { failed++; }
  }));
  events.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  return new Response(JSON.stringify({ events, failed }), { headers });
}

function parseIcs(text) {
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const out = []; let cur = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') { cur = {}; continue; }
    if (line === 'END:VEVENT') { if (cur) out.push(cur); cur = null; continue; }
    if (!cur) continue;
    const m = line.match(/^([A-Za-z-]+)((?:;[^:]*)?):(.*)$/);
    if (!m) continue;
    const name = m[1].toUpperCase(), params = {};
    m[2].split(';').filter(Boolean).forEach(p => { const [k, ...v] = p.split('='); params[k.toUpperCase()] = v.join('=').replace(/"/g, ''); });
    (cur[name] = cur[name] || []).push({ params, value: m[3] });
  }
  return out;
}

const unesc = s => String(s || '').replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1');

// Time zones: turn "9:00 in America/Chicago" into a real moment in time.
function tzOffset(ts, tz) {
  const p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
    .formatToParts(new Date(ts)).forEach(x => { p[x.type] = +x.value; });
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ts / 1000) * 1000;
}
function wallToInstant(wall, tz) {
  if (tz === 'UTC') return wall;
  try { let t = wall - tzOffset(wall, tz); t = wall - tzOffset(t, tz); return t; } catch { return wall; }
}

// Read a date/time line. "wall" is the clock time as written (treated as if it were UTC).
function when(prop) {
  if (!prop) return null;
  const v = prop.value, m = v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/);
  if (!m) return null;
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  if (!m[4]) return { allDay: true, wall, tz: 'UTC' };
  const tz = m[7] ? 'UTC' : (prop.params.TZID || 'UTC');
  return { allDay: false, wall, tz, at: wallToInstant(wall, tz) };
}
const instant = w => (w.allDay ? w.wall : w.at);

const DOW = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
const DAY = 864e5;

function rule(prop) {
  if (!prop) return null;
  const r = {};
  prop.value.split(';').forEach(kv => { const [k, v] = kv.split('='); r[k.toUpperCase()] = v; });
  return {
    freq: r.FREQ, interval: +(r.INTERVAL || 1), count: r.COUNT ? +r.COUNT : 0,
    until: r.UNTIL ? when({ value: r.UNTIL, params: {} }) : null,
    byday: r.BYDAY ? r.BYDAY.split(',').map(s => { const m = s.match(/^([+-]?\d+)?([A-Z]{2})$/); return m ? { n: +(m[1] || 0), dow: DOW[m[2]] } : null; }).filter(Boolean) : [],
    bymonthday: r.BYMONTHDAY ? r.BYMONTHDAY.split(',').map(Number) : [],
    bymonth: r.BYMONTH ? r.BYMONTH.split(',').map(Number) : [],
  };
}

function expand(events, from, to) {
  const overrides = {}, cancelled = e => (e.STATUS || [{}])[0].value === 'CANCELLED';
  events.forEach(e => {
    if (!e['RECURRENCE-ID']) return;
    const id = when(e['RECURRENCE-ID'][0]);
    if (id) (overrides[e.UID[0].value] = overrides[e.UID[0].value] || new Set()).add(instant(id));
  });
  const out = [];
  const emit = (e, s, en) => {
    const a = instant(s), b = en ? instant(en) : a;
    if (b < from && a < from) return; if (a > to) return;
    const iso = t => new Date(t).toISOString();
    const day = t => iso(t).slice(0, 10);
    out.push({ name: unesc((e.SUMMARY || [{ value: '(No title)' }])[0].value), allDay: s.allDay, start: s.allDay ? day(a) : iso(a), end: s.allDay ? day(b) : iso(b) });
  };
  for (const e of events) {
    if (cancelled(e) || !e.DTSTART) continue;
    const s = when(e.DTSTART[0]); if (!s) continue;
    let en = when((e.DTEND || [])[0]);
    const dur = en ? instant(en) - instant(s) : (s.allDay ? DAY : 0);
    const uid = e.UID ? e.UID[0].value : '';
    if (e['RECURRENCE-ID'] || !e.RRULE) { emit(e, s, { allDay: s.allDay, wall: instant(s) + dur, at: instant(s) + dur }); continue; }
    const rr = rule(e.RRULE[0]); if (!rr) continue;
    const skip = new Set(overrides[uid] || []);
    (e.EXDATE || []).forEach(x => x.value.split(',').forEach(v => { const w = when({ value: v, params: x.params }); if (w) skip.add(instant(w)); }));
    const day0 = Math.floor(s.wall / DAY) * DAY, timeOfDay = s.wall - day0;
    const startWeek = day0 - ((new Date(day0).getUTCDay() + 6) % 7) * DAY; // Monday of the first week
    const startMonth = new Date(day0).getUTCFullYear() * 12 + new Date(day0).getUTCMonth();
    const last = Math.min(rr.until ? rr.until.wall : Infinity, to + 2 * DAY);
    let count = 0;
    for (let d = day0, guard = 0; d <= last && guard < 20000; d += DAY, guard++) {
      const dt = new Date(d), dow = dt.getUTCDay(), dom = dt.getUTCDate(), mon = dt.getUTCMonth();
      const dim = new Date(Date.UTC(dt.getUTCFullYear(), mon + 1, 0)).getUTCDate();
      let ok = false;
      if (rr.freq === 'DAILY') ok = Math.round((d - day0) / DAY) % rr.interval === 0;
      else if (rr.freq === 'WEEKLY') ok = Math.round((d - ((dow + 6) % 7) * DAY - startWeek) / (7 * DAY)) % rr.interval === 0 && (rr.byday.length ? rr.byday.some(b => b.dow === dow) : dow === new Date(day0).getUTCDay());
      else if (rr.freq === 'MONTHLY') {
        ok = (dt.getUTCFullYear() * 12 + mon - startMonth) % rr.interval === 0;
        if (ok && rr.bymonthday.length) ok = rr.bymonthday.some(n => (n > 0 ? n === dom : dim + n + 1 === dom));
        else if (ok && rr.byday.length) ok = rr.byday.some(b => b.dow === dow && (!b.n || (b.n > 0 ? b.n === Math.ceil(dom / 7) : b.n === -Math.ceil((dim - dom + 1) / 7))));
        else if (ok) ok = dom === new Date(day0).getUTCDate();
      } else if (rr.freq === 'YEARLY') {
        ok = (dt.getUTCFullYear() - new Date(day0).getUTCFullYear()) % rr.interval === 0 && mon === (rr.bymonth[0] ? rr.bymonth[0] - 1 : new Date(day0).getUTCMonth()) && dom === (rr.bymonthday[0] || new Date(day0).getUTCDate());
      }
      if (!ok) continue;
      if (rr.count && ++count > rr.count) break;
      const wall = d + timeOfDay, at = s.allDay ? wall : wallToInstant(wall, s.tz);
      if (skip.has(at)) continue;
      emit(e, { allDay: s.allDay, wall, at }, { allDay: s.allDay, wall: at + dur, at: at + dur });
    }
  }
  return out;
}
