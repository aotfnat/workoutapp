// service-worker.js
// Version 11.8 — Cache bump to pick up app.js and index.html (distance-exercise
// Work model, Power guards, Work/time Power, Recalculate History button)
// Version 11.7 — Cache bump to pick up app.js, index.html and styles.css
// (Progress Top button, app-wide zoom / horizontal-scroll lock)
// Version 11.6 — Cache bump to pick up app.js, index.html and exercise-library.js
// (instant in-app update reload, Progress group charts, custom-exercise muscle
// field). Install now fetches app files with cache: 'reload' so the new cache
// never snapshots stale copies from the browser's HTTP cache.
// Version 11.5 — Cache bump to pick up app.js and styles.css (local-day
// calendar/filenames, Plan tab landscape side-scroll fix)
// Version 11.4 — Cache bump to pick up app.js, index.html and styles.css
// (custom library export/import, Plan tab accordion/zoom/chevron changes)
// Version 11.3 — Cache bump to pick up app.js (laterality icon in the
// "Last time" block, Added Weight carry-forward between sets)
// Version 11.2.1 — Cache bump to pick up app.js (restart-from-review,
// cancel-from-review, superset-member library search)

const CACHE_NAME = 'fitness-app-v11.8';

const BASE = self.location.pathname.replace(/\/service-worker\.js$/, '');
const urlsToCache = [
    BASE + '/',
    BASE + '/index.html',
    BASE + '/styles.css',
    BASE + '/app.js',
    BASE + '/exercise-library.js',
    'https://cdn.jsdelivr.net/npm/chart.js'
];

// ── Install: cache all app files ─────────────────────────────────
self.addEventListener('install', event => {
    // cache: 'reload' bypasses the browser's HTTP cache (GitHub Pages sends
    // max-age=600), so a fresh install can never snapshot stale copies of the
    // app files into the new cache.
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache.map(u => new Request(u, { cache: 'reload' }))))
    );
    // Don't wait for old SW to finish — take over immediately on update
    self.skipWaiting();
});

// ── Activate: delete old caches, claim all clients ───────────────
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// ── Fetch: cache-first for app files, network-first for others ───
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => response || fetch(event.request))
    );
});

// ── Message: force update on demand from the app ─────────────────
// When the app posts { action: 'skipWaiting' }, the new SW activates
// immediately and the app reloads to pick up fresh files.
self.addEventListener('message', event => {
    if (event.data?.action === 'skipWaiting') {
        self.skipWaiting();
    }
});
