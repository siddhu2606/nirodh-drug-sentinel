'use client'

import { useState } from 'react'
import { BadgeCheck, Loader2, ScanFace, ShieldAlert, Upload } from 'lucide-react'

type Props = { onVerified: () => void }

export function OfficerKycForm({ onVerified }: Props) {
  const [badgeNumber, setBadgeNumber] = useState('')
  const [fullName, setFullName] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function fillDemo() {
    setBadgeNumber('NDS-4492')
    setFullName('Sgt. Reynolds')
    setError(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    if (!photo) {
      setError('Upload a photo of your ID or badge to continue.')
      return
    }
    setVerifying(true)
    const form = new FormData()
    form.append('badgeNumber', badgeNumber)
    form.append('fullName', fullName)
    form.append('photo', photo)

    const [res] = await Promise.all([
      fetch('/api/officer/kyc', { method: 'POST', body: form }),
      new Promise((resolve) => setTimeout(resolve, 1200)),
    ])
    const data = await res.json()
    setVerifying(false)
    if (!res.ok || !data.verified) {
      setError(data.reason ?? 'Verification failed. Try again.')
      return
    }
    onVerified()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex items-center gap-2 text-primary">
        <ScanFace className="h-5 w-5" aria-hidden />
        <p className="font-label-caps text-label-caps">IDENTITY VERIFICATION (KYC)</p>
      </div>
      <p className="-mt-2 text-sm text-on-surface-variant">
        Confirm your badge identity before entering the command console.
      </p>
      <label className="flex flex-col gap-2 text-label-caps text-on-surface-variant">
        Badge number
        <input
          className="rounded border border-outline-variant bg-surface-container-low px-4 py-3 text-body-md text-on-surface outline-none focus:border-primary"
          type="text"
          value={badgeNumber}
          onChange={(event) => setBadgeNumber(event.target.value)}
          placeholder="e.g. NDS-4492"
          required
        />
      </label>
      <label className="flex flex-col gap-2 text-label-caps text-on-surface-variant">
        Full name
        <input
          className="rounded border border-outline-variant bg-surface-container-low px-4 py-3 text-body-md text-on-surface outline-none focus:border-primary"
          type="text"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Officer full name"
          required
        />
      </label>
      <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-primary/40 bg-primary-container/20 px-4 text-center hover:bg-primary-container/35">
        <input
          className="sr-only"
          type="file"
          accept="image/*"
          onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
        />
        <Upload className="h-6 w-6 text-primary" aria-hidden />
        <span className="text-sm font-semibold text-on-surface">
          {photo ? photo.name : 'Upload ID / badge photo'}
        </span>
        <span className="text-xs text-on-surface-variant">JPG, PNG · demo only</span>
      </label>
      {error && (
        <p className="flex items-center gap-2 text-sm text-error" role="alert">
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          className="flex flex-1 items-center justify-center gap-2 rounded bg-primary px-4 py-3 font-label-caps text-on-primary transition hover:bg-primary/90 disabled:opacity-50"
          disabled={verifying}
          type="submit"
        >
          {verifying ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> VERIFYING BADGE & PHOTO...
            </>
          ) : (
            <>
              <BadgeCheck className="h-4 w-4" aria-hidden /> VERIFY & CONTINUE
            </>
          )}
        </button>
        <button
          type="button"
          onClick={fillDemo}
          className="flex items-center justify-center gap-2 rounded border border-outline-variant px-4 py-3 font-label-caps text-primary transition hover:bg-primary-container/30"
        >
          Use demo
        </button>
      </div>
    </form>
  )
}
