'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { RefreshCcw, ShieldCheck, Video, VideoOff } from 'lucide-react'

const CAMERA_ID = 'phone-1'
const SEND_INTERVAL_MS = 500

export default function CctvCameraPage() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [facing, setFacing] = useState<'environment' | 'user'>('environment')
  const [status, setStatus] = useState<'starting' | 'live' | 'error'>('starting')
  const [error, setError] = useState<string | null>(null)
  const [sentCount, setSentCount] = useState(0)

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
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
        setStatus('live')
      } catch {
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
  }, [facing, stopStream])

  useEffect(() => {
    if (status !== 'live') return
    const canvas = canvasRef.current
    const video = videoRef.current
    if (!canvas || !video) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const timer = setInterval(() => {
      if (!video.videoWidth) return
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      canvas.toBlob(
        (blob) => {
          if (!blob) return
          const form = new FormData()
          form.append('cameraId', CAMERA_ID)
          form.append('frame', blob, 'frame.jpg')
          fetch('/api/cctv/frame', { method: 'POST', body: form })
            .then(() => setSentCount((count) => count + 1))
            .catch(() => {})
        },
        'image/jpeg',
        0.7,
      )
    }, SEND_INTERVAL_MS)

    return () => clearInterval(timer)
  }, [status])

  return (
    <main className="relative h-svh w-full overflow-hidden bg-black text-white">
      <video ref={videoRef} muted playsInline className="h-full w-full object-cover" />
      <canvas ref={canvasRef} className="hidden" />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 bg-gradient-to-b from-black/80 to-transparent p-4">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="h-5 w-5 text-primary" aria-hidden />
          NIRODH · Field Camera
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
          {status === 'live' ? `Streaming to command console · ${sentCount} frames sent` : 'Not streaming'}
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
