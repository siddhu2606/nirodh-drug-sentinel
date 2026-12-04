// Server-only: keeps the in-memory stores on disk when DATA_DIR is set (a
// persistent volume in production), so data survives restarts and redeploys.
// Without DATA_DIR the app behaves as before (memory only, uploads in /public).
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'fs'
import path from 'path'

const DATA_DIR = process.env.DATA_DIR || ''

/** Where uploaded evidence and KYC photos are written and served from. */
export const UPLOAD_ROOT = DATA_DIR ? path.join(DATA_DIR, 'uploads') : path.join(process.cwd(), 'public', 'uploads')

export function loadJson<T>(name: string, fallback: T): T {
  if (!DATA_DIR) return fallback
  try {
    return JSON.parse(readFileSync(path.join(DATA_DIR, name), 'utf8')) as T
  } catch {
    return fallback
  }
}

const pending = new Map<string, ReturnType<typeof setTimeout>>()

/** Write `name` soon (debounced); `read` is called at write time for the latest data. */
export function saveJson(name: string, read: () => unknown) {
  if (!DATA_DIR) return
  clearTimeout(pending.get(name))
  pending.set(
    name,
    setTimeout(() => {
      pending.delete(name)
      try {
        mkdirSync(DATA_DIR, { recursive: true })
        const file = path.join(DATA_DIR, name)
        writeFileSync(`${file}.tmp`, JSON.stringify(read()))
        renameSync(`${file}.tmp`, file)
      } catch (err) {
        console.error(`[persist] could not save ${name}`, err)
      }
    }, 200),
  )
}
