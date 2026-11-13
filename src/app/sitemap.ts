import { MetadataRoute } from 'next';
import { getCachedAllArtists, getCachedAllLabels, getCachedPublishedArticles } from '@/lib/fetchers';
import { LABEL_ROSTER } from '@/lib/artists';
import { i18n } from '@/i18n';

export const revalidate = 3600;

const BASE_URL = 'https://hypersound.space';

const STATIC_LABELS = [
  'asap-label',
  'drxamcore-lab',
  'unseen-records',
  'hypersound-cn-labels',
  'm3an-division',
  'kagi-division',
];

function toValidDate(val: unknown, fallback: Date): Date {
  if (!val) return fallback;
  const d = new Date(String(val));
  return Number.isNaN(d.getTime()) ? fallback : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const locales = i18n.locales;
  const sitemapEntries: MetadataRoute.Sitemap = [];
  const now = new Date();

  const buildAlternates = (path: string) => {
    const languages: Record<string, string> = {};
    locales.forEach((loc) => {
      languages[loc] = `${BASE_URL}/${loc}${path}`;
    });
    languages['x-default'] = `${BASE_URL}/en${path}`;
    return { languages };
  };

  // 1. Localized Homepages (Priority 1.0)
  locales.forEach((loc) => {
    sitemapEntries.push({
      url: `${BASE_URL}/${loc}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
      alternates: buildAlternates(''),
    });
  });

  // 2. Core Directory, B2B Sync, Discover & Legal Pages
  locales.forEach((loc) => {
    sitemapEntries.push({
      url: `${BASE_URL}/${loc}/artists`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
      alternates: buildAlternates('/artists'),
    });
    sitemapEntries.push({
      url: `${BASE_URL}/${loc}/discover`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
      alternates: buildAlternates('/discover'),
    });
    sitemapEntries.push({
      url: `${BASE_URL}/${loc}/sync`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
      alternates: buildAlternates('/sync'),
    });
    sitemapEntries.push({
      url: `${BASE_URL}/${loc}/terms`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.3,
      alternates: buildAlternates('/terms'),
    });
    sitemapEntries.push({
      url: `${BASE_URL}/${loc}/privacy`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.3,
      alternates: buildAlternates('/privacy'),
    });
  });

  const [dbLabels, dbArtists, publishedArticles] = await Promise.all([
    getCachedAllLabels().catch(() => []),
    getCachedAllArtists().catch(() => []),
    getCachedPublishedArticles().catch(() => []),
  ]);

  // 3. Label Pages (Priority 0.9)
  const labelDates = new Map<string, Date>();
  STATIC_LABELS.forEach((slug) => labelDates.set(slug, now));

  dbLabels.forEach((data: any) => {
    const slug = data.slug;
    if (slug) {
      labelDates.set(slug, toValidDate(data.updatedAt, now));
    }
  });

  labelDates.forEach((modified, slug) => {
    locales.forEach((loc) => {
      sitemapEntries.push({
        url: `${BASE_URL}/${loc}/labels/${slug}`,
        lastModified: modified,
        changeFrequency: 'daily',
        priority: 0.9,
        alternates: buildAlternates(`/labels/${slug}`),
      });
    });
  });

  // 4. Artist Pages (Priority 0.9)
  const artistDates = new Map<string, Date>();
  LABEL_ROSTER.forEach((a) => artistDates.set(a.slug, now));

  dbArtists.forEach((data: any) => {
    const slug = data.slug;
    if (slug) {
      artistDates.set(slug, toValidDate(data.updatedAt, now));
    }
  });

  artistDates.forEach((modified, slug) => {
    locales.forEach((loc) => {
      sitemapEntries.push({
        url: `${BASE_URL}/${loc}/artists/${slug}`,
        lastModified: modified,
        changeFrequency: 'daily',
        priority: 0.9,
        alternates: buildAlternates(`/artists/${slug}`),
      });
    });
  });

  // 5. Published Discover Articles (Priority 0.7) — Only index real editorial content
  publishedArticles.forEach((data: any) => {
    const id = data.id || data.slug;
    if (!id) return;
    const modified = toValidDate(data.updatedAt || data.createdAt, now);
    locales.forEach((loc) => {
      sitemapEntries.push({
        url: `${BASE_URL}/${loc}/discover/${id}`,
        lastModified: modified,
        changeFrequency: 'weekly',
        priority: 0.7,
        alternates: buildAlternates(`/discover/${id}`),
      });
    });
  });

  return sitemapEntries;
}
