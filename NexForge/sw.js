'use strict'
// Generated from the static release via pwa-release.cjs.
const RELEASE = "b2fe3458ef20fc707fcb"
const SHELL = "<!doctype html>\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<title>visualNext · Crea tu web o app</title>\n<meta name=\"author\" content=\"Edgar Morales\">\n<meta name=\"theme-color\" content=\"#ffffff\">\n<meta name=\"description\" content=\"Crea tu propia página web o app sin programar. Añade fotos, botones y listas de datos.\">\n<link rel=\"icon\" href=\"logo.svg\"><link rel=\"apple-touch-icon\" href=\"icon-192.png\"><link rel=\"manifest\" href=\"manifest.json\">\n<link rel=\"stylesheet\" href=\"codepad.css\"><link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n<div id=\"studio\">\n <header class=\"topbar\">\n  <div class=\"brand\"><img src=\"logo.svg\" alt=\"\"><b>visual<span>Next</span></b></div>\n  <button id=\"project\" aria-label=\"Mis proyectos\" title=\"Mis proyectos\">Proyectos</button>\n  <span id=\"save\" aria-live=\"polite\"></span>\n  <nav id=\"modes\" aria-label=\"Vista de trabajo\"></nav>\n  <div class=\"toolbar\"><button id=\"undo\"></button><button id=\"redo\"></button><i></i><button id=\"play\"></button><button id=\"compile\"></button><button id=\"more\"></button></div>\n </header>\n <main id=\"desk\">\n  <aside id=\"left\" class=\"panel\">\n   <section id=\"screens\"><div class=\"line\"><h2>Pantallas</h2><button id=\"newpage\"></button><button class=\"onlymobile\" id=\"doneLeft\"></button></div><div id=\"pages\"></div></section>\n   <nav id=\"tabs\"><button id=\"insertTab\"></button><button id=\"layerTab\"></button></nav>\n   <div id=\"library\"></div>\n   <footer><button id=\"guide\"></button><button id=\"projects\"></button><small class=\"credit\">Desarrollado por Edgar Morales</small></footer>\n  </aside>\n  <section id=\"canvas\">\n   <div class=\"canvasbar\">\n    <div class=\"devices\"><button id=\"phone\"></button><button id=\"tablet\"></button><button id=\"web\"></button></div>\n    <span id=\"deviceLabel\"></span><button id=\"quickUndo\"></button><button id=\"quickRedo\"></button>\n    <div class=\"zoom\"><button id=\"smaller\"></button><button id=\"scale\"></button><button id=\"bigger\"></button><button id=\"fit\"></button></div>\n   </div>\n   <div id=\"stage\">\n    <div id=\"sizer\"><div id=\"device\"><div id=\"mount\"></div></div></div>\n   </div>\n   <div id=\"context\"></div>\n  </section>\n  <section id=\"code\">\n    <div class=\"codebar\"><select id=\"file\" aria-label=\"Archivo de código\"></select><button id=\"find\"></button><button id=\"copy\"></button><button id=\"apply\"></button></div>\n    <div id=\"pad\"></div>\n    <div id=\"codeinfo\"><span id=\"hint\"></span><span id=\"cursor\"></span></div>\n  </section>\n  <aside id=\"right\" class=\"panel\"><div id=\"props\"></div></aside>\n  <button id=\"shade\" aria-label=\"Cerrar panel\"></button>\n </main>\n <nav id=\"mobile\"></nav>\n <dialog id=\"dlg\" aria-labelledby=\"dialogTitle\"></dialog>\n <div id=\"toast\" role=\"status\" hidden></div>\n <input id=\"import\" type=\"file\" accept=\".zip,.json\" hidden>\n <input id=\"upload\" type=\"file\" accept=\"image/jpeg,image/png,image/webp,image/avif\" hidden>\n</div>\n<noscript>Activa JavaScript para abrir visualNext.</noscript>\n<script src=\"icons.js\"></script><script src=\"photos.js\"></script><script src=\"zip.js\"></script><script src=\"player.js\"></script><script src=\"kit.js\"></script><script src=\"compiler.js\"></script><script src=\"codepad.js\"></script>\n<script src=\"sqlite-tools.js\"></script><script src=\"data-editor.js\"></script><script src=\"editor.js\"></script><script src=\"pwa.js\"></script>\n</body></html>\n"
const HASHES = {
  "helados.json": "362897d01562a5168071fa55b5e7040a607c52031fb45ff59be7a69132113fba",
  "sqlite-tools.js": "7db3f1c8b795f59c87257d184149ca714690a35c7651055e791984ef901c4d19",
  "sql-wasm.wasm": "6918fd54c1192011b85af0365a819411285bb5579b9ae6a7308778a1750a2765",
  "sqlite-license.txt": "60a3f6e4d7b29b4321359e683b36cf198d24f58e24582070f56e6fa89d5ee2be",
  "data-editor.js": "c5ee74d3859f8543e7ff50b7fa4163aac9e8dd7561c5dff49fba6a5ae02a549e",
  "codepad.css": "4b39505137c8dab455aac91eac5ffb43e7c1b4414bc8d482c39b3c6481cc950f",
  "codepad.js": "a8b58c2dafc35be1e555ab919b28209b039302bc2c38ee6e70cb24723ed3f0b7",
  "compiler.js": "85f836ec4cfb60d4c8f7232fe959219c82519ebf487a59cb9e4996b01e73553f",
  "editor.js": "13871cbff0f499eb4a29c4c96858d14563a780b3354c503e0ea9b295f162d27c",
  "icon-192.png": "22cf858486bfcbf4ca04b0b9ff95f2cb67171e443a7af91c649b1079feb7f274",
  "icon-512.png": "b7af616f82de086af5ba768ac784733e6ca18523fec328ebcf797ea4d25f4971",
  "icon-maskable.png": "03b99d2e7253bd29b2a54d9ff171e6510274974e4136ad74ae6b0cf3fa011476",
  "icons.js": "df2bac1aa541f61b423907059d5ac230c7e565b491cfa1dbd6dfc1ddc0460bd3",
  "kit.js": "9de20d5bb9f80a618fa4076217ba8753aa62597222138c888d5bae4291ee0326",
  "licenses.txt": "05d3fc10c1ca91596fbb54b84a83df48453ec195c3ccbc081688d9cce648ef12",
  "logo.svg": "eac29126ed7e3f42aaf6e5e7f34c401b66e23341962db5e6c868b53d945da1fd",
  "manifest.json": "c915c9efc978ed61ac21a7c81f9d002fcecf77522f100622af8fa9c2a5ff9590",
  "photos.js": "4db8093fbe842084cee413a5e054cc3a3c22048010df72e88c894f80e0aa0458",
  "player.js": "56e7991ac755ee83a68736bd73d089cebc3d4d4f288da28e3b1f2d4f76d47f7a",
  "pwa.js": "dd86261497d9960284edc506d3771d398463933fe00db597ec0dae64018eae25",
  "style.css": "fa1cf1cdd2d52589deef6a0aa243516c8d5f0e02814eea3b8cc945e19fa95266",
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
  txt:'text/plain; charset=utf-8', json:'application/json',
  wasm:'application/wasm', png:'image/png', svg:'image/svg+xml'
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
