'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, ScanLine, Video, VideoOff, X } from 'lucide-react'
import { IS_STATIC_EXPORT, asset } from '@/lib/utils'

type Box = { x: number; y: number; width: number; height: number; score: number }
type FeedStatus = 'connecting' | 'live' | 'no-signal'

type Props = {
  onFacesChange: (count: number) => void
  onDetectorStatus?: (status: { ready: boolean; error: string | null }) => void
}

// Pause between reads of this device's own camera, and after a failed read.
const LOCAL_FRAME_MS = 150
const RETRY_MS = 700
// Served by this app (see scripts/copy-mediapipe.mjs); the CDN is only a fallback.
// Keep CDN_VERSION equal to the installed @mediapipe/tasks-vision version.
const CDN_VERSION = '1.0.1'
const LOCAL_WASM = asset('/mediapipe/wasm')
const LOCAL_MODEL = asset('/mediapipe/blaze_face_short_range.tflite')
const CDN_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${CDN_VERSION}/wasm`
const CDN_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'

export function LivePhoneFeed({ onFacesChange, onDetectorStatus }: Props) {
  const imgRef = useRef<HTMLImageElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const detectorRef = useRef<any>(null)
  const objectUrlRef = useRef<string | null>(null)
  const [status, setStatus] = useState<FeedStatus>('connecting')
  const [boxes, setBoxes] = useState<Box[]>([])
  const [renderSize, setRenderSize] = useState({ width: 0, height: 0 })
  const [detectorReady, setDetectorReady] = useState(false)
  const [detectorError, setDetectorError] = useState<string | null>(null)
  // Optional: read frames from this device's own camera instead of the phone stream.
  const localVideoRef = useRef<HTMLVideoElement | null>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const [localCam, setLocalCam] = useState(false)
  const [localCamError, setLocalCamError] = useState<string | null>(null)

  const stopLocalCam = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((track) => track.stop())
    localStreamRef.current = null
    localVideoRef.current = null
    setLocalCam(false)
  }, [])

  const startLocalCam = useCallback(async () => {
    setLocalCamError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      const video = document.createElement('video')
      video.muted = true
      video.playsInline = true
      video.srcObject = stream
      await video.play()
      localStreamRef.current = stream
      localVideoRef.current = video
      setLocalCam(true)
    } catch (err) {
      console.error('Local camera failed', err)
      setLocalCamError('Camera access denied or unavailable. Allow camera permission and try again.')
    }
  }, [])

  useEffect(() => stopLocalCam, [stopLocalCam])

  // x-updated-at of the last frame shown: the server holds the next request
  // until a newer frame exists, so frames arrive as soon as the phone sends them.
  const lastFrameAt = useRef(0)

  const readFrame = useCallback(async (): Promise<Blob | 'same' | null> => {
    const video = localVideoRef.current
    if (video) {
      if (!video.videoWidth) return null
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height)
      return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8))
    }
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)
    try {
      const res = await fetch(`/api/cctv/frame?cameraId=phone-1&after=${lastFrameAt.current}`, {
        cache: 'no-store',
        signal: controller.signal,
      })
      if (res.status === 202) return 'same'
      if (res.status !== 200) return null
      lastFrameAt.current = Number(res.headers.get('x-updated-at')) || 0
      return await res.blob()
    } finally {
      clearTimeout(timeout)
    }
  }, [])

  const polling = useRef(false)

  useEffect(() => {
    let cancelled = false
    type Vision = typeof import('@mediapipe/tasks-vision')
    async function createDetector(FaceDetector: Vision['FaceDetector'], vision: unknown, model: string, delegate: 'GPU' | 'CPU') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return FaceDetector.createFromOptions(vision as any, {
        baseOptions: { modelAssetPath: model, delegate },
        runningMode: 'IMAGE',
      })
    }

    async function load({ FaceDetector, FilesetResolver }: Vision, wasm: string, model: string) {
      const vision = await FilesetResolver.forVisionTasks(wasm)
      try {
        return await createDetector(FaceDetector, vision, model, 'GPU')
      } catch (gpuErr) {
        console.warn('Face detector GPU delegate failed, retrying on CPU', gpuErr)
        return createDetector(FaceDetector, vision, model, 'CPU')
      }
    }

    async function init() {
      try {
        const mediapipe = await import('@mediapipe/tasks-vision')
        let detector
        try {
          detector = await load(mediapipe, LOCAL_WASM, LOCAL_MODEL)
        } catch (localErr) {
          console.warn('Self-hosted face detector failed, falling back to CDN', localErr)
          detector = await load(mediapipe, CDN_WASM, CDN_MODEL)
        }
        if (!cancelled) {
          detectorRef.current = detector
          setDetectorReady(true)
        }
      } catch (err) {
        console.error('Face detector failed to load', err)
        if (!cancelled) setDetectorError(err instanceof Error ? err.message : 'Face detector failed to load.')
      }
    }
    init()
    return () => {
      cancelled = true
      detectorRef.current?.close?.()
    }
  }, [])

  useEffect(() => {
    onDetectorStatus?.({ ready: detectorReady, error: detectorError })
  }, [detectorReady, detectorError, onDetectorStatus])

  const poll = useCallback(async (): Promise<'frame' | 'same' | 'none'> => {
    if (polling.current) return 'none'
    polling.current = true
    try {
      const blob = await readFrame()
      if (blob === 'same') return 'same'
      if (!blob) {
        if (!localVideoRef.current) {
          setStatus('no-signal')
          setBoxes([])
          onFacesChange(0)
        }
        return 'none'
      }
      const url = URL.createObjectURL(blob)
      const img = imgRef.current
      if (!img) {
        URL.revokeObjectURL(url)
        return 'none'
      }
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = () => reject(new Error('image decode failed'))
        img.src = url
      })
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = url
      setStatus('live')
      setRenderSize({ width: img.clientWidth, height: img.clientHeight })

      if (detectorRef.current && img.naturalWidth) {
        const result = detectorRef.current.detect(img)
        const scale = img.clientWidth / img.naturalWidth
        const nextBoxes: Box[] = (result.detections ?? []).map(
          (d: { boundingBox: { originX: number; originY: number; width: number; height: number }; categories: { score: number }[] }) => ({
            x: d.boundingBox.originX * scale,
            y: d.boundingBox.originY * scale,
            width: d.boundingBox.width * scale,
            height: d.boundingBox.height * scale,
            score: d.categories?.[0]?.score ?? 0,
          }),
        )
        setBoxes(nextBoxes)
        onFacesChange(nextBoxes.length)
      }
      return 'frame'
    } catch {
      setStatus('no-signal')
      return 'none'
    } finally {
      polling.current = false
    }
  }, [onFacesChange, readFrame])

  // Read frames back to back: each request returns as soon as a new frame exists.
  useEffect(() => {
    let stopped = false
    ;(async () => {
      while (!stopped) {
        const result = await poll()
        if (stopped) break
        const wait = localVideoRef.current ? LOCAL_FRAME_MS : result === 'frame' ? 0 : result === 'same' ? 50 : RETRY_MS
        if (wait) await new Promise((resolve) => setTimeout(resolve, wait))
      }
    })()
    return () => {
      stopped = true
    }
  }, [poll])

  return (
    <div className="relative h-full min-h-[430px] w-full overflow-hidden rounded bg-[#0d1512]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imgRef} alt="" className="block w-full" style={{ opacity: status === 'live' ? 1 : 0 }} />

      {status !== 'live' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
          {status === 'connecting' ? (
            <>
              <Video className="h-8 w-8 animate-pulse text-tertiary-fixed-dim" aria-hidden />
              <p className="text-xs text-inverse-on-surface/60">Connecting to phone camera…</p>
            </>
          ) : (
            <>
              <VideoOff className="h-8 w-8 text-error" aria-hidden />
              <p className="max-w-64 text-xs text-inverse-on-surface/60">
                {IS_STATIC_EXPORT ? (
                  <>No signal. Use this device&apos;s camera, or open <span className="font-mono text-primary">/cctv-camera</span> in another tab of this browser.</>
                ) : (
                  <>No signal. Open <span className="font-mono text-primary">/cctv-camera</span> on your phone to start streaming.</>
                )}
              </p>
            </>
          )}
          <button
            type="button"
            onClick={startLocalCam}
            className="mt-1 flex items-center gap-2 rounded bg-primary px-3 py-1.5 font-label-caps text-[11px] text-on-primary hover:bg-primary/90"
          >
            <Camera className="h-3.5 w-3.5" aria-hidden /> USE THIS DEVICE&apos;S CAMERA
          </button>
          {localCamError && <p className="max-w-64 text-[11px] text-error">{localCamError}</p>}
        </div>
      )}

      {localCam && (
        <button
          type="button"
          onClick={stopLocalCam}
          className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded bg-inverse-surface/75 px-2 py-1 font-code-snippet text-[10px] text-inverse-on-surface hover:bg-inverse-surface"
        >
          <X className="h-3 w-3" aria-hidden /> LOCAL CAMERA · STOP
        </button>
      )}

      {status === 'live' && (
        <div
          className="pointer-events-none absolute left-0 top-0"
          style={{ width: renderSize.width, height: renderSize.height }}
        >
          {boxes.map((box, index) => (
            <div
              key={index}
              className="absolute border-2 border-tertiary-fixed-dim shadow-[0_0_0_999px_rgba(7,12,11,0.12)]"
              style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
            >
              <span className="absolute -top-6 left-0 whitespace-nowrap rounded bg-tertiary px-2 py-0.5 font-label-caps text-[10px] text-on-tertiary">
                FACE {Math.round(box.score * 100)}%
              </span>
            </div>
          ))}
          {detectorReady && boxes.length === 0 && (
            <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded bg-inverse-surface/75 px-2 py-1 font-code-snippet text-[10px] text-inverse-on-surface/70">
              <ScanLine className="h-3 w-3" aria-hidden /> AI SCANNING · NO FACE IN FRAME
            </span>
          )}
          {!detectorReady && !detectorError && (
            <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded bg-inverse-surface/75 px-2 py-1 font-code-snippet text-[10px] text-inverse-on-surface/70">
              <ScanLine className="h-3 w-3 animate-pulse" aria-hidden /> LOADING AI FACE DETECTOR…
            </span>
          )}
          {detectorError && (
            <span className="absolute bottom-2 left-2 max-w-[80%] rounded bg-error/85 px-2 py-1 font-code-snippet text-[10px] text-on-error">
              AI DETECTOR UNAVAILABLE — {detectorError}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
