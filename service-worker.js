/* OzAir v0.32.35 DEV-05 — navigation recovery candidate.
   Never modify saved trips or other site storage. */
const CACHE = 'ozair-v03235-dev-05';
const ROOT = new URL('./', self.registration.scope).href;
const INDEX = new URL('index.html', ROOT).href;
const MARKER = '<meta name="ozair-shell-build" content="0.32.35-dev-05"/>';
const ASSETS = ['manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
const NAV_TIMEOUT = 3000;
const CACHE_TIMEOUT = 2000;

async function bounded(task, ms) {
  let timer;
  try {
    return await Promise.race([task, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Timed out')), ms);
    })]);
  } finally { clearTimeout(timer); }
}

async function isApp(response, requireCurrent = false) {
  if (!response || !response.ok || !/text\/html/i.test(response.headers.get('content-type') || '')) return false;
  const html = await response.clone().text();
  // Reject blank, truncated, captive portal or unrelated HTML even with status 200.
  return html.includes('<title>OzAir Flight Tools') &&
    html.includes('id="home"') && html.includes('id="planner"') &&
    /<\/body>\s*<\/html>\s*$/i.test(html) &&
    (!requireCurrent || html.includes(MARKER));
}

// Return a fresh HTML response without a network redirect history.
// Do not copy content encoding/length or redirect headers from a decoded body.
async function cleanPage(response) {
  const headers = new Headers(response.headers);
  for (const name of ['content-length','content-encoding','transfer-encoding','location','content-location','etag','last-modified']) headers.delete(name);
  headers.set('content-type','text/html; charset=utf-8');
  headers.set('cache-control','no-store');
  return new Response(await response.text(), {status:200, headers});
}

async function networkPage(url, ms, requireCurrent = false) {
  const controller = new AbortController();
  try {
    return await bounded((async () => {
      const response = await fetch(url, {cache:'no-store', credentials:'same-origin', redirect:'error', signal:controller.signal});
      if (response.redirected || !(await isApp(response, requireCurrent))) throw new Error('Invalid OzAir page');
      return await cleanPage(response);
    })(), ms);
  } catch (error) { controller.abort(); throw error; }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // Verify the complete, exact-version shell before activating.
    const response = await networkPage(ROOT, 15000, true);
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(path => new Request(new URL(path, ROOT), {cache:'reload'})));
    await cache.put(ROOT, response);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  // Preserve earlier offline caches during this recovery investigation.
  event.waitUntil(self.clients.claim());
});

function recoveryPage() {
  return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OzAir — startup recovery</title></head><body style="font:18px system-ui,sans-serif;padding:2rem;max-width:36rem;margin:auto"><h1>OzAir could not load</h1><p>A verified app page is not currently available. No saved trip data has been erased.</p><p>Connect to the internet and try again. Do not remove the installed app or clear its website data.</p><p><a href="'+ROOT+'">Retry OzAir Flight Tools</a></p></body></html>', {status:503, headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}

async function navigate(request) {
  // Cache access failures must not prevent a healthy network launch.
  try {
    // Cloudflare Pages redirects /index.html to /. Fetch the canonical
    // root directly for either known launch URL (including query strings).
    // A follow-redirect response cannot satisfy a manual-redirect navigation.
    const response = await networkPage(ROOT, NAV_TIMEOUT);
    // Only refresh this worker's exact-version cache; never mix releases.
    try {
      if (await isApp(response, true)) {
        await bounded(caches.open(CACHE).then(cache => cache.put(ROOT, response.clone())), CACHE_TIMEOUT);
      }
    } catch (_) {}
    return response;
  } catch (_) {
    try {
      const cached = await bounded((async () => {
        const cache = await caches.open(CACHE);
        const response = await cache.match(ROOT);
        return await isApp(response, true) ? await cleanPage(response) : null;
      })(), CACHE_TIMEOUT);
      if (cached) return cached;
    } catch (_) {}
    return recoveryPage();
  }
}

async function asset(request) {
  try {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, {ignoreSearch:true});
    if (cached) return cached;
  } catch (_) {}
  return fetch(request);
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    const canonical = url.origin + url.pathname;
    // Do not convert unrelated same-origin links or documents into app launches.
    if (canonical === ROOT || canonical === INDEX) event.respondWith(navigate(request));
    return;
  }
  if (ASSETS.some(path => new URL(path, ROOT).pathname === url.pathname)) {
    event.respondWith(asset(request));
  }
});
