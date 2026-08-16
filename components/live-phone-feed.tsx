'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ScanLine, Video, VideoOff } from 'lucide-react'

type Box = { x: number; y: number; width: number; height: number; score: number }
type FeedStatus = 'connecting' | 'live' | 'no-signal'

type Props = {
  onFacesChange: (count: number) => void
  onDetectorStatus?: (status: { ready: boolean; error: string | null }) => void
}

const POLL_MS = 500
const MEDIAPIPE_VERSION = '0.10.14'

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

  useEffect(() => {
    let cancelled = false
    async function createDetector(FaceDetector: typeof import('@mediapipe/tasks-vision').FaceDetector, vision: unknown, delegate: 'GPU' | 'CPU') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return FaceDetector.createFromOptions(vision as any, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite',
          delegate,
        },
        runningMode: 'IMAGE',
      })
    }

    async function init() {
      try {
        const { FaceDetector, FilesetResolver } = await import('@mediapipe/tasks-vision')
        const vision = await FilesetResolver.forVisionTasks(
          `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`,
        )
        let detector
        try {
          detector = await createDetector(FaceDetector, vision, 'GPU')
        } catch (gpuErr) {
          console.warn('Face detector GPU delegate failed, retrying on CPU', gpuErr)
          detector = await createDetector(FaceDetector, vision, 'CPU')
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

  const poll = useCallback(async () => {
    try {
      const res = await fetch('/api/cctv/frame?cameraId=phone-1', { cache: 'no-store' })
      if (!res.ok) {
        setStatus('no-signal')
        setBoxes([])
        onFacesChange(0)
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const img = imgRef.current
      if (!img) {
        URL.revokeObjectURL(url)
        return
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
    } catch {
      setStatus('no-signal')
    }
  }, [onFacesChange])

  useEffect(() => {
    poll()
    const timer = setInterval(poll, POLL_MS)
    return () => clearInterval(timer)
  }, [poll])

  return (
    <div className="relative h-full w-full overflow-hidden rounded bg-[#0d1512]">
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
              <p className="max-w-56 text-xs text-inverse-on-surface/60">
                No signal. Open <span className="font-mono text-primary">/cctv-camera</span> on your phone to start streaming.
              </p>
            </>
          )}
        </div>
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
