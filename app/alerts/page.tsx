'use client'

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import {
  ListFilter,
  ArrowDownUp,
  ShieldAlert,
  Search as SearchIcon,
  CircleCheckBig,
  LockOpen,
  Mic,
  BrainCircuit,
  MapPin,
  Clock,
  Truck,
  TriangleAlert,
  Footprints,
  Ban,
  Siren,
  ArrowUpRight,
} from 'lucide-react'
import {
  alerts,
  statusStyles,
  type Alert,
  type AlertStatus,
} from '@/lib/data'
import { useSentinel } from '@/components/sentinel-provider'
import { asset } from '@/lib/utils'

const statusIcon: Record<AlertStatus, typeof ShieldAlert> = {
  URGENT: ShieldAlert,
  INVESTIGATING: SearchIcon,
  RESOLVED: CircleCheckBig,
}

const extractIcon = {
  threat: TriangleAlert,
  logistics: Truck,
  movement: Footprints,
} as const

const filters: (AlertStatus | 'ALL')[] = ['ALL', 'URGENT', 'INVESTIGATING', 'RESOLVED']

function AlertsInner() {
  const params = useSearchParams()
  const { search, sendBroadcast, logEvent } = useSentinel()
  const initial = params.get('id')

  const [selectedId, setSelectedId] = useState<string>(initial ?? alerts[0].id)
  const [filter, setFilter] = useState<(typeof filters)[number]>('ALL')
  const [newestFirst, setNewestFirst] = useState(true)
  const [action, setAction] = useState<string | null>(null)
  const [statusOverride, setStatusOverride] = useState<Record<string, AlertStatus>>({})

  const getStatus = (a: Alert): AlertStatus => statusOverride[a.id] ?? a.status

  const list = useMemo(() => {
    let out = alerts.filter((a) => (filter === 'ALL' ? true : getStatus(a) === filter))
    if (search.trim()) {
      const q = search.toLowerCase()
      out = out.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.sector.toLowerCase().includes(q) ||
          a.intent.toLowerCase().includes(q) ||
          a.translation.toLowerCase().includes(q),
      )
    }
    return [...out].sort((a, b) =>
      newestFirst ? a.time.localeCompare(b.time) * -1 : a.time.localeCompare(b.time),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, newestFirst, search, statusOverride])

  const selected: Alert =
    list.find((a) => a.id === selectedId) ?? list[0] ?? alerts[0]
  const selectedStatus = getStatus(selected)

  function markFalseAlarm() {
    setStatusOverride((prev) => ({ ...prev, [selected.id]: 'RESOLVED' }))
    logEvent(`Intercept ${selected.id} flagged as false alarm — dismissed by analyst.`, 'system', 'low')
    setAction(`Intercept ${selected.id} flagged as false alarm.`)
  }

  function dispatchPolice() {
    setStatusOverride((prev) => ({ ...prev, [selected.id]: 'INVESTIGATING' }))
    sendBroadcast(
      `Units dispatched to ${selected.sector} — Intercept ${selected.id}, ${selected.intent}. Coordinates ${selected.coordinates}.`,
    )
    setAction(`Local police dispatched to ${selected.sector}. Push alert sent to all subscribed units.`)
  }

  function escalate() {
    setStatusOverride((prev) => ({ ...prev, [selected.id]: 'URGENT' }))
    sendBroadcast(
      `ESCALATION: Intercept ${selected.id} referred to Narcotics Bureau — ${selected.intent}. Immediate response required.`,
    )
    setAction(`Intercept ${selected.id} escalated to Narcotics Bureau. Push alert sent to all subscribed units.`)
  }

  return (
    <div className="p-margin-mobile md:p-margin-desktop bg-data-grid min-h-full">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Active Alerts</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Monitoring sectors Alpha through Echo ·{' '}
            {alerts.filter((a) => a.status === 'URGENT').length} high-priority intercepts.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded border border-outline-variant overflow-hidden">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-2 font-label-caps text-label-caps transition-colors ${
                  filter === f
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {f === 'ALL' && <ListFilter className="h-4 w-4 inline mr-1" aria-hidden />}
                {f}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setNewestFirst((v) => !v)}
            className="px-4 py-2 bg-surface-container border border-outline-variant rounded font-label-caps text-label-caps text-on-surface hover:bg-surface-container-high flex items-center"
          >
            <ArrowDownUp className="h-4 w-4 mr-2" aria-hidden />
            {newestFirst ? 'NEWEST' : 'OLDEST'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Alert list */}
        <div className="lg:col-span-5 space-y-4">
          {list.length === 0 && (
            <p className="font-code-snippet text-code-snippet text-on-surface-variant border border-dashed border-outline-variant rounded p-6 text-center">
              No alerts match the current filter.
            </p>
          )}
          {list.map((alert) => {
            const status = getStatus(alert)
            const Icon = statusIcon[status]
            const isSelected = alert.id === selected.id
            return (
              <button
                key={alert.id}
                type="button"
                onClick={() => setSelectedId(alert.id)}
                className={`w-full text-left p-4 rounded relative overflow-hidden transition-colors ${
                  isSelected
                    ? 'bg-surface border border-primary shadow-[inset_0_0_0_1px_var(--color-primary)]'
                    : 'bg-surface-container-low border border-outline-variant hover:bg-surface'
                } ${status === 'RESOLVED' && !isSelected ? 'opacity-75' : ''}`}
              >
                {status === 'URGENT' && (
                  <span className="absolute left-0 top-0 bottom-0 w-1 bg-error" />
                )}
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`h-5 w-5 ${
                        status === 'URGENT'
                          ? 'text-error'
                          : status === 'INVESTIGATING'
                            ? 'text-tertiary'
                            : 'text-primary'
                      }`}
                      aria-hidden
                    />
                    <span className="font-title-md text-title-md text-on-surface">
                      {alert.title}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-1 font-label-caps text-label-caps rounded border ${statusStyles[status]}`}
                  >
                    {status}
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-3">
                  {alert.summary}
                </p>
                <div className="flex items-center text-on-surface-variant gap-4 font-code-snippet text-code-snippet">
                  <span className="flex items-center">
                    <Clock className="h-3.5 w-3.5 mr-1" aria-hidden /> {alert.time}
                  </span>
                  <span className="flex items-center">
                    <MapPin className="h-3.5 w-3.5 mr-1" aria-hidden /> {alert.sector}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        {/* Decrypt panel */}
        <div className="lg:col-span-7">
          <div className="bg-surface border border-outline-variant rounded shadow-sm h-full flex flex-col">
            <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
              <div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">
                  Zero-Knowledge Decrypt
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 font-code-snippet">
                  ID: {selected.id} | ALG: RSA-4096 / ChaCha20
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-2 py-1 font-label-caps text-label-caps rounded border ${statusStyles[selectedStatus]}`}>
                  {selectedStatus}
                </span>
                <LockOpen className="h-8 w-8 text-primary" aria-hidden />
              </div>
            </div>

            <div className="p-6 flex-1 space-y-6">
              {/* Source */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-title-md text-title-md text-on-surface flex items-center">
                    <Mic className="h-5 w-5 mr-2" aria-hidden /> Intercepted Audio (Transcribed)
                  </h3>
                  <span className="font-label-caps text-label-caps text-on-surface-variant bg-surface-variant px-2 py-1 rounded">
                    {selected.dialect}
                  </span>
                </div>
                <div className="bg-inverse-surface text-inverse-on-surface p-4 rounded font-code-snippet text-code-snippet border border-outline relative">
                  <div className="absolute top-2 right-2 flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-error animate-pulse" />
                    <span className="w-2 h-2 rounded-full bg-outline" />
                    <span className="w-2 h-2 rounded-full bg-outline" />
                  </div>
                  <p className="leading-relaxed pr-10">&ldquo;{selected.transcript}&rdquo;</p>
                </div>
              </div>

              {/* Interpretation */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-title-md text-title-md text-primary flex items-center">
                    <BrainCircuit className="h-5 w-5 mr-2" aria-hidden /> MahaBERT Interpretation
                  </h3>
                  <span className="font-label-caps text-label-caps text-primary-container bg-primary-fixed px-2 py-1 rounded flex items-center">
                    <CircleCheckBig className="h-3.5 w-3.5 mr-1" aria-hidden />
                    {selected.confidence}% CONFIDENCE
                  </span>
                </div>
                <div className="bg-primary-fixed-dim border border-primary p-4 rounded">
                  <p className="font-body-lg text-body-lg text-on-surface font-medium">
                    &ldquo;{selected.translation}&rdquo;
                  </p>
                  <div className="mt-4 pt-4 border-t border-primary/20 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="font-label-caps text-label-caps text-on-surface-variant mb-1">
                        KEY EXTRACTS
                      </div>
                      <ul className="space-y-1 font-body-sm text-body-sm text-on-surface">
                        {selected.keyExtracts.map((ex) => {
                          const ExIcon = extractIcon[ex.icon]
                          return (
                            <li key={ex.text} className="flex items-start gap-1">
                              <ExIcon
                                className={`h-4 w-4 mt-0.5 shrink-0 ${
                                  ex.icon === 'threat' ? 'text-error' : 'text-tertiary'
                                }`}
                                aria-hidden
                              />
                              {ex.text}
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                    <div>
                      <div className="font-label-caps text-label-caps text-on-surface-variant mb-1">
                        PREDICTED INTENT
                      </div>
                      <span className="inline-block px-2 py-1 bg-error-container text-on-error-container font-label-caps text-label-caps rounded border border-error/20">
                        {selected.intent}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mini-map */}
              <div className="h-32 rounded border border-outline-variant relative overflow-hidden flex items-center justify-center">
                <Image
                  src={asset('/images/tactical-map.png')}
                  alt={`Location context for ${selected.title}`}
                  fill
                  className="object-cover opacity-60"
                />
                <div className="relative z-10 flex flex-col items-center">
                  <MapPin className="h-8 w-8 text-error drop-shadow" aria-hidden />
                  <span className="bg-surface/85 backdrop-blur-sm px-2 py-1 rounded mt-1 font-code-snippet text-code-snippet border border-outline-variant">
                    {selected.coordinates}
                  </span>
                </div>
              </div>
            </div>

            {/* Action bar */}
            <div className="p-4 border-t border-outline-variant bg-surface">
              {action && (
                <p className="mb-3 font-code-snippet text-code-snippet text-primary bg-primary-container/30 border border-primary/20 rounded px-3 py-2">
                  {action}
                </p>
              )}
              <div className="flex flex-wrap justify-between items-center gap-3">
                <button
                  type="button"
                  onClick={markFalseAlarm}
                  disabled={selectedStatus === 'RESOLVED'}
                  className="px-4 py-2 text-on-surface-variant hover:text-on-surface font-label-caps text-label-caps transition-colors flex items-center border border-transparent hover:border-outline-variant rounded disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-transparent"
                >
                  <Ban className="h-[18px] w-[18px] mr-2" aria-hidden /> FALSE ALARM
                </button>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={dispatchPolice}
                    disabled={selectedStatus === 'RESOLVED'}
                    className="px-4 py-2 bg-tertiary text-on-tertiary font-label-caps text-label-caps rounded flex items-center hover:bg-tertiary-container transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Siren className="h-[18px] w-[18px] mr-2" aria-hidden /> DISPATCH POLICE
                  </button>
                  <button
                    type="button"
                    onClick={escalate}
                    disabled={selectedStatus === 'RESOLVED'}
                    className="px-4 py-2 bg-primary text-on-primary font-label-caps text-label-caps rounded flex items-center hover:bg-primary-container transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowUpRight className="h-[18px] w-[18px] mr-2" aria-hidden /> ESCALATE
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AlertsPage() {
  return (
    <Suspense fallback={<div className="p-margin-desktop font-code-snippet text-on-surface-variant">Loading intercepts…</div>}>
      <AlertsInner />
    </Suspense>
  )
}
