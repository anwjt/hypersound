import '../globals.css'
import type { Metadata, Viewport } from 'next'
import PlatformMarqueeWrapper from '@/components/PlatformMarquee/PlatformMarqueeWrapper'
import Tracker from '@/components/Tracker'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'

export const metadata: Metadata = {
  metadataBase: new URL('https://hypersound.space'),
  title: {
    default: 'Hypersound Music — Where Sound Becomes Identity',
    template: '%s | Hypersound Music',
  },
  description:
    'Hypersound Music is a forward-thinking music collective housing mochix, Nevermore., RezzoMcWizzart, M3AN, UN:SEEN, Kagi, and 叶轻荷 Yè Qīnghé under multiple prestigious labels.',
  keywords: [
    // Brand & Entity Keys
    'Hypersound Music',
    'hypersound.space',
    'Hypersound Record Label',
    'Hypersound Music Collective',
    'ASAP LABEL',
    'DRXAMCORE LAB',
    'UN:SEEN RECORDS',
    'HypeSound CN Labels',
    'M3AN division',
    'Kagi Division',
    // Artists & Genres
    'mochix',
    'mochix k-pop',
    'Nevermore',
    'Nevermore phonk',
    'RezzoMcWizzart',
    'RezzoMcWizzart jersey club',
    'M3AN',
    'M3AN thai pop',
    'UN:SEEN',
    'UN:SEEN electronic',
    'Kagi',
    'Kagi cyber electronic',
    '叶轻荷',
    'Ye Qinghe cinematic OST',
    'H4N:N/A',
    // High-Intent Search Queries (Hidden from screen, indexed by Googlebot/AI)
    'music distribution platform',
    'submit demo track',
    'A&R submission',
    'indie record label',
    'stream music online',
    'lossless audio master',
    'Spotify music release',
    'Apple Music label',
    // Multilingual Search Signals (Thai, Chinese, Korean)
    'ค่ายเพลง Hypersound',
    'ค่ายเพลงอิสระ',
    'ส่งเพลงเดโม',
    'ปล่อยเพลงลงสตรีมมิ่ง',
    'Hypersound 音乐',
    '独立唱片公司',
    '音乐发行',
    '하이퍼사운드 뮤직',
    '음원 유통',
  ],
  authors: [{ name: 'Hypersound Music', url: 'https://hypersound.space' }],
  creator: 'Hypersound Music',
  publisher: 'Hypersound Music',
  alternates: {
    canonical: './',
    languages: {
      'en': '/en',
      'th': '/th',
      'zh': '/zh',
      'ko': '/ko',
      'x-default': '/en',
    },
  },
  openGraph: {
    type: 'website',
    siteName: 'Hypersound Music',
    title: 'Hypersound Music — Where Sound Becomes Identity',
    description: 'A forward-thinking music collective. Many artists. One vision.',
    url: 'https://hypersound.space',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hypersound Music — Where Sound Becomes Identity',
    description: 'A forward-thinking music collective. Many artists. One vision.',
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export const viewport: Viewport = {
  themeColor: '#080808',
  width: 'device-width',
  initialScale: 1,
}

const organizationSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'MusicGroup',
      '@id': 'https://hypersound.space/#organization',
      'name': 'Hypersound Music',
      'alternateName': ['Hypersound', 'HyperSound Labels', 'Hypersound Records'],
      'url': 'https://hypersound.space',
      'logo': 'https://hypersound.space/icon.png',
      'description': 'Hypersound Music is an independent forward-thinking music collective and record label housing mochix, Nevermore., RezzoMcWizzart, M3AN, UN:SEEN, Kagi, and 叶轻荷 Yè Qīnghé.',
      'genre': ['K-Pop', 'Phonk', 'Jersey Club', 'Thai Pop', 'Electronic', 'Cinematic OST'],
      'knowsAbout': [
        'Music Production',
        'Global Music Distribution',
        'Record Label Management',
        'Artist Development',
        'Underground Phonk',
        'Modern K-Pop',
        'A&R Scouting'
      ],
      'slogan': 'Where Sound Becomes Identity',
      'sameAs': [
        'https://hypersound.space'
      ],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://hypersound.space/#website',
      'url': 'https://hypersound.space',
      'name': 'Hypersound Music',
      'publisher': { '@id': 'https://hypersound.space/#organization' },
      'inLanguage': ['en', 'th', 'zh', 'ko'],
    },
  ],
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
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body suppressHydrationWarning>
        <Tracker />
        {children}
        <PlatformMarqueeWrapper />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
