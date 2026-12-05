type CameraFrame = {
  buffer: Buffer
  mimeType: string
  /** Server time the frame arrived; strictly increasing per camera. */
  updatedAt: number
  /** Phone clock when the frame was captured, used to drop out-of-order uploads. */
  capturedAt: number
}

declare global {
  var __cctvFrames: Map<string, CameraFrame> | undefined
  var __cctvWaiters: Map<string, Set<() => void>> | undefined
}

export const cctvFrames = globalThis.__cctvFrames ?? (globalThis.__cctvFrames = new Map())
const waiters = globalThis.__cctvWaiters ?? (globalThis.__cctvWaiters = new Map())

export function setFrame(cameraId: string, buffer: Buffer, mimeType: string, capturedAt = Date.now()) {
  const prev = cctvFrames.get(cameraId)
  // The phone keeps two uploads in flight, so they can land out of order:
  // never replace a newer picture with an older one.
  if (prev && capturedAt <= prev.capturedAt && Date.now() - prev.updatedAt < 5000) return false
  const updatedAt = Math.max(Date.now(), (prev?.updatedAt ?? 0) + 1)
  cctvFrames.set(cameraId, { buffer, mimeType, updatedAt, capturedAt })
  // Wake every console that is waiting for this camera's next frame.
  const waiting = waiters.get(cameraId)
  if (waiting) for (const wake of [...waiting]) wake()
  return true
}

export function getFrame(cameraId: string) {
  return cctvFrames.get(cameraId)
}

/**
 * Long poll: resolves with the first frame newer than `after` as soon as it
 * arrives, or with undefined after `timeoutMs` (or when the client leaves).
 */
export function waitForFrame(cameraId: string, after: number, timeoutMs: number, signal?: AbortSignal) {
  const current = cctvFrames.get(cameraId)
  if (current && current.updatedAt > after) return Promise.resolve<CameraFrame | undefined>(current)
  return new Promise<CameraFrame | undefined>((resolve) => {
    const set = waiters.get(cameraId) ?? new Set<() => void>()
    waiters.set(cameraId, set)
    const done = () => {
      clearTimeout(timer)
      set.delete(done)
      signal?.removeEventListener('abort', done)
      const frame = cctvFrames.get(cameraId)
      resolve(frame && frame.updatedAt > after ? frame : undefined)
    }
    const timer = setTimeout(done, timeoutMs)
    set.add(done)
    signal?.addEventListener('abort', done)
  })
}
