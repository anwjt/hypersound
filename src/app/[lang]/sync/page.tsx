import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { getMergedOrderedRoster } from '@/lib/artist-helpers';
import AudioWaveform from '@/components/AudioWaveform/AudioWaveform';
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import SyncCatalogClient, {
  type SyncArtistItem,
} from '@/components/SyncCatalogClient/SyncCatalogClient';
import styles from '@/components/SyncCatalogClient/sync.module.css';
import {
  SITE_URL,
  SITE_NAME,
  OG_LOCALE_MAP,
  LABEL_DIVISIONS,
  buildLanguageAlternates,
  getLocalizedNavSeo,
  getLocalizedSyncSeo,
  safeJsonLdStringify,
} from '@/lib/seo';

export const revalidate = 300;

type PageProps = { params: Promise<{ lang: string }> };

const EYEBROW_COPY: Record<string, string> = {
  en: 'SYNC & MASTER CATALOG · ONE-STOP',
  th: 'แคตตาล็อก SYNC & MASTER · ONE-STOP',
  zh: 'SYNC 授权与母带目录 · 一站式',
  ko: 'SYNC & 마스터 카탈로그 · 원스톱',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const { title, description } = getLocalizedSyncSeo(lang);

  return {
    title,
    description,
    alternates: buildLanguageAlternates('/sync', lang),
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: `${SITE_URL}/${lang}/sync`,
      siteName: SITE_NAME,
      locale: OG_LOCALE_MAP[lang] || 'en_US',
      type: 'website',
    },
  };
}

export default async function SyncPage({ params }: PageProps) {
  const { lang } = await params;
  const navSeo = getLocalizedNavSeo(lang);
  const syncSeo = getLocalizedSyncSeo(lang);
  const roster = await getMergedOrderedRoster();

  const artists: SyncArtistItem[] = roster.map((artist) => ({
    slug: artist.slug,
    name: artist.name,
    label: artist.label,
    style: artist.style,
    image: artist.image,
    description: artist.description || null,
    bookingEmail: artist.bookingEmail?.trim() || null,
    platformLinks: Array.isArray(artist.platformLinks) ? artist.platformLinks : [],
  }));

  const schemaData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        serviceType: 'Music Sync Licensing & Master Clearance',
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: 'Worldwide',
        description: syncSeo.description,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: navSeo.home, item: `${SITE_URL}/${lang}` },
          { '@type': 'ListItem', position: 2, name: navSeo.sync, item: `${SITE_URL}/${lang}/sync` },
        ],
      },
    ],
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(schemaData) }}
      />

      <div className={styles.container}>
        <div className={styles.topBar}>
          <Link href={`/${lang}`} className={styles.backLink}>
            <ArrowLeft size={15} />
            <span>{navSeo.home}</span>
          </Link>

          <div className={styles.topActions}>
            <Link href={`/${lang}/artists`} className={styles.navLink}>
              <span>{navSeo.artists}</span>
              <ArrowUpRight size={13} />
            </Link>
            <LanguageSwitcher />
          </div>
        </div>

        <header className={styles.hero}>
          <div>
            <div className={styles.eyebrow}>
              <span className={styles.updatedDot} aria-hidden="true" />
              <span>{EYEBROW_COPY[lang] || EYEBROW_COPY.en}</span>
            </div>
            <h1 className={styles.title}>{navSeo.sync}</h1>
            <p className={styles.subtitle}>{syncSeo.description}</p>
          </div>

          <div className={styles.heroMetrics}>
            <AudioWaveform active label="CATALOG // ACTIVE" />
            <div className={styles.metricItem}>
              <span className={styles.metricValue}>{artists.length}</span>
              <span className={styles.metricLabel}>{navSeo.artists}</span>
            </div>
            <div className={styles.metricItem}>
              <span className={styles.metricValue}>{LABEL_DIVISIONS.length}</span>
              <span className={styles.metricLabel}>Imprints</span>
            </div>
          </div>
        </header>

        <SyncCatalogClient artists={artists} divisions={LABEL_DIVISIONS} lang={lang} />
      </div>
    </div>
  );
}
