/* ============ EDIT THIS TO CUSTOMIZE THE BOARD ============ */
const CONFIG = {
  city: 'Evansville', lat: 37.96, lon: -87.64, // ZIP 47712
  radar: 'KVWX', // National Weather Service radar station (Evansville)
  clocks: [
    { city: 'Evansville', tz: 'America/Chicago' },
  ],
  events: [ // extra agenda items. date: 'MM-DD' repeats every year, 'YYYY-MM-DD' is one time
    // { name: "Mom's Birthday", date: '04-12' },
  ],
  // News columns. Each mixes its sources, newest first, up to 20 stories.
  // A new source's website must also be added to ALLOW in worker.js (Cloudflare).
  news: [
    { name: 'National', sources: [
      { name: 'NPR',      feed: 'https://feeds.npr.org/1001/rss.xml' },
      { name: 'ABC News', feed: 'https://abcnews.go.com/abcnews/topstories' },
      { name: 'CBS News', feed: 'https://www.cbsnews.com/latest/rss/main' },
      { name: 'NBC News', feed: 'https://feeds.nbcnews.com/nbcnews/public/news' },
    ] },
    { name: 'Local', sources: [
      { name: '14 News',         feed: 'https://www.14news.com/arc/outboundfeeds/rss/?outputType=xml' },
      { name: 'Eyewitness News', feed: 'https://www.tristatehomepage.com/feed/' },
    ] },
    { name: 'Sports', sources: [
      { name: 'ESPN',         feed: 'https://www.espn.com/espn/rss/news' },
      { name: 'CBS Sports',   feed: 'https://www.cbssports.com/rss/headlines/' },
    ] },
  ],
  proxy: 'https://dad-board.capeboys.workers.dev', // Cloudflare Worker: news feeds and Google Calendar
  night: { from: 23, to: 6, dim: 0.85 }, // dim the screen 11pm–6am
};
/* ================================================= */
