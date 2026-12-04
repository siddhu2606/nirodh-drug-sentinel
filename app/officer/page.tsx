'use client'

import Link from 'next/link'
import Image from 'next/image'
import {
  RadioTower,
  Radar,
  TriangleAlert,
  TrendingUp,
  Lock,
  Languages,
  CircleCheckBig,
  Cpu,
  Maximize2,
  Hexagon,
} from 'lucide-react'
import { useSentinel } from '@/components/sentinel-provider'
import { alerts, systemHealth, riskStyles } from '@/lib/data'
import { asset } from '@/lib/utils'

const healthTone: Record<string, string> = {
  primary: 'bg-primary',
  tertiary: 'bg-tertiary',
  outline: 'bg-outline',
}
const healthText: Record<string, string> = {
  primary: 'text-primary',
  tertiary: 'text-tertiary',
  outline: 'text-on-surface-variant',
}

export default function OverviewPage() {
  const { activeUnits, totalUnits, intercepts } = useSentinel()
  const highRisk = alerts.filter((a) => a.risk === 'HIGH RISK').length

  return (
    <div className="p-margin-mobile md:p-gutter">
      <div className="max-w-container-max mx-auto space-y-gutter">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
              <div className="flex items-center gap-3"><h1 className="font-headline-lg text-headline-lg text-on-surface">Operational Overview</h1><Link href="/citizen" className="rounded border border-outline-variant px-3 py-1.5 font-label-caps text-label-caps text-primary hover:bg-surface-container-high">Citizen view</Link></div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Unit Delta-9 · Sectors Alpha through Echo · Offline-first edge node
            </p>
          </div>
          <span className="font-code-snippet text-code-snippet text-primary flex items-center gap-2 bg-primary-container/30 px-3 py-1.5 rounded border border-primary/20">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Network Stable
          </span>
        </header>

        {/* KPI cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          <div className="bg-surface border border-outline-variant rounded-lg p-6 shadow-sm relative overflow-hidden">
            <RadioTower className="absolute top-4 right-4 h-14 w-14 opacity-10" aria-hidden />
            <h3 className="font-label-caps text-label-caps text-on-surface-variant mb-2 uppercase">
              Active Units
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="font-display-lg text-display-lg text-primary">{activeUnits}</span>
              <span className="font-title-md text-title-md text-on-surface-variant">
                / {totalUnits}
              </span>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="font-code-snippet text-code-snippet text-primary">
                Network Stable
              </span>
            </div>
          </div>

          <div className="bg-surface border border-outline-variant rounded-lg p-6 shadow-sm relative overflow-hidden">
            <Radar className="absolute top-4 right-4 h-14 w-14 opacity-10" aria-hidden />
            <h3 className="font-label-caps text-label-caps text-on-surface-variant mb-2 uppercase">
              Total Intercepts Today
            </h3>
            <span className="font-display-lg text-display-lg text-on-surface">{intercepts}</span>
            <div className="mt-4 flex items-center gap-2 text-on-surface-variant">
              <TrendingUp className="h-4 w-4" aria-hidden />
              <span className="font-code-snippet text-code-snippet">+12% from yesterday</span>
            </div>
          </div>

          <div className="bg-error-container border border-error/20 rounded-lg p-6 shadow-sm relative overflow-hidden">
            <TriangleAlert
              className="absolute top-4 right-4 h-14 w-14 opacity-10 text-on-error-container"
              aria-hidden
            />
            <h3 className="font-label-caps text-label-caps text-on-error-container mb-2 uppercase">
              High-Risk Alerts
            </h3>
            <span className="font-display-lg text-display-lg text-on-error-container">
              {highRisk}
            </span>
            <div className="mt-4 flex items-center gap-2 text-error">
              <TriangleAlert className="h-4 w-4" aria-hidden />
              <span className="font-code-snippet text-code-snippet font-bold">
                Immediate review required
              </span>
            </div>
          </div>
        </section>

        {/* Bento grid */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
          {/* Alert stream */}
          <div className="lg:col-span-2 bg-surface border border-outline-variant rounded-lg flex flex-col shadow-sm">
            <div className="p-4 border-b border-outline-variant bg-surface-container-low flex justify-between items-center rounded-t-lg">
              <h3 className="font-title-md text-title-md text-primary flex items-center gap-2">
                <Lock className="h-5 w-5" aria-hidden />
                Encrypted SMS Intercepts
              </h3>
              <Link
                href="/alerts"
                className="text-primary hover:bg-surface-container-high px-3 py-1 rounded border border-outline-variant font-label-caps text-label-caps transition-colors"
              >
                VIEW ALL
              </Link>
            </div>
            <ul className="divide-y divide-outline-variant max-h-[420px] overflow-y-auto">
              {alerts.map((alert) => (
                <li key={alert.id}>
                  <Link
                    href={`/alerts?id=${alert.id}`}
                    className="block p-4 hover:bg-surface-container-lowest transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-code-snippet text-[11px] px-2 py-0.5 rounded border ${riskStyles[alert.risk]}`}
                        >
                          {alert.risk}
                        </span>
                        <span className="font-code-snippet text-code-snippet text-on-surface-variant">
                          {alert.code}
                        </span>
                      </div>
                      <span className="font-code-snippet text-code-snippet text-on-surface-variant">
                        {alert.time}
                      </span>
                    </div>
                    <p className="font-body-lg text-body-lg text-on-surface mb-2 font-medium">
                      &ldquo;{alert.transcript}&rdquo;
                    </p>
                    <div className="bg-surface-container-low p-3 rounded border border-outline-variant">
                      <p className="font-code-snippet text-code-snippet text-primary flex items-start gap-2">
                        {alert.risk === 'STANDARD' ? (
                          <CircleCheckBig className="h-4 w-4 mt-0.5 shrink-0" aria-hidden />
                        ) : (
                          <Languages className="h-4 w-4 mt-0.5 shrink-0" aria-hidden />
                        )}
                        <span>
                          Dialect decoded ({alert.dialect}) · Intent: {alert.intent}
                        </span>
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-gutter">
            <div className="bg-surface border border-outline-variant rounded-lg p-4 shadow-sm flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-title-md text-title-md text-primary flex items-center gap-2">
                  <Hexagon className="h-5 w-5" aria-hidden />
                  Predictive Risk
                </h3>
                <Link
                  href="/analytics"
                  className="text-on-surface-variant hover:text-primary transition-colors"
                  aria-label="Open predictive analytics"
                >
                  <Maximize2 className="h-5 w-5" aria-hidden />
                </Link>
              </div>
              <div className="flex-1 rounded border border-outline-variant relative overflow-hidden min-h-[200px]">
                <Image
                  src={asset('/images/tactical-map.png')}
                  alt="Predictive risk heatmap of Sector 4"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-tactical-grid opacity-40" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-error),transparent_60%)] opacity-25" />
                <div className="absolute top-1/4 right-1/3">
                  <span className="absolute inline-flex h-3 w-3 rounded-full bg-error animate-ping opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-error border-2 border-surface" />
                </div>
                <div className="absolute bottom-1/3 left-1/4 w-2 h-2 bg-tertiary rounded-full border border-surface" />
                <div className="absolute bottom-2 left-2 font-code-snippet text-[11px] text-primary bg-surface/80 px-2 py-0.5 rounded border border-outline-variant">
                  SECTOR 4 · HIGH ACTIVITY
                </div>
              </div>
            </div>

            <div className="bg-surface border border-outline-variant rounded-lg p-4 shadow-sm">
              <h3 className="font-label-caps text-label-caps text-on-surface-variant mb-4 flex items-center gap-2">
                <Cpu className="h-4 w-4" aria-hidden />
                System Health
              </h3>
              <div className="space-y-4">
                {systemHealth.map((metric) => (
                  <div key={metric.label}>
                    <div className="flex justify-between font-code-snippet text-code-snippet mb-1">
                      <span className="text-on-surface">{metric.label}</span>
                      <span className={healthText[metric.tone]}>{metric.value}%</span>
                    </div>
                    <div className="w-full bg-surface-container-high rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`${healthTone[metric.tone]} h-1.5 rounded-full`}
                        style={{ width: `${metric.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
