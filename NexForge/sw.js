'use strict'
// Generated from the static release via pwa-release.cjs.
const RELEASE = "b929dff9dd0da076b960"
const SHELL = "<!doctype html>\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<title>DraftWren · Editor de aplicaciones</title>\n<meta name=\"author\" content=\"Edgar Morales\">\n<meta name=\"theme-color\" content=\"#171922\">\n<meta name=\"description\" content=\"Diseña y prueba aplicaciones para web, Android y iOS. Exporta tu proyecto en React Native y Expo.\">\n<link rel=\"icon\" href=\"logo.svg\"><link rel=\"apple-touch-icon\" href=\"icon-192.png\"><link rel=\"manifest\" href=\"manifest.json\">\n<link rel=\"stylesheet\" href=\"codepad.css\"><link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n<div id=\"studio\">\n <header class=\"topbar\">\n  <div class=\"brand\"><img src=\"logo.svg\" alt=\"\"><b>DraftWren</b></div>\n  <button id=\"project\" aria-label=\"Mis proyectos\" title=\"Mis proyectos\">Proyectos</button>\n  <span id=\"save\" aria-live=\"polite\"></span>\n  <nav id=\"modes\" aria-label=\"Vista de trabajo\"></nav>\n  <div class=\"toolbar\"><button id=\"undo\"></button><button id=\"redo\"></button><i></i><button id=\"play\"></button><button id=\"compile\"></button></div>\n </header>\n <main id=\"desk\">\n  <aside id=\"left\" class=\"panel\">\n   <section id=\"screens\"><div class=\"line\"><h2>Pantallas</h2><button id=\"newpage\"></button></div><div id=\"pages\"></div></section>\n   <nav id=\"tabs\"><button id=\"insertTab\"></button><button id=\"layerTab\"></button></nav>\n   <div id=\"library\"></div>\n   <footer><button id=\"guide\"></button><button id=\"projects\"></button><small class=\"credit\">Desarrollado por Edgar Morales</small></footer>\n  </aside>\n  <section id=\"canvas\">\n   <div class=\"canvasbar\">\n    <div class=\"devices\"><button id=\"phone\"></button><button id=\"tablet\"></button><button id=\"web\"></button></div>\n    <span id=\"deviceLabel\"></span>\n    <div class=\"zoom\"><button id=\"smaller\"></button><button id=\"scale\"></button><button id=\"bigger\"></button><button id=\"fit\"></button></div>\n   </div>\n   <div id=\"stage\">\n    <div id=\"sizer\"><div id=\"device\"><div id=\"mount\"></div></div></div>\n   </div>\n   <div id=\"context\"></div>\n  </section>\n  <section id=\"code\">\n    <div class=\"codebar\"><select id=\"file\" aria-label=\"Archivo de código\"></select><button id=\"find\"></button><button id=\"copy\"></button><button id=\"apply\"></button></div>\n    <div id=\"pad\"></div>\n    <div id=\"codeinfo\"><span id=\"hint\"></span><span id=\"cursor\"></span></div>\n  </section>\n  <aside id=\"right\" class=\"panel\"><div id=\"props\"></div></aside>\n  <button id=\"shade\" aria-label=\"Cerrar panel\"></button>\n </main>\n <nav id=\"mobile\"></nav>\n <dialog id=\"dlg\"></dialog>\n <div id=\"toast\" role=\"status\" hidden></div>\n <input id=\"import\" type=\"file\" accept=\".zip,.json\" hidden>\n <input id=\"upload\" type=\"file\" accept=\"image/jpeg,image/png,image/webp,image/avif\" hidden>\n</div>\n<noscript>Activa JavaScript para abrir DraftWren.</noscript>\n<script src=\"icons.js\"></script><script src=\"photos.js\"></script><script src=\"zip.js\"></script><script src=\"player.js\"></script><script src=\"kit.js\"></script><script src=\"compiler.js\"></script><script src=\"codepad.js\"></script>\n<script src=\"editor.js\"></script><script src=\"pwa.js\"></script>\n</body></html>\n"
const HASHES = {
  "codepad.css": "4b39505137c8dab455aac91eac5ffb43e7c1b4414bc8d482c39b3c6481cc950f",
  "codepad.js": "a8b58c2dafc35be1e555ab919b28209b039302bc2c38ee6e70cb24723ed3f0b7",
  "compiler.js": "b8e7e580d97ad528f2680f29c68d0d365cb44791cd77b8ae5e54dada88d86b50",
  "editor.js": "306355b2a3b6a14373960c175f554b33ce15055c88035c5b7af24c08e5cbc329",
  "icon-192.png": "3da6fd4983f6668f5721c6a48db139935f1d23cf9a77088ee109b984401e912f",
  "icon-512.png": "e4f906a86f7a0920b779e1b3b5859b2dbdce993b93b8565f6c454e23ca1cf78e",
  "icon-maskable.png": "e4f906a86f7a0920b779e1b3b5859b2dbdce993b93b8565f6c454e23ca1cf78e",
  "icons.js": "df2bac1aa541f61b423907059d5ac230c7e565b491cfa1dbd6dfc1ddc0460bd3",
  "kit.js": "b904bca1ed8bd2c79a5a4f8252074414f635c75b39a138f84be99dc2e6b49e73",
  "licenses.txt": "05d3fc10c1ca91596fbb54b84a83df48453ec195c3ccbc081688d9cce648ef12",
  "logo.svg": "eded495f3d1728b2869446dc165740ffd85f846dd4ba90c2c0ef7c1b317a81bd",
  "manifest.json": "0ce29dd368a6f7448dad6488cd6cba6df3020add5ea6172fd55bdf250819b940",
  "photos.js": "4db8093fbe842084cee413a5e054cc3a3c22048010df72e88c894f80e0aa0458",
  "player.js": "a12ece8b92823d69b442cb8ff68160e936829e81f3bb92e0a37186dc9f64b473",
  "pwa.js": "dd86261497d9960284edc506d3771d398463933fe00db597ec0dae64018eae25",
  "style.css": "00fa95df91ba20b4bc6f7cd3d63c3beb81672a3035ea109cb0036fa8d406ae76",
  "zip.js": "f1207c7b7730d0138d47f46498c8fcfbf55dcfd0a9c76aeafa3c9c1d8b0abc60"
}
// --- NEXFORGE RELEASE ---
const PREFIX = 'nexforge-shell-v2-'
const CACHE = PREFIX + RELEASE
const scope = self.registration.scope
const urls = new Map(Object.keys(HASHES).map(file => [new URL(file, scope).href, file]))
const indexURL = new URL('index.html', scope).href
const mime = {
  js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8',
  txt:'text/plain; charset=utf-8', json:'application/manifest+json',
  png:'image/png', svg:'image/svg+xml'
}

