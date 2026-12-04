import { IS_STATIC_EXPORT, asset } from '@/lib/utils'
import { LOCAL_ALERTS_KEY } from '@/lib/static-backend'

const SW_PATH = asset('/sw.js')

export function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)))
}

export async function subscribeToPush() {
  const registration = await navigator.serviceWorker.register(SW_PATH)
  await navigator.serviceWorker.ready

  // Static build: no push server, so alerts are shown on this device only.
  if (IS_STATIC_EXPORT) {
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') throw new Error(`Notification permission ${permission}`)
    localStorage.setItem(LOCAL_ALERTS_KEY, '1')
    return null
  }

  const existing = await registration.pushManager.getSubscription()
  if (existing) return existing

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    throw new Error(`Notification permission ${permission}`)
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  if (!publicKey) throw new Error('Missing NEXT_PUBLIC_VAPID_PUBLIC_KEY')

  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicKey),
  })

  await fetch('/api/push/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(subscription),
  })

  return subscription
}

export async function unsubscribeFromPush() {
  if (IS_STATIC_EXPORT) {
    localStorage.removeItem(LOCAL_ALERTS_KEY)
    return
  }

  const registration = await navigator.serviceWorker.getRegistration(SW_PATH)
  const subscription = await registration?.pushManager.getSubscription()
  if (!subscription) return

  await fetch('/api/push/unsubscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ endpoint: subscription.endpoint }),
  })
  await subscription.unsubscribe()
}

export async function getPushSubscriptionState() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('Notification' in window)) {
    return 'unsupported' as const
  }
  if (IS_STATIC_EXPORT) {
    const enabled = localStorage.getItem(LOCAL_ALERTS_KEY) === '1' && Notification.permission === 'granted'
    return enabled ? ('subscribed' as const) : ('idle' as const)
  }
  if (!('PushManager' in window)) return 'unsupported' as const
  const registration = await navigator.serviceWorker.getRegistration(SW_PATH)
  const subscription = await registration?.pushManager.getSubscription()
  return subscription ? ('subscribed' as const) : ('idle' as const)
}
