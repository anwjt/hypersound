import { NextRequest, NextResponse } from 'next/server';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { LABEL_ROSTER } from '@/lib/artists';

// Basic fuzzy match: checks if all words in query appear in the target text (case insensitive)
function fuzzyMatch(query: string, text: string) {
  if (!text) return false;
  const qWords = query.toLowerCase().trim().split(/\s+/);
  const target = text.toLowerCase();
  return qWords.every(word => target.includes(word));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q');

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results: any[] = [];

    // 1. Search Artists (Local Roster + DB)
    const dbArtistsSnap = await getDocs(collection(db, 'artists'));
    const dbArtists = dbArtistsSnap.docs.map(d => ({ slug: d.id, ...d.data() }));
    
    // Merge DB and Local, giving DB priority
    const allArtists = [...LABEL_ROSTER];
    dbArtists.forEach((dba: any) => {
      const idx = allArtists.findIndex(a => a.slug === dba.slug);
      if (idx !== -1) {
        allArtists[idx] = { ...allArtists[idx], ...dba };
      } else {
        allArtists.push(dba as any);
      }
    });

    allArtists.forEach(artist => {
      const searchableText = `${artist.name} ${artist.label} ${artist.style || ''} ${artist.bio || ''} ${artist.description || ''}`;
      if (fuzzyMatch(query, searchableText)) {
        results.push({
          type: 'artist',
          title: artist.name,
          subtitle: artist.label || 'Artist',
          image: artist.image,
          url: `/artists/${artist.slug}`,
        });
      }
    });

    // 2. Search Labels
    const dbLabelsSnap = await getDocs(collection(db, 'labels'));
    dbLabelsSnap.docs.forEach(doc => {
      const data = doc.data();
      const searchableText = `${data.name} ${data.description || ''}`;
      if (fuzzyMatch(query, searchableText)) {
        results.push({
          type: 'label',
          title: data.name,
          subtitle: 'Label',
          image: data.logoUrl,
          url: `/labels/${doc.id}`,
        });
      }
    });

    // 3. Search Discover Articles
    const articlesSnap = await getDocs(collection(db, 'discovery_articles'));
    articlesSnap.docs.forEach(doc => {
      const data = doc.data();
      if (data.status !== 'Published') return;

      const searchableText = `${data.title} ${data.category || ''} ${data.content || ''}`;
      if (fuzzyMatch(query, searchableText)) {
        results.push({
          type: 'article',
          title: data.title,
          subtitle: data.category || 'Discover',
          image: data.coverImage,
          url: `/discover/${doc.id}`,
        });
      }
    });

    return NextResponse.json({ results });

  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json({ error: 'Failed to search' }, { status: 500 });
  }
}
