import { Geist, Lora } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import type { CSSProperties } from 'react'
import { colors } from '@/lib/theme'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const lora = Lora({ subsets: ['latin'], variable: '--font-lora' })
const theme = Object.fromEntries(Object.entries(colors).map(([name, value]) => [`--${name}`, value])) as CSSProperties

export const metadata: Metadata = {
  metadataBase: new URL('https://siraj-salah.vercel.app'),
  title: 'Siraj | Salah tracker app',
  description: 'Siraj keeps your five daily prayers, prayer times and reminders in one simple app.',
  openGraph: { title: 'Siraj', description: 'Your five daily prayers, prayer times and reminders in one simple app.', images: ['/icon.png'] },
  icons: { icon: '/icon.png', apple: '/icon.png' },
}

export const viewport: Viewport = { colorScheme: 'dark', themeColor: colors.deep }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" style={theme} className={`${geist.variable} ${lora.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  )
}
