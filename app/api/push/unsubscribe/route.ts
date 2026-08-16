import { NextResponse } from 'next/server'
import { removeSubscription } from '@/lib/push-store'

export async function POST(request: Request) {
  const { endpoint } = await request.json()
  if (endpoint) removeSubscription(endpoint)
  return NextResponse.json({ ok: true })
}
