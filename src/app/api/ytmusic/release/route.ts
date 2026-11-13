import { NextResponse } from 'next/server';
import { fetchYTMusicRelease } from '@/lib/ytmusic';

const VALID_YT_ID = /^[A-Za-z0-9_-]{5,64}$/;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const type = searchParams.get('type');

  if (!id || !VALID_YT_ID.test(id) || (type !== 'song' && type !== 'album')) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
  }

  const data = await fetchYTMusicRelease(id, type);

  if (!data) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 502 });
  }

  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=1800',
    },
  });
}
