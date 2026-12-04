import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Hanken_Grotesk, JetBrains_Mono } from 'next/font/google'
import { SentinelProvider } from '@/components/sentinel-provider'
import { DashboardShell } from '@/components/dashboard-shell'
import { IS_STATIC_EXPORT, asset } from '@/lib/utils'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '700', '800'],
  variable: '--font-hanken',
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: 'NIRODH: DRUG SENTINEL — Command Console',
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
        {process.env.NODE_ENV === 'production' && !IS_STATIC_EXPORT && <Analytics />}
      </body>
    </html>
  )
}
