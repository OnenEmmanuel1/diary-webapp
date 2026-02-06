const staticCacheName = 'diary-v6'; // Updated version
const assets = [
    '/',
    '/app.js',
    '/manifest.json',
    '/homepage.css',
    '/dashboard.css',
    '/auth.css',
    '/new.css',
    '/entries.css',
    '/image/main-logo.png',
    '/image/hero_illustration_diary.png',
    '/fontawesome-free-6.7.2-web/fontawesome-free-6.7.2-web/css/all.min.css',
    '/matthieua-WOW-07a2b50/css/libs/animate.css',
    '/matthieua-WOW-07a2b50/dist/wow.min.js',

];

// Install service worker
self.addEventListener('install', evt => {
    console.log('service worker has been installed');
    evt.waitUntil(
        caches.open(staticCacheName).then(cache => {
            console.log('caching shell assets');
            return cache.addAll(assets);
        })
    );
});

// Activate event
self.addEventListener("activate", evt => {
    console.log('service worker activated');
    evt.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(keys
                .filter(key => key !== staticCacheName)
                .map(key => caches.delete(key))
            );
        })
    );
});

// Fetch event
self.addEventListener('fetch', evt => {
    // console.log('fetch event', evt);
    evt.respondWith(
        caches.match(evt.request).then(cacheRes => {
            return cacheRes || fetch(evt.request).catch(() => {
                // Optional: Return fallback page for HTML requests if offline
                if (evt.request.headers.get('accept').includes('text/html')) {
                    // Fallback to home/offline page
                    return caches.match('/');
                }
            });
        })
    );
});