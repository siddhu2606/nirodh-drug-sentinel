import type { PushSubscription } from 'web-push'

declare global {
  var __pushSubscriptions: Map<string, PushSubscription> | undefined
}

export const subscriptions =
  globalThis.__pushSubscriptions ?? (globalThis.__pushSubscriptions = new Map())

export function addSubscription(sub: PushSubscription) {
  subscriptions.set(sub.endpoint, sub)
}

export function removeSubscription(endpoint: string) {
  subscriptions.delete(endpoint)
}
