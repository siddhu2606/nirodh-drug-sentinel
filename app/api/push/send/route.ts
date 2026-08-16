import { NextResponse } from 'next/server'
import webpush from 'web-push'
import { subscriptions, removeSubscription } from '@/lib/push-store'

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT!,
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!,
)

export async function POST(request: Request) {
  const { title, body, url } = await request.json()
  const payload = JSON.stringify({
    title: title || 'NIRODH ALERT',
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
