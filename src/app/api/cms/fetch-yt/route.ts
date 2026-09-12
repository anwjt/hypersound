import { NextResponse } from 'next/server';
import { fetchYTMusicArtist, fetchYTMusicRelease } from '@/lib/ytmusic';

export async function POST(req: Request) {
  try {
    // Security: verify origin / referer to mitigate CSRF and unauthorized cross-origin scraping
    const origin = req.headers.get('origin');
    const referer = req.headers.get('referer');
    const host = req.headers.get('host');

    if (process.env.NODE_ENV === 'production' && host) {
      const isAllowed = (origin && origin.includes(host)) || (referer && referer.includes(host));
      if (!isAllowed) {
        return NextResponse.json({ error: 'Forbidden. Cross-origin requests not allowed.' }, { status: 403 });
      }
    }

    const { query } = await req.json();
    if (!query || typeof query !== 'string' || query.trim().length === 0 || query.length > 500) {
      return NextResponse.json({ error: 'Valid query (max 500 characters) is required' }, { status: 400 });
    }

    // Extract ID if a URL is provided
    let extractedId = query.trim();
    
    // Check for channel URL: /channel/UCxxxxxx
    const channelMatch = extractedId.match(/channel\/(UC[\w-]+)/);
    if (channelMatch) {
      extractedId = channelMatch[1];
    } else {
      // Check for playlist URL: ?list=OLxxxx / PLxxxx / VLxxxx
      const playlistMatch = extractedId.match(/list=(PL[\w-]+|OL[\w-]+|VL[\w-]+)/);
      if (playlistMatch) {
        extractedId = playlistMatch[1];
      } else {
        // Handle @handle format: https://music.youtube.com/@m3an_asap
        const handleMatch = extractedId.match(/@([\w.-]+)/);
        if (handleMatch) {
          // Keep the @ handle as the search query so YouTube Music resolves it directly to the exact artist
          extractedId = `@${handleMatch[1]}`;
        } else if (extractedId.startsWith('UC') || extractedId.startsWith('OL') || extractedId.startsWith('PL') || extractedId.startsWith('VL')) {
          // It's already a bare ID, use as-is
        }
        // Otherwise it's a plain text search query - use as-is
      }
    }

    // We pass '_custom' as slug so it bypasses the mapping and uses the query directly
    const data = await fetchYTMusicArtist('_custom', extractedId);
    
    if (!data) {
      return NextResponse.json({ error: 'Artist not found on YouTube Music' }, { status: 404 });
    }

    // Enrich albums with track count to categorize correctly
    if (data.albums && data.albums.results) {
      const enrichedAlbums = await Promise.all(
        data.albums.results.map(async (album: any) => {
          if (!album.browseId) return album;
          try {
            const releaseInfo = await fetchYTMusicRelease(album.browseId, 'album');
            const count = releaseInfo?.tracks?.length || 0;
            let enrichedCategory = 'Album';
            if (count === 1) enrichedCategory = 'Single';
            else if (count > 1 && count <= 6) enrichedCategory = 'EP';
            return { ...album, enrichedCategory, type: enrichedCategory, category: enrichedCategory };
          } catch (e) {
            return album;
          }
        })
      );
      data.albums.results = enrichedAlbums;
    }

    return NextResponse.json({ data: { ...data, extractedId } });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch' }, { status: 500 });
  }
}
