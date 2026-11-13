import { LABEL_ROSTER } from '@/lib/artists';
import { getCachedAllArtists, getCachedArtistOrder } from '@/lib/fetchers';
import { fetchYTMusicArtist, isYTImageValid } from '@/lib/ytmusic';
import { generateAvatar } from '@/lib/utils';

export interface ResolvedRosterArtist {
  slug: string;
  name: string;
  fullName?: string;
  label: string;
  style: string;
  description?: string;
  bio?: string | null;
  image: string;
  ytChannelId?: string;
  platformLinks?: { platform: string; url: string }[];
  translations?: Record<string, { bio?: string }>;
  sameAs?: string[];
  wikidataUrl?: string;
  musicBrainzId?: string;
  bookingEmail?: string;
  epkBioShort?: string;
  pressPhotos?: string[];
  manualReleases?: any[];
  hiddenReleases?: string[];
}

export async function getMergedOrderedRoster(): Promise<ResolvedRosterArtist[]> {
  let artists: any[] = LABEL_ROSTER.map((a) => ({
    ...a,
    image: a.image as string | null,
    ytChannelId: undefined as string | undefined,
  }));

  try {
    const [dbArtists, customOrder] = await Promise.all([
      getCachedAllArtists(),
      getCachedArtistOrder(),
    ]);

    if (dbArtists && dbArtists.length > 0) {
      const mergedArtists = artists.map((rosterArtist) => {
        const rSlug = rosterArtist.slug.toLowerCase().trim();
        const dbMatch = dbArtists.find((dbA: any) => {
          const aSlug = (dbA.slug || dbA.id || '').toLowerCase().trim();
          return aSlug === rSlug;
        });

        if (dbMatch) {
          return {
            ...rosterArtist,
            ...dbMatch,
            slug: rosterArtist.slug,
            name: dbMatch.name || rosterArtist.name,
            label: dbMatch.label || rosterArtist.label,
            style: dbMatch.style || rosterArtist.style,
            image: dbMatch.image || rosterArtist.image,
          };
        }
        return rosterArtist;
      });

      dbArtists.forEach((dbA: any) => {
        const aSlug = (dbA.slug || dbA.id || '').toLowerCase().trim();
        const alreadyIncluded = mergedArtists.some(
          (m) => m.slug.toLowerCase().trim() === aSlug
        );
        if (!alreadyIncluded && aSlug) {
          mergedArtists.push({
            slug: dbA.slug || dbA.id,
            name: dbA.name || 'Unnamed Artist',
            label: dbA.label || 'Hypersound Music',
            style: dbA.style || 'Pop',
            image: dbA.image || null,
            ytChannelId: dbA.ytChannelId || undefined,
            ...dbA,
          });
        }
      });

      artists = mergedArtists;
    }

    if (customOrder && customOrder.length > 0) {
      const orderLower = customOrder.map((s) => s.toLowerCase().trim());
      artists.sort((a, b) => {
        const indexA = orderLower.indexOf(a.slug.toLowerCase().trim());
        const indexB = orderLower.indexOf(b.slug.toLowerCase().trim());
        if (indexA === -1 && indexB === -1) return 0;
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      });
    }
  } catch (err) {
    console.warn('getMergedOrderedRoster fallback to static roster:', err);
  }

  const imageResults = await Promise.allSettled(
    artists.map(async (artist) => {
      const hasExternalImage =
        typeof artist.image === 'string' &&
        (artist.image.startsWith('http://') || artist.image.startsWith('https://'));
      if (hasExternalImage) {
        return { ...artist, image: artist.image as string };
      }

      try {
        const query = artist.ytChannelId || artist.name;
        const ytArtist = artist.ytChannelId
          ? await fetchYTMusicArtist('_custom', query)
          : await fetchYTMusicArtist(artist.slug, query);

        const bestImage = ytArtist?.thumbnails?.length
          ? ytArtist.thumbnails[ytArtist.thumbnails.length - 1].url
          : null;

        if (isYTImageValid(bestImage)) {
          return { ...artist, image: bestImage! };
        }
      } catch {
        // ignore and fallback to avatar
      }

      return { ...artist, image: generateAvatar(artist.name) };
    })
  );

  return imageResults.map((result, idx) => {
    if (result.status === 'fulfilled') return result.value;
    return {
      ...artists[idx],
      image: artists[idx].image || generateAvatar(artists[idx].name),
    };
  });
}

export function getPrimaryListenUrl(
  platformLinks?: { platform: string; url: string }[],
  releases?: { url?: string | null; videoId?: string | null; browseId?: string | null; id?: string }[]
): string | null {
  const activePlatform = platformLinks?.find((l) => l.url && l.url.trim().startsWith('http'));
  if (activePlatform) return activePlatform.url;

  const firstRelease = releases?.[0];
  if (!firstRelease) return null;
  if (firstRelease.url) return firstRelease.url;
  if (firstRelease.videoId) return `https://music.youtube.com/watch?v=${firstRelease.videoId}`;
  if (firstRelease.browseId?.startsWith('MPREb_')) {
    return `https://music.youtube.com/browse/${firstRelease.browseId}`;
  }
  return null;
}

export function getLatestReleaseYear(
  releases?: { releaseDate?: Date | string | null }[]
): number | null {
  if (!releases || releases.length === 0) return null;
  let latest: number | null = null;
  for (const r of releases) {
    if (!r.releaseDate) continue;
    const d = r.releaseDate instanceof Date ? r.releaseDate : new Date(r.releaseDate);
    if (Number.isNaN(d.getTime())) continue;
    const year = d.getFullYear();
    if (latest === null || year > latest) latest = year;
  }
  return latest;
}
