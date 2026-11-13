import { NextResponse } from 'next/server';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export const dynamic = 'force-dynamic';

function escapeXmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function GET() {
  const baseUrl = 'https://hypersound.space';

  let xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
<channel>
  <title>Hypersound Music Discoveries</title>
  <link>${baseUrl}</link>
  <description>The latest news, artists, label divisions, and music discoveries from Hypersound Music.</description>
  <language>en-us</language>
  <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />
`;

  try {
    const articlesSnap = await getDocs(collection(db, 'discovery_articles'));

    const allArticles = articlesSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((a: any) => a.status === 'Published')
      .sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || a.updatedAt || 0).getTime();
        const dateB = new Date(b.createdAt || b.updatedAt || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 20);

    allArticles.forEach((article: any) => {
      const parsedDate = new Date(article.createdAt || article.updatedAt || Date.now());
      const pubDate = Number.isNaN(parsedDate.getTime()) ? new Date().toUTCString() : parsedDate.toUTCString();
      const title = article.translations?.en?.title || article.title || article.id;
      const rawDesc = article.translations?.en?.description || article.description || `Read about ${title}`;
      const cleanDesc = String(rawDesc).replace(/<[^>]*>?/gm, '');
      const itemUrl = `${baseUrl}/en/discover/${encodeURIComponent(article.id)}`;

      xml += `
  <item>
    <title><![CDATA[${String(title).replace(/\]\]>/g, ']]&gt;')}]]></title>
    <link>${itemUrl}</link>
    <guid>${itemUrl}</guid>
    <pubDate>${pubDate}</pubDate>
    <description><![CDATA[${cleanDesc.replace(/\]\]>/g, ']]&gt;')}]]></description>
    ${article.coverImage ? `<media:content url="${escapeXmlAttr(String(article.coverImage))}" medium="image" />` : ''}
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
