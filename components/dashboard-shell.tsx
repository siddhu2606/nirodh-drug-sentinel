'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { TopNav } from '@/components/top-nav'
import { EmergencyBroadcast } from '@/components/emergency-broadcast'
import { useSession } from '@/lib/auth-client'
import { trimSlash } from '@/lib/utils'

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = trimSlash(usePathname())
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [demoOfficer, setDemoOfficer] = useState<string | null>(null)
  const publicRoute =
    pathname === '/sign-in' || pathname === '/citizen' || pathname === '/cctv-camera' || pathname === '/'

  useEffect(() => {
    const match = document.cookie.match(/(?:^|; )nirodh-demo-officer=([^;]*)/)
    const officer = match ? decodeURIComponent(match[1]) : null
    setDemoOfficer(officer)

    if (!publicRoute && !isPending && !session?.user && !officer) {
      router.replace('/sign-in')
    }
  }, [pathname, isPending, session, publicRoute, router])

  const isAuthenticated = Boolean(session?.user || demoOfficer)

  if (publicRoute) return <>{children}</>
  if (isPending && !demoOfficer) return <div className="min-h-svh bg-surface-container-lowest" aria-busy="true" />
  if (!isAuthenticated) return <div className="min-h-svh bg-surface-container-lowest" aria-busy="true" />

  return (
    <div className="flex h-screen overflow-hidden bg-background text-on-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col md:ml-64 overflow-hidden">
        <TopNav />
        <main className="flex-1 overflow-y-auto pt-16 bg-surface-container-lowest">{children}</main>
      </div>
      <EmergencyBroadcast />
    </div>
  )
}
