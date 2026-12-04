import { NextResponse } from 'next/server'
import { getFrame, setFrame } from '@/lib/cctv-store'

const DEFAULT_CAMERA = 'phone-1'
// A phone that stopped sending (locked screen, lost signal) shows "No signal"
// instead of a frozen last frame.
const STALE_AFTER_MS = 6000

export async function POST(request: Request) {
  const form = await request.formData()
  const cameraId = String(form.get('cameraId') ?? DEFAULT_CAMERA)
  const frame = form.get('frame')

  if (!(frame instanceof File)) {
    return NextResponse.json({ error: 'A frame image is required.' }, { status: 400 })
  }

  const buffer = Buffer.from(await frame.arrayBuffer())
  setFrame(cameraId, buffer, frame.type || 'image/jpeg')

  return NextResponse.json({ ok: true })
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const cameraId = url.searchParams.get('cameraId') ?? DEFAULT_CAMERA
  const frame = getFrame(cameraId)

  if (!frame || Date.now() - frame.updatedAt > STALE_AFTER_MS) {
    // 204: no live frame right now (the console shows "No signal").
    return new NextResponse(null, { status: 204, headers: { 'cache-control': 'no-store' } })
  }

  return new NextResponse(new Uint8Array(frame.buffer), {
    headers: {
      'content-type': frame.mimeType,
      'cache-control': 'no-store',
      'x-updated-at': String(frame.updatedAt),
    },
  })
}
