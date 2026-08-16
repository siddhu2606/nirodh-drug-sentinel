self.addEventListener('push', (event) => {
  let data = { title: 'NIRODH ALERT', body: 'Emergency dispatch received.' }
  if (event.data) {
    try {
      data = event.data.json()
    } catch {
      data = { title: 'NIRODH ALERT', body: event.data.text() }
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icon-dark-32x32.png',
      badge: '/icon-dark-32x32.png',
      vibrate: [200, 100, 200, 100, 200],
      requireInteraction: true,
      tag: 'nirodh-dispatch',
      renotify: true,
      data: { url: data.url || '/alerts' },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsArr) => {
      const existing = clientsArr.find((c) => c.url.includes(self.location.origin))
      if (existing) return existing.focus()
      return self.clients.openWindow(url)
    }),
  )
})
