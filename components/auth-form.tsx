'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, UserRoundCheck } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { OfficerKycForm } from '@/components/officer-kyc-form'

export function AuthForm() {
  const router = useRouter()
  const [step, setStep] = useState<'credentials' | 'kyc'>('credentials')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  function fillDemo() {
    setEmail('demo.officer')
    setPassword('nirodh-demo')
    setError(null)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    if (!email.trim() || !password.trim()) {
      setError('Enter any demo login ID and password to continue.')
      return
    }
    setStep('kyc')
  }

  function handleKycVerified() {
    document.cookie = `nirodh-demo-officer=${encodeURIComponent(email.trim())}; path=/; max-age=86400; samesite=lax`
    router.push('/officer')
    router.refresh()
  }

  if (step === 'kyc') {
    return <OfficerKycForm onVerified={handleKycVerified} />
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2 text-label-caps text-on-surface-variant">
        Demo login ID
        <input className="rounded border border-outline-variant bg-surface-container-low px-4 py-3 text-body-md text-on-surface outline-none focus:border-primary" type="text" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" placeholder="Any officer ID" required />
      </label>
      <label className="flex flex-col gap-2 text-label-caps text-on-surface-variant">
        Demo password
        <div className="relative"><input className="w-full rounded border border-outline-variant bg-surface-container-low px-4 py-3 pr-11 text-body-md text-on-surface outline-none focus:border-primary" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Any password" required /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}</button></div>
      </label>
      {error && <p className="text-sm text-error" role="alert">{error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row"><button className="flex-1 rounded bg-primary px-4 py-3 font-label-caps text-on-primary transition hover:bg-primary/90" type="submit">CONTINUE TO KYC</button><button type="button" onClick={fillDemo} className="flex items-center justify-center gap-2 rounded border border-outline-variant px-4 py-3 font-label-caps text-primary transition hover:bg-primary-container/30"><UserRoundCheck className="h-4 w-4" aria-hidden /> Use demo</button></div>
    </form>
  )
}
