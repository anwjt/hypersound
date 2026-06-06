import { NextResponse } from 'next/server';
import { fetchYTMusicArtist } from '@/lib/ytmusic';

export async function POST(req: Request) {
  try {
    const { query } = await req.json();
    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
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

    return NextResponse.json({ data: { ...data, extractedId } });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch' }, { status: 500 });
  }
}
