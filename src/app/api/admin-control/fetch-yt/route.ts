import { NextResponse } from 'next/server';
import { fetchYTMusicArtistLive, fetchYTMusicReleaseLive } from '@/lib/ytmusic';
import { verifyAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';

export async function POST(req: Request) {
  try {
    // Require valid authenticated admin Firebase ID token
    const { authorized } = await verifyAdminRequest(req);
    if (!authorized) {
      return NextResponse.json({ error: 'Unauthorized. Admin authentication required.' }, { status: 401 });
    }

    if (process.env.NODE_ENV === 'production' && !isSameOriginRequest(req)) {
      return NextResponse.json({ error: 'Forbidden. Cross-origin requests not allowed.' }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const query = body?.query;
    if (!query || typeof query !== 'string' || query.trim().length === 0 || query.length > 500) {
      return NextResponse.json({ error: 'Valid query (max 500 characters) is required' }, { status: 400 });
    }

    let extractedId = query.trim();

    const channelMatch = extractedId.match(/channel\/(UC[\w-]+)/);
    if (channelMatch) {
      extractedId = channelMatch[1];
    } else {
      const playlistMatch = extractedId.match(/list=(PL[\w-]+|OL[\w-]+|VL[\w-]+)/);
      if (playlistMatch) {
        extractedId = playlistMatch[1];
      } else {
        const handleMatch = extractedId.match(/@([\w.-]+)/);
        if (handleMatch) {
          extractedId = `@${handleMatch[1]}`;
        }
      }
    }

    const data = await fetchYTMusicArtistLive('_custom', extractedId);
    if (!data) {
      return NextResponse.json({ error: 'Artist not found on YouTube Music' }, { status: 404 });
    }

    if (data.albums && data.albums.results) {
      const enrichedAlbums = await Promise.all(
        data.albums.results.map(async (album: any, idx: number) => {
          if (idx >= 12 || !album.browseId) return album;
          try {
            const releaseInfo = await fetchYTMusicReleaseLive(album.browseId, 'album');
            const count = releaseInfo?.tracks?.length || 0;
            let enrichedCategory = 'Album';
            if (count === 1) enrichedCategory = 'Single';
            else if (count > 1 && count <= 6) enrichedCategory = 'EP';
            return { ...album, enrichedCategory, type: enrichedCategory, category: enrichedCategory };
          } catch {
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
