'use client'

import { useState } from 'react'
import { Siren, X, CheckCircle2 } from 'lucide-react'
import { useSentinel } from '@/components/sentinel-provider'
import { PushSubscribeControl } from '@/components/push-subscribe-control'

const presets = [
  'All units hold position — awaiting orders.',
  'Suspected contraband movement, Corridor Alpha. Intercept.',
  'Fall back to rally point. Command compromised.',
]

export function EmergencyBroadcast() {
  const { broadcastOpen, setBroadcastOpen, broadcastSent, sendBroadcast } = useSentinel()
  const [message, setMessage] = useState(presets[0])

  if (!broadcastOpen) return null

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => setBroadcastOpen(false)}
        className="absolute inset-0 bg-inverse-surface/50 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-lg bg-surface border border-error/40 rounded-lg shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-error-container border-b border-error/20">
          <div className="flex items-center gap-2 text-on-error-container">
            <Siren className="h-5 w-5" aria-hidden />
            <h2 className="font-title-md text-title-md">Emergency Broadcast</h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setBroadcastOpen(false)}
            className="p-1 rounded text-on-error-container hover:bg-error/10"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {broadcastSent ? (
          <div className="p-10 flex flex-col items-center text-center gap-3">
            <CheckCircle2 className="h-12 w-12 text-primary" aria-hidden />
            <p className="font-title-md text-title-md text-on-surface">Broadcast transmitted</p>
            <p className="font-code-snippet text-code-snippet text-on-surface-variant">
              Delivered to all active units on encrypted channel.
            </p>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              This transmits an alert to every active unit on the encrypted command channel.
              Confirm the message before dispatch.
            </p>
            <div className="rounded border border-outline-variant bg-surface-container-low px-3 py-2.5">
              <PushSubscribeControl />
            </div>
            <div className="space-y-2">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setMessage(p)}
                  className={`w-full text-left px-3 py-2 rounded border font-code-snippet text-code-snippet transition-colors ${
                    message === p
                      ? 'border-primary bg-primary-container/40 text-on-surface'
                      : 'border-outline-variant text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <div>
              <label
                htmlFor="broadcast-message"
                className="block font-label-caps text-label-caps text-on-surface-variant mb-1"
              >
                Message
              </label>
              <textarea
                id="broadcast-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full bg-surface-container-low border border-outline-variant rounded px-3 py-2 font-code-snippet text-code-snippet text-on-surface focus:outline-none focus:border-primary resize-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setBroadcastOpen(false)}
                className="px-4 py-2 font-label-caps text-label-caps text-on-surface-variant rounded border border-transparent hover:border-outline-variant transition-colors"
              >
                CANCEL
              </button>
              <button
                type="button"
                disabled={!message.trim()}
                onClick={() => sendBroadcast(message.trim())}
                className="px-6 py-2 font-label-caps text-label-caps bg-error text-on-error rounded flex items-center gap-2 hover:bg-on-error-container disabled:opacity-50 transition-colors"
              >
                <Siren className="h-[18px] w-[18px]" aria-hidden />
                DISPATCH
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
