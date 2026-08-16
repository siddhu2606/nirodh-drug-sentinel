import { NextResponse } from 'next/server'
import { getFrame, setFrame } from '@/lib/cctv-store'

const DEFAULT_CAMERA = 'phone-1'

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

  if (!frame) {
    return NextResponse.json({ error: 'No frame yet' }, { status: 404 })
  }

  return new NextResponse(new Uint8Array(frame.buffer), {
    headers: {
      'content-type': frame.mimeType,
      'cache-control': 'no-store',
      'x-updated-at': String(frame.updatedAt),
    },
  })
}
