import { MetadataRoute } from 'next';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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

  // 2. Artists Roster Directory & Discover Hub (Priority 0.9 / 0.8)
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

  // 3. Label Pages (Priority 0.9)
  const labelDates = new Map<string, Date>();
  STATIC_LABELS.forEach((slug) => labelDates.set(slug, now));

  try {
    const labelsSnap = await getDocs(collection(db, 'labels'));
    labelsSnap.forEach((docSnap) => {
      if (docSnap.id) {
        const data = docSnap.data();
        labelDates.set(docSnap.id, toValidDate(data.updatedAt, now));
      }
    });
  } catch (err) {
    console.warn('Sitemap: Failed to query labels from Firestore, using static list', err);
  }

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

  try {
    const artistsSnap = await getDocs(collection(db, 'artists'));
    artistsSnap.forEach((docSnap) => {
      const data = docSnap.data();
      const slug = data.slug || docSnap.id;
      if (slug) {
        artistDates.set(slug, toValidDate(data.updatedAt, now));
      }
    });
  } catch (err) {
    console.warn('Sitemap: Failed to query artists from Firestore, using static roster', err);
  }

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

  // 5. Discover Articles (Priority 0.7)
  try {
    const articlesSnap = await getDocs(collection(db, 'discovery_articles'));
    articlesSnap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.status === 'Published') {
        const id = docSnap.id;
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
      }
    });
  } catch (err) {
    console.warn('Sitemap: Failed to query articles from Firestore', err);
  }

  return sitemapEntries;
}
