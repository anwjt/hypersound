import styles from '@/styles/home.module.css'
import Reveal from '@/components/ui/Reveal'
import ArtistGrid from '@/components/ArtistGrid/ArtistGrid'
import ArtistGridSkeleton from '@/components/ArtistGrid/ArtistGridSkeleton'
import { Suspense } from 'react'
import { Disc3, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { getCachedSettings } from '@/lib/fetchers'
import { getMergedOrderedRoster } from '@/lib/artist-helpers'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import SearchModal from '@/components/SearchModal/SearchModal'
import { getDictionary } from '@/dictionaries/getDictionary'
import type { Locale } from '@/i18n'
import {
  SITE_URL,
  SITE_NAME,
  OG_LOCALE_MAP,
  buildLanguageAlternates,
  getLocalizedHomeSeo,
  getLocalizedNavSeo,
  safeJsonLdStringify,
} from '@/lib/seo'

const MARQUEE_ITEMS = [
  'mochix', 'ASAP MUSIC LABEL',
  'Nevermore.', 'DRXAMCORE LAB',
  'RezzoMcWizzart',
  'M3AN', 'M3AN division',
  'UN:SEEN', 'UN:SEEN RECORDS',
  'Kagi', 'Robots & Humans',
  '叶轻荷 Yè Qīnghé', 'HypeSound CN Labels',
  'H4N:N/A',
]

const FLAGSHIP_COPY: Record<
  string,
  {
    sectionLabel: string;
    eyebrow: string;
    hierarchyTag: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    treeHeading: string;
    mainDivisionSub: string;
    m3anSub: string;
    kagiSub: string;
    flagshipBadge: string;
  }
> = {
  en: {
    sectionLabel: 'FLAGSHIP RECORD LABEL',
    eyebrow: 'PRIMARY IMPRINT · UNDER HYPERSOUND MUSIC',
    hierarchyTag: 'HYPERSOUND → ASAP MUSIC LABEL',
    description:
      'ASAP MUSIC LABEL operates as the flagship primary label under Hypersound Music—leading K-Pop, Cutie Hyper Pop, Thai Pop, and Futuristic Electronic releases across mochix, H4N:N/A, and its dedicated artist divisions.',
    primaryCta: 'Explore ASAP MUSIC LABEL',
    secondaryCta: 'Sync & Licensing Catalog',
    treeHeading: 'IMPRINT ARCHITECTURE UNDER HYPERSOUND',
    mainDivisionSub: 'Flagship Imprint · mochix, H4N:N/A',
    m3anSub: 'Sub-division · Thai Pop · M3AN',
    kagiSub: 'Sub-division · Futuristic Electronic · Kagi',
    flagshipBadge: 'FLAGSHIP',
  },
  th: {
    sectionLabel: 'ค่ายเพลงหลักในเครือ',
    eyebrow: 'FLAGSHIP IMPRINT · ภายใต้ HYPERSOUND MUSIC',
    hierarchyTag: 'HYPERSOUND → ASAP MUSIC LABEL',
    description:
      'ASAP MUSIC LABEL คือค่ายเพลงหลักภายใต้การดูแลของ Hypersound Music ขับเคลื่อนผลงานแนว K-Pop, Cutie Hyper Pop, Thai Pop และอิเล็กทรอนิกส์ล้ำสมัย นำโดย mochix, H4N:N/A พร้อมค่ายย่อยเฉพาะทางในเครือ',
    primaryCta: 'เข้าสู่ค่าย ASAP MUSIC LABEL',
    secondaryCta: 'แคตตาล็อก Sync & Licensing',
    treeHeading: 'โครงสร้างค่ายหลักภายใต้ HYPERSOUND',
    mainDivisionSub: 'ค่ายหลัก · mochix, H4N:N/A',
    m3anSub: 'ค่ายย่อยในเครือ · Thai Pop · M3AN',
    kagiSub: 'ค่ายย่อยในเครือ · Electronic · Kagi',
    flagshipBadge: 'ค่ายหลัก',
  },
  zh: {
    sectionLabel: '旗下核心主厂牌',
    eyebrow: 'FLAGSHIP IMPRINT · 隶属于 HYPERSOUND MUSIC',
    hierarchyTag: 'HYPERSOUND → ASAP MUSIC LABEL',
    description:
      'ASAP MUSIC LABEL 是 Hypersound Music 旗下的旗舰主厂牌，统筹 K-Pop、Cutie Hyper Pop、泰语流行与未来电子音乐发行，旗下汇聚 mochix、H4N:N/A 及多支专属音乐部门。',
    primaryCta: '探索 ASAP MUSIC LABEL',
    secondaryCta: 'Sync 授权目录',
    treeHeading: 'HYPERSOUND 旗下厂牌架构',
    mainDivisionSub: '旗舰主厂牌 · mochix, H4N:N/A',
    m3anSub: '旗下部门 · 泰语流行 · M3AN',
    kagiSub: '旗下部门 · 未来电音 · Kagi',
    flagshipBadge: '主厂牌',
  },
  ko: {
    sectionLabel: '플래그십 메인 레이블',
    eyebrow: 'FLAGSHIP IMPRINT · HYPERSOUND MUSIC 산하',
    hierarchyTag: 'HYPERSOUND → ASAP MUSIC LABEL',
    description:
      'ASAP MUSIC LABEL은 Hypersound Music 산하의 핵심 메인 레이블로서 mochix, H4N:N/A 및 산하 전담 디비전과 함께 K-Pop, 큐티 하이퍼 팝, 타이 팝, 퓨처리스틱 일렉트로닉 사운드를 이끕니다.',
    primaryCta: 'ASAP MUSIC LABEL 살펴보기',
    secondaryCta: 'Sync 라이선싱 카탈로그',
    treeHeading: 'HYPERSOUND 산하 레이블 구조',
    mainDivisionSub: '메인 레이블 · mochix, H4N:N/A',
    m3anSub: '산하 디비전 · 타이 팝 · M3AN',
    kagiSub: '산하 디비전 · 일렉트로닉 · Kagi',
    flagshipBadge: '메인 레이블',
  },
};

export const revalidate = 300 // ISR: Cache homepage for 5 minutes for lightning-fast TTFB

type PageProps = { params: Promise<{ lang: Locale }> }

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  const seo = getLocalizedHomeSeo(lang);
  return {
    title: seo.title,
    description: seo.description,
    alternates: buildLanguageAlternates('', lang),
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: `${SITE_URL}/${lang}`,
      siteName: SITE_NAME,
      locale: OG_LOCALE_MAP[lang] || 'en_US',
      type: 'website',
    },
  }
}

