import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { SentinelProvider } from '@/components/sentinel-provider'
import { DashboardShell } from '@/components/dashboard-shell'
import { asset } from '@/lib/utils'
import './globals.css'

// Fonts are bundled (app/fonts, OFL-1.1, from Fontsource) instead of fetched
// from Google at build time, so builds work on hosts that can't reach Google
// Fonts and offline. Variable fonts cover all the weights the UI uses.
const inter = localFont({
  src: './fonts/inter-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-inter',
})

const hanken = localFont({
  src: './fonts/hanken-grotesk-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-hanken',
})

const jetbrains = localFont({
  src: './fonts/jetbrains-mono-latin-wght-normal.woff2',
  weight: '100 800',
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: 'NIRODHAK: DRUG SENTINEL — Command Console',
  description:
    'Operational intelligence command console for drug-threat monitoring, live CCTV review, and analyst-led response.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: asset('/icon-light-32x32.png'), media: '(prefers-color-scheme: light)' },
      { url: asset('/icon-dark-32x32.png'), media: '(prefers-color-scheme: dark)' },
      { url: asset('/icon.svg'), type: 'image/svg+xml' },
    ],
    apple: asset('/apple-icon.png'),
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#334f42',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${hanken.variable} ${jetbrains.variable} bg-background`}
    >
      <body className="font-body-lg text-body-lg antialiased">
        <SentinelProvider>
          <DashboardShell>{children}</DashboardShell>
        </SentinelProvider>
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  )
}
