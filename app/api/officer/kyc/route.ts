import { randomUUID } from 'crypto'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { NextResponse } from 'next/server'
import { UPLOAD_ROOT } from '@/lib/persist'
import { addOfficerKyc, type OfficerKyc } from '@/lib/officer-kyc-store'

const BADGE_PATTERN = /^[A-Z]{2,5}-\d{3,6}$/
const MAX_FILE_BYTES = 10 * 1024 * 1024
const UPLOAD_DIR = path.join(UPLOAD_ROOT, 'kyc')

export async function POST(request: Request) {
  const form = await request.formData()
  const badgeNumber = String(form.get('badgeNumber') ?? '').trim().toUpperCase()
  const fullName = String(form.get('fullName') ?? '').trim()
  const photo = form.get('photo')

  if (!BADGE_PATTERN.test(badgeNumber)) {
    return NextResponse.json(
      { verified: false, reason: 'Badge number must look like NDS-4492 (2-5 letters, dash, 3-6 digits).' },
      { status: 400 },
    )
  }
  if (fullName.length < 3) {
    return NextResponse.json({ verified: false, reason: 'Enter your full name.' }, { status: 400 })
  }
  if (!(photo instanceof File) || !photo.type.startsWith('image/')) {
    return NextResponse.json(
      { verified: false, reason: 'Upload a photo of your ID or badge.' },
      { status: 400 },
    )
  }
  if (photo.size > MAX_FILE_BYTES) {
    return NextResponse.json({ verified: false, reason: 'Photo is too large (10MB max).' }, { status: 400 })
  }

  const id = randomUUID()
  const ext = path.extname(photo.name) || '.jpg'
  const storedName = `${id}${ext}`
  await mkdir(UPLOAD_DIR, { recursive: true })
  await writeFile(path.join(UPLOAD_DIR, storedName), Buffer.from(await photo.arrayBuffer()))

  const record: OfficerKyc = {
    id,
    badgeNumber,
    fullName,
    photoUrl: `/uploads/kyc/${storedName}`,
    verifiedAt: new Date().toISOString(),
  }
  addOfficerKyc(record)

  return NextResponse.json({ verified: true, record })
}
