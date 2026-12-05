'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Menu, Search, Bell, Settings, Shield, X } from 'lucide-react'
import { useSentinel } from '@/components/sentinel-provider'
import { asset } from '@/lib/utils'

export function TopNav() {
  const { setMobileNavOpen, search, setSearch, events } = useSentinel()
  const [panel, setPanel] = useState<'notifications' | 'profile' | null>(null)
  const unread = events.filter((event) => event.priority === 'high').length

  return (
    <header className="fixed top-0 left-0 right-0 md:left-64 h-16 z-50 bg-surface border-b border-outline-variant flex justify-between items-center px-margin-mobile md:px-margin-desktop gap-4">
      <div className="flex items-center gap-4">
        <button type="button" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)} className="md:hidden p-2 rounded text-on-surface-variant hover:bg-surface-container-high"><Menu className="h-5 w-5" aria-hidden /></button>
        <div className="flex items-center gap-2 text-title-md font-title-md font-extrabold tracking-tighter text-primary"><Shield className="h-5 w-5" aria-hidden /><span className="hidden sm:inline">NIRODHAK: DRUG SENTINEL</span></div>
      </div>
      <div className="flex items-center bg-surface-container-low rounded border border-outline-variant px-3 py-1.5 w-40 sm:w-64 md:w-96">
        <Search className="h-4 w-4 text-on-surface-variant mr-2 shrink-0" aria-hidden />
        <label htmlFor="global-search" className="sr-only">Search logs, units, intel</label>
        <input id="global-search" value={search} onChange={(event) => setSearch(event.target.value)} className="bg-transparent border-none outline-none focus:ring-0 w-full text-body-sm text-on-surface placeholder-on-surface-variant" placeholder="Search logs, units, intel..." type="text" />
      </div>
      <div className="relative flex items-center gap-1 sm:gap-2">
        <button type="button" aria-label="Notifications" onClick={() => setPanel(panel === 'notifications' ? null : 'notifications')} className="relative p-2 text-on-surface-variant hover:bg-surface-container-high rounded"><Bell className="h-5 w-5" aria-hidden />{unread > 0 && <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-error text-on-error text-[10px] flex items-center justify-center">{unread}</span>}</button>
        <Link href="/settings" aria-label="Settings" className="hidden sm:block p-2 text-on-surface-variant hover:bg-surface-container-high rounded"><Settings className="h-5 w-5" aria-hidden /></Link>
        <button type="button" aria-label="Open officer profile" onClick={() => setPanel(panel === 'profile' ? null : 'profile')} className="ml-2 w-8 h-8 rounded-full bg-primary-container overflow-hidden border border-outline"><Image src={asset('/images/operator-avatar.png')} alt="Officer profile" width={32} height={32} className="w-full h-full object-cover" /></button>
        {panel && <div className="absolute right-0 top-12 z-50 w-72 rounded border border-outline-variant bg-surface p-4 shadow-xl">{panel === 'notifications' ? <><div className="flex items-center justify-between"><h2 className="font-label-caps text-on-surface">Notifications</h2><button type="button" aria-label="Close notifications" onClick={() => setPanel(null)}><X className="h-4 w-4" /></button></div><p className="mt-3 text-sm text-on-surface-variant">{unread} high-priority events require analyst review.</p><Link href="/alerts" className="mt-4 block text-sm font-semibold text-primary hover:underline">Open alert queue</Link></> : <><p className="font-label-caps text-on-surface-variant">SIGNED-IN OFFICER</p><p className="mt-1 font-semibold text-on-surface">Sgt. Reynolds</p><p className="text-sm text-on-surface-variant">ID: 4492-B · Unit Delta-9</p><Link href="/settings" className="mt-4 block text-sm font-semibold text-primary hover:underline">Manage settings</Link></>}</div>}
      </div>
    </header>
  )
}
