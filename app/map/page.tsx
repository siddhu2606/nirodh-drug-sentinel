'use client'

import { useState } from 'react'
import { Plus, Minus, Layers, LocateFixed } from 'lucide-react'
import { LiveEventLog } from '@/components/live-event-log'
import { MaharashtraHeatmap } from '@/components/maharashtra-heatmap'

export default function LiveMapPage() {
  const [zoom, setZoom] = useState(1)
  const [showMarkers, setShowMarkers] = useState(true)

  const clamp = (z: number) => Math.min(2.4, Math.max(0.8, Number(z.toFixed(2))))

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-[#141c19] bg-data-grid">
      {/* Map layer */}
      <div
        className="absolute inset-0 flex items-center justify-center p-8 transition-transform duration-300 ease-out"
        style={{ transform: `scale(${zoom})` }}
      >
        <MaharashtraHeatmap dark showMarkers={showMarkers} className="h-full w-full max-w-4xl" />
      </div>

      {/* Live event log overlay */}
      <aside className="absolute left-gutter top-6 bottom-6 w-72 sm:w-80 z-10 hidden sm:flex flex-col bg-surface/95 border border-outline-variant rounded tactical-border backdrop-blur-sm shadow-sm overflow-hidden">
        <LiveEventLog className="h-full" />
      </aside>

      {/* In-map controls */}
      <div className="absolute right-gutter top-6 z-10 flex flex-col gap-3">
        <div className="bg-surface border border-outline-variant rounded tactical-border overflow-hidden flex flex-col">
          <button
            type="button"
            onClick={() => setZoom((z) => clamp(z + 0.2))}
            aria-label="Zoom in"
            className="p-2 text-on-surface hover:bg-surface-container transition-colors"
          >
            <Plus className="h-5 w-5" aria-hidden />
          </button>
          <div className="h-px bg-outline-variant" />
          <button
            type="button"
            onClick={() => setZoom((z) => clamp(z - 0.2))}
            aria-label="Zoom out"
            className="p-2 text-on-surface hover:bg-surface-container transition-colors"
          >
            <Minus className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setShowMarkers((v) => !v)}
          aria-pressed={showMarkers}
          aria-label="Toggle rural hotspot markers"
          className={`p-2 rounded tactical-border transition-colors ${
            showMarkers
              ? 'bg-primary text-on-primary border-primary'
              : 'bg-surface text-on-surface border-outline-variant hover:bg-surface-container'
          }`}
        >
          <Layers className="h-5 w-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => setZoom(1)}
          aria-label="Recenter"
          className="p-2 bg-surface border border-outline-variant rounded tactical-border text-on-surface hover:bg-surface-container transition-colors"
        >
          <LocateFixed className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  )
}
