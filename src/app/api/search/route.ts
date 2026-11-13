import { NextRequest, NextResponse } from 'next/server';
import { LABEL_ROSTER } from '@/lib/artists';
import {
  getCachedAllArtists,
  getCachedAllLabels,
  getCachedPublishedArticles,
} from '@/lib/fetchers';

function fuzzyMatch(query: string, text: string) {
  if (!text) return false;
  const qWords = query.toLowerCase().trim().split(/\s+/);
  const target = text.toLowerCase();
  return qWords.every((word) => target.includes(word));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawQuery = searchParams.get('q')?.trim() || '';

  if (rawQuery.length < 2 || rawQuery.length > 100) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results: any[] = [];

    const dbArtists = await getCachedAllArtists();

    const allArtists = [...LABEL_ROSTER];
    dbArtists.forEach((dba: any) => {
      const idx = allArtists.findIndex((a) => a.slug === dba.slug);
      if (idx !== -1) {
        allArtists[idx] = { ...allArtists[idx], ...dba };
      } else {
        allArtists.push(dba as any);
      }
    });

    allArtists.forEach((artist) => {
      const searchableText = `${artist.name} ${artist.label} ${artist.style || ''} ${artist.bio || ''} ${artist.description || ''}`;
      if (fuzzyMatch(rawQuery, searchableText)) {
        results.push({
          type: 'artist',
          title: artist.name,
          subtitle: artist.label || 'Artist',
          image: artist.image,
          url: `/artists/${artist.slug}`,
        });
      }
    });

    const dbLabels = await getCachedAllLabels();
    dbLabels.forEach((data: any) => {
      const searchableText = `${data.name} ${data.description || ''}`;
      if (fuzzyMatch(rawQuery, searchableText)) {
        results.push({
          type: 'label',
          title: data.name,
          subtitle: 'Label',
          image: data.logoUrl,
          url: `/labels/${data.id || data.slug}`,
        });
      }
    });

    const publishedArticles = await getCachedPublishedArticles();
    publishedArticles.forEach((data: any) => {
      const searchableText = `${data.title} ${data.category || ''} ${data.content || ''}`;
      if (fuzzyMatch(rawQuery, searchableText)) {
        results.push({
          type: 'article',
          title: data.title,
          subtitle: data.category || 'Discover',
          image: data.coverImage,
          url: `/discover/${data.id || data.slug}`,
        });
      }
    });

    return NextResponse.json(
      { results: results.slice(0, 20) },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    );
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json({ error: 'Failed to search' }, { status: 500 });
  }
}
