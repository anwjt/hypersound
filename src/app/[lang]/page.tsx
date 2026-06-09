import styles from '@/styles/home.module.css'
import ArtistGrid from '@/components/ArtistGrid/ArtistGrid'
import ArtistGridSkeleton from '@/components/ArtistGrid/ArtistGridSkeleton'
import { Suspense } from 'react'
import { Disc3, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import { getDictionary } from '@/dictionaries/getDictionary'
import type { Locale } from '@/i18n'
import DistributionCTA from '@/components/DistributionCTA/DistributionCTA'
import { MusicOrganization, WithContext } from 'schema-dts'

const MARQUEE_ITEMS = [
  'mochix', 'ASAP LABEL',
  'Nevermore.', 'DRXAMCORE LAB',
  'RezzoMcWizzart',
  'M3AN', 'M3AN division',
  'UN:SEEN', 'UN:SEEN RECORDS',
  'Kagi', 'Robots & Humans',
  '叶轻荷 Yè Qīnghé', 'HypeSound CN Labels',
  'H4N:N/A',
]

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ lang: Locale }> }

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  return {
    alternates: {
      languages: {
        'en': '/en',
        'th': '/th',
        'zh': '/zh',
        'ko': '/ko'
      }
    }
  }
}

export default async function HomePage({ params }: PageProps) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  
  // Fetch Settings
  let hpSettings = {
    heroTitle: dict.home.heroTitle,
    heroSubtitle: dict.home.heroDesc,
    marqueeItems: 'mochix, ASAP LABEL, Nevermore., DRXAMCORE LAB, RezzoMcWizzart, M3AN, M3AN division, UN:SEEN, UN:SEEN RECORDS, Kagi, Robots & Humans, 叶轻荷 Yè Qīnghé, HypeSound CN Labels, H4N:N/A'
  };
  let siteSettings = {
    siteName: 'Hypersound Music',
    estYear: 'EST. 2024',
    domain: 'hypersound.space',
    copyright: 'Hypersound Music · All rights reserved',
    footerLinks: [
      { label: 'ASAP LABEL', url: '/labels/asap-label' },
      { label: 'DRXAMCORE LAB', url: '/labels/drxamcore-lab' },
      { label: 'UN:SEEN RECORDS', url: '/labels/unseen-records' },
      { label: 'HypeSound CN Labels', url: '/labels/hypersound-cn-labels' }
    ]
  };

  try {
    const hpDoc = await getDoc(doc(db, 'settings', 'homepage'));
    if (hpDoc.exists()) {
      const data = hpDoc.data();
      if (lang === 'en' && data.heroTitle) hpSettings.heroTitle = data.heroTitle;
      if (lang === 'en' && data.heroSubtitle) hpSettings.heroSubtitle = data.heroSubtitle;
    }
    
    const genDoc = await getDoc(doc(db, 'settings', 'general'));
    if (genDoc.exists()) siteSettings = { ...siteSettings, ...genDoc.data() };
  } catch (e) {
    console.error('Failed to fetch settings', e);
  }

  const marqueeArray = hpSettings.marqueeItems.split(',').map(s => s.trim()).filter(Boolean);
  // Duplicate for seamless loop
  const allItems = [...marqueeArray, ...marqueeArray]

  const jsonLd: WithContext<MusicOrganization> = {
    '@context': 'https://schema.org',
    '@type': 'MusicOrganization',
    name: siteSettings.siteName,
    url: `https://${siteSettings.domain}`,
    logo: `https://${siteSettings.domain}/logo.png`, // Optional: Update if you have an exact logo URL
    description: hpSettings.heroSubtitle,
    sameAs: siteSettings.footerLinks.map((l: any) => l.url).filter((u: string) => u.startsWith('http'))
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* --- Top Navigation --- */}
      <header className={styles.topBar}>
        <div className={styles.topBarBrand} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src="/hypersound-wh-logo.png" alt="Hypersound Logo" style={{ height: '32px', width: 'auto' }} />
        </div>
        <div className={styles.topBarRight}>
          <span className={styles.topBarMeta}>{siteSettings.estYear}</span>
          <span className={styles.topBarMeta}>{siteSettings.domain}</span>
          <LanguageSwitcher />
        </div>
      </header>

      {/* Scrolling marquee */}
      <div className={styles.marquee} aria-hidden="true">
        <div className={styles.marqueeTrack}>
          {allItems.map((item, i) => (
            <span key={i} className={styles.marqueeItem}>
              {item}
              <span className={styles.marqueeDot} />
            </span>
          ))}
        </div>
      </div>

      {/* Main content — offset below topbar + marquee */}
      <main className={styles.pageOffset}>
        
        {/* About Section */}
        <section className={styles.aboutSection}>
          <div className={styles.aboutContent}>
            <div className={styles.bigLabelText}>
              <div className={styles.bigLabelTextTop}>HYPERSOUND</div>
              <div className={styles.bigLabelTextBottomWrap}>
                <div className={styles.bigLabelTextBottom}>LABELS</div>
                <div className={styles.bigLabelTextBottomFilled}>LABELS</div>
              </div>
            </div>
            <h2 className={styles.aboutTitle}>{hpSettings.heroTitle}</h2>
            <p className={styles.aboutText}>
              {hpSettings.heroSubtitle}
            </p>
          </div>
          
          <div className={styles.scrollIndicator}>
            <span className={styles.scrollText}>{dict.home.scrollToExplore}</span>
            <ChevronDown className={styles.scrollIcon} size={24} />
          </div>
        </section>

        <section className={styles.artistSection}>
          <div className={styles.sectionMeta}>
            <span className={styles.sectionLabel}>{dict.home.roster}</span>
            <span className={styles.sectionCount}>07 {dict.home.artists}</span>
          </div>

          <div className={styles.grid}>
            <Suspense fallback={<ArtistGridSkeleton />}>
              <ArtistGrid />
            </Suspense>
          </div>
        </section>

        {/* Labels Buttons Section */}
        <section className={styles.labelsSection}>
          <div className={styles.sectionMeta}>
            <span className={styles.sectionLabel}>{dict.home.recordLabels}</span>
            <span className={styles.sectionCount}>06 {dict.home.divisions}</span>
          </div>
          <div className={styles.labelButtonsGrid}>
            <Link href="/labels/asap-label?ref=home_labels" className={styles.labelButton}>ASAP LABEL</Link>
            <Link href="/labels/drxamcore-lab?ref=home_labels" className={styles.labelButton}>DRXAMCORE LAB</Link>
            <Link href="/labels/unseen-records?ref=home_labels" className={styles.labelButton}>UN:SEEN RECORDS</Link>
            <Link href="/labels/hypersound-cn-labels?ref=home_labels" className={styles.labelButton}>HypeSound CN</Link>
            <Link href="/labels/m3an-division?ref=home_labels" className={styles.labelButton}>M3AN Division</Link>
            <Link href="/labels/kagi-division?ref=home_labels" className={styles.labelButton}>Kagi Division</Link>
          </div>
        </section>

        <section style={{ marginTop: '4rem', marginBottom: '2rem' }}>
          <DistributionCTA keyword="music" />
        </section>

      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <span className={styles.footerLeft}>
          © {new Date().getFullYear()} {siteSettings.copyright}
        </span>
        <span className={styles.footerRight}>
          {siteSettings.footerLinks.map((link: any, i: number) => (
            <span key={i}>
              <Link href={`${link.url}?ref=footer`}>{link.label}</Link>
              {i < siteSettings.footerLinks.length - 1 ? ' · ' : ' · '}
            </span>
          ))}
          <span>
            <Link href="/terms?ref=footer">Terms</Link> · <Link href="/privacy?ref=footer">Privacy</Link>
          </span>
        </span>
      </footer>
    </div>
  )
}
