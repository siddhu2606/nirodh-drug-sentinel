'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Map,
  Video,
  TriangleAlert,
  BrainCircuit,
  FileBarChart,
  Siren,
  Server,
  LifeBuoy,
  LogOut,
  Inbox,
  X,
} from 'lucide-react'
import { cn, trimSlash } from '@/lib/utils'
import { useSentinel } from '@/components/sentinel-provider'
import { signOut } from '@/lib/auth-client'

const nav = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/cctv', label: 'Live CCTV', icon: Video },
  { href: '/map', label: 'Predictive Map', icon: Map },
  { href: '/alerts', label: 'Alerts', icon: TriangleAlert },
  { href: '/citizen-submissions', label: 'Citizen Submissions', icon: Inbox },
  { href: '/analytics', label: 'Predictive Analytics', icon: BrainCircuit },
  { href: '/reports', label: 'Reports', icon: FileBarChart },
]

const secondary = [
  { href: '/system-health', label: 'System Health', icon: Server },
  { href: '/support', label: 'Support', icon: LifeBuoy },
]

function NavContent() {
  const pathname = trimSlash(usePathname())
  const router = useRouter()
  const { setBroadcastOpen, setMobileNavOpen, newCitizenReports } = useSentinel()

  async function handleLogout() {
    document.cookie = 'nirodh-demo-officer=; path=/; max-age=0; samesite=lax'
    await signOut().catch(() => {})
    setMobileNavOpen(false)
    router.replace('/sign-in')
    router.refresh()
  }

  return (
    <>
      <div className="px-gutter pb-8 pt-4">
        <h2 className="font-headline-lg text-headline-lg text-primary tracking-tighter">
          NIRODHAK: DRUG SENTINEL
        </h2>
        <p className="font-code-snippet text-code-snippet text-on-surface-variant mt-2">
          Unit: Delta-9
        </p>
      </div>

      <ul className="flex-1 px-4 space-y-2 overflow-y-auto">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setMobileNavOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center px-4 py-3 rounded border-l-4 font-label-caps text-label-caps transition-colors',
                  active
                    ? 'bg-primary-container text-on-primary-container font-bold border-primary'
                    : 'text-on-secondary-container border-transparent hover:bg-surface-container-high',
                )}
              >
                <Icon className="mr-4 h-5 w-5 shrink-0" aria-hidden />
                {label}
                {href === '/citizen-submissions' && newCitizenReports > 0 && (
                  <span className="ml-auto min-w-5 h-5 px-1 rounded-full bg-error text-on-error text-[10px] flex items-center justify-center">
                    {newCitizenReports}
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="p-4 border-t border-outline-variant">
        <button
          type="button"
          onClick={() => setBroadcastOpen(true)}
          className="w-full bg-tertiary text-on-tertiary font-label-caps text-label-caps py-3 px-4 rounded hover:bg-tertiary-container transition-colors mb-4 flex items-center justify-center shadow-sm"
        >
          <Siren className="mr-2 h-[18px] w-[18px]" aria-hidden />
          EMERGENCY BROADCAST
        </button>
        <ul className="space-y-2">
          {secondary.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center px-4 py-2 rounded text-on-secondary-container font-label-caps text-label-caps hover:bg-surface-container-high transition-colors"
              >
                <Icon className="mr-4 h-[18px] w-[18px]" aria-hidden />
                {label}
              </Link>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center px-4 py-2 rounded text-on-secondary-container font-label-caps text-label-caps hover:bg-surface-container-high transition-colors"
            >
              <LogOut className="mr-4 h-[18px] w-[18px]" aria-hidden />
              Logout
            </button>
          </li>
        </ul>
      </div>
    </>
  )
}

export function Sidebar() {
  const { mobileNavOpen, setMobileNavOpen } = useSentinel()

  return (
    <>
      {/* Desktop */}
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-64 flex-col pt-16 z-40 bg-surface-container-low border-r border-outline-variant">
        <NavContent />
      </nav>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-[60]">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-inverse-surface/40 backdrop-blur-sm"
          />
          <nav className="absolute left-0 top-0 h-full w-72 flex flex-col bg-surface-container-low border-r border-outline-variant pt-4 shadow-xl">
            <div className="flex justify-end px-4">
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 rounded text-on-surface-variant hover:bg-surface-container-high"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <NavContent />
          </nav>
        </div>
      )}
    </>
  )
}
