/* ============================================================
   sw.js — Service Worker (cache offline)
   QuizPro v2.0
============================================================ */

const CACHE_NAME = 'quizpro-v2';

const ASSETS = [
  './',
  './index.html',
  './css/base.css',
  './css/components.css',
  './css/screens.css',
  './css/animations.css',
  './js/db.js',
  './js/quizzes.js',
  './js/state.js',
  './js/utils.js',
  './js/auth.js',
  './js/home.js',
  './js/quiz-engine.js',
  './js/result.js',
  './js/admin.js',
  './js/app.js',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(cached => cached || fetch(event.request))
      .catch(() => caches.match('./index.html'))
  );
});
