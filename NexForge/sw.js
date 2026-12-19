'use strict'
// Generated from the static release via pwa-release.cjs.
const RELEASE = "444cb094bf409b6f0cf7"
const SHELL = "<!doctype html>\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#17191f\">\n<meta name=\"description\" content=\"Diseña aplicaciones con nodos, pruébalas con SQLite y exporta el proyecto para Next.js.\">\n<title>NexForge Studio</title>\n<link rel=\"icon\" href=\"logo.svg\" type=\"image/svg+xml\">\n<link rel=\"apple-touch-icon\" href=\"icon-192.png\">\n<link rel=\"manifest\" href=\"manifest.json\">\n<link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n<header>\n <strong><img src=\"logo.svg\" alt=\"\" width=\"42\" height=\"42\"><span>NexForge <em>Studio</em></span></strong>\n <button id=\"project\" title=\"Mis proyectos\"></button>\n <div class=\"space\"></div>\n <span id=\"saved\"></span>\n <button id=\"help\" title=\"Ayuda e instalación\" aria-label=\"Ayuda e instalación\"></button>\n <button id=\"compile\" class=\"primary\"></button>\n</header>\n<nav aria-label=\"Vistas\">\n <button id=\"edit\"></button><button id=\"preview\"></button><button id=\"data\"></button>\n <div class=\"space\"></div><span id=\"info\"></span>\n</nav>\n<main id=\"editor\">\n <aside id=\"left\">\n  <h3>Biblioteca<span class=\"space\"></span><button id=\"hideLib\" aria-label=\"Cerrar biblioteca\"></button></h3>\n  <label class=\"search\"><i id=\"glass\"></i><input id=\"query\" type=\"search\" aria-label=\"Buscar nodos\" placeholder=\"Buscar nodos…\"></label>\n  <div id=\"library\"></div><div class=\"space\"></div>\n  <button class=\"outline\" id=\"fresh\"></button>\n </aside>\n <div id=\"board\" tabindex=\"0\" aria-label=\"Lienzo del Blueprint\">\n  <div id=\"world\"><svg id=\"lines\" aria-hidden=\"true\"></svg><div id=\"nodes\"></div></div>\n  <div id=\"top\">\n   <button id=\"add\"></button>\n   <div class=\"group\"><button id=\"undo\" title=\"Deshacer (Ctrl Z)\" aria-label=\"Deshacer\"></button>\n   <button id=\"redo\" title=\"Rehacer (Ctrl Y)\" aria-label=\"Rehacer\"></button></div>\n   <div class=\"space\"></div>\n   <button id=\"arrange\" title=\"Ordenar los nodos\" aria-label=\"Ordenar los nodos\"></button>\n   <button id=\"inspector\" title=\"Propiedades\" aria-label=\"Propiedades\"></button>\n  </div>\n  <div id=\"onboarding\" hidden><button class=\"primary\" id=\"firstNode\">＋ Añadir nodo</button><button id=\"firstTemplate\" class=\"outline\">Plantillas</button></div>\n  <div id=\"tools\" class=\"group\"><button id=\"minus\" aria-label=\"Alejar\"></button><button id=\"scale\" title=\"Volver al 100 %\"></button><button id=\"plus\" aria-label=\"Acercar\"></button><button id=\"fit\" title=\"Ajustar al lienzo\" aria-label=\"Ajustar al lienzo\"></button></div>\n  <button id=\"count\" title=\"Validar el Blueprint\"></button>\n </div>\n <aside id=\"right\"></aside>\n</main>\n<main id=\"sim\" hidden>\n <div id=\"bar\"></div>\n <div id=\"screen\"><div id=\"viewport\"></div></div>\n</main>\n<dialog id=\"modal\"></dialog><div id=\"toast\" role=\"status\" hidden></div>\n<input type=\"file\" id=\"importFile\" accept=\".json,.zip,application/json,application/zip\" hidden>\n<script src=\"icons.js\"></script><script src=\"sql.js\"></script><script src=\"zip.js\"></script>\n<script src=\"photos.js\"></script><script src=\"social.js\"></script><script src=\"runtime.js\"></script><script src=\"engine.js\"></script><script src=\"model.js\"></script>\n<script src=\"api.js\"></script><script src=\"modules.js\"></script><script src=\"remote.js\"></script><script src=\"sources.js\"></script><script src=\"pwa.js\"></script><script src=\"studio.js\"></script>\n</body></html>\n"
const HASHES = {
  "style.css": "b35d5c2c02ff656d8743b7066974a490b9362cbb73840aa54fc076e1e93c3b3b",
  "web.css": "7865c7d10169e924df9d9d1c499a56907d0acd9635374e1f2d3aca253e9c13c3",
  "icons.js": "8559f03d4938a8e086b9957f9c2d5bc52a26e53f9eb6fe6ce313f02438c92951",
  "sql.js": "324cef184b1de000194bcc8ef31b0d8d1e12f14c6c07a462db21f8eae1840e79",
  "zip.js": "f1207c7b7730d0138d47f46498c8fcfbf55dcfd0a9c76aeafa3c9c1d8b0abc60",
  "runtime.js": "53bb1da25b141d76300ba9dbfd4b741f41a1f755ca0364abdf30be79d5329564",
  "engine.js": "140a70315e441db68b159974131a88aafd96fc5dc4d01a6d3b9ba48481ab808f",
  "brisa.json": "6bae704ac54dfb842278afe4b07546da486678109eb5ec54b74f959387eda17d",
  "photos.js": "be1b2bf8021eccadfa48c97e49b391d1541b10234101b2a63fba10a5fda2d242",
  "social.js": "89d4f65497cddd7cbc1c2a4061e886c3c6be44f006587dc0ca81ca67c2d5809f",
  "model.js": "7dc830cf125d899d3fdea610c5149b93ea211cef8d98e3cb8ab7bcd3bfba3e8a",
  "sources.js": "b8826f283031983654a6a1918f373724db22706988e96047742f2a311ba121b0",
  "api.js": "d5bcc381bae4e65921fc07c8b2239d56fb2701b609f62b4105c1fd2c0edffc52",
  "modules.js": "170e79fa8fcc5c86facd90efe36b372ff7ba3f4a3e805f67fea62990c0cab62f",
  "remote.js": "fbac5889552f6b7c856a998eb3b84087ef580b49b000e8c1fd559f51fe9c8099",
  "studio.js": "cc3df3af350eea79c80c2a9903cd6793d28701ffcd7cb27fda781981d8f8db69",
  "licenses.txt": "2b7aaf9d3de2c3fb0163995a1f094236c9d043e8c56b9c9ca66976ae14615970",
  "logo.svg": "0c7054534f923faac967f794499911457fce33bc26baf51d392e20836e3309e4",
  "manifest.json": "8507715e58bc496b9974cc5f3131f875ec9acabe9f4020d732133ab0882933f6",
  "pwa.js": "b0b8bcd17368deb5aeb744525f4d8ffe611d6789aea2a2b8fafdc58d564b194a",
  "icon-192.png": "dcd4a76d0c1f18925c23607a3174c4d0e90f8ca460b8dfdbed0736e428b1d670",
  "icon-512.png": "7beae1975d7dc9db6cf4c6ce7817e3f5f28c0b6d995bc07b97094c024549f222",
  "icon-maskable.png": "61506d36b26df2b7dd7a44d50662e00251057c5f161a6b69ecbedc7e53503812"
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
  return [href, new Response(bytes, {headers:{'Content-Type':file==='brisa.json'?'application/json':mime[file.split('.').pop()]}})]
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
