let widgetsPromise
const initializedContainers = new WeakSet()

function ensureXWidgets() {
  if (window.twttr?.widgets) return Promise.resolve(window.twttr.widgets)
  if (widgetsPromise) return widgetsPromise

  widgetsPromise = new Promise((resolve, reject) => {
    let script = document.querySelector('script[src="https://platform.twitter.com/widgets.js"]')
    const onLoad = () => {
      if (window.twttr?.widgets) {
        resolve(window.twttr.widgets)
      } else {
        reject(new Error('X widgets.js loaded, but twttr.widgets is unavailable'))
      }
    }
    const onError = () => reject(new Error('Failed to load X widgets.js'))

    if (!script) {
      script = document.createElement('script')
      script.src = 'https://platform.twitter.com/widgets.js'
      script.async = true
      script.charset = 'utf-8'
      script.addEventListener('load', onLoad, { once: true })
      script.addEventListener('error', onError, { once: true })
      document.head.appendChild(script)
      return
    }

    // A script inserted by this module is shared through widgetsPromise.
    // If another part of the app inserted it, wait for its load event.
    script.addEventListener('load', onLoad, { once: true })
    script.addEventListener('error', onError, { once: true })

    // Avoid leaving the page waiting forever if an existing script already
    // finished (or was blocked) before these listeners were attached.
    window.setTimeout(() => {
      if (!window.twttr?.widgets) {
        reject(new Error('Timed out while waiting for X widgets.js'))
      }
    }, 15000)
  }).catch((error) => {
    widgetsPromise = null
    throw error
  })

  return widgetsPromise
}

export async function loadXTimeline(container) {
  if (!container || initializedContainers.has(container)) return

  const widgets = await ensureXWidgets()
  if (initializedContainers.has(container)) return

  // Mark only after calling load so a thrown error can be retried.
  widgets.load(container)
  initializedContainers.add(container)
}
