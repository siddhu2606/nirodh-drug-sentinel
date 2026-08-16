'use client'

import { CheckCircle2, Clock3, MapPin, ShieldAlert, Sparkles } from 'lucide-react'
import { useSentinel } from '@/components/sentinel-provider'
import type { CitizenReport } from '@/lib/reports-store'

const verdictStyle: Record<CitizenReport['fraud']['verdict'], string> = {
  likely_genuine: 'bg-primary-container/40 text-primary border-primary/30',
  needs_review: 'bg-tertiary-container/40 text-tertiary border-tertiary/30',
  suspicious: 'bg-error-container text-on-error-container border-error/30',
}

const verdictLabel: Record<CitizenReport['fraud']['verdict'], string> = {
  likely_genuine: 'LIKELY GENUINE',
  needs_review: 'NEEDS REVIEW',
  suspicious: 'SUSPICIOUS',
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  })
}

export default function CitizenSubmissionsPage() {
  const { citizenReports, newCitizenReports, markCitizenReportReviewed } = useSentinel()

  return (
    <div className="p-margin-mobile md:p-gutter">
      <div className="max-w-container-max mx-auto space-y-gutter">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">Citizen Submissions</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              {citizenReports.length} reports received · {newCitizenReports} awaiting review
            </p>
          </div>
          <span className="flex items-center gap-2 rounded border border-outline-variant bg-surface px-3 py-1.5 font-code-snippet text-code-snippet text-on-surface-variant">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden />
            AI fraud &amp; duplicate screening active
          </span>
        </header>

        {citizenReports.length === 0 ? (
          <div className="rounded-lg border border-outline-variant bg-surface p-10 text-center font-code-snippet text-code-snippet text-on-surface-variant">
            No citizen reports yet. Submissions from the public safety desk will appear here in real time.
          </div>
        ) : (
          <div className="grid gap-gutter md:grid-cols-2 xl:grid-cols-3">
            {citizenReports.map((report) => (
              <article
                key={report.id}
                className="flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface shadow-sm"
              >
                <div className="relative aspect-video bg-surface-container-high">
                  {report.fileType.startsWith('video/') ? (
                    <video src={report.fileUrl} controls className="h-full w-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={report.fileUrl} alt="Citizen-submitted evidence" className="h-full w-full object-cover" />
                  )}
                  {report.status === 'new' && (
                    <span className="absolute left-2 top-2 rounded-full bg-error px-2 py-0.5 font-label-caps text-label-caps text-on-error">
                      NEW
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-2 p-4">
                  <p className="text-sm leading-6 text-on-surface">{report.description}</p>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                    <span className="flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" aria-hidden />{formatTime(report.createdAt)}</span>
                    {report.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{report.location}</span>}
                  </div>

                  <span className={`inline-flex w-fit items-center rounded-full border px-3 py-1 font-label-caps text-label-caps ${verdictStyle[report.fraud.verdict]}`}>
                    {verdictLabel[report.fraud.verdict]} · {report.fraud.score}
                  </span>
                  <p className="text-xs leading-5 text-on-surface-variant">{report.fraud.reasoning}</p>
                  <p className="font-code-snippet text-[10px] uppercase text-on-surface-variant/70">
                    {report.fraud.source === 'ai' ? 'Gemini authenticity review' : 'Heuristic fallback review'}
                  </p>

                  {report.duplicate.isDuplicate && (
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-tertiary">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      Possible duplicate of a report submitted in the last 24 hours.
                    </p>
                  )}

                  <div className="mt-auto pt-2">
                    {report.status === 'reviewed' ? (
                      <span className="flex items-center gap-1.5 font-label-caps text-label-caps text-primary">
                        <CheckCircle2 className="h-4 w-4" aria-hidden /> REVIEWED
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => markCitizenReportReviewed(report.id)}
                        className="rounded border border-outline-variant px-3 py-1.5 font-label-caps text-label-caps text-primary transition-colors hover:bg-surface-container-high"
                      >
                        MARK REVIEWED
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
