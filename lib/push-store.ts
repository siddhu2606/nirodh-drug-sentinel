import type { PushSubscription } from 'web-push'
import { loadJson, saveJson } from './persist'

declare global {
  var __pushSubscriptions: Map<string, PushSubscription> | undefined
}

export const subscriptions =
  globalThis.__pushSubscriptions ??
  (globalThis.__pushSubscriptions = new Map(loadJson<[string, PushSubscription][]>('push-subscriptions.json', [])))

const save = () => saveJson('push-subscriptions.json', () => [...subscriptions])

export function addSubscription(sub: PushSubscription) {
  subscriptions.set(sub.endpoint, sub)
  save()
}

export function removeSubscription(endpoint: string) {
  subscriptions.delete(endpoint)
  save()
}
