import { NextResponse } from 'next/server'
import { citizenReports } from '@/lib/reports-store'

export async function GET() {
  return NextResponse.json({ reports: citizenReports })
}
