import type { Metadata } from 'next';
import ArtistsRosterClient from '@/components/ArtistsRosterClient/ArtistsRosterClient';
import { getMergedOrderedRoster } from '@/lib/artist-helpers';
import {
  SITE_URL,
  SITE_NAME,
  OG_LOCALE_MAP,
  LABEL_DIVISIONS,
  buildLanguageAlternates,
  getLocalizedRosterSeo,
  getLocalizedNavSeo,
  isPublicImageUrl,
  safeJsonLdStringify,
} from '@/lib/seo';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const seo = getLocalizedRosterSeo(lang);

  return {
    title: seo.title,
    description: seo.description,
    alternates: buildLanguageAlternates('/artists', lang),
    openGraph: {
      title: `${seo.title} | ${SITE_NAME}`,
      description: seo.description,
      url: `${SITE_URL}/${lang}/artists`,
      siteName: SITE_NAME,
      locale: OG_LOCALE_MAP[lang] || 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${seo.title} | ${SITE_NAME}`,
      description: seo.description,
    },
  };
}

export default async function ArtistsRosterPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const seo = getLocalizedRosterSeo(lang);
  const navSeo = getLocalizedNavSeo(lang);
  const artists = await getMergedOrderedRoster();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/${lang}/artists#webpage`,
        url: `${SITE_URL}/${lang}/artists`,
        name: seo.title,
        description: seo.description,
        inLanguage: lang,
        isPartOf: {
          '@id': `${SITE_URL}/#website`,
        },
        mainEntity: {
          '@id': `${SITE_URL}/${lang}/artists#itemlist`,
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/${lang}/artists#itemlist`,
        name: seo.heading,
        numberOfItems: artists.length,
        itemListElement: artists.map((artist, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'MusicGroup',
            '@id': `${SITE_URL}/${lang}/artists/${artist.slug}#artist`,
            name: artist.name,
            url: `${SITE_URL}/${lang}/artists/${artist.slug}`,
            genre: artist.style,
            ...(isPublicImageUrl(artist.image) ? { image: artist.image } : {}),
            memberOf: {
              '@type': 'Organization',
              name: artist.label,
            },
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: navSeo.home,
            item: `${SITE_URL}/${lang}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: navSeo.artists,
            item: `${SITE_URL}/${lang}/artists`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <ArtistsRosterClient
        artists={artists}
        divisions={LABEL_DIVISIONS}
        lang={lang}
        heading={seo.heading}
        subheading={seo.subheading}
      />
    </>
  );
}
