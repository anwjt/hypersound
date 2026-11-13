import '../globals.css'
import type { Metadata, Viewport } from 'next'
import PlatformMarqueeWrapper from '@/components/PlatformMarquee/PlatformMarqueeWrapper'
import Tracker from '@/components/Tracker'
import Script from 'next/script'
import {
  SITE_URL,
  SITE_NAME,
  OG_LOCALE_MAP,
  LABEL_DIVISIONS,
  buildLanguageAlternates,
  getLocalizedHomeSeo,
} from '@/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const seo = getLocalizedHomeSeo(lang)

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: seo.title,
      template: `%s | ${SITE_NAME}`,
    },
    description: seo.description,
    keywords: [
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
      'mochix',
      'Nevermore',
      'RezzoMcWizzart',
      'M3AN',
      'UN:SEEN',
      'Kagi',
      '叶轻荷',
      'Ye Qinghe',
      'H4N:N/A',
      'independent record label',
      'official artist roster',
      'stream music online',
      'ค่ายเพลง Hypersound',
      'ค่ายเพลงอิสระ',
      'Hypersound 音乐',
      '独立唱片厂牌',
      '하이퍼사운드 뮤직',
    ],
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    alternates: buildLanguageAlternates('', lang),
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title: seo.title,
      description: seo.description,
      url: `${SITE_URL}/${lang}`,
      locale: OG_LOCALE_MAP[lang] || 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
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
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: ['Hypersound', 'HyperSound Labels', 'Hypersound Records'],
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icon.png`,
      },
      description:
        'Hypersound Music is an independent forward-thinking record label collective housing mochix, Nevermore., RezzoMcWizzart, M3AN, UN:SEEN, Kagi, 叶轻荷 Yè Qīnghé, and H4N:N/A across six specialized divisions.',
      slogan: 'Where Sound Becomes Identity',
      knowsAbout: [
        'Independent Record Label',
        'Music Production',
        'Artist Development',
        'Global Digital Distribution',
        'K-Pop',
        'Underground Phonk',
        'Cinematic OST',
      ],
      subOrganization: LABEL_DIVISIONS.map((div) => ({
        '@type': 'Organization',
        '@id': `${SITE_URL}/en/labels/${div.slug}#label`,
        name: div.name,
        url: `${SITE_URL}/en/labels/${div.slug}`,
        description: div.desc,
      })),
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: ['en', 'th', 'zh', 'ko'],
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
  const { lang } = await params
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
        {process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN && (
          <Script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN })}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  )
}
