/**
 * Registers the service worker in production. When a new release has been downloaded, calls
 * onUpdate with a function that activates it and reloads.
 */
export function registerSW(onUpdate: (apply: () => void) => void): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .then((reg) => {
        const offer = (w: ServiceWorker) =>
          onUpdate(() => {
            w.postMessage('skip-waiting')
          })
        if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting)
        reg.addEventListener('updatefound', () => {
          const w = reg.installing
          w?.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w)
          })
        })
        // check for a new release every 30 minutes while open
        setInterval(() => void reg.update(), 30 * 60_000)
      })
      .catch(() => {})
    let reloaded = false
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded) return
      reloaded = true
      window.location.reload()
    })
  })
}
