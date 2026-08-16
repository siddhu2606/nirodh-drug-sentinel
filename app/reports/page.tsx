'use client'

import { useMemo, useState } from 'react'
import { FileText, Download, Search as SearchIcon, Filter, Lock, Loader2, X } from 'lucide-react'
import { reports } from '@/lib/data'
import { useSentinel } from '@/components/sentinel-provider'
import { downloadReportPdf } from '@/lib/generate-report-pdf'

const EXPORT_CODE = '251'
type ReportItem = (typeof reports)[number]

const types = ['ALL', 'Intelligence Summary', 'Predictive Report', 'Case File', 'System Report']

const statusStyle: Record<string, string> = {
  FINAL: 'bg-primary-container/40 text-primary border-primary/30',
  DRAFT: 'bg-tertiary-container/40 text-tertiary border-tertiary/30',
}

export default function ReportsPage() {
  const { search } = useSentinel()
  const [type, setType] = useState('ALL')
  const [downloaded, setDownloaded] = useState<string | null>(null)
  const [exportTarget, setExportTarget] = useState<ReportItem | null>(null)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)

  function closeExportModal() {
    setExportTarget(null)
    setCode('')
    setCodeError(null)
    setExporting(false)
  }

  async function confirmExport(event: React.FormEvent) {
    event.preventDefault()
    if (!exportTarget) return
    if (code.trim() !== EXPORT_CODE) {
      setCodeError('Invalid authorization code.')
      return
    }
    setExporting(true)
    setCodeError(null)
    await downloadReportPdf(exportTarget)
    setDownloaded(`Exported ${exportTarget.id} — ${exportTarget.title} (PDF).`)
    closeExportModal()
  }

  const list = useMemo(() => {
    let out = reports.filter((r) => (type === 'ALL' ? true : r.type === type))
    if (search.trim()) {
      const q = search.toLowerCase()
      out = out.filter(
        (r) => r.title.toLowerCase().includes(q) || r.id.toLowerCase().includes(q),
      )
    }
    return out
  }, [type, search])

  const totalIntercepts = reports.reduce((s, r) => s + r.intercepts, 0)

  return (
    <div className="p-margin-mobile md:p-margin-desktop bg-data-grid min-h-full">
      <div className="max-w-container-max mx-auto space-y-gutter">
        <header className="flex flex-wrap justify-between items-end gap-4">
          <div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">Reports & Case Files</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              {reports.length} archived reports · {totalIntercepts} intercepts referenced
            </p>
          </div>
        </header>

        {/* Type filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-on-surface-variant" aria-hidden />
          {types.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`px-3 py-1.5 rounded font-label-caps text-label-caps border transition-colors ${
                type === t
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface border-outline-variant text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {t === 'ALL' ? 'ALL TYPES' : t.toUpperCase()}
            </button>
          ))}
        </div>

        {downloaded && (
          <p className="font-code-snippet text-code-snippet text-primary bg-primary-container/30 border border-primary/20 rounded px-3 py-2">
            {downloaded}
          </p>
        )}

        {/* Table */}
        <div className="bg-surface border border-outline-variant rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  {['Report', 'Type', 'Date', 'Intercepts', 'Status', ''].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 font-label-caps text-label-caps text-on-surface-variant"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {list.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center font-code-snippet text-code-snippet text-on-surface-variant"
                    >
                      <SearchIcon className="h-5 w-5 inline mr-2" aria-hidden />
                      No reports match your filters.
                    </td>
                  </tr>
                )}
                {list.map((r) => (
                  <tr key={r.id} className="hover:bg-surface-container-lowest transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 p-1.5 rounded bg-primary-container/40 text-primary">
                          <FileText className="h-4 w-4" aria-hidden />
                        </span>
                        <div>
                          <p className="font-body-lg text-body-lg text-on-surface font-medium leading-tight">
                            {r.title}
                          </p>
                          <p className="font-code-snippet text-code-snippet text-on-surface-variant">
                            {r.id} · {r.author}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">
                      {r.type}
                    </td>
                    <td className="px-4 py-4 font-code-snippet text-code-snippet text-on-surface-variant whitespace-nowrap">
                      {r.date}
                    </td>
                    <td className="px-4 py-4 font-code-snippet text-code-snippet text-on-surface">
                      {r.intercepts}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`px-2 py-1 rounded border font-label-caps text-label-caps ${statusStyle[r.status]}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => { setExportTarget(r); setCode(''); setCodeError(null) }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-outline-variant font-label-caps text-label-caps text-primary hover:bg-surface-container-high transition-colors"
                      >
                        <Download className="h-4 w-4" aria-hidden /> EXPORT
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {exportTarget && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Dismiss"
            onClick={closeExportModal}
            className="absolute inset-0 bg-inverse-surface/50 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-sm bg-surface border border-outline-variant rounded-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant bg-surface-container-low">
              <div className="flex items-center gap-2 text-on-surface">
                <Lock className="h-4 w-4 text-primary" aria-hidden />
                <h2 className="font-title-md text-title-md">Authorize Export</h2>
              </div>
              <button type="button" aria-label="Close" onClick={closeExportModal} className="p-1 rounded text-on-surface-variant hover:bg-surface-container-high">
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <form onSubmit={confirmExport} className="p-5 space-y-4">
              <p className="text-sm text-on-surface-variant">
                Enter your export authorization code to download <span className="font-semibold text-on-surface">{exportTarget.id}</span> — {exportTarget.title}.
              </p>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                value={code}
                onChange={(event) => { setCode(event.target.value); setCodeError(null) }}
                placeholder="Authorization code"
                className="w-full rounded border border-outline-variant bg-surface-container-low px-3 py-2 font-code-snippet text-code-snippet text-on-surface outline-none focus:border-primary"
              />
              {codeError && <p className="text-sm text-error" role="alert">{codeError}</p>}
              <div className="flex justify-end gap-3 pt-1">
                <button type="button" onClick={closeExportModal} className="px-4 py-2 font-label-caps text-label-caps text-on-surface-variant rounded border border-transparent hover:border-outline-variant transition-colors">
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={!code.trim() || exporting}
                  className="px-5 py-2 font-label-caps text-label-caps bg-primary text-on-primary rounded flex items-center gap-2 hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {exporting ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> EXPORTING…</> : <><Download className="h-4 w-4" aria-hidden /> UNLOCK & EXPORT</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