async function staticAsset([href, file]) {
  const response = await fetch(href, { cache:'reload', redirect:'error', credentials:'same-origin' })
  if (response.status !== 200 || response.redirected || response.type === 'opaque') {
    throw new Error('No se pudo guardar ' + file)
  }
  const bytes = await response.arrayBuffer()
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  const hex = Array.from(new Uint8Array(hash), v => v.toString(16).padStart(2,'0')).join('')
  // A request can return a sign-in form with status 200. Only released bytes qualify.
  if (hex !== HASHES[file]) throw new Error('Recurso de otra versión: ' + file)
  return [href, new Response(bytes, {headers:{'Content-Type':mime[file.split('.').pop()]}})]
}
async function installShell() {
  if (!SHELL || !urls.size) throw new Error('Falta preparar el paquete de recursos')
  const files = await Promise.all(Array.from(urls, staticAsset))
  // Never store a server's HTML or session headers. Only embed the clean static shell.
  files.push([scope, new Response(SHELL, { headers:{'Content-Type':'text/html; charset=utf-8'} })])
  const cache = await caches.open(CACHE)
  await Promise.all(files.map(([href,response]) => cache.put(href,response)))
}
// Keep the previous release while its tabs remain open. Never reload unsaved forms.
self.addEventListener('install', event => event.waitUntil(installShell()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys()
  await Promise.all(keys.filter(key => key === 'nexforge-v1' ||
    (key.startsWith(PREFIX) && key !== CACHE)).map(key => caches.delete(key)))
  await self.clients.claim()
})()))
self.addEventListener('message', event => {
  if (event.data !== 'nexforge:check' || !event.source) return
  event.waitUntil((async () => {
    let ready = false
    try {
      const cache = await caches.open(CACHE)
      const keys = new Set((await cache.keys()).map(req => req.url))
      ready = keys.has(scope) && Array.from(urls.keys()).every(url => keys.has(url))
    } catch {}
    event.source.postMessage({type:'nexforge:status', ready})
  })())
})
self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || req.headers.has('Authorization') || req.headers.has('Range')) return
  const url = req.url === indexURL ? scope : req.url
  if (url === scope ? req.mode !== 'navigate' : !urls.has(url)) return
  // Only network failures can use the offline copy. HTTP errors and login redirects pass through.
  event.respondWith(fetch(req).catch(async error => {
    const cache = await caches.open(CACHE)
    const result = await cache.match(url)
    if (result) return result
    throw error
  }))
})
