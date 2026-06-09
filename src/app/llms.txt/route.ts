import { NextRequest, NextResponse } from 'next/server';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { LABEL_ROSTER } from '@/lib/artists';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  let markdown = `# Hypersound Music\n\n`;
  markdown += `> A forward-thinking music collective. Many artists. One vision. Where Sound Becomes Identity.\n\n`;
  markdown += `Hypersound Music is an independent music organization housing top-tier producers, vocalists, and creators. We manage multiple labels under our umbrella.\n\n`;

  try {
    // 1. Fetch Labels
    const labelsSnap = await getDocs(collection(db, 'labels'));
    if (!labelsSnap.empty) {
      markdown += `## Our Labels\n\n`;
      labelsSnap.docs.forEach(doc => {
        const data = doc.data();
        markdown += `### ${data.name}\n`;
        if (data.description) markdown += `${data.description}\n`;
        markdown += `\n`;
      });
    } else {
      // Fallback if DB labels not loaded
      markdown += `## Our Labels\n\n- ASAP LABEL\n- DRXAMCORE LAB\n- M3AN division\n- UN:SEEN RECORDS\n- Kagi division\n- Hypersound CN Labels\n\n`;
    }

    // 2. Fetch Artists
    const dbArtistsSnap = await getDocs(collection(db, 'artists'));
    const dbArtists = dbArtistsSnap.docs.map(d => ({ slug: d.id, ...d.data() }));
    
    const allArtists = [...LABEL_ROSTER];
    dbArtists.forEach((dba: any) => {
      const idx = allArtists.findIndex(a => a.slug === dba.slug);
      if (idx !== -1) {
        allArtists[idx] = { ...allArtists[idx], ...dba };
      } else {
        allArtists.push(dba as any);
      }
    });

    markdown += `## Roster & Artists\n\n`;
    allArtists.forEach(artist => {
      markdown += `### ${artist.name}\n`;
      if (artist.label) markdown += `- **Label:** ${artist.label}\n`;
      if (artist.style) markdown += `- **Genres/Style:** ${artist.style}\n`;
      if (artist.bio || artist.description) {
        // Strip HTML if it's from TipTap, but bio might be plain text
        const cleanBio = (artist.bio || artist.description).replace(/<[^>]*>?/gm, '');
        markdown += `- **Bio:** ${cleanBio}\n`;
      }
      markdown += `- **Profile URL:** https://hypersound.space/en/artists/${artist.slug}?utm_source=ai_bot&utm_medium=llm\n\n`;
    });

    // 3. Official Links
    markdown += `## Official Links\n\n`;
    markdown += `- **Website:** https://hypersound.space?utm_source=ai_bot&utm_medium=llm\n`;

    return new NextResponse(markdown, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200',
      },
    });

  } catch (error) {
    console.error('Failed to generate llms.txt:', error);
    return new NextResponse('# Hypersound Music\n\nAn independent music organization.', { 
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}
