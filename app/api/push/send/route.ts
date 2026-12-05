import { NextResponse } from 'next/server'
import webpush from 'web-push'
import { subscriptions, removeSubscription } from '@/lib/push-store'

// Configure VAPID on first use, not at module load: the keys are runtime env
// vars and may be missing at build time (e.g. Docker builds), which would
// otherwise fail the whole build.
let vapidReady = false
function ensureVapid() {
  if (vapidReady) return null
  const { VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env
  if (!VAPID_SUBJECT || !VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return 'Push keys are not configured on the server.'
  try {
    webpush.setVapidDetails(VAPID_SUBJECT.trim(), VAPID_PUBLIC_KEY.trim(), VAPID_PRIVATE_KEY.trim())
    vapidReady = true
    return null
  } catch (err) {
    return err instanceof Error ? err.message : 'Invalid push configuration.'
  }
}

export async function POST(request: Request) {
  const vapidError = ensureVapid()
  if (vapidError) {
    console.error('[push] ' + vapidError)
    return NextResponse.json({ sent: 0, total: subscriptions.size, error: vapidError }, { status: 503 })
  }
  const { title, body, url } = await request.json()
  const payload = JSON.stringify({
    title: title || 'NIRODHAK ALERT',
    body: body || 'Emergency dispatch received.',
    url: url || '/alerts',
  })

  const targets = Array.from(subscriptions.values())
  const results = await Promise.allSettled(
    targets.map((sub) => webpush.sendNotification(sub, payload)),
  )

  results.forEach((result, index) => {
    if (result.status === 'rejected' && (result.reason?.statusCode === 404 || result.reason?.statusCode === 410)) {
      removeSubscription(targets[index].endpoint)
    }
  })

  const sent = results.filter((r) => r.status === 'fulfilled').length
  return NextResponse.json({ sent, total: subscriptions.size })
}
