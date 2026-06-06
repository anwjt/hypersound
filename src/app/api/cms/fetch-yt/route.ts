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
    
    // Check for channel URL
    const channelMatch = extractedId.match(/channel\/(UC[\w-]+)/);
    if (channelMatch) {
      extractedId = channelMatch[1];
    } else {
      // Check for playlist URL
      const playlistMatch = extractedId.match(/list=(PL[\w-]+|OL[\w-]+|VL[\w-]+)/);
      if (playlistMatch) {
        extractedId = playlistMatch[1];
      }
    }

    // We pass '_custom' as slug so it bypasses the mapping and uses the query directly
    const data = await fetchYTMusicArtist('_custom', extractedId);
    
    if (!data) {
      return NextResponse.json({ error: 'Artist not found on YouTube Music' }, { status: 404 });
    }

    return NextResponse.json({ data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch' }, { status: 500 });
  }
}
