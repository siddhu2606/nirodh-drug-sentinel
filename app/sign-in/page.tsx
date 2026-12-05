import Link from 'next/link'
import { AuthForm } from '@/components/auth-form'
import { BadgeCheck, FileUp, ShieldCheck } from 'lucide-react'

export default function SignInPage() {
  return (
    <main className="min-h-svh bg-surface-container-low flex items-center justify-center p-6">
      <section className="w-full max-w-md rounded-lg border border-outline-variant bg-surface p-8 shadow-sm">
        <div className="mb-8 flex items-start gap-3">
          <ShieldCheck className="mt-1 h-7 w-7 text-primary" aria-hidden />
          <div>
            <p className="font-code-snippet text-code-snippet text-primary">SECURE ACCESS GATE</p>
            <h1 className="mt-2 font-headline-lg text-headline-lg text-on-surface">Officer authentication</h1>
            <p className="mt-2 text-body-sm text-on-surface-variant">NIRODHAK: DRUG SENTINEL command console</p>
          </div>
        </div>
        <div className="mb-7 grid grid-cols-2 gap-3" aria-label="Choose dashboard">
          <Link href="/citizen" className="rounded border border-outline-variant bg-surface-container-low p-3 transition hover:border-primary hover:bg-surface-container-high">
            <FileUp className="mb-2 h-5 w-5 text-primary" aria-hidden />
            <span className="block font-label-caps text-label-caps text-primary">Citizen</span>
            <span className="mt-1 block text-xs leading-5 text-on-surface-variant">Public updates and reports</span>
          </Link>
          <div className="rounded border-2 border-primary bg-primary-container p-3" aria-current="page">
            <BadgeCheck className="mb-2 h-5 w-5 text-on-primary-container" aria-hidden />
            <span className="block font-label-caps text-label-caps text-on-primary-container">Officer</span>
            <span className="mt-1 block text-xs leading-5 text-on-primary-container/80">Authenticated command console</span>
          </div>
        </div>
        <AuthForm />
      </section>
    </main>
  )
}
