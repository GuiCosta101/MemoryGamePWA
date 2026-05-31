const CACHE_NAME = 'memory-game-v1';

const urlsToCache = [
  '/',
  '/index.html',
  '/pages/game.html',
  '/offline.html',
  '/css/reset.css',
  '/css/login.css',
  '/css/game.css',
  '/js/login.js',
  '/js/game.js',
  '/js/pwa.js',
  '/manifest.json',
  '/images/logo.png',
  '/images/logo-192.png',
  '/images/logo-512.png',
  '/images/pedradorei.png',
  '/images/backgroudreino.png',
  '/images/wallpaper.png'
];

// Adicionar personagens ao cache
const characters = [
  'hiena', 'mufasa', 'nala', 'pumba', 'rafiki',
  'sarabi', 'scar', 'simba', 'timao', 'zazu'
];

characters.forEach((character) => {
  urlsToCache.push(`/images/${character}.png`);
});

const addUrlsToCache = async (cache) => {
  console.log('[SW] Cacheando arquivos...');
  
  for (const url of urlsToCache) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        await cache.put(url, response);
        console.log(`[SW] Cacheado com sucesso: ${url}`);
      } else {
        console.warn(`[SW] Arquivo não encontrado (${response.status}): ${url}`);
      }
    } catch (error) {
      console.warn(`[SW] Falha ao cachear: ${url}`, error);
    }
  }
  
  console.log('[SW] Processo de cache finalizado');
}

const clearOldCaches = async () => {
  const cacheNames = await caches.keys();
  const deletePromises = cacheNames.map((cacheName) => {
    if (cacheName !== CACHE_NAME) {
      console.log('[SW] Removendo cache antigo:', cacheName);
      return caches.delete(cacheName);
    }
  });
  return Promise.all(deletePromises);
}

self.addEventListener('install', (event) => {
  console.log('[SW] Instalando...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(addUrlsToCache)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  console.log('[SW] Ativando...');
  
  event.waitUntil(
    clearOldCaches()
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;
  
  // Ignora áudio e requisições externas
  if (url.includes('.mp3') || 
      url.includes('google-analytics') ||
      url.includes('itunes.apple.com')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        
        return fetch(event.request).then((fetchResponse) => {
          if (!fetchResponse || fetchResponse.status !== 200) {
            return fetchResponse;
          }
          
          const responseToCache = fetchResponse.clone();
          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });
          
          return fetchResponse;
        }).catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('/offline.html');
          }
          return new Response('Conteúdo offline', { 
            status: 404,
            headers: { 'Content-Type': 'text/plain' }
          });
        });
      })
  );
});