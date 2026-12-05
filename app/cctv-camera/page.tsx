'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { RefreshCcw, ShieldCheck, Video, VideoOff } from 'lucide-react'

const CAMERA_ID = 'phone-1'
// Send frames back to back (up to two uploads in flight, at most one new
// frame every MIN_GAP_MS) instead of on a fixed timer, to keep delay low.
const MIN_GAP_MS = 120
const MAX_IN_FLIGHT = 2
// Downscale before upload so frames stay small (~30-40 KB) on mobile data.
const MAX_FRAME_WIDTH = 640
const JPEG_QUALITY = 0.6

export default function CctvCameraPage() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [facing, setFacing] = useState<'environment' | 'user'>('environment')
  const [status, setStatus] = useState<'starting' | 'live' | 'error'>('starting')
  const [error, setError] = useState<string | null>(null)
  const [sentCount, setSentCount] = useState(0)
  const [link, setLink] = useState<'ok' | 'retrying'>('ok')
  const [restartKey, setRestartKey] = useState(0)

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }, [])

  useEffect(() => {
    let cancelled = false
    async function start() {
      setStatus('starting')
      setError(null)
      stopStream()
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing } },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        streamRef.current = stream
        stream.getVideoTracks().forEach((track) =>
          track.addEventListener('ended', () => setRestartKey((key) => key + 1)),
        )
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
        setStatus('live')
      } catch (err) {
        console.error('Camera start failed', err)
        if (!cancelled) {
          setStatus('error')
          setError('Camera access denied or unavailable. Allow camera permission and reload.')
        }
      }
    }
    start()
    return () => {
      cancelled = true
      stopStream()
    }
  }, [facing, restartKey, stopStream])

  // Keep the phone screen awake while streaming; re-acquire after the page
  // becomes visible again, and restart the camera if the browser stopped it.
  useEffect(() => {
    if (status !== 'live') return
    let lock: WakeLockSentinel | null = null
    async function acquire() {
      try {
        lock = (await navigator.wakeLock?.request('screen')) ?? null
      } catch {
        // not supported or not allowed; streaming still works while the screen is on
      }
    }
    function onVisible() {
      if (document.visibilityState !== 'visible') return
      acquire()
      const track = streamRef.current?.getVideoTracks()[0]
      if (!track || track.readyState === 'ended') setRestartKey((key) => key + 1)
    }
    acquire()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      lock?.release().catch(() => {})
    }
  }, [status])

  useEffect(() => {
    if (status !== 'live') return
    const canvas = canvasRef.current
    const video = videoRef.current
    if (!canvas || !video) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // At most MAX_IN_FLIGHT uploads at a time: on a slow link frames are
    // skipped instead of queueing up, so the console shows the latest picture.
    let inFlight = 0
    let lastCapture = 0
    let failures = 0
    const timer = setInterval(() => {
      const capturedAt = Date.now()
      if (inFlight >= MAX_IN_FLIGHT || !video.videoWidth || capturedAt - lastCapture < MIN_GAP_MS) return
      lastCapture = capturedAt
      const scale = Math.min(1, MAX_FRAME_WIDTH / video.videoWidth)
      canvas.width = Math.round(video.videoWidth * scale)
      canvas.height = Math.round(video.videoHeight * scale)
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      inFlight += 1
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            inFlight -= 1
            return
          }
          const form = new FormData()
          form.append('cameraId', CAMERA_ID)
          form.append('capturedAt', String(capturedAt))
          form.append('frame', blob, 'frame.jpg')
          const controller = new AbortController()
          const timeout = setTimeout(() => controller.abort(), 8000)
          fetch('/api/cctv/frame', { method: 'POST', body: form, signal: controller.signal })
            .then((res) => {
              if (!res.ok) throw new Error(`HTTP ${res.status}`)
              failures = 0
              setLink('ok')
              setSentCount((count) => count + 1)
            })
            .catch(() => {
              failures += 1
              if (failures >= 2) setLink('retrying')
            })
            .finally(() => {
              clearTimeout(timeout)
              inFlight -= 1
            })
        },
        'image/jpeg',
        JPEG_QUALITY,
      )
    }, 40)

    return () => clearInterval(timer)
  }, [status])

  return (
    <main className="relative h-svh w-full overflow-hidden bg-black text-white">
      <video ref={videoRef} muted playsInline className="h-full w-full object-cover" />
      <canvas ref={canvasRef} className="hidden" />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 bg-gradient-to-b from-black/80 to-transparent p-4">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="h-5 w-5 text-primary" aria-hidden />
          NIRODHAK · Field Camera
        </div>
        {status === 'live' && (
          <span className="flex items-center gap-2 rounded-full bg-error/90 px-3 py-1 text-xs font-bold">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> LIVE
          </span>
        )}
      </div>

      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/90 p-6 text-center">
          <VideoOff className="h-10 w-10 text-error" aria-hidden />
          <p className="text-sm text-white/80">{error}</p>
        </div>
      )}

      {status === 'starting' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/90">
          <Video className="h-10 w-10 animate-pulse text-primary" aria-hidden />
          <p className="text-sm text-white/70">Starting camera…</p>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/80 to-transparent p-6">
        <p className="text-xs text-white/60">
          {status !== 'live'
            ? 'Not streaming'
            : link === 'retrying'
              ? 'Connection weak — reconnecting…'
              : `Streaming to command console · ${sentCount} frames sent`}
        </p>
        <button
          type="button"
          onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}
          className="flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur"
        >
          <RefreshCcw className="h-4 w-4" aria-hidden />
          Flip camera
        </button>
      </div>
    </main>
  )
}
