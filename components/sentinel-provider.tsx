'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { eventPool, seedEventLog, type EventLogItem } from '@/lib/data'
// Answers /api/* in the browser for the static GitHub Pages build (no-op otherwise).
import '@/lib/static-backend'
import type { CitizenReport } from '@/lib/reports-store'

type SentinelContextValue = {
  events: EventLogItem[]
  live: boolean
  toggleLive: () => void
  activeUnits: number
  totalUnits: number
  intercepts: number
  broadcastOpen: boolean
  setBroadcastOpen: (open: boolean) => void
  broadcastSent: boolean
  sendBroadcast: (message: string) => void
  logEvent: (label: string, kind: EventLogItem['kind'], priority: EventLogItem['priority']) => void
  mobileNavOpen: boolean
  setMobileNavOpen: (open: boolean) => void
  search: string
  setSearch: (value: string) => void
  citizenReports: CitizenReport[]
  newCitizenReports: number
  markCitizenReportReviewed: (id: string) => void
}

const SentinelContext = createContext<SentinelContextValue | null>(null)

let counter = 0
function nowUtc() {
  return (
    new Date()
      .toISOString()
      .split('T')[1]
      .split('.')[0] + ' UTC'
  )
}

export function SentinelProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<EventLogItem[]>(seedEventLog)
  const [live, setLive] = useState(true)
  const [intercepts, setIntercepts] = useState(42)
  const [broadcastOpen, setBroadcastOpen] = useState(false)
  const [broadcastSent, setBroadcastSent] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [citizenReports, setCitizenReports] = useState<CitizenReport[]>([])
  const poolIndex = useRef(0)

  useEffect(() => {
    let cancelled = false
    async function poll() {
      try {
        const res = await fetch('/api/reports')
        if (!res.ok || cancelled) return
        const data = await res.json()
        if (!cancelled) setCitizenReports(data.reports)
      } catch {
        // ignore transient network errors, next poll will retry
      }
    }
    poll()
    const timer = setInterval(poll, 4000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [])

  const markCitizenReportReviewed = useCallback((id: string) => {
    setCitizenReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'reviewed' } : r)))
    fetch(`/api/reports/${id}`, { method: 'PATCH' }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => {
      const template = eventPool[poolIndex.current % eventPool.length]
      poolIndex.current += 1
      counter += 1
      const next: EventLogItem = {
        ...template,
        id: `live-${counter}`,
        time: nowUtc(),
      }
      setEvents((prev) => [next, ...prev].slice(0, 40))
      if (template.kind === 'alert' || template.kind === 'audio') {
        setIntercepts((prev) => prev + 1)
      }
    }, 5000)
    return () => clearInterval(timer)
  }, [live])

  const toggleLive = useCallback(() => setLive((v) => !v), [])

  const logEvent = useCallback(
    (label: string, kind: EventLogItem['kind'], priority: EventLogItem['priority']) => {
      counter += 1
      setEvents((prev) => [{ id: `log-${counter}`, time: nowUtc(), kind, label, priority }, ...prev].slice(0, 40))
      if (kind === 'alert' || kind === 'audio') setIntercepts((prev) => prev + 1)
    },
    [],
  )

  const sendBroadcast = useCallback((message: string) => {
    counter += 1
    setEvents((prev) =>
      [
        {
          id: `broadcast-${counter}`,
          time: nowUtc(),
          kind: 'alert' as const,
          label: `Broadcast dispatched to all units: "${message}"`,
          priority: 'high' as const,
        },
        ...prev,
      ].slice(0, 40),
    )
    fetch('/api/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'NIRODHAK — EMERGENCY DISPATCH',
        body: message,
        url: '/alerts',
      }),
    }).catch(() => {})
    setBroadcastSent(true)
    setTimeout(() => {
      setBroadcastSent(false)
      setBroadcastOpen(false)
    }, 1800)
  }, [])

  const value = useMemo<SentinelContextValue>(
    () => ({
      events,
      live,
      toggleLive,
      activeUnits: 14,
      totalUnits: 15,
      intercepts,
      broadcastOpen,
      setBroadcastOpen,
      broadcastSent,
      sendBroadcast,
      logEvent,
      mobileNavOpen,
      setMobileNavOpen,
      search,
      setSearch,
      citizenReports,
      newCitizenReports: citizenReports.filter((r) => r.status === 'new').length,
      markCitizenReportReviewed,
    }),
    [
      events,
      live,
      toggleLive,
      intercepts,
      broadcastOpen,
      broadcastSent,
      sendBroadcast,
      logEvent,
      mobileNavOpen,
      search,
      citizenReports,
      markCitizenReportReviewed,
    ],
  )

  return <SentinelContext.Provider value={value}>{children}</SentinelContext.Provider>
}

export function useSentinel() {
  const ctx = useContext(SentinelContext)
  if (!ctx) throw new Error('useSentinel must be used within SentinelProvider')
  return ctx
}
