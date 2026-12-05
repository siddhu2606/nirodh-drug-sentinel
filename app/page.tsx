'use client'

import Link from 'next/link'
import { ArrowRight, BadgeCheck, FileUp, ShieldCheck } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-svh bg-background text-on-surface">
      <div className="mx-auto flex min-h-svh max-w-6xl flex-col px-6 py-8 md:px-10 md:py-12">
        <header className="flex items-center gap-3">
          <div className="rounded-md bg-primary-container p-2 text-on-primary-container"><ShieldCheck className="h-6 w-6" aria-hidden /></div>
          <div><p className="font-label-caps text-label-caps text-primary">NIRODHAK: DRUG SENTINEL</p><p className="text-sm text-on-surface-variant">Public safety intelligence platform</p></div>
        </header>
        <section className="flex flex-1 flex-col justify-center py-16">
          <p className="font-label-caps text-label-caps text-primary">SECURE ACCESS PORTAL</p>
          <h1 className="mt-3 max-w-3xl font-headline-lg text-headline-lg text-balance">Choose your NIRODHAK workspace.</h1>
          <p className="mt-4 max-w-2xl text-body-md leading-relaxed text-on-surface-variant">Get public safety updates as a citizen or enter the authenticated command console as an authorized officer.</p>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <Link href="/citizen" className="group rounded-lg border border-outline-variant bg-surface p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary hover:shadow-md"><div className="flex items-start justify-between"><div className="rounded-md bg-secondary-container p-3 text-on-secondary-container"><FileUp className="h-6 w-6" aria-hidden /></div><ArrowRight className="h-5 w-5 text-on-surface-variant transition group-hover:translate-x-1 group-hover:text-primary" aria-hidden /></div><p className="mt-8 font-label-caps text-label-caps text-primary">PUBLIC ACCESS</p><h2 className="mt-2 font-title-lg text-title-lg">Citizen Dashboard</h2><p className="mt-3 text-sm leading-6 text-on-surface-variant">Review hotspot updates, recent safety signals, and submit a demo report with photo or video evidence.</p></Link>
            <Link href="/sign-in" className="group rounded-lg border border-outline-variant bg-surface p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary hover:shadow-md"><div className="flex items-start justify-between"><div className="rounded-md bg-primary-container p-3 text-on-primary-container"><BadgeCheck className="h-6 w-6" aria-hidden /></div><ArrowRight className="h-5 w-5 text-on-surface-variant transition group-hover:translate-x-1 group-hover:text-primary" aria-hidden /></div><p className="mt-8 font-label-caps text-label-caps text-primary">AUTHORIZED ACCESS</p><h2 className="mt-2 font-title-lg text-title-lg">Officer Console</h2><p className="mt-3 text-sm leading-6 text-on-surface-variant">Access live CCTV, predictive mapping, reports, alerts, and operational intelligence tools.</p></Link>
          </div>
        </section>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant pt-5 text-xs text-on-surface-variant"><span>Human-reviewed safety intelligence</span><span>Demo environment · No real-time dispatch</span></footer>
      </div>
    </main>
  )
}
