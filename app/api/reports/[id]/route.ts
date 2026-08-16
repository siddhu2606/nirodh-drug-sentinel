import { NextResponse } from 'next/server'
import { markReviewed } from '@/lib/reports-store'

export async function PATCH(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  markReviewed(id)
  return NextResponse.json({ ok: true })
}
