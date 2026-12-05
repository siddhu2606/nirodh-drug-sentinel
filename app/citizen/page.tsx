'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock3,
  FileImage,
  Loader2,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react'

const updates = [
  { area: 'Sector 4 · Shrubland', level: 'Elevated', detail: 'Increased reports around warehouse access roads.', time: '18 min ago', tone: 'bg-tertiary-container text-on-tertiary-container' },
  { area: 'Transit Hub · East Gate', level: 'Watch', detail: 'Patrol presence increased after suspicious activity reports.', time: '42 min ago', tone: 'bg-primary-container text-on-primary-container' },
  { area: 'Central Market', level: 'Clear', detail: 'No new drug-related incidents reported in the last 24 hours.', time: '2 hr ago', tone: 'bg-secondary-container text-on-secondary-container' },
]

const incidents = [
  { title: 'Suspected handoff reported', location: 'Sector 4 · 15:02 UTC', type: 'Drug activity', icon: AlertTriangle },
  { title: 'Vehicle linked to theft alert', location: 'Transit Hub · 13:47 UTC', type: 'Property crime', icon: Camera },
  { title: 'Community report resolved', location: 'North Ward · 11:18 UTC', type: 'Follow-up complete', icon: CheckCircle2 },
]

type SubmitResult = {
  fraud: { verdict: 'likely_genuine' | 'needs_review' | 'suspicious'; reasoning: string }
  duplicate: { isDuplicate: boolean }
}

const verdictStyle: Record<SubmitResult['fraud']['verdict'], string> = {
  likely_genuine: 'bg-primary-container/40 text-primary border-primary/30',
  needs_review: 'bg-tertiary-container/40 text-tertiary border-tertiary/30',
  suspicious: 'bg-error-container text-on-error-container border-error/30',
}

const verdictLabel: Record<SubmitResult['fraud']['verdict'], string> = {
  likely_genuine: 'LIKELY GENUINE',
  needs_review: 'FLAGGED FOR REVIEW',
  suspicious: 'SUSPICIOUS',
}