export default async function HomePage({ params }: PageProps) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  
  // Base default settings
  const hpSettings = {
    heroTitle: dict.home.heroTitle,
    heroSubtitle: dict.home.heroDesc,
    marqueeItems: 'mochix, ASAP MUSIC LABEL, Nevermore., DRXAMCORE LAB, RezzoMcWizzart, M3AN, M3AN division, UN:SEEN, UN:SEEN RECORDS, Kagi, Robots & Humans, 叶轻荷 Yè Qīnghé, HypeSound CN Labels, H4N:N/A'
  };
  let siteSettings = {
    siteName: 'Hypersound Music',
    estYear: 'EST. 2025',
    domain: 'hypersound.space',
    copyright: 'Hypersound Music · All rights reserved',
    footerLinks: [
      { label: 'ASAP MUSIC LABEL', url: '/labels/asap-label' },
      { label: 'DRXAMCORE LAB', url: '/labels/drxamcore-lab' },
      { label: 'UN:SEEN RECORDS', url: '/labels/unseen-records' },
      { label: 'HypeSound CN Labels', url: '/labels/hypersound-cn-labels' }
    ]
  };

  let artistCount = 8;

  try {
    const [hpData, genData, rosterList] = await Promise.all([
      getCachedSettings('homepage'),
      getCachedSettings('general'),
      getMergedOrderedRoster(),
    ]);
    if (rosterList && rosterList.length > 0) {
      artistCount = rosterList.length;
    }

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

  const marqueeArray = hpSettings.marqueeItems
    .split(',')
    .map((s) => (s.trim() === 'ASAP LABEL' ? 'ASAP MUSIC LABEL' : s.trim()))
    .filter(Boolean);
  // Duplicate for seamless loop
  const allItems = [...marqueeArray, ...marqueeArray];
  const navSeo = getLocalizedNavSeo(lang);
  const artistCountLabel = String(artistCount).padStart(2, '0');

  // SiteNavigationElement JSON-LD for Google Sitelinks (localized)
  const siteNavJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: [
      {
        '@type': 'SiteNavigationElement',
        position: 1,
        name: navSeo.artists,
        description: 'Explore the full independent artist roster under Hypersound Music',
        url: `https://${siteSettings.domain}/${lang}/artists`
      },
      {
        '@type': 'SiteNavigationElement',
        position: 2,
        name: navSeo.discover,
        description: 'Editorial features, sonic dispatches, and artist coverage',
        url: `https://${siteSettings.domain}/${lang}/discover`
      },
      {
        '@type': 'SiteNavigationElement',
        position: 3,
        name: navSeo.sync,
        description: 'Official master sync licensing and catalog directory for film, games, and brands',
        url: `https://${siteSettings.domain}/${lang}/sync`
      },
      {
        '@type': 'SiteNavigationElement',
        position: 4,
        name: navSeo.terms,
        description: 'Official copyright and distribution licensing policies',
        url: `https://${siteSettings.domain}/${lang}/terms`
      },
      {
        '@type': 'SiteNavigationElement',
        position: 5,
        name: navSeo.privacy,
        description: 'Our data protection and visitor privacy standards',
        url: `https://${siteSettings.domain}/${lang}/privacy`
      }
    ]
  };

  const flagshipCopy = FLAGSHIP_COPY[lang] || FLAGSHIP_COPY.en;

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(siteNavJsonLd) }}
      />
      {/* --- Top Navigation & Marquee Unified Header --- */}
      <header className={styles.headerWrapper}>
        <div className={styles.topBar}>
          <div className={styles.topBarBrand}>
            <img src="/hypersound-wh-logo.png" alt="Hypersound Logo" style={{ height: '28px', width: 'auto' }} />
          </div>
          <div className={styles.topBarRight}>
            <Link href={`/${lang}/sync`} className={styles.topBarMeta} style={{ textDecoration: 'none' }}>
              SYNC
            </Link>
            <Link href={`/${lang}/discover`} className={styles.topBarMeta} style={{ textDecoration: 'none' }}>
              DISCOVER
            </Link>
            <SearchModal />
            <span className={styles.topBarMeta}>CATALOG // {siteSettings.estYear}</span>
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
            <Reveal direction="up" delay={0.2}>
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
            </Reveal>
          
          <div className={styles.scrollIndicator}>
            <span className={styles.scrollText}>{dict.home.scrollToExplore}</span>
            <ChevronDown className={styles.scrollIcon} size={20} />
          </div>
        </section>

        {/* Flagship Primary Label Showcase under Hypersound */}
        <section className={styles.flagshipSection} id="asap-music-label">
          <div className={styles.sectionMeta} style={{ paddingLeft: 0, paddingRight: 0, marginBottom: '2rem' }}>
            <span className={styles.sectionLabel}>{flagshipCopy.sectionLabel}</span>
            <span className={styles.sectionCount}>ASAP MUSIC LABEL</span>
          </div>

          <Reveal direction="up" delay={0.1}>
            <div className={styles.flagshipCard}>
              <div className={styles.flagshipTopMeta}>
                <span className={styles.flagshipEyebrow}>
                  <span className={styles.flagshipDot} aria-hidden="true" />
                  <span>{flagshipCopy.eyebrow}</span>
                </span>
                <span className={styles.flagshipHierarchyTag}>{flagshipCopy.hierarchyTag}</span>
              </div>

              <div className={styles.flagshipLayout}>
                <div>
                  <h2 className={styles.flagshipTitle}>ASAP MUSIC LABEL</h2>
                  <p className={styles.flagshipDesc}>{flagshipCopy.description}</p>
                  <div className={styles.flagshipCtaRow}>
                    <Link href={`/${lang}/labels/asap-label`} className={styles.flagshipPrimaryBtn}>
                      <span>{flagshipCopy.primaryCta}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                    <Link href={`/${lang}/sync`} className={styles.flagshipSecondaryBtn}>
                      <span>{flagshipCopy.secondaryCta}</span>
                    </Link>
                  </div>
                </div>

                <div className={styles.flagshipTree}>
                  <div className={styles.flagshipTreeHead}>{flagshipCopy.treeHeading}</div>
                  <Link href={`/${lang}/labels/asap-label`} className={styles.flagshipNode}>
                    <div>
                      <div className={styles.flagshipNodeTitle}>ASAP MUSIC LABEL</div>
                      <div className={styles.flagshipNodeSub}>{flagshipCopy.mainDivisionSub}</div>
                    </div>
                    <span className={styles.divisionFlagshipBadge}>{flagshipCopy.flagshipBadge}</span>
                  </Link>
                  <Link href={`/${lang}/labels/m3an-division`} className={styles.flagshipNode}>
                    <div>
                      <div className={styles.flagshipNodeTitle}>M3AN division</div>
                      <div className={styles.flagshipNodeSub}>{flagshipCopy.m3anSub}</div>
                    </div>
                    <span className={styles.divisionArrow}>↗</span>
                  </Link>
                  <Link href={`/${lang}/labels/kagi-division`} className={styles.flagshipNode}>
                    <div>
                      <div className={styles.flagshipNodeTitle}>Kagi Division</div>
                      <div className={styles.flagshipNodeSub}>{flagshipCopy.kagiSub}</div>
                    </div>
                    <span className={styles.divisionArrow}>↗</span>
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        <section className={styles.artistSection} id="artists">
          <div className={styles.sectionMeta}>
            <span className={styles.sectionLabel}>{dict.home.roster}</span>
            <Link href={`/${lang}/artists`} className={styles.sectionCount} style={{ textDecoration: 'none', color: 'inherit' }}>
              {artistCountLabel} {dict.home.artists} →
            </Link>
          </div>

          <Reveal direction="up" delay={0.1}>
            <div className={styles.grid}>
              <Suspense fallback={<ArtistGridSkeleton />}>
                <ArtistGrid lang={lang} />
              </Suspense>
            </div>
          </Reveal>
        </section>

        {/* Labels Divisions Showcase */}
        <section className={styles.labelsSection} id="labels">
          <div className={styles.sectionMeta}>
            <span className={styles.sectionLabel}>{dict.home.recordLabels}</span>
            <span className={styles.sectionCount}>06 {dict.home.divisions}</span>
          </div>
          <Reveal direction="up" delay={0.1}>
            <div className={styles.divisionGrid}>
              <Link href={`/${lang}/labels/asap-label`} className={styles.divisionCard}>
                <div className={styles.divisionHeader}>
                  <span className={styles.divisionIndex}>DIV-01 · {flagshipCopy.flagshipBadge}</span>
                  <span className={styles.divisionArrow}>↗</span>
                </div>
                <h3 className={styles.divisionTitle}>ASAP MUSIC LABEL</h3>
                <p className={styles.divisionSub}>K-Pop · Cutie Hyper Pop · Vocal Textures</p>
              </Link>

              <Link href={`/${lang}/labels/drxamcore-lab`} className={styles.divisionCard}>
                <div className={styles.divisionHeader}>
                  <span className={styles.divisionIndex}>DIV-02</span>
                  <span className={styles.divisionArrow}>↗</span>
                </div>
                <h3 className={styles.divisionTitle}>DRXAMCORE LAB</h3>
                <p className={styles.divisionSub}>Underground Phonk · Drift · Jersey Club</p>
              </Link>

              <Link href={`/${lang}/labels/unseen-records`} className={styles.divisionCard}>
                <div className={styles.divisionHeader}>
                  <span className={styles.divisionIndex}>DIV-03</span>
                  <span className={styles.divisionArrow}>↗</span>
                </div>
                <h3 className={styles.divisionTitle}>UN:SEEN RECORDS</h3>
                <p className={styles.divisionSub}>Anonymity · Experimental Electronic</p>
              </Link>

              <Link href={`/${lang}/labels/hypersound-cn-labels`} className={styles.divisionCard}>
                <div className={styles.divisionHeader}>
                  <span className={styles.divisionIndex}>DIV-04</span>
                  <span className={styles.divisionArrow}>↗</span>
                </div>
                <h3 className={styles.divisionTitle}>HypeSound CN</h3>
                <p className={styles.divisionSub}>Eastern Acoustics · Strings · Fusion</p>
              </Link>

              <Link href={`/${lang}/labels/m3an-division`} className={styles.divisionCard}>
                <div className={styles.divisionHeader}>
                  <span className={styles.divisionIndex}>DIV-05</span>
                  <span className={styles.divisionArrow}>↗</span>
                </div>
                <h3 className={styles.divisionTitle}>M3AN Division</h3>
                <p className={styles.divisionSub}>Contemporary Thai Pop · Melodic Strings</p>
              </Link>

              <Link href={`/${lang}/labels/kagi-division`} className={styles.divisionCard}>
                <div className={styles.divisionHeader}>
                  <span className={styles.divisionIndex}>DIV-06</span>
                  <span className={styles.divisionArrow}>↗</span>
                </div>
                <h3 className={styles.divisionTitle}>Kagi Division</h3>
                <p className={styles.divisionSub}>Futuristic Electronica · Cybernetic Sound</p>
              </Link>
            </div>
          </Reveal>
        </section>

      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <span className={styles.footerLeft}>
          © {new Date().getFullYear()} {siteSettings.copyright}
        </span>
        <span className={styles.footerRight}>
          {siteSettings.footerLinks.map((link: { label?: string; url?: string }, i: number) => {
            const rawUrl = link.url || '/';
            const href = rawUrl.startsWith('/labels') ? `/${lang}${rawUrl}` : rawUrl;
            const displayLabel = link.label === 'ASAP LABEL' ? 'ASAP MUSIC LABEL' : link.label;
            return (
              <span key={i}>
                <Link href={href}>{displayLabel}</Link>
                {' · '}
              </span>
            );
          })}
          <span>
            <Link href={`/${lang}/sync`}>Sync</Link> · <Link href={`/${lang}/terms`}>Terms</Link> · <Link href={`/${lang}/privacy`}>Privacy</Link>
          </span>
        </span>
      </footer>
    </div>
  )
}
