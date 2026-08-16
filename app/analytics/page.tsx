'use client'

import { useMemo, useState } from 'react'
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { RefreshCw, Route } from 'lucide-react'
import { detectionTrend, corridors, type Corridor } from '@/lib/data'
import { MaharashtraHeatmap } from '@/components/maharashtra-heatmap'

const dialects = [
  { id: 'vhf', label: 'Cartel Comm. (VHF)', default: true },
  { id: 'cell', label: 'Unencrypted Cellular', default: true },
  { id: 'acoustic', label: 'Acoustic (Vehicular)', default: false },
]

const corridorTone: Record<Corridor['tone'], { bar: string; text: string }> = {
  tertiary: { bar: 'bg-tertiary', text: 'text-tertiary' },
  primary: { bar: 'bg-primary', text: 'text-primary' },
  outline: { bar: 'bg-outline', text: 'text-on-surface-variant' },
}

function jitter(base: number) {
  return Math.max(2, Math.round(base + (Math.random() - 0.5) * base * 0.5))
}

export default function AnalyticsPage() {
  const [horizon, setHorizon] = useState('7-Day Forecast')
  const [model, setModel] = useState('Prophet/LSTM Ensemble')
  const [checked, setChecked] = useState<Record<string, boolean>>(
    Object.fromEntries(dialects.map((d) => [d.id, d.default])),
  )
  const [confidence, setConfidence] = useState(87.4)
  const [runId, setRunId] = useState(0)
  const [running, setRunning] = useState(false)

  const trend = useMemo(
    () =>
      detectionTrend.map((d) => ({
        ...d,
        detections: runId === 0 ? d.detections : jitter(d.detections),
        forecast: runId === 0 ? d.forecast : jitter(d.forecast),
      })),
    [runId],
  )

  const rerun = () => {
    setRunning(true)
    setTimeout(() => {
      setRunId((r) => r + 1)
      setConfidence(Number((80 + Math.random() * 15).toFixed(1)))
      setRunning(false)
    }, 900)
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-full bg-surface-container">
      {/* Filters sidebar */}
      <aside className="w-full lg:w-80 bg-surface-bright border-b lg:border-b-0 lg:border-r border-outline-variant p-gutter flex flex-col gap-6 shrink-0">
        <div>
          <h3 className="font-title-md text-title-md text-primary mb-4 border-b border-outline-variant pb-2">
            Analysis Parameters
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block font-label-caps text-label-caps text-on-surface-variant mb-2">
                Time Horizon
              </label>
              <select
                value={horizon}
                onChange={(e) => setHorizon(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant py-2 px-3 font-code-snippet text-code-snippet focus:outline-none focus:border-primary rounded"
              >
                <option>7-Day Forecast</option>
                <option>14-Day Forecast</option>
                <option>30-Day Outlook</option>
              </select>
            </div>
            <div>
              <label className="block font-label-caps text-label-caps text-on-surface-variant mb-2">
                Model Selection
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant py-2 px-3 font-code-snippet text-code-snippet focus:outline-none focus:border-primary rounded"
              >
                <option>Prophet/LSTM Ensemble</option>
                <option>ARIMA Baseline</option>
                <option>Spatial-Temporal Net</option>
              </select>
            </div>
            <div>
              <span className="block font-label-caps text-label-caps text-on-surface-variant mb-2">
                Dialect / Threat Type
              </span>
              <div className="space-y-2">
                {dialects.map((d) => (
                  <label key={d.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked[d.id]}
                      onChange={(e) =>
                        setChecked((prev) => ({ ...prev, [d.id]: e.target.checked }))
                      }
                      className="h-4 w-4 rounded-sm border-outline text-primary focus:ring-primary"
                    />
                    <span className="font-body-sm text-body-sm text-on-surface">{d.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="pt-4 border-t border-outline-variant">
              <button
                type="button"
                onClick={rerun}
                disabled={running}
                className="w-full bg-primary text-on-primary py-2 px-4 font-label-caps text-label-caps rounded hover:bg-primary-container transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <RefreshCw className={`h-[18px] w-[18px] ${running ? 'animate-spin' : ''}`} aria-hidden />
                {running ? 'SIMULATING…' : 'RE-RUN SIMULATION'}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-auto bg-surface-container p-4 border border-outline-variant rounded">
          <p className="font-label-caps text-label-caps text-on-surface-variant mb-1">
            Model Confidence
          </p>
          <div className="flex items-end gap-2">
            <span className="font-title-md text-title-md text-primary">{confidence}%</span>
            <span className="font-code-snippet text-[10px] text-tertiary mb-1">
              {(confidence - 85.3).toFixed(1)}% v. baseline
            </span>
          </div>
          <div className="w-full h-1 bg-outline-variant mt-2">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>
      </aside>

      {/* Data canvas */}
      <div className="flex-grow p-gutter flex flex-col gap-gutter overflow-y-auto">
        <div className="flex flex-wrap justify-between items-end gap-4">
          <div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              Predictive Hotspot Map — Rural Maharashtra
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              {horizon} · {model} active
            </p>
          </div>
          <div className="flex gap-2">
            {[
              { label: 'Watch', cls: 'bg-primary' },
              { label: 'Elevated', cls: 'bg-tertiary' },
              { label: 'High Risk', cls: 'bg-error' },
            ].map((l) => (
              <div
                key={l.label}
                className="flex items-center gap-1 font-label-caps text-[10px] text-on-surface bg-surface border border-outline-variant px-2 py-1 rounded"
              >
                <span className={`w-2 h-2 rounded-full ${l.cls}`} /> {l.label}
              </div>
            ))}
          </div>
        </div>

        {/* Hotspot map */}
        <div className="w-full h-[420px] border border-outline-variant bg-surface relative overflow-hidden rounded shrink-0 p-4">
          <MaharashtraHeatmap className="h-full w-full" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
          <div className="bg-surface border border-outline-variant p-4 rounded flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-title-md text-title-md text-on-surface">Detection Trends</h3>
              <span className="font-code-snippet text-[11px] text-on-surface-variant">
                actual vs. forecast
              </span>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={trend} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid stroke="#c2c8c3" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: '#424844', fontFamily: 'monospace' }}
                    axisLine={{ stroke: '#c2c8c3' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#424844', fontFamily: 'monospace' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#2d312e',
                      border: 'none',
                      borderRadius: 4,
                      color: '#eff2ec',
                      fontFamily: 'monospace',
                      fontSize: 12,
                    }}
                    cursor={{ fill: 'rgba(51,79,66,0.08)' }}
                  />
                  <Bar dataKey="detections" fill="#334f42" radius={[2, 2, 0, 0]} name="Detections" />
                  <Line
                    type="monotone"
                    dataKey="forecast"
                    stroke="#664021"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                    name="Forecast"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Predicted corridors */}
          <div className="bg-surface border border-outline-variant p-4 rounded flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-title-md text-title-md text-on-surface flex items-center gap-2">
                <Route className="h-5 w-5" aria-hidden />
                Predicted Trafficking Corridors
              </h3>
              <span className="bg-surface-variant text-on-surface-variant font-code-snippet text-[10px] px-2 py-1 rounded">
                TOP 3 PATHS
              </span>
            </div>
            <div className="flex flex-col gap-3 flex-grow">
              {corridors.map((c) => {
                const tone = corridorTone[c.tone]
                return (
                  <div
                    key={c.name}
                    className="border border-outline-variant rounded p-3 hover:bg-surface-container-low transition-colors"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className={`font-label-caps text-label-caps ${tone.text}`}>
                        {c.name}
                      </span>
                      <span className={`font-code-snippet text-[12px] ${tone.text}`}>
                        {c.probability}% PROB.
                      </span>
                    </div>
                    <div className="w-full bg-surface-container h-1.5 mb-2 rounded-full overflow-hidden">
                      <div
                        className={`${tone.bar} h-full rounded-full`}
                        style={{ width: `${c.probability}%` }}
                      />
                    </div>
                    <p className="font-body-sm text-[11px] text-on-surface-variant">{c.note}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
