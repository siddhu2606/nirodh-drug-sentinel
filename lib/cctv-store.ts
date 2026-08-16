type CameraFrame = {
  buffer: Buffer
  mimeType: string
  updatedAt: number
}

declare global {
  var __cctvFrames: Map<string, CameraFrame> | undefined
}

export const cctvFrames = globalThis.__cctvFrames ?? (globalThis.__cctvFrames = new Map())

export function setFrame(cameraId: string, buffer: Buffer, mimeType: string) {
  cctvFrames.set(cameraId, { buffer, mimeType, updatedAt: Date.now() })
}

export function getFrame(cameraId: string) {
  return cctvFrames.get(cameraId)
}
