import { NextResponse } from 'next/server'
import { getFrame, setFrame, waitForFrame } from '@/lib/cctv-store'

const DEFAULT_CAMERA = 'phone-1'
// A phone that stopped sending (locked screen, lost signal) shows "No signal"
// instead of a frozen last frame.
const STALE_AFTER_MS = 6000
// How long a console's request waits at the server for the next frame.
const LONG_POLL_MS = 4000

export async function POST(request: Request) {
  const form = await request.formData()
  const cameraId = String(form.get('cameraId') ?? DEFAULT_CAMERA)
  const frame = form.get('frame')
  const capturedAt = Number(form.get('capturedAt')) || Date.now()

  if (!(frame instanceof File)) {
    return NextResponse.json({ error: 'A frame image is required.' }, { status: 400 })
  }

  const buffer = Buffer.from(await frame.arrayBuffer())
  setFrame(cameraId, buffer, frame.type || 'image/jpeg', capturedAt)

  return NextResponse.json({ ok: true })
}

const noStore = { 'cache-control': 'no-store' }

export async function GET(request: Request) {
  const url = new URL(request.url)
  const cameraId = url.searchParams.get('cameraId') ?? DEFAULT_CAMERA
  const afterParam = url.searchParams.get('after')

  // With ?after=<x-updated-at of the last frame shown>, the request waits here
  // and returns the moment a newer frame arrives (no polling delay).
  const frame =
    afterParam === null
      ? getFrame(cameraId)
      : await waitForFrame(cameraId, Number(afterParam) || 0, LONG_POLL_MS, request.signal)

  if (frame && Date.now() - frame.updatedAt <= STALE_AFTER_MS) {
    return new NextResponse(new Uint8Array(frame.buffer), {
      headers: { ...noStore, 'content-type': frame.mimeType, 'x-updated-at': String(frame.updatedAt) },
    })
  }

  const current = getFrame(cameraId)
  if (afterParam !== null && current && Date.now() - current.updatedAt <= STALE_AFTER_MS) {
    // 202: still live, just no newer frame yet; the console keeps its picture.
    return new NextResponse(null, { status: 202, headers: noStore })
  }
  // 204: no live frame right now (the console shows "No signal").
  return new NextResponse(null, { status: 204, headers: noStore })
}
