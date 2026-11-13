import { NextResponse } from 'next/server';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { LABEL_ROSTER } from '@/lib/artists';

export const dynamic = 'force-dynamic';

export async function GET() {
  let markdown = `# Hypersound Music\n\n`;
  markdown += `> A forward-thinking music collective. Many artists. One vision. Where Sound Becomes Identity.\n\n`;
  markdown += `Hypersound Music is an independent music organization and record label collective housing vocalists, producers, and composers across six specialized divisions.\n\n`;

  try {
    const labelsSnap = await getDocs(collection(db, 'labels'));
    markdown += `## Our Record Labels & Divisions\n\n`;
    if (!labelsSnap.empty) {
      labelsSnap.docs.forEach((docSnap) => {
        const data = docSnap.data();
        markdown += `### ${data.name}\n`;
        if (data.description) markdown += `${String(data.description).replace(/<[^>]*>?/gm, '')}\n`;
        markdown += `- **Division URL:** https://hypersound.space/en/labels/${docSnap.id}\n\n`;
      });
    } else {
      markdown += `- [ASAP LABEL](https://hypersound.space/en/labels/asap-label)\n`;
      markdown += `- [DRXAMCORE LAB](https://hypersound.space/en/labels/drxamcore-lab)\n`;
      markdown += `- [M3AN division](https://hypersound.space/en/labels/m3an-division)\n`;
      markdown += `- [UN:SEEN RECORDS](https://hypersound.space/en/labels/unseen-records)\n`;
      markdown += `- [Kagi Division](https://hypersound.space/en/labels/kagi-division)\n`;
      markdown += `- [HypeSound CN Labels](https://hypersound.space/en/labels/hypersound-cn-labels)\n\n`;
    }

    const dbArtistsSnap = await getDocs(collection(db, 'artists'));
    const dbArtists = dbArtistsSnap.docs.map((d) => ({ slug: d.id, ...d.data() }));

    const allArtists = [...LABEL_ROSTER];
    dbArtists.forEach((dba: any) => {
      const idx = allArtists.findIndex((a) => a.slug === dba.slug);
      if (idx !== -1) {
        allArtists[idx] = { ...allArtists[idx], ...dba };
      } else {
        allArtists.push(dba as any);
      }
    });

    markdown += `## Roster & Artists\n\n`;
    markdown += `- **Full Roster Directory:** https://hypersound.space/en/artists\n\n`;
    allArtists.forEach((artist) => {
      markdown += `### ${artist.name}\n`;
      if (artist.label) markdown += `- **Label:** ${artist.label}\n`;
      if (artist.style) markdown += `- **Genres/Style:** ${artist.style}\n`;
      if (artist.bio || artist.description) {
        const cleanBio = (artist.bio || artist.description).replace(/<[^>]*>?/gm, '');
        markdown += `- **Bio:** ${cleanBio}\n`;
      }
      markdown += `- **Profile URL:** https://hypersound.space/en/artists/${artist.slug}\n\n`;
    });

    markdown += `## Official Links\n\n`;
    markdown += `- **Website:** https://hypersound.space/en\n`;
    markdown += `- **Artists Roster:** https://hypersound.space/en/artists\n`;
    markdown += `- **Discover Hub:** https://hypersound.space/en/discover\n`;

    return new NextResponse(markdown, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200',
      },
    });
  } catch (error) {
    console.error('Failed to generate llms.txt:', error);
    return new NextResponse('# Hypersound Music\n\nAn independent music organization and record label collective.', {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}
