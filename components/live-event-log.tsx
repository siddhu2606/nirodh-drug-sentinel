'use client'

import { Activity, Mic, RefreshCw, TriangleAlert, Radio } from 'lucide-react'
import { useSentinel } from '@/components/sentinel-provider'
import type { EventLogItem } from '@/lib/data'

const kindMeta: Record<
  EventLogItem['kind'],
  { icon: typeof Activity; tone: string; border: string }
> = {
  motion: { icon: Activity, tone: 'text-tertiary', border: 'border-tertiary' },
  audio: { icon: Mic, tone: 'text-primary', border: 'border-primary' },
  system: { icon: RefreshCw, tone: 'text-outline', border: 'border-outline' },
  alert: { icon: TriangleAlert, tone: 'text-error', border: 'border-error' },
}

export function LiveEventLog({ className = '' }: { className?: string }) {
  const { events, live, toggleLive } = useSentinel()

  return (
    <div className={`flex flex-col ${className}`}>
      <div className="p-4 border-b border-outline-variant bg-surface flex justify-between items-center">
        <h2 className="font-title-md text-title-md text-on-surface flex items-center gap-2">
          <Radio className="h-5 w-5 text-primary" aria-hidden />
          Live Event Log
        </h2>
        <button
          type="button"
          onClick={toggleLive}
          className="flex items-center gap-2 font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors"
          aria-pressed={live}
        >
          <span className="relative flex h-3 w-3">
            {live && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            )}
            <span
              className={`relative inline-flex rounded-full h-3 w-3 ${
                live ? 'bg-primary' : 'bg-outline'
              }`}
            />
          </span>
          {live ? 'LIVE' : 'PAUSED'}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 font-code-snippet text-code-snippet">
        {events.map((event) => {
          const meta = kindMeta[event.kind]
          const Icon = meta.icon
          return (
            <div
              key={event.id}
              className={`border-l-2 ${meta.border} pl-3 py-1 ${
                event.priority === 'low' ? 'opacity-70' : ''
              }`}
            >
              <div className="text-on-surface-variant text-[11px] mb-1">{event.time}</div>
              <div
                className={`text-on-surface flex items-start gap-2 ${
                  event.priority === 'high' ? 'font-semibold' : ''
                }`}
              >
                <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${meta.tone}`} aria-hidden />
                <span>{event.label}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
