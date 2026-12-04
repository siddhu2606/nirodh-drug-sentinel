import { randomUUID } from 'crypto'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { NextResponse } from 'next/server'
import { addCitizenReport, type CitizenReport } from '@/lib/reports-store'
import { UPLOAD_ROOT } from '@/lib/persist'
import { analyzeReportAuthenticity, checkDuplicate, hashFile } from '@/lib/fraud-check'

const MAX_FILE_BYTES = 25 * 1024 * 1024
const UPLOAD_DIR = UPLOAD_ROOT

// Generous per-IP limit (expo visitors often share one wifi IP); it only stops
// a single client from flooding the disk with uploads.
const SUBMISSIONS_PER_WINDOW = 30
const WINDOW_MS = 10 * 60 * 1000
const recentByIp = new Map<string, number[]>()

function rateLimited(request: Request) {
  const ip =
    request.headers.get('fly-client-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    'local'
  const cutoff = Date.now() - WINDOW_MS
  const times = (recentByIp.get(ip) ?? []).filter((t) => t > cutoff)
  const limited = times.length >= SUBMISSIONS_PER_WINDOW
  if (!limited) times.push(Date.now())
  recentByIp.set(ip, times)
  return limited
}

export async function POST(request: Request) {
  if (rateLimited(request)) {
    return NextResponse.json({ error: 'Too many reports from this network. Please wait a few minutes.' }, { status: 429 })
  }
  const form = await request.formData()
  const file = form.get('file')
  const description = String(form.get('description') ?? '').trim()
  const location = form.get('location') ? String(form.get('location')) : null

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'A photo or video file is required.' }, { status: 400 })
  }
  if (!description) {
    return NextResponse.json({ error: 'A short description is required.' }, { status: 400 })
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: 'File is too large (25MB max for this demo).' }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const fileHash = hashFile(buffer)
  const duplicate = checkDuplicate(fileHash, description)

  const id = randomUUID()
  const ext = path.extname(file.name) || ''
  const storedName = `${id}${ext}`
  await mkdir(UPLOAD_DIR, { recursive: true })
  await writeFile(path.join(UPLOAD_DIR, storedName), buffer)

  const isImage = file.type.startsWith('image/')
  const fraud = await analyzeReportAuthenticity({
    description,
    imageBase64: isImage ? buffer.toString('base64') : null,
    mimeType: isImage ? file.type : null,
  })

  const report: CitizenReport = {
    id,
    createdAt: new Date().toISOString(),
    description,
    location,
    fileUrl: `/uploads/${storedName}`,
    fileName: file.name,
    fileType: file.type,
    fileHash,
    fraud,
    duplicate,
    status: 'new',
  }
  addCitizenReport(report)

  return NextResponse.json({ report })
}
