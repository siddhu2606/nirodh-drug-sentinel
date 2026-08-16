'use client'

import { Cpu, HardDrive, Lock, Wifi, ServerCog } from 'lucide-react'
import { systemHealth } from '@/lib/data'
import { useSentinel } from '@/components/sentinel-provider'

const nodes = [
  { name: 'Edge Node — Delta-9', status: 'ONLINE', uptime: '42d 06h', icon: ServerCog },
  { name: 'Decryption Cluster', status: 'ONLINE', uptime: '18d 22h', icon: Lock },
  { name: 'Sensor Mesh (Sector 4)', status: 'DEGRADED', uptime: '03d 11h', icon: Wifi },
  { name: 'Cold Storage Array', status: 'ONLINE', uptime: '90d 01h', icon: HardDrive },
]

const tone: Record<string, string> = {
  ONLINE: 'bg-primary-container/40 text-primary border-primary/30',
  DEGRADED: 'bg-tertiary-container/50 text-tertiary border-tertiary/30',
  OFFLINE: 'bg-error-container text-on-error-container border-error/20',
}
const bar: Record<string, string> = {
  primary: 'bg-primary',
  tertiary: 'bg-tertiary',
  outline: 'bg-outline',
}

export default function SystemHealthPage() {
  const { live } = useSentinel()

  return (
    <div className="p-margin-mobile md:p-margin-desktop bg-data-grid min-h-full">
      <div className="max-w-container-max mx-auto space-y-gutter">
        <header>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">System Health</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Edge infrastructure telemetry · Feed {live ? 'live' : 'paused'}
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {systemHealth.map((m) => (
            <div key={m.label} className="bg-surface border border-outline-variant rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="h-4 w-4 text-primary" aria-hidden />
                <h3 className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                  {m.label}
                </h3>
              </div>
              <span className="font-display-lg text-display-lg text-on-surface">{m.value}%</span>
              <div className="w-full bg-surface-container-high rounded-full h-1.5 overflow-hidden mt-4">
                <div className={`${bar[m.tone]} h-1.5 rounded-full`} style={{ width: `${m.value}%` }} />
              </div>
            </div>
          ))}
        </section>

        <section className="bg-surface border border-outline-variant rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-outline-variant bg-surface-container-low">
            <h2 className="font-title-md text-title-md text-primary">Node Status</h2>
          </div>
          <ul className="divide-y divide-outline-variant">
            {nodes.map((n) => {
              const Icon = n.icon
              return (
                <li key={n.name} className="flex items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-3">
                    <span className="p-2 rounded bg-surface-container text-primary">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <p className="font-body-lg text-body-lg text-on-surface font-medium">{n.name}</p>
                      <p className="font-code-snippet text-code-snippet text-on-surface-variant">
                        Uptime {n.uptime}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded border font-label-caps text-label-caps ${tone[n.status]}`}>
                    {n.status}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
