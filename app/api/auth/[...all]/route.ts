import { NextResponse } from 'next/server'
import { toNextJsHandler } from 'better-auth/next-js'

// better-auth needs Postgres (DATABASE_URL). The demo deploys have no database
// and officers sign in with the demo KYC cookie, so without a database answer
// the client's session check ("no session") and sign-out ("ok") directly
// instead of letting better-auth fail with a 500.
const handler = process.env.DATABASE_URL
  ? import('@/lib/auth').then(({ auth }) => toNextJsHandler(auth.handler))
  : null

async function noDatabase(request: Request) {
  const path = new URL(request.url).pathname
  if (path.endsWith('/get-session')) return NextResponse.json(null)
  if (path.endsWith('/sign-out')) return NextResponse.json({ success: true })
  return NextResponse.json({ error: 'Accounts are disabled in this demo.' }, { status: 404 })
}

export async function GET(request: Request) {
  return handler ? (await handler).GET(request) : noDatabase(request)
}

export async function POST(request: Request) {
  return handler ? (await handler).POST(request) : noDatabase(request)
}
