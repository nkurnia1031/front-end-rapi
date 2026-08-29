import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import AuthGuard from '@/components/auth-guard'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

export const metadata: Metadata = {
  title: 'RAPI Kota Dumai - Sistem Manajemen Bencana',
  description: 'Sistem pelaporan dan visualisasi bencana real-time untuk RAPI Kota Dumai',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body className="min-w-0 font-sans antialiased">
        <div className="app-root">
          <AuthGuard>
            {children}
          </AuthGuard>
        </div>
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
