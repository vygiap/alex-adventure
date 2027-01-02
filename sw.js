// Lets the game open without internet after the first visit. Uses the newest files whenever it is online.
const CACHE = 'ember-trail';
const FILES = ['./', 'css/style.css', 'js/main.js', 'js/world.js', 'js/ui.js', 'js/puzzles.js', 'js/build.js', 'js/chance.js', 'js/daily.js', 'js/caves.js', 'js/moth.js', 'js/fire.js', 'js/marsh.js', 'js/snow.js', 'js/sky.js', 'js/giant.js', 'js/sea.js', 'js/octopus.js', 'js/desert.js', 'js/worm.js', 'js/castle.js', 'js/clank.js', 'js/ride.js', 'js/train.js', 'js/land.js', 'js/mole.js', 'js/rails.js', 'js/tracks.js', 'js/shine.js', 'js/badges.js', 'js/player.js', 'js/trail.js', 'js/animals.js', 'js/music.js', 'js/save.js', 'js/log.js', 'js/report.js', 'js/send.js', 'js/story.js', 'vendor/three.module.min.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-512.png',
  'island/', 'island/island.css', 'island/js/main.js', 'island/js/scene.js', 'island/js/days.js', 'island/js/icons.js',
  'camp/', 'camp/camp.css', 'camp/js/main.js', 'camp/js/scene.js', 'camp/js/raids.js', 'camp/js/pack.js', 'camp/js/giant.js', 'camp/js/icons.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Always ask the server for the current file, so an update never mixes old and new files.
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
