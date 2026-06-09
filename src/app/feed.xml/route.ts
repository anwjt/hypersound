import { NextResponse } from 'next/server';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const baseUrl = 'https://hypersound.space';
  
  let xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
<channel>
  <title>Hypersound Music Discoveries</title>
  <link>${baseUrl}</link>
  <description>The latest news, artists, and music discoveries from Hypersound Music.</description>
  <language>en-us</language>
  <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />
`;

  try {
    // Note: If you don't have a composite index for orderBy + where, doing it in memory is safer for simple feeds
    const articlesSnap = await getDocs(collection(db, 'discovery_articles'));
    
    const allArticles = articlesSnap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter((a: any) => a.status === 'Published')
      // Sort by creation date or updated date descending
      .sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || a.updatedAt || 0).getTime();
        const dateB = new Date(b.createdAt || b.updatedAt || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 20); // Get latest 20

    allArticles.forEach((article: any) => {
      const pubDate = new Date(article.createdAt || article.updatedAt || Date.now()).toUTCString();
      const cleanDesc = article.description ? article.description.replace(/<[^>]*>?/gm, '') : `Read about ${article.title}`;
      
      xml += `
  <item>
    <title><![CDATA[${article.title}]]></title>
    <link>${baseUrl}/en/discover/${article.id}?utm_source=rss_feed&amp;utm_medium=rss</link>
    <guid>${baseUrl}/en/discover/${article.id}?utm_source=rss_feed&amp;utm_medium=rss</guid>
    <pubDate>${pubDate}</pubDate>
    <description><![CDATA[${cleanDesc}]]></description>
    ${article.coverImage ? `<media:content url="${article.coverImage}" medium="image" />` : ''}
  </item>`;
    });

  } catch (error) {
    console.error('Failed to generate RSS feed:', error);
  }

  xml += `
</channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=1800',
    },
  });
}
