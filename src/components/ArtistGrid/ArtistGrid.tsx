import ArtistCard from '@/components/ArtistCard/ArtistCard'
import { fetchYTMusicArtist, isYTImageValid } from '@/lib/ytmusic'
import { LABEL_ROSTER } from '@/lib/artists'
import { generateAvatar } from '@/lib/utils'
import { getCachedAllArtists, getCachedArtistOrder } from '@/lib/fetchers'

export default async function ArtistGrid() {
  // Base static roster default
  let artists = LABEL_ROSTER.map(a => ({
    slug: a.slug,
    name: a.name,
    label: a.label,
    style: a.style,
    image: a.image as string | null,
    ytChannelId: undefined as string | undefined
  }))

  try {
    // 1. Fetch cached artists from Firestore
    const dbArtists = await getCachedAllArtists();

    if (dbArtists && dbArtists.length > 0) {
      // Robust normalized slug matching
      const mergedArtists = artists.map(rosterArtist => {
        const rSlug = rosterArtist.slug.toLowerCase().trim();
        const dbMatch = dbArtists.find((dbA: any) => {
          const aSlug = (dbA.slug || dbA.id || '').toLowerCase().trim();
          return aSlug === rSlug;
        });

        if (dbMatch) {
          return {
            slug: rosterArtist.slug, // keep canonical roster slug
            name: dbMatch.name || rosterArtist.name,
            label: dbMatch.label || rosterArtist.label,
            style: dbMatch.style || rosterArtist.style,
            image: dbMatch.image || rosterArtist.image,
            ytChannelId: dbMatch.ytChannelId || undefined,
            ...dbMatch,
          };
        }
        return rosterArtist;
      });

      // Append new artists in DB that are not in the static roster
      dbArtists.forEach((dbA: any) => {
        const aSlug = (dbA.slug || dbA.id || '').toLowerCase().trim();
        const alreadyIncluded = mergedArtists.some(m => m.slug.toLowerCase().trim() === aSlug);
        if (!alreadyIncluded && aSlug) {
          mergedArtists.push({
            slug: dbA.slug || dbA.id,
            name: dbA.name || 'Unnamed Artist',
            label: dbA.label || 'Hypersound Labels',
            style: dbA.style || 'Pop',
            image: dbA.image || null,
            ytChannelId: dbA.ytChannelId || undefined,
            ...dbA
          });
        }
      });

      // 2. Fetch cached artist order
      const customOrder = await getCachedArtistOrder();
      if (customOrder && customOrder.length > 0) {
        const orderLower = customOrder.map(s => s.toLowerCase().trim());
        mergedArtists.sort((a, b) => {
          const indexA = orderLower.indexOf(a.slug.toLowerCase().trim());
          const indexB = orderLower.indexOf(b.slug.toLowerCase().trim());
          if (indexA === -1 && indexB === -1) return 0;
          if (indexA === -1) return 1;
          if (indexB === -1) return -1;
          return indexA - indexB;
        });
      }

      artists = mergedArtists;
    }
  } catch (err) {
    console.warn('ArtistGrid: Failed to merge DB artists, fallback to static roster:', err);
  }

  // 3. Resilient image resolution with Promise.allSettled
  const imageResults = await Promise.allSettled(
    artists.map(async (artist) => {
      // Skip if image is already a valid external URL
      const hasExternalImage = artist.image && (artist.image.startsWith('http://') || artist.image.startsWith('https://'));
      if (hasExternalImage) {
        return artist;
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
      } catch (ytErr) {
        console.warn(`Could not resolve YT image for ${artist.name}:`, ytErr);
      }

      return { ...artist, image: generateAvatar(artist.name) };
    })
  );

  const finalArtists = imageResults.map((result, idx) => {
    if (result.status === 'fulfilled') {
      return result.value;
    }
    return {
      ...artists[idx],
      image: artists[idx].image || generateAvatar(artists[idx].name)
    };
  });

  return (
    <>
      {finalArtists.map((artist) => (
        <ArtistCard
          key={artist.slug}
          slug={artist.slug}
          name={artist.name}
          label={artist.label}
          style={artist.style}
          image={artist.image}
          refParam="home_grid"
        />
      ))}
    </>
  );
}
