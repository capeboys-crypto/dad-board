/* ============ EDIT THIS TO CUSTOMIZE THE BOARD ============ */
const CONFIG = {
  city: 'Chicago', lat: 41.88, lon: -87.63,
  clocks: [
    { city: 'London',   tz: 'Europe/London' },
    { city: 'Tokyo',    tz: 'Asia/Tokyo' },
    { city: 'New York', tz: 'America/New_York' },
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
  // date: 'MM-DD' repeats every year, 'YYYY-MM-DD' is a one-time date
  countdowns: [
    { name: 'Vacation',  date: '2027-03-15' },
    { name: 'Christmas', date: '12-25' },
  ],
  events: [ // extra agenda items, same date format
    // { name: "Mom's Birthday", date: '04-12' },
  ],
  newsFeed: 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en',
  quotes: [
    ['You can\u2019t go back and change the beginning, but you can start where you are and change the ending.', 'C.S. Lewis'],
    ['The best time to plant a tree was 20 years ago. The second best time is now.', 'Proverb'],
    ['Whether you think you can, or you think you can\u2019t \u2013 you\u2019re right.', 'Henry Ford'],
    ['It always seems impossible until it\u2019s done.', 'Nelson Mandela'],
    ['Do what you can, with what you have, where you are.', 'Theodore Roosevelt'],
    ['Well done is better than well said.', 'Benjamin Franklin'],
    ['Happiness is not something ready made. It comes from your own actions.', 'Dalai Lama'],
  ],
  proxy: '', // your Cloudflare Worker URL, e.g. 'https://dad-board.yourname.workers.dev' (needed for stocks + news)
  night: { from: 23, to: 6, dim: 0.85 }, // dim the screen 11pm–6am
};
/* ================================================= */
