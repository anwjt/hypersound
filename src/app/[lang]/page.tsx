import styles from '@/styles/home.module.css'
import ArtistGrid from '@/components/ArtistGrid/ArtistGrid'
import ArtistGridSkeleton from '@/components/ArtistGrid/ArtistGridSkeleton'
import { Suspense } from 'react'
import { Disc3, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { getCachedSettings } from '@/lib/fetchers'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import SearchModal from '@/components/SearchModal/SearchModal'
import { getDictionary } from '@/dictionaries/getDictionary'
import type { Locale } from '@/i18n'
import DistributionCTA from '@/components/DistributionCTA/DistributionCTA'
import { Organization, WithContext } from 'schema-dts'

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

export const revalidate = 300 // ISR: Cache homepage for 5 minutes for lightning-fast TTFB

type PageProps = { params: Promise<{ lang: Locale }> }

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  return {
    alternates: {
      canonical: `/${lang}`,
      languages: {
        'en': '/en',
        'th': '/th',
        'zh': '/zh',
        'ko': '/ko',
        'x-default': '/en',
      }
    }
  }
}

export default async function HomePage({ params }: PageProps) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  
  // Base default settings
  let hpSettings = {
    heroTitle: dict.home.heroTitle,
    heroSubtitle: dict.home.heroDesc,
    marqueeItems: 'mochix, ASAP LABEL, Nevermore., DRXAMCORE LAB, RezzoMcWizzart, M3AN, M3AN division, UN:SEEN, UN:SEEN RECORDS, Kagi, Robots & Humans, 叶轻荷 Yè Qīnghé, HypeSound CN Labels, H4N:N/A'
  };
  let siteSettings = {
    siteName: 'Hypersound Music',
    estYear: 'EST. 2025',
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
    const [hpData, genData] = await Promise.all([
      getCachedSettings('homepage'),
      getCachedSettings('general'),
    ]);

    if (hpData) {
      if (hpData.marqueeItems) hpSettings.marqueeItems = hpData.marqueeItems;

      // Multilingual Hero Resolution
      const langTrans = hpData.translations?.[lang];
      if (langTrans?.heroTitle) {
        hpSettings.heroTitle = langTrans.heroTitle;
      } else if (lang === 'en' && hpData.heroTitle) {
        hpSettings.heroTitle = hpData.heroTitle;
      } else if (dict.home?.heroTitle) {
        hpSettings.heroTitle = dict.home.heroTitle;
      } else if (hpData.heroTitle) {
        hpSettings.heroTitle = hpData.heroTitle;
      }

      if (langTrans?.heroSubtitle) {
        hpSettings.heroSubtitle = langTrans.heroSubtitle;
      } else if (lang === 'en' && hpData.heroSubtitle) {
        hpSettings.heroSubtitle = hpData.heroSubtitle;
      } else if (dict.home?.heroDesc) {
        hpSettings.heroSubtitle = dict.home.heroDesc;
      } else if (hpData.heroSubtitle) {
        hpSettings.heroSubtitle = hpData.heroSubtitle;
      }
    }

    if (genData) {
      siteSettings = { ...siteSettings, ...genData };
    }
  } catch (e) {
    console.warn('Failed to fetch settings, using robust defaults:', e);
  }

  const marqueeArray = hpSettings.marqueeItems.split(',').map(s => s.trim()).filter(Boolean);
  // Duplicate for seamless loop
  const allItems = [...marqueeArray, ...marqueeArray]

  const jsonLd: WithContext<Organization> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteSettings.siteName,
    url: `https://${siteSettings.domain}`,
    logo: `https://${siteSettings.domain}/logo.png`, // Optional: Update if you have an exact logo URL
    description: hpSettings.heroSubtitle,
    sameAs: siteSettings.footerLinks.map((l: any) => l.url).filter((u: string) => u.startsWith('http'))
  };

  // GAP 11: SiteNavigationElement JSON-LD for Google Sitelinks
  const siteNavJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: [
      {
        '@type': 'SiteNavigationElement',
        position: 1,
        name: 'Artists Roster',
        description: 'Explore the full independent artist roster under Hypersound Labels',
        url: `https://${siteSettings.domain}/${lang}#artists`
      },
      {
        '@type': 'SiteNavigationElement',
        position: 2,
        name: 'Record Divisions',
        description: 'Explore our 06 active musical divisions and imprints',
        url: `https://${siteSettings.domain}/${lang}#labels`
      },
      {
        '@type': 'SiteNavigationElement',
        position: 3,
        name: 'Music Distribution',
        description: 'Submit your demo and tracks for global distribution',
        url: `https://${siteSettings.domain}/${lang}/submit`
      },
      {
        '@type': 'SiteNavigationElement',
        position: 4,
        name: 'Terms of Service',
        description: 'Official copyright and distribution licensing policies',
        url: `https://${siteSettings.domain}/${lang}/terms`
      },
      {
        '@type': 'SiteNavigationElement',
        position: 5,
        name: 'Privacy Policy',
        description: 'Our data protection and visitor privacy standards',
        url: `https://${siteSettings.domain}/${lang}/privacy`
      }
    ]
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteNavJsonLd) }}
      />
      {/* --- Top Navigation & Marquee Unified Header --- */}
      <header className={styles.headerWrapper}>
        <div className={styles.topBar}>
          <div className={styles.topBarBrand}>
            <img src="/hypersound-wh-logo.png" alt="Hypersound Logo" style={{ height: '28px', width: 'auto' }} />
          </div>
          <div className={styles.topBarRight}>
            <SearchModal />
            <span className={styles.topBarMeta}>CATALOG // {siteSettings.estYear}</span>
            <span className={styles.topBarMeta}>{siteSettings.domain}</span>
            <LanguageSwitcher />
          </div>
        </div>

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
      </header>

      {/* Main content — offset below topbar + marquee */}
      <main className={styles.pageOffset}>
        
        {/* About Section */}
        <section className={styles.aboutSection}>
          <div className={styles.aboutContent}>
            <div className={styles.heroPretitle}>
              <span className={styles.heroPretag}>INDEPENDENT RECORD COLLECTIVE</span>
              <span className={styles.heroDivisionCount}>06 ACTIVE DIVISIONS</span>
            </div>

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
            <ChevronDown className={styles.scrollIcon} size={20} />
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

        {/* Labels Divisions Showcase */}
        <section className={styles.labelsSection}>
          <div className={styles.sectionMeta}>
            <span className={styles.sectionLabel}>{dict.home.recordLabels}</span>
            <span className={styles.sectionCount}>06 {dict.home.divisions}</span>
          </div>
          <div className={styles.divisionGrid}>
            <Link href="/labels/asap-label?ref=home_labels" className={styles.divisionCard}>
              <div className={styles.divisionHeader}>
                <span className={styles.divisionIndex}>DIV-01</span>
                <span className={styles.divisionArrow}>↗</span>
              </div>
              <h3 className={styles.divisionTitle}>ASAP LABEL</h3>
              <p className={styles.divisionSub}>K-Pop · Vocal Textures · Modern Beats</p>
            </Link>

            <Link href="/labels/drxamcore-lab?ref=home_labels" className={styles.divisionCard}>
              <div className={styles.divisionHeader}>
                <span className={styles.divisionIndex}>DIV-02</span>
                <span className={styles.divisionArrow}>↗</span>
              </div>
              <h3 className={styles.divisionTitle}>DRXAMCORE LAB</h3>
              <p className={styles.divisionSub}>Underground Phonk · Drift · Jersey Club</p>
            </Link>

            <Link href="/labels/unseen-records?ref=home_labels" className={styles.divisionCard}>
              <div className={styles.divisionHeader}>
                <span className={styles.divisionIndex}>DIV-03</span>
                <span className={styles.divisionArrow}>↗</span>
              </div>
              <h3 className={styles.divisionTitle}>UN:SEEN RECORDS</h3>
              <p className={styles.divisionSub}>Anonymity · Experimental Electronic</p>
            </Link>

            <Link href="/labels/hypersound-cn-labels?ref=home_labels" className={styles.divisionCard}>
              <div className={styles.divisionHeader}>
                <span className={styles.divisionIndex}>DIV-04</span>
                <span className={styles.divisionArrow}>↗</span>
              </div>
              <h3 className={styles.divisionTitle}>HypeSound CN</h3>
              <p className={styles.divisionSub}>Eastern Acoustics · Strings · Fusion</p>
            </Link>

            <Link href="/labels/m3an-division?ref=home_labels" className={styles.divisionCard}>
              <div className={styles.divisionHeader}>
                <span className={styles.divisionIndex}>DIV-05</span>
                <span className={styles.divisionArrow}>↗</span>
              </div>
              <h3 className={styles.divisionTitle}>M3AN Division</h3>
              <p className={styles.divisionSub}>Contemporary Thai Pop · Melodic Strings</p>
            </Link>

            <Link href="/labels/kagi-division?ref=home_labels" className={styles.divisionCard}>
              <div className={styles.divisionHeader}>
                <span className={styles.divisionIndex}>DIV-06</span>
                <span className={styles.divisionArrow}>↗</span>
              </div>
              <h3 className={styles.divisionTitle}>Kagi Division</h3>
              <p className={styles.divisionSub}>Futuristic Electronica · Cybernetic Sound</p>
            </Link>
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
