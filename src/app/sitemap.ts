import { MetadataRoute } from 'next';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { LABEL_ROSTER } from '@/lib/artists';
import { i18n } from '@/i18n';

export const revalidate = 3600; // Revalidate sitemap every hour

const BASE_URL = 'https://hypersound.space';

const STATIC_LABELS = [
  'asap-label',
  'drxamcore-lab',
  'unseen-records',
  'hypersound-cn-labels',
  'm3an-division',
  'kagi-division',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const locales = i18n.locales;
  const sitemapEntries: MetadataRoute.Sitemap = [];
  const now = new Date();

  // Helper to build alternate languages map
  const buildAlternates = (path: string) => {
    const languages: Record<string, string> = {};
    locales.forEach((loc) => {
      languages[loc] = `${BASE_URL}/${loc}${path}`;
    });
    languages['x-default'] = `${BASE_URL}/en${path}`;
    return { languages };
  };

  // 1. Root & Localized Homepages (Priority 1.0)
  locales.forEach((loc) => {
    sitemapEntries.push({
      url: `${BASE_URL}/${loc}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
      alternates: buildAlternates(''),
    });
  });

  // 2. Discover & Submit Pages (Priority 0.8)
  locales.forEach((loc) => {
    sitemapEntries.push({
      url: `${BASE_URL}/${loc}/discover`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
      alternates: buildAlternates('/discover'),
    });
    sitemapEntries.push({
      url: `${BASE_URL}/${loc}/submit`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
      alternates: buildAlternates('/submit'),
    });
  });

  // 3. Label Pages (Priority 0.9)
  let labelSlugs = new Set<string>(STATIC_LABELS);
  try {
    const labelsSnap = await getDocs(collection(db, 'labels'));
    labelsSnap.forEach((doc) => {
      if (doc.id) labelSlugs.add(doc.id);
    });
  } catch (err) {
    console.warn('Sitemap: Failed to query labels from Firestore, using static list', err);
  }

  labelSlugs.forEach((slug) => {
    locales.forEach((loc) => {
      sitemapEntries.push({
        url: `${BASE_URL}/${loc}/labels/${slug}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.9,
        alternates: buildAlternates(`/labels/${slug}`),
      });
    });
  });

  // 4. Artist Pages (Priority 0.9)
  let artistSlugs = new Set<string>(LABEL_ROSTER.map((a) => a.slug));
  try {
    const artistsSnap = await getDocs(collection(db, 'artists'));
    artistsSnap.forEach((doc) => {
      const data = doc.data();
      const slug = data.slug || doc.id;
      if (slug) artistSlugs.add(slug);
    });
  } catch (err) {
    console.warn('Sitemap: Failed to query artists from Firestore, using static roster', err);
  }

  artistSlugs.forEach((slug) => {
    locales.forEach((loc) => {
      sitemapEntries.push({
        url: `${BASE_URL}/${loc}/artists/${slug}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.9,
        alternates: buildAlternates(`/artists/${slug}`),
      });
    });
  });

  // 5. Discover Articles (Priority 0.7)
  try {
    const articlesSnap = await getDocs(collection(db, 'discovery_articles'));
    articlesSnap.forEach((doc) => {
      const data = doc.data();
      if (data.status === 'Published') {
        const id = doc.id;
        const modified = data.updatedAt ? new Date(data.updatedAt) : now;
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
