// Base path of the deployment ('' on a server, '/repo-name' on GitHub Pages).
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, '')
const withBase = (path) => (path.startsWith('/') && !path.startsWith(BASE + '/') ? BASE + path : path)

self.addEventListener('push', (event) => {
  let data = { title: 'NIRODHAK ALERT', body: 'Emergency dispatch received.' }
  if (event.data) {
    try {
      data = event.data.json()
    } catch {
      data = { title: 'NIRODHAK ALERT', body: event.data.text() }
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: withBase('/icon-dark-32x32.png'),
      badge: withBase('/icon-dark-32x32.png'),
      vibrate: [200, 100, 200, 100, 200],
      requireInteraction: true,
      tag: 'nirodh-dispatch',
      renotify: true,
      data: { url: withBase(data.url || '/alerts') },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = withBase(event.notification.data?.url || '/')
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsArr) => {
      const existing = clientsArr.find((c) => c.url.includes(self.location.origin))
      if (existing) return existing.focus()
      return self.clients.openWindow(url)
    }),
  )
})
