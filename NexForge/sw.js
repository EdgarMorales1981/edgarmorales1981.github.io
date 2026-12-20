'use strict'
// Generated from the static release via pwa-release.cjs.
const RELEASE = "40cc70377195fe6950d8"
const SHELL = "<!doctype html>\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<title>NexForge Studio · Editor de aplicaciones</title>\n<meta name=\"theme-color\" content=\"#171922\">\n<meta name=\"description\" content=\"Diseña y prueba aplicaciones para web, Android y iOS. Exporta tu proyecto en React Native y Expo.\">\n<link rel=\"icon\" href=\"logo.svg\"><link rel=\"apple-touch-icon\" href=\"icon-192.png\"><link rel=\"manifest\" href=\"manifest.json\">\n<link rel=\"stylesheet\" href=\"codepad.css\"><link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n<div id=\"studio\">\n <header class=\"topbar\">\n  <div class=\"brand\"><img src=\"logo.svg\" alt=\"\"><b>NexForge</b></div>\n  <button id=\"project\" aria-label=\"Mis proyectos\" title=\"Mis proyectos\">Proyectos</button>\n  <span id=\"save\" aria-live=\"polite\"></span>\n  <nav id=\"modes\" aria-label=\"Vista de trabajo\"></nav>\n  <div class=\"toolbar\"><button id=\"undo\"></button><button id=\"redo\"></button><i></i><button id=\"play\"></button><button id=\"compile\"></button></div>\n </header>\n <main id=\"desk\">\n  <aside id=\"left\" class=\"panel\">\n   <section id=\"screens\"><div class=\"line\"><h2>Pantallas</h2><button id=\"newpage\"></button></div><div id=\"pages\"></div></section>\n   <nav id=\"tabs\"><button id=\"insertTab\"></button><button id=\"layerTab\"></button></nav>\n   <div id=\"library\"></div>\n   <footer><button id=\"guide\"></button><button id=\"projects\"></button></footer>\n  </aside>\n  <section id=\"canvas\">\n   <div class=\"canvasbar\">\n    <div class=\"devices\"><button id=\"phone\"></button><button id=\"tablet\"></button><button id=\"web\"></button></div>\n    <span id=\"deviceLabel\"></span>\n    <div class=\"zoom\"><button id=\"smaller\"></button><button id=\"scale\"></button><button id=\"bigger\"></button><button id=\"fit\"></button></div>\n   </div>\n   <div id=\"stage\">\n    <div id=\"sizer\"><div id=\"device\"><div id=\"mount\"></div></div></div>\n   </div>\n   <div id=\"context\"></div>\n  </section>\n  <section id=\"code\">\n    <div class=\"codebar\"><select id=\"file\" aria-label=\"Archivo de código\"></select><button id=\"find\"></button><button id=\"copy\"></button><button id=\"apply\"></button></div>\n    <div id=\"pad\"></div>\n    <div id=\"codeinfo\"><span id=\"hint\"></span><span id=\"cursor\"></span></div>\n  </section>\n  <aside id=\"right\" class=\"panel\"><div id=\"props\"></div></aside>\n  <button id=\"shade\" aria-label=\"Cerrar panel\"></button>\n </main>\n <nav id=\"mobile\"></nav>\n <dialog id=\"dlg\"></dialog>\n <div id=\"toast\" role=\"status\" hidden></div>\n <input id=\"import\" type=\"file\" accept=\".zip,.json\" hidden>\n <input id=\"upload\" type=\"file\" accept=\"image/jpeg,image/png,image/webp,image/avif\" hidden>\n</div>\n<noscript>Activa JavaScript para abrir NexForge.</noscript>\n<script src=\"icons.js\"></script><script src=\"photos.js\"></script><script src=\"zip.js\"></script><script src=\"player.js\"></script><script src=\"kit.js\"></script><script src=\"compiler.js\"></script><script src=\"codepad.js\"></script>\n<script src=\"editor.js\"></script><script src=\"pwa.js\"></script>\n</body></html>\n"
const HASHES = {
  "codepad.css": "4b39505137c8dab455aac91eac5ffb43e7c1b4414bc8d482c39b3c6481cc950f",
  "codepad.js": "a8b58c2dafc35be1e555ab919b28209b039302bc2c38ee6e70cb24723ed3f0b7",
  "compiler.js": "e59b2e78827c79cec6666db181d3378c11b218f7576d72fe2bdd54aaa27552b4",
  "editor.js": "2fbe33514aa0b4b8c23cb9e4857715f2c7001f731b75f89965565ac29d0c0d22",
  "icon-192.png": "dcd4a76d0c1f18925c23607a3174c4d0e90f8ca460b8dfdbed0736e428b1d670",
  "icon-512.png": "7beae1975d7dc9db6cf4c6ce7817e3f5f28c0b6d995bc07b97094c024549f222",
  "icon-maskable.png": "61506d36b26df2b7dd7a44d50662e00251057c5f161a6b69ecbedc7e53503812",
  "icons.js": "df2bac1aa541f61b423907059d5ac230c7e565b491cfa1dbd6dfc1ddc0460bd3",
  "kit.js": "1a7690d9327b4b785ab7c2fdd3e74589343fe8533893e5eab7cdda0dd41722b7",
  "licenses.txt": "05d3fc10c1ca91596fbb54b84a83df48453ec195c3ccbc081688d9cce648ef12",
  "logo.svg": "0c7054534f923faac967f794499911457fce33bc26baf51d392e20836e3309e4",
  "manifest.json": "1aea9f43be5ea5fc17035a6bd68bc713590c24315f2da963edcd7ae4e362b150",
  "photos.js": "4db8093fbe842084cee413a5e054cc3a3c22048010df72e88c894f80e0aa0458",
  "player.js": "a12ece8b92823d69b442cb8ff68160e936829e81f3bb92e0a37186dc9f64b473",
  "pwa.js": "dd86261497d9960284edc506d3771d398463933fe00db597ec0dae64018eae25",
  "style.css": "ed008f7b55ef1b65003152cfe3f48eaba5dc176395310130e84ab9713462a129",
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
