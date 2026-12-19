/* ============ EDIT THIS TO CUSTOMIZE THE BOARD ============ */
const CONFIG = {
  city: 'Evansville', lat: 37.96, lon: -87.64, // ZIP 47712
  radar: 'KVWX', // National Weather Service radar station (Evansville)
  clocks: [
    { city: 'Evansville', tz: 'America/Chicago' },
  ],
  links: [
    { name: 'YouTube', url: 'https://youtube.com' },
    { name: 'X',       url: 'https://x.com' },
    { name: 'Amazon',  url: 'https://amazon.com' },
    { name: 'Yahoo',   url: 'https://yahoo.com' },
  ],
  index: { name: 'S&P 500', symbol: '^GSPC' },
  stocks: [ // [display name, ticker]
    ['AT&T','T'], ['Coca-Cola','KO'], ['Tesla','TSLA'], ['Walmart','WMT'], ['Apple','AAPL'],
    ['Disney','DIS'], ['Google','GOOGL'], ['Bank of America','BAC'], ['Amazon','AMZN'], ['Nvidia','NVDA'], ['Meta','META'],
  ],
  events: [ // extra agenda items. date: 'MM-DD' repeats every year, 'YYYY-MM-DD' is one time
    // { name: "Mom's Birthday", date: '04-12' },
  ],
  newsFeed: 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en',
  proxy: 'https://dad-board.capeboys.workers.dev', // Cloudflare Worker: stocks, news and Google Calendar
  night: { from: 23, to: 6, dim: 0.85 }, // dim the screen 11pm–6am
};
/* ================================================= */
