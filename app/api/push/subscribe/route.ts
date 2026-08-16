import { NextResponse } from 'next/server'
import { addSubscription } from '@/lib/push-store'

export async function POST(request: Request) {
  const sub = await request.json()
  if (!sub?.endpoint) {
    return NextResponse.json({ error: 'Invalid subscription' }, { status: 400 })
  }
  addSubscription(sub)
  return NextResponse.json({ ok: true })
}
