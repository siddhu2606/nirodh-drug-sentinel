'use client'

import { useEffect, useState } from 'react'
import { MAHARASHTRA_PATH, MAHARASHTRA_VIEWBOX, RURAL_DISTRICTS, riskColor } from '@/lib/maharashtra-geo'

type Props = {
  className?: string
  dark?: boolean
  showMarkers?: boolean
  onSelect?: (name: string | null) => void
}

function nowTime() {
  return new Date().toLocaleTimeString('en-IN', { hour12: false })
}

export function MaharashtraHeatmap({ className = '', dark = false, showMarkers = true, onSelect }: Props) {
  const [cases, setCases] = useState<Record<string, number>>(() =>
    Object.fromEntries(RURAL_DISTRICTS.map((d) => [d.name, d.baseCases])),
  )
  const [selected, setSelected] = useState<string | null>(null)
  const [lastSync, setLastSync] = useState('')

  useEffect(() => {
    setLastSync(nowTime())
    const timer = setInterval(() => {
      setCases((prev) => {
        const next = { ...prev }
        const target = RURAL_DISTRICTS[Math.floor(Math.random() * RURAL_DISTRICTS.length)]
        const delta = Math.random() < 0.5 ? -1 : 1
        next[target.name] = Math.max(2, next[target.name] + delta)
        return next
      })
      setLastSync(nowTime())
    }, 3500)
    return () => clearInterval(timer)
  }, [])

  function select(name: string) {
    const next = selected === name ? null : name
    setSelected(next)
    onSelect?.(next)
  }

  const selectedDistrict = RURAL_DISTRICTS.find((d) => d.name === selected)

  return (
    <div className={`relative ${className}`}>
      <div className="absolute left-3 top-3 z-10 flex items-center gap-2 rounded border border-error/40 bg-surface/90 px-2.5 py-1 backdrop-blur-sm">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-error" />
        <span className="font-code-snippet text-[10px] text-error">LIVE · {lastSync}</span>
      </div>

      <svg viewBox={MAHARASHTRA_VIEWBOX} className="h-full w-full" role="img" aria-label="Rural drug-case heatmap of Maharashtra">
        <path
          d={MAHARASHTRA_PATH}
          className={dark ? 'fill-[#293830] stroke-tertiary-fixed-dim/40' : 'fill-surface-container-high stroke-outline'}
          strokeWidth={1.5}
        />

        {showMarkers && RURAL_DISTRICTS.map((d) => {
          const count = cases[d.name] ?? d.baseCases
          const colors = riskColor[d.risk]
          const radius = 6 + Math.min(count, 40) * 0.35
          const isSelected = selected === d.name
          return (
            <g key={d.name} onClick={() => select(d.name)} className="cursor-pointer" role="button" tabIndex={0} aria-label={`${d.name}: ${count} detections`}>
              {d.risk === 'high' && (
                <circle cx={d.x} cy={d.y} r={radius} className={`${colors.fill} opacity-30`}>
                  <animate attributeName="r" values={`${radius};${radius + 10};${radius}`} dur="2.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.35;0;0.35" dur="2.2s" repeatCount="indefinite" />
                </circle>
              )}
              <circle
                cx={d.x}
                cy={d.y}
                r={radius}
                className={`${colors.fill} transition-all`}
                opacity={0.85}
                stroke={isSelected ? (dark ? '#eff2ec' : '#1b1c19') : 'transparent'}
                strokeWidth={2}
              />
              <text x={d.x} y={d.y + 3.5} textAnchor="middle" className="pointer-events-none select-none font-mono text-[8px] font-bold fill-white">
                {count}
              </text>
              <text
                x={d.x}
                y={d.y - radius - 5}
                textAnchor="middle"
                className={`pointer-events-none select-none font-mono text-[9px] ${dark ? 'fill-inverse-on-surface/70' : 'fill-on-surface-variant'}`}
              >
                {d.name}
              </text>
            </g>
          )
        })}
      </svg>

      {showMarkers && selectedDistrict && (
        <div className={`absolute bottom-3 right-3 z-10 w-64 rounded border p-3 backdrop-blur-sm ${dark ? 'border-outline/50 bg-inverse-surface/90 text-inverse-on-surface' : 'border-outline-variant bg-surface/95 text-on-surface'}`}>
          <div className="flex items-center justify-between">
            <span className="font-title-md text-title-md">{selectedDistrict.name}</span>
            <span className={`rounded-full border px-2 py-0.5 font-label-caps text-[9px] ${riskColor[selectedDistrict.risk].badge}`}>
              {selectedDistrict.risk.toUpperCase()}
            </span>
          </div>
          <p className="mt-2 font-code-snippet text-[10px] opacity-80">{selectedDistrict.note}</p>
          <div className="mt-2 flex items-center gap-2 font-code-snippet text-[10px]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-error" />
            {cases[selectedDistrict.name] ?? selectedDistrict.baseCases} active detections · rural sector
          </div>
        </div>
      )}
    </div>
  )
}
