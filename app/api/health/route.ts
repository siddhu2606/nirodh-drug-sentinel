import { NextResponse } from 'next/server'
import { citizenReports } from '@/lib/reports-store'
import { getFrame } from '@/lib/cctv-store'
import { lastGeminiError } from '@/lib/fraud-check'

export const dynamic = 'force-dynamic'

// Used by the host's health checks and handy to glance at during the demo.
export async function GET() {
  const frame = getFrame('phone-1')
  return NextResponse.json({
    ok: true,
    uptimeSeconds: Math.round(process.uptime()),
    reports: citizenReports.length,
    phoneCameraLastFrameSecondsAgo: frame ? Math.round((Date.now() - frame.updatedAt) / 1000) : null,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    pushConfigured: Boolean(process.env.VAPID_PRIVATE_KEY),
    lastGeminiError,
  })
}
