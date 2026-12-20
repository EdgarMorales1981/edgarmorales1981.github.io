(() => {
  'use strict'
  const standalone = window.matchMedia('(display-mode: standalone)')
  let promptEvent = null
  let installed = false
  let offlineReady = false
  let registration = null
  const notify = () => window.dispatchEvent(new Event('nexforge:pwa'))
  window.NexForgePWA = Object.freeze({
    get installed() { return installed || standalone.matches || navigator.standalone === true },
    get canInstall() { return !!promptEvent && !this.installed },
    get offlineReady() { return offlineReady },
    get updateWaiting() { return !!registration?.waiting },
    async install() {
      if (!this.canInstall) return 'unavailable'
      const event = promptEvent
      promptEvent = null
      try {
        const choice = await event.prompt()
        const result = choice || await event.userChoice
        return result?.outcome === 'accepted' ? 'accepted' : 'dismissed'
      } catch {
        return 'error'
      } finally {
        notify()
      }
    }
  })
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    promptEvent = event
    notify()
  })
  window.addEventListener('appinstalled', () => {
    installed = true
    promptEvent = null
    notify()
  })
  standalone.addEventListener?.('change', notify)

  if (!window.isSecureContext || !('serviceWorker' in navigator)) return
  const sw = navigator.serviceWorker
  const check = () => {
    try { sw.controller?.postMessage('nexforge:check') } catch { /* Cambio de versión. */ }
  }
  sw.addEventListener('controllerchange', check)
  sw.addEventListener('message', event => {
    if (event.source !== sw.controller || event.data?.type !== 'nexforge:status') return
    offlineReady = event.data.ready === true
    notify()
  })
  window.addEventListener('pageshow', check)
  window.addEventListener('online', () => {
    registration?.update().catch(() => {})
    check()
  })
  sw.register('./sw.js', { scope: './', updateViaCache: 'none' }).then(reg => {
    registration = reg
    const watch = () => reg.installing?.addEventListener('statechange', () => {
      notify()
      check()
    })
    reg.addEventListener('updatefound', watch)
    watch()
    check()
    notify()
  }).catch(() => {
    offlineReady = false
    notify()
  })
})()