export default function CitizenPage() {
  const [file, setFile] = useState<File | null>(null)
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SubmitResult | null>(null)

  function useMyLocation() {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`)
        setLocating(false)
      },
      () => setLocating(false),
      { timeout: 8000 },
    )
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file || !description.trim() || submitting) return
    setSubmitting(true)
    setError(null)
    setResult(null)

    try {
      const form = new FormData()
      form.append('file', file)
      form.append('description', description.trim())
      if (location.trim()) form.append('location', location.trim())

      const res = await fetch('/api/reports/citizen', { method: 'POST', body: form })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not submit report. Try again.')
        return
      }
      setResult({ fraud: data.report.fraud, duplicate: data.report.duplicate })
      setFile(null)
      setDescription('')
    } catch {
      setError('Network error — could not reach the safety desk. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-svh bg-background text-on-surface">
      <header className="border-b border-outline-variant bg-surface px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3"><ShieldCheck className="h-6 w-6 text-primary" aria-hidden /><div><p className="font-label-caps text-label-caps text-primary">NIRODHAK: DRUG SENTINEL</p><p className="text-sm text-on-surface-variant">Citizen safety desk</p></div></div>
          <Link href="/sign-in" className="font-label-caps text-label-caps text-primary hover:underline">Officer console <ArrowRight className="ml-1 inline h-4 w-4" aria-hidden /></Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-6 py-8 md:px-10 md:py-10">
        <section className="max-w-3xl"><p className="font-label-caps text-label-caps text-primary">PUBLIC SAFETY UPDATES</p><h1 className="mt-2 font-headline-lg text-headline-lg text-on-surface">Stay informed. Report safely.</h1><p className="mt-3 max-w-2xl text-body-md leading-relaxed text-on-surface-variant">Review the latest community safety signals and share photo or video evidence with NIRODHAK analysts. Do not approach suspicious activity or put yourself at risk.</p></section>

        <section className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-5">
            <div className="flex items-end justify-between"><div><p className="font-label-caps text-label-caps text-primary">LIVE AREA STATUS</p><h2 className="mt-1 font-title-lg text-title-lg">Hotspot watchlist</h2></div><span className="flex items-center gap-2 text-sm text-on-surface-variant"><span className="h-2 w-2 rounded-full bg-primary" />Updated moments ago</span></div>
            <div className="space-y-3">{updates.map((update) => <article key={update.area} className="rounded-lg border border-outline-variant bg-surface p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-title-md text-title-md">{update.area}</h3><p className="mt-1 text-sm leading-6 text-on-surface-variant">{update.detail}</p></div><span className={`rounded-full px-3 py-1 font-label-caps text-label-caps ${update.tone}`}>{update.level}</span></div><p className="mt-4 flex items-center gap-2 text-xs text-on-surface-variant"><Clock3 className="h-3.5 w-3.5" aria-hidden />{update.time}</p></article>)}</div>
          </div>

          <form onSubmit={handleSubmit} className="rounded-lg border border-outline-variant bg-surface p-5 shadow-sm">
            <div className="flex items-center gap-3"><div className="rounded-md bg-tertiary-container p-2 text-on-tertiary-container"><Upload className="h-5 w-5" aria-hidden /></div><div><p className="font-label-caps text-label-caps text-primary">COMMUNITY REPORT</p><h2 className="font-title-lg text-title-lg">Upload evidence</h2></div></div>
            <p className="mt-4 text-sm leading-6 text-on-surface-variant">Share a photo or short video if you witness suspected drug dealing or suspicious activity. Every submission runs through AI authenticity &amp; duplicate screening before reaching an analyst.</p>

            <label className="mt-5 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-primary/40 bg-primary-container/20 px-4 text-center hover:bg-primary-container/35">
              <input className="sr-only" type="file" accept="image/*,video/*" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setResult(null) }} />
              {file ? <><FileImage className="h-7 w-7 text-primary" aria-hidden /><span className="mt-2 max-w-full truncate text-sm font-semibold text-on-surface">{file.name}</span><span className="mt-1 text-xs text-on-surface-variant">Ready to attach</span></> : <><Upload className="h-7 w-7 text-primary" aria-hidden /><span className="mt-2 text-sm font-semibold text-on-surface">Choose photo or video</span><span className="mt-1 text-xs text-on-surface-variant">MP4, MOV, JPG, PNG · demo only</span></>}
            </label>

            <label className="mt-4 block">
              <span className="font-label-caps text-label-caps text-on-surface-variant">What did you witness?</span>
              <textarea
                className="mt-2 w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe what you saw, when, and any relevant detail."
                required
              />
            </label>

            <label className="mt-4 block">
              <span className="font-label-caps text-label-caps text-on-surface-variant">Location (optional)</span>
              <div className="mt-2 flex gap-2">
                <input
                  className="flex-1 rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Landmark or coordinates"
                />
                <button
                  type="button"
                  onClick={useMyLocation}
                  disabled={locating}
                  className="flex items-center gap-1.5 rounded-md border border-outline-variant px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-container/30 disabled:opacity-50"
                >
                  {locating ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <MapPin className="h-3.5 w-3.5" aria-hidden />}
                  Use my location
                </button>
              </div>
            </label>

            {error && <p className="mt-3 flex items-center gap-2 text-sm text-error" role="alert"><ShieldAlert className="h-4 w-4 shrink-0" aria-hidden />{error}</p>}

            <button type="submit" disabled={!file || !description.trim() || submitting} className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 font-label-caps text-label-caps font-bold text-on-primary disabled:cursor-not-allowed disabled:opacity-50">
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> AI ANALYZING SUBMISSION...</> : 'SUBMIT SAFE REPORT'}
            </button>

            {result && (
              <div className="mt-4 space-y-2 rounded-md border border-outline-variant bg-surface-container-low p-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden />
                  <span className="text-sm font-semibold text-on-surface">Report sent to the police dashboard</span>
                </div>
                <span className={`inline-block rounded-full border px-3 py-1 font-label-caps text-label-caps ${verdictStyle[result.fraud.verdict]}`}>
                  AI SCREENING: {verdictLabel[result.fraud.verdict]}
                </span>
                <p className="text-xs leading-5 text-on-surface-variant">{result.fraud.reasoning}</p>
                {result.duplicate.isDuplicate && (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-tertiary">
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden /> Matches a report submitted in the last 24 hours.
                  </p>
                )}
              </div>
            )}

            <p className="mt-3 text-xs leading-5 text-on-surface-variant">For emergencies, contact local emergency services. Avoid including faces or private information where possible.</p>
          </form>
        </section>

        <section className="rounded-lg border border-outline-variant bg-surface p-5 shadow-sm"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="font-label-caps text-label-caps text-primary">RECENT SIGNALS</p><h2 className="mt-1 font-title-lg text-title-lg">Detected incidents</h2></div><span className="flex items-center gap-2 text-sm text-on-surface-variant"><MapPin className="h-4 w-4" aria-hidden />Pune region</span></div><div className="mt-5 grid gap-3 md:grid-cols-3">{incidents.map((incident) => { const Icon = incident.icon; return <article key={incident.title} className="rounded-md bg-surface-container-low p-4"><Icon className="h-5 w-5 text-tertiary" aria-hidden /><h3 className="mt-3 font-semibold text-on-surface">{incident.title}</h3><p className="mt-1 text-xs text-on-surface-variant">{incident.location}</p><p className="mt-3 font-label-caps text-label-caps text-primary">{incident.type}</p></article> })}</div></section>

        <p className="flex items-center gap-2 text-xs leading-5 text-on-surface-variant"><ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden />Information shown here is a simulated public-safety feed for demonstration. Reports are not evidence of guilt and require human review.</p>
      </div>
    </main>
  )
}
