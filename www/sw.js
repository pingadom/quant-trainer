// Offline support. Network-first so updates show up immediately when online;
// falls back to the cached copy when offline. Bump VERSION when the file list changes.
const VERSION = 'qt-0.75.1'; // keep in step with QT.VERSION in js/core.js
const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'js/theme.js',
  'js/config.js',
  'js/core.js',
  'js/platform.js',
  'js/backup-file.js',
  'js/gens-interview.js',
  'js/gens-foundations.js',
  'js/gens-extra.js',
  'js/topics.js',
  'js/cases.js',
  'js/bank.js',
  'js/bank-reports.js',
  'js/bank-classics.js',
  'js/bank-web.js',
  'js/bank-library.js',
  'js/bank-lib-bs.js',
  'js/bank-lib-ep.js',
  'js/bank-lib-xy.js',
  'js/bank-lib-ah.js',
  'js/bank-lib-qf.js',
  'js/bank-hints.js',
  'js/bank-solutions.js',
  'js/keypad.js',
  'js/review.js',
  'js/coach.js',
  'js/estimate.js',
  'js/mental-tips.js',
  'js/mental.js',
  'js/flow.js',
  'js/ft60.js',
  'js/market.js',
  'js/lab.js',
  'js/chart.js',
  'js/pace.js',
  'js/quote.js',
  'js/kelly.js',
  'js/figgie.js',
  'js/daily.js',
  'js/today.js',
  'js/seq.js',
  'js/games.js',
  'js/oa.js',
  'js/talk.js',
  'js/demo.js',
  'js/socratic.js',
  'js/ui.js',
  'js/flair.js',
  'js/views/home.js',
  'js/views/practice.js',
  'js/views/coach.js',
  'js/views/bank.js',
  'js/views/cases.js',
  'js/views/more.js',
  'js/views/roadmap.js',
  'js/views/progress.js',
  'js/views/appearance.js',
  'js/views/tour.js',
  'js/hb-figs.js',
  'js/hb-widgets.js',
  'js/hb-part1.js',
  'js/hb-part2.js',
  'js/hb-part3.js',
  'js/hb-part4.js',
  'js/hb-part5.js',
  'js/hb-part6.js',
  'js/dev-part1.js',
  'js/dev-part2.js',
  'js/dev-part3.js',
  'js/dev-part4.js',
  'js/dev-part5.js',
  'js/dev-part6.js',
  'js/devbook-content.js',
  'js/handbook-content.js',
  'js/views/handbook.js',
  'js/views/search.js',
  'js/views/plan.js',
  'js/tricks.js',
  'js/cards-python.js',
  'js/flashcards.js',
  'js/stories.js',
  'js/screen.js',
  'js/adapt.js',
  'js/code-problems.js',
  'js/code-quiz.js',
  'js/design-problems.js',
  'js/design.js',
  'js/screening-content.js',
  'js/screening.js',
  'js/spotting-content.js',
  'js/spotting.js',
  'js/fundamentals-content.js',
  'js/fundamentals.js',
  'js/round2-guide.js',
  'js/round2-day.js',
  'js/round2-leet.js',
  'js/round2-ladder.js',
  'js/round2.js',
  'js/swe.js',
  'js/code.js',
  'js/code-worker.js',
  'js/sse-content.js',
  'js/sse.js',
  'js/sse-sim.js',
  'js/sse-mock.js',
  'js/sse-py.js',
  'js/data-drills.js',
  'js/data.js',
  'js/app.js',
  'privacy.html',
  'fonts/plex-sans.woff2',
  'fonts/plex-mono-400.woff2',
  'fonts/plex-mono-600.woff2',
  'fonts/newsreader.woff2',
  'fonts/newsreader-italic.woff2',
  'fonts/kalam-400.woff2',
  'fonts/kalam-700.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    // 'no-cache' revalidates with the server (cheap 304s), so a fresh deploy never mixes
    // old and new files from the browser's HTTP cache.
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html')))
  );
});
