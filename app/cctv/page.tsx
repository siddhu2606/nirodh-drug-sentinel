'use client'

import { useState } from 'react'
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  CircleAlert,
  Eye,
  Fingerprint,
  LockKeyhole,
  Maximize2,
  MessageSquareText,
  Radio,
  ScanFace,
  Search,
  Settings2,
  ShieldCheck,
  Siren,
  UserCheck,
  Video,
  XCircle,
} from 'lucide-react'
import { useSentinel } from '@/components/sentinel-provider'
import { LivePhoneFeed } from '@/components/live-phone-feed'

const cameras = [
  { id: 'cam-04', label: 'CAM-04 · Sector 4' },
  { id: 'cam-07', label: 'CAM-07 · Transit Hub' },
  { id: 'cam-12', label: 'CAM-12 · Warehouse Row' },
  { id: 'phone', label: 'PHONE CAM · LIVE (AI)' },
]

type ScanState =
  | { phase: 'idle' }
  | { phase: 'scanning' }
  | { phase: 'match'; subjectId: string; confidence: number }
  | { phase: 'no-match' }

export default function CctvPage() {
  const { sendBroadcast } = useSentinel()
  const [cameraId, setCameraId] = useState(cameras[0].id)
  const [tipOpen, setTipOpen] = useState(true)
  const [maximized, setMaximized] = useState(false)
  const [notice, setNotice] = useState('')
  const [facesDetected, setFacesDetected] = useState(0)
  const [detectorStatus, setDetectorStatus] = useState<{ ready: boolean; error: string | null }>({
    ready: false,
    error: null,
  })
  const [scan, setScan] = useState<ScanState>({ phase: 'idle' })

  const camera = cameras.find((c) => c.id === cameraId) ?? cameras[0]
  const isPhoneCam = camera.id === 'phone'

  function runBiometricScan() {
    setScan({ phase: 'scanning' })
    setTimeout(() => {
      const isMatch = Math.random() < 0.55
      setScan(
        isMatch
          ? {
              phase: 'match',
              subjectId: `#DT-${Math.floor(1000 + Math.random() * 9000)}-X`,
              confidence: Math.floor(72 + Math.random() * 24),
            }
          : { phase: 'no-match' },
      )
    }, 1600)
  }

  function dispatchOnMatch() {
    if (scan.phase !== 'match') return
    sendBroadcast(
      `Biometric match at ${camera.label} — Subject ${scan.subjectId}, ${scan.confidence}% confidence. Units respond.`,
    )
    setScan({ phase: 'idle' })
    setNotice('Dispatch sent to all units')
  }

  function clearScan() {
    setScan({ phase: 'idle' })
  }

  function dispatchTip() {
    sendBroadcast('Suspicious activity near abandoned warehouse — multiple individuals unloading crates from black van. Units respond.')
    setTipOpen(false)
    setNotice('Dispatch sent to all units')
  }

  return (
    <div className="min-h-[calc(100svh-4rem)] bg-inverse-surface p-3 text-inverse-on-surface md:p-5">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-outline/40 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded border border-tertiary-fixed-dim/40 bg-tertiary/15"><ShieldCheck className="h-5 w-5 text-tertiary-fixed-dim" aria-hidden /></div>
            <div><p className="font-label-caps text-label-caps text-tertiary-fixed-dim">NIRODHAK COMMAND / CCTV</p><h1 className="font-title-md text-title-md">Officer Portal <span className="ml-2 text-xs font-normal text-inverse-on-surface/60">System status: active</span></h1></div>
          </div>
          <div className="hidden min-w-72 items-center gap-2 rounded border border-outline/50 bg-inverse-surface/80 px-3 py-2 text-xs text-inverse-on-surface/65 md:flex"><Search className="h-4 w-4" aria-hidden /><span>Search plates, IDs, location</span><span className="ml-auto rounded bg-inverse-on-surface/10 px-1.5 py-0.5">⌘K</span></div>
          <span className="flex items-center gap-2 rounded-full border border-error/40 bg-error/15 px-3 py-1 font-label-caps text-[10px] text-error"><span className="h-2 w-2 animate-pulse rounded-full bg-error" /> LIVE FEED ON</span>
        </header>

        <main className="grid min-h-[610px] grid-cols-1 gap-4 xl:grid-cols-[188px_minmax(0,1fr)_318px]">
          <aside className="hidden flex-col justify-between rounded border border-outline/40 bg-surface-container-low p-3 text-on-surface xl:flex">
            <nav aria-label="Officer navigation" className="space-y-1">
              {['Overview', 'Live CCTV', 'Predictive Map', 'Criminal ID', 'Reports'].map((item, index) => <button key={item} type="button" onClick={() => setNotice(`${item} workspace selected`)} className={`flex w-full items-center gap-3 rounded px-3 py-3 text-left text-xs ${index === 1 ? 'border-l-2 border-primary bg-primary-container/30 text-primary' : 'text-on-surface-variant hover:bg-surface-container-high'}`}><Video className="h-4 w-4" aria-hidden />{item}</button>)}
            </nav>
            <div className="space-y-3 border-t border-outline-variant pt-3 text-xs text-on-surface-variant"><div className="flex items-center gap-2"><div className="h-7 w-7 rounded-full bg-primary/20 text-center leading-7 text-primary">SR</div><span>Sgt. Reynolds<br /><span className="text-[10px]">ID: 4492-B</span></span></div><button type="button" onClick={() => setNotice('Settings workspace selected')} className="flex items-center gap-3 hover:text-primary"><Settings2 className="h-4 w-4" aria-hidden /> Settings</button><button type="button" onClick={() => setNotice('Use the sidebar logout control to end the session')} className="flex items-center gap-3 hover:text-primary"><LockKeyhole className="h-4 w-4" aria-hidden /> Logout</button></div>
          </aside>

          <section className="relative overflow-hidden rounded border border-outline/50 bg-[#29332f] p-3 shadow-2xl">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-label-caps text-[11px] text-tertiary-fixed-dim"><Radio className="h-4 w-4" aria-hidden /> LIVE CCTV / {camera.label}</div>
              <div className="flex items-center gap-2">
                {isPhoneCam && (
                  <span className="flex items-center gap-1.5 rounded-full border border-tertiary/40 bg-tertiary/15 px-2.5 py-1 font-label-caps text-[10px] text-tertiary-fixed-dim">
                    <Fingerprint className="h-3.5 w-3.5" aria-hidden /> {facesDetected} FACE{facesDetected === 1 ? '' : 'S'} TRACKED
                  </span>
                )}
                <button type="button" onClick={() => setNotice('Camera settings opened')} className="rounded border border-outline/50 p-2 hover:bg-inverse-on-surface/10" aria-label="Camera settings"><Settings2 className="h-4 w-4" /></button>
                <button type="button" onClick={() => setMaximized(!maximized)} className="rounded border border-outline/50 p-2 hover:bg-inverse-on-surface/10" aria-label="Maximize camera feed"><Maximize2 className="h-4 w-4" /></button>
              </div>
            </div>

            <div className={`${maximized ? 'min-h-[520px]' : 'min-h-[430px]'} relative overflow-hidden rounded border border-outline/50 bg-[#45534e] transition-all`}>
              {isPhoneCam ? (
                <LivePhoneFeed onFacesChange={setFacesDetected} onDetectorStatus={setDetectorStatus} />
              ) : (
                <>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(247,250,244,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(247,250,244,0.07)_1px,transparent_1px)] bg-[size:38px_38px]" /><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_52%_38%,rgba(244,198,166,0.36),transparent_25%),linear-gradient(125deg,#1b2a29,#708078_54%,#1a2826)]" /><div className="absolute inset-x-0 bottom-0 h-2/5 bg-[linear-gradient(170deg,transparent,rgba(7,12,11,0.88))]" /><div className="absolute left-[39%] top-[27%] h-[32%] w-[23%] border-2 border-tertiary-fixed-dim shadow-[0_0_0_999px_rgba(7,12,11,0.1)]"><span className="absolute -top-7 left-0 bg-tertiary px-2 py-1 font-label-caps text-[10px] text-on-tertiary">TARGET DETECTED 87%</span></div><div className="absolute left-4 top-4 flex items-center gap-2 rounded bg-inverse-surface/75 px-2 py-1 font-code-snippet text-[10px]"><span className="h-2 w-2 animate-pulse rounded-full bg-error" /> REC · 2026-08-15 15:14:08 UTC</div><div className="absolute bottom-4 right-4 rounded bg-inverse-surface/75 px-3 py-2 font-code-snippet text-[10px]">LAT 18.5204 N<br />LON 73.8567 E</div>
                </>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><label className="flex items-center gap-2 font-label-caps text-[10px]"><Camera className="h-4 w-4" /><span className="sr-only">Select camera</span><select value={cameraId} onChange={(event) => { setCameraId(event.target.value); setScan({ phase: 'idle' }) }} className="rounded border border-outline/60 bg-inverse-surface px-2 py-1.5 text-inverse-on-surface">{cameras.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label><span className="flex items-center gap-2 text-[10px] text-inverse-on-surface/65"><Eye className="h-4 w-4" /> Analyst view · encrypted relay</span></div>
          </section>

          <aside className="space-y-4">
            {tipOpen && <article className="rounded border-l-2 border-tertiary bg-surface p-4 text-on-surface shadow-xl"><div className="flex items-center justify-between text-tertiary"><h2 className="flex items-center gap-2 font-label-caps text-[11px]"><AlertTriangle className="h-4 w-4" /> NEW CITIZEN TIP</h2><button type="button" onClick={() => setTipOpen(false)} className="text-xs text-on-surface-variant">Dismiss</button></div><p className="mt-3 text-sm leading-5 text-on-surface-variant">“Suspicious activity observed near the abandoned warehouse. Multiple individuals unloading small crates from a black van.”</p><dl className="mt-3 grid grid-cols-2 gap-2 font-code-snippet text-[10px]"><div><dt className="text-on-surface-variant">GPS COORDS</dt><dd>18.5204 N</dd></div><div><dt className="text-on-surface-variant">ADDRESS</dt><dd>Sector 4 · Shrubland</dd></div></dl><div className="mt-4 flex gap-2"><button type="button" onClick={dispatchTip} className="rounded bg-primary px-3 py-2 text-xs font-bold text-on-primary">Dispatch Unit</button><button type="button" onClick={() => setTipOpen(false)} className="rounded border border-outline-variant px-3 py-2 text-xs">Ignore</button></div></article>}
            <article className="rounded border border-outline/40 bg-surface-container-low p-4 text-on-surface"><h2 className="flex items-center gap-2 font-title-md text-title-md"><MessageSquareText className="h-5 w-5 text-tertiary" /> Comm Intercept</h2><div className="mt-4 space-y-3 text-xs"><div className="flex justify-between border-b border-outline-variant pb-2"><span className="text-on-surface-variant">NLP slang detection</span><span className="rounded bg-primary-container px-2 py-0.5 text-primary">MARATHI</span></div><p className="text-on-surface-variant">मालाची खबर → <span className="rounded bg-error-container px-2 py-1 text-error">“MD Powder”</span></p><p className="font-code-snippet text-[10px] text-on-surface-variant">Confidence score: 94%</p><div className="space-y-2 pt-2"><p className="font-label-caps text-[10px] text-on-surface-variant">Flagged handles</p><div className="flex justify-between rounded bg-surface px-2 py-2">@shadow_dealer_99 <AlertTriangle className="h-3 w-3 text-tertiary" /></div><div className="flex justify-between rounded bg-surface px-2 py-2">@pune_connect <Eye className="h-3 w-3 text-primary" /></div></div></div></article>
          </aside>
        </main>

        <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_318px]">
          <article className="rounded border border-outline/40 bg-surface-container-low p-4 text-on-surface">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-title-md text-title-md"><ScanFace className="h-5 w-5 text-tertiary" /> Biometric Scan</h2>
              <span className={`h-2.5 w-2.5 rounded-full ${isPhoneCam && facesDetected > 0 ? 'bg-primary animate-pulse' : 'bg-error'}`} />
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-[180px_1fr]">
              <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded border border-tertiary/50 bg-[#18231f]">
                <div className={`grid h-24 w-24 grid-cols-4 gap-1 opacity-70 ${scan.phase === 'scanning' ? 'animate-pulse' : ''}`}>{Array.from({ length: 32 }).map((_, index) => <span key={index} className="rounded-sm bg-tertiary-fixed-dim/60" />)}</div>
                <span className="absolute left-2 top-2 font-code-snippet text-[9px] text-primary-fixed">SCAN MATRIX / DEMO</span>
              </div>
              <div className="space-y-3">
                {!isPhoneCam && (
                  <p className="text-xs leading-5 text-on-surface-variant">Select <span className="font-semibold text-primary">PHONE CAM · LIVE (AI)</span> above to run real-time face detection and biometric screening on a live feed.</p>
                )}

                {isPhoneCam && scan.phase === 'idle' && (
                  <div className="space-y-3">
                    <p className="text-xs leading-5 text-on-surface-variant">
                      {detectorStatus.error
                        ? `AI face detector failed to load (${detectorStatus.error}). Check the officer laptop's internet connection and reload the page.`
                        : !detectorStatus.ready
                          ? 'Loading AI face detector — this can take a few seconds on first use.'
                          : facesDetected > 0
                            ? `${facesDetected} face${facesDetected === 1 ? '' : 's'} detected in frame. Ready to run a biometric watchlist check.`
                            : 'No face currently in frame. Point the phone camera at a subject to enable scanning.'}
                    </p>
                    <button type="button" disabled={facesDetected === 0} onClick={runBiometricScan} className="rounded bg-tertiary px-4 py-2 text-[10px] font-bold text-on-tertiary disabled:cursor-not-allowed disabled:opacity-40"><ScanFace className="mr-1 inline h-3 w-3" />RUN BIOMETRIC SCAN</button>
                  </div>
                )}

                {scan.phase === 'scanning' && (
                  <div className="flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-on-surface-variant"><span className="h-2 w-2 animate-pulse rounded-full bg-tertiary" /><span className="font-label-caps text-[10px]">ANALYZING FACIAL SIGNATURE…</span></div>
                )}

                {scan.phase === 'match' && (
                  <>
                    <div className="flex items-center justify-between rounded-full bg-error-container px-4 py-2 text-error"><span className="font-label-caps text-[10px] font-bold">POTENTIAL MATCH</span><CircleAlert className="h-4 w-4" /></div>
                    <div className="grid grid-cols-2 gap-3 bg-surface p-3 font-code-snippet text-[10px]"><div><span className="text-on-surface-variant">SUBJECT ID</span><p>{scan.subjectId}</p></div><div><span className="text-on-surface-variant">CONFIDENCE</span><p className="text-tertiary">{scan.confidence}% · REVIEW</p></div><div className="col-span-2"><span className="text-on-surface-variant">KNOWN AFFILIATIONS</span><p>Unverified reference set</p></div></div>
                    <div className="flex flex-wrap items-center gap-2"><button type="button" onClick={dispatchOnMatch} className="flex items-center gap-1.5 rounded bg-error px-4 py-2 text-[10px] font-bold text-on-error"><Siren className="h-3 w-3" />DISPATCH</button><button type="button" onClick={clearScan} className="flex items-center gap-1.5 rounded border border-outline-variant px-4 py-2 text-[10px]"><XCircle className="h-3 w-3" />IGNORE</button></div>
                  </>
                )}

                {scan.phase === 'no-match' && (
                  <>
                    <div className="flex items-center justify-between rounded-full bg-primary-container px-4 py-2 text-primary"><span className="font-label-caps text-[10px] font-bold">NO WATCHLIST MATCH</span><UserCheck className="h-4 w-4" /></div>
                    <p className="text-xs text-on-surface-variant">Subject not found in the reference watchlist.</p>
                    <button type="button" onClick={clearScan} className="rounded border border-outline-variant px-4 py-2 text-[10px]">CLEAR</button>
                  </>
                )}
              </div>
            </div>
          </article>
          <article className="rounded border border-outline/40 bg-surface-container-low p-4 text-on-surface"><h2 className="flex items-center gap-2 font-title-md text-title-md"><Radio className="h-5 w-5 text-error" /> Live Raid</h2><div className="mt-3 min-h-40 rounded bg-[#c6d7cf] p-4 text-center text-xs text-on-surface-variant"><div className="mx-auto mt-5 h-20 w-28 rounded border-4 border-primary/30 bg-[#dfe8e1] pt-8 text-[10px] font-bold text-primary">PUNE CITY MAP</div><p className="mt-3">3 active units · Central Pune</p></div></article>
        </section>
        {notice && <button type="button" onClick={() => setNotice('')} className="fixed bottom-5 right-5 rounded border border-tertiary/40 bg-inverse-surface px-4 py-3 text-xs text-tertiary-fixed-dim shadow-xl">{notice} · dismiss</button>}
      </div>
    </div>
  )
}
