import '../globals.css'
import type { Metadata, Viewport } from 'next'
import PlatformMarqueeWrapper from '@/components/PlatformMarquee/PlatformMarqueeWrapper'
import Tracker from '@/components/Tracker'
import { Analytics } from '@vercel/analytics/react'

export const metadata: Metadata = {
  title: {
    default: 'Hypersound Music — Where Sound Becomes Identity',
    template: '%s | Hypersound Music',
  },
  description:
    'Hypersound Music is a forward-thinking music collective housing mochix, Nevermore., RezzoMcWizzart, M3AN, UN:SEEN, Kagi, and 叶轻荷 Yè Qīnghé under multiple prestigious labels.',
  keywords: [
    'Hypersound Music',
    'hypemusic.space',
    'ASAP LABEL',
    'DRXAMCORE LAB',
    'mochix',
    'Nevermore',
    'M3AN',
    'UN:SEEN',
    'Kagi',
    '叶轻荷',
    'music label',
    'K-pop',
    'phonk',
    'Jersey Club',
  ],
  authors: [{ name: 'Hypersound Music' }],
  openGraph: {
    type: 'website',
    siteName: 'Hypersound Music',
    title: 'Hypersound Music — Where Sound Becomes Identity',
    description: 'A forward-thinking music collective. Many artists. One vision.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: '#080808',
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params;
  return (
    <html lang={lang} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Tracker />
        {children}
        <PlatformMarqueeWrapper />
        <Analytics />
      </body>
    </html>
  )
}
