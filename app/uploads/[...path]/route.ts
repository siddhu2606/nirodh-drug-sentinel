import { readFile } from 'fs/promises'
import path from 'path'
import { UPLOAD_ROOT } from '@/lib/persist'

// Files uploaded at runtime (citizen evidence, officer KYC photos) are served
// here: `next start` only serves files that were in /public at build time, and
// in production they live on the data volume (see lib/persist.ts).

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params
  const filePath = path.resolve(UPLOAD_ROOT, ...segments)
  if (!filePath.startsWith(UPLOAD_ROOT + path.sep)) {
    return new Response('Not found', { status: 404 })
  }
  try {
    const data = await readFile(filePath)
    const type = MIME_TYPES[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream'
    return new Response(data, { headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=3600' } })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
