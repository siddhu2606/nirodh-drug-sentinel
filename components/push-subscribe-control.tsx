'use client'

import { useEffect, useState } from 'react'
import { Smartphone, BellRing, Loader2 } from 'lucide-react'
import { subscribeToPush, unsubscribeFromPush, getPushSubscriptionState } from '@/lib/push-client'

type Status = 'checking' | 'unsupported' | 'idle' | 'subscribing' | 'subscribed' | 'error'

export function PushSubscribeControl() {
  const [status, setStatus] = useState<Status>('checking')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getPushSubscriptionState().then(setStatus)
  }, [])

  const handleEnable = async () => {
    setStatus('subscribing')
    setError(null)
    try {
      await subscribeToPush()
      setStatus('subscribed')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not enable phone alerts')
      setStatus('idle')
    }
  }

  const handleDisable = async () => {
    setStatus('subscribing')
    try {
      await unsubscribeFromPush()
      setStatus('idle')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not disable phone alerts')
      setStatus('subscribed')
    }
  }

  if (status === 'unsupported') {
    return (
      <p className="text-sm text-on-surface-variant">
        Phone push alerts aren&apos;t supported in this browser.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-2 text-sm text-on-surface">
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden />
          Push dispatch alerts to this device
        </span>
        {status === 'subscribed' ? (
          <button
            type="button"
            onClick={handleDisable}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-primary bg-primary-container/40 text-on-surface font-label-caps text-label-caps"
          >
            <BellRing className="h-3.5 w-3.5" aria-hidden />
            ENABLED
          </button>
        ) : (
          <button
            type="button"
            disabled={status === 'subscribing' || status === 'checking'}
            onClick={handleEnable}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant hover:bg-surface-container-low font-label-caps text-label-caps text-on-surface-variant disabled:opacity-50"
          >
            {status === 'subscribing' && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />}
            ENABLE
          </button>
        )}
      </div>
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  )
}
