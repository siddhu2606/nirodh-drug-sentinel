'use client'

// In-browser replacement for the /api routes, used only by the static GitHub
// Pages build (NEXT_PUBLIC_STATIC_EXPORT=1), which has no server. It wraps
// window.fetch and answers /api/* requests from IndexedDB, so data is shared
// between tabs of the same browser on the same device, but not across devices.
import { findDuplicate, heuristicAnalysis } from './fraud-heuristics'
import type { CitizenReport } from './reports-store'
import { IS_STATIC_EXPORT, asset } from './utils'

export const LOCAL_ALERTS_KEY = 'nirodh-local-alerts'

const DB_NAME = 'nirodh-demo'
const REPORTS = 'reports'
const FRAMES = 'frames'
const FRAME_STALE_MS = 10_000
const BADGE_PATTERN = /^[A-Z]{2,5}-\d{3,6}$/
const MAX_REPORT_BYTES = 25 * 1024 * 1024
const MAX_KYC_BYTES = 10 * 1024 * 1024

type StoredReport = Omit<CitizenReport, 'fileUrl'> & { file: Blob }
type StoredFrame = { cameraId: string; blob: Blob; updatedAt: number }

let dbPromise: Promise<IDBDatabase> | null = null
function openDb() {
  dbPromise ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(REPORTS, { keyPath: 'id' })
      request.result.createObjectStore(FRAMES, { keyPath: 'cameraId' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return dbPromise
}

async function tx<T>(store: string, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>) {
  const db = await openDb()
  return new Promise<T>((resolve, reject) => {
    const request = run(db.transaction(store, mode).objectStore(store))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

// One object URL per report per tab, so polling does not leak URLs.
const fileUrls = new Map<string, string>()
function fileUrlFor(report: StoredReport) {
  let url = fileUrls.get(report.id)
  if (!url) {
    url = URL.createObjectURL(report.file)
    fileUrls.set(report.id, url)
  }
  return url
}

async function listReports(): Promise<CitizenReport[]> {
  const stored = await tx<StoredReport[]>(REPORTS, 'readonly', (s) => s.getAll())
  return stored
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(({ file, ...report }) => ({ ...report, fileUrl: fileUrlFor({ ...report, file }) }))
}

async function sha256Hex(blob: Blob) {
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

async function submitCitizenReport(request: Request) {
  const form = await request.formData()
  const file = form.get('file')
  const description = String(form.get('description') ?? '').trim()
  const location = form.get('location') ? String(form.get('location')) : null

  if (!(file instanceof File)) return json({ error: 'A photo or video file is required.' }, 400)
  if (!description) return json({ error: 'A short description is required.' }, 400)
  if (file.size > MAX_REPORT_BYTES) return json({ error: 'File is too large (25MB max for this demo).' }, 400)

  const existing = await tx<StoredReport[]>(REPORTS, 'readonly', (s) => s.getAll())
  const fileHash = await sha256Hex(file)
  const stored: StoredReport = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    description,
    location,
    file,
    fileName: file.name,
    fileType: file.type,
    fileHash,
    fraud: heuristicAnalysis(description),
    duplicate: findDuplicate(existing, fileHash, description),
    status: 'new',
  }
  await tx(REPORTS, 'readwrite', (s) => s.put(stored))
  const { file: _file, ...report } = stored
  return json({ report: { ...report, fileUrl: fileUrlFor(stored) } })
}

async function markReviewed(id: string) {
  const report = await tx<StoredReport | undefined>(REPORTS, 'readonly', (s) => s.get(id))
  if (report) await tx(REPORTS, 'readwrite', (s) => s.put({ ...report, status: 'reviewed' }))
  return json({ ok: true })
}

async function verifyKyc(request: Request) {
  const form = await request.formData()
  const badgeNumber = String(form.get('badgeNumber') ?? '').trim().toUpperCase()
  const fullName = String(form.get('fullName') ?? '').trim()
  const photo = form.get('photo')

  if (!BADGE_PATTERN.test(badgeNumber)) {
    return json({ verified: false, reason: 'Badge number must look like NDS-4492 (2-5 letters, dash, 3-6 digits).' }, 400)
  }
  if (fullName.length < 3) return json({ verified: false, reason: 'Enter your full name.' }, 400)
  if (!(photo instanceof File) || !photo.type.startsWith('image/')) {
    return json({ verified: false, reason: 'Upload a photo of your ID or badge.' }, 400)
  }
  if (photo.size > MAX_KYC_BYTES) return json({ verified: false, reason: 'Photo is too large (10MB max).' }, 400)

  return json({
    verified: true,
    record: {
      id: crypto.randomUUID(),
      badgeNumber,
      fullName,
      photoUrl: URL.createObjectURL(photo),
      verifiedAt: new Date().toISOString(),
    },
  })
}

async function postFrame(request: Request) {
  const form = await request.formData()
  const cameraId = String(form.get('cameraId') ?? 'phone-1')
  const frame = form.get('frame')
  if (!(frame instanceof Blob)) return json({ error: 'A frame image is required.' }, 400)
  await tx(FRAMES, 'readwrite', (s) => s.put({ cameraId, blob: frame, updatedAt: Date.now() } satisfies StoredFrame))
  return json({ ok: true })
}

async function getFrame(url: URL) {
  const cameraId = url.searchParams.get('cameraId') ?? 'phone-1'
  const frame = await tx<StoredFrame | undefined>(FRAMES, 'readonly', (s) => s.get(cameraId))
  if (!frame || Date.now() - frame.updatedAt > FRAME_STALE_MS) return new Response(null, { status: 204 })
  const after = Number(url.searchParams.get('after') ?? -1)
  if (frame.updatedAt <= after) return new Response(null, { status: 202 })
  return new Response(frame.blob, {
    headers: { 'content-type': frame.blob.type || 'image/jpeg', 'x-updated-at': String(frame.updatedAt) },
  })
}

// Without a push server, a broadcast is shown as a notification on this device.
async function sendLocalAlert(request: Request) {
  const { title, body, url } = await request.json()
  if (localStorage.getItem(LOCAL_ALERTS_KEY) !== '1' || Notification.permission !== 'granted') {
    return json({ sent: 0, total: 0 })
  }
  const registration = await navigator.serviceWorker?.getRegistration(asset('/sw.js'))
  const options: NotificationOptions = {
    body: body || 'Emergency dispatch received.',
    icon: asset('/icon-dark-32x32.png'),
    requireInteraction: true,
    tag: 'nirodh-dispatch',
    data: { url: url || '/alerts' },
  }
  if (registration) await registration.showNotification(title || 'NIRODHAK ALERT', options)
  else new Notification(title || 'NIRODHAK ALERT', options)
  return json({ sent: 1, total: 1 })
}

async function handle(request: Request, path: string) {
  const method = request.method.toUpperCase()
  const url = new URL(request.url)

  if (path === '/api/auth/get-session') return new Response('null', { headers: { 'content-type': 'application/json' } })
  if (path.startsWith('/api/auth/')) return json({ success: true })
  if (path === '/api/reports' && method === 'GET') return json({ reports: await listReports() })
  if (path === '/api/reports/citizen' && method === 'POST') return submitCitizenReport(request)
  if (path.startsWith('/api/reports/') && method === 'PATCH') {
    return markReviewed(decodeURIComponent(path.slice('/api/reports/'.length)))
  }
  if (path === '/api/officer/kyc' && method === 'POST') return verifyKyc(request)
  if (path === '/api/cctv/frame' && method === 'POST') return postFrame(request)
  if (path === '/api/cctv/frame' && method === 'GET') return getFrame(url)
  if (path === '/api/push/send' && method === 'POST') return sendLocalAlert(request)
  if (path === '/api/push/subscribe' || path === '/api/push/unsubscribe') return json({ ok: true })
  return json({ error: 'Not available in the static demo.' }, 404)
}

function installStaticBackend() {
  if ((window as { __nirodhStatic?: boolean }).__nirodhStatic) return
  ;(window as { __nirodhStatic?: boolean }).__nirodhStatic = true

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
  const originalFetch = window.fetch.bind(window)

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const url = new URL(raw, window.location.href)
    let path = url.pathname
    if (basePath && path.startsWith(basePath + '/')) path = path.slice(basePath.length)
    if (url.origin !== window.location.origin || !path.startsWith('/api/')) return originalFetch(input, init)
    try {
      return await handle(new Request(input, init), path.replace(/\/$/, ''))
    } catch (err) {
      console.error('[NIRODHAK static backend]', err)
      return json({ error: err instanceof Error ? err.message : 'Request failed' }, 500)
    }
  }
}

if (IS_STATIC_EXPORT && typeof window !== 'undefined') installStaticBackend()
