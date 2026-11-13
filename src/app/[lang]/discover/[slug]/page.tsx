import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Play, Disc3, ChevronLeft, ArrowRight, ChevronRight } from 'lucide-react'
import { LABEL_ROSTER } from '@/lib/artists'
import { fetchYTMusicArtist } from '@/lib/ytmusic'
import { notFound } from 'next/navigation'
import { queueDiscoverySlug } from '@/lib/pseo-queue'
import {
  getCachedArticle,
  getCachedPublishedArticles,
  getCachedAllArtists,
  getCachedAllLabels,
} from '@/lib/fetchers'
import { generateAvatar } from '@/lib/utils'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import ShareButtons from '@/components/ShareButtons/ShareButtons'
import { autoLinkContent } from '@/lib/autoLinker'
import { sanitizeHtml } from '@/lib/sanitize'
import { SITE_URL, SITE_NAME, OG_LOCALE_MAP, buildLanguageAlternates, safeJsonLdStringify } from '@/lib/seo'
import styles from './discover.module.css'

export const revalidate = 300

type PageProps = { params: Promise<{ slug: string, lang: string }> }

function parseSlug(slug: string) {
  return slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, lang } = await params
  const keywords = parseSlug(slug).join(' ')
  const customArticle = await getCachedArticle(slug);

  const translation = customArticle?.translations?.[lang] || customArticle?.translations?.['en'] || {};
  const title = translation.title || customArticle?.title || `${keywords} | Discover`;
  const rawDescription =
    translation.description ||
    customArticle?.description ||
    `Explore ${keywords.toLowerCase()} on ${SITE_NAME}. Discover independent tracks, artist bios, and genre releases.`;
  const description = String(rawDescription).replace(/<[^>]*>?/gm, '').substring(0, 158).trim();

  return {
    title,
    description,
    alternates: buildLanguageAlternates(`/discover/${slug}`, lang),
    // Prevent Google Scaled Content Abuse on thin auto-generated fallback pages without editorial articles
    robots: customArticle
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: `${SITE_URL}/${lang}/discover/${slug}`,
      siteName: SITE_NAME,
      locale: OG_LOCALE_MAP[lang] || 'en_US',
      type: customArticle ? 'article' : 'website',
    },
  }
}

export default async function DiscoverPage({ params }: PageProps) {
  const { slug, lang } = await params
  const keywords = parseSlug(slug)
  const queryWords = keywords.map(k => k.toLowerCase())
  
  // Fetch custom article and suggested articles via cached fetchers
  let customArticle: any = null;
  let suggestedArticles: any[] = [];
  
  try {
    const allArticles = await getCachedPublishedArticles();
    const currentArticle = allArticles.find((a: any) => a.id === slug);
    if (currentArticle) {
      customArticle = currentArticle;
    }
    const otherArticles = allArticles.filter((a: any) => a.id !== slug);
    suggestedArticles = otherArticles.slice(0, 3);
  } catch (err) {
    console.error("Error fetching discover articles:", err);
  }

  // Extract multilingual content
  let displayTitle = '';
  let displayContent = '';
  
  if (customArticle) {
    const fallbackLang = 'en';
    const translation = customArticle.translations?.[lang] || customArticle.translations?.[fallbackLang] || {};
    
    // Support both new `translations` schema and old flat schema
    displayTitle = translation.title || customArticle.title || `Discover: ${keywords.join(' ')}`;
    displayContent = translation.content || customArticle.content || '';
  }

  // Find matching artists based on style, label, name, or description
  const matchingArtists = LABEL_ROSTER.filter(artist => {
    const searchableText = `${artist.style} ${artist.label} ${artist.name} ${artist.description}`.toLowerCase()
    return queryWords.some(word => searchableText.includes(word))
  })
  
  let artistsToFetch = matchingArtists;
  let isFallback = false;
  
  // If no matching artists, but it's a custom article, show random suggestions instead of 404
  if (artistsToFetch.length === 0) {
    if (!customArticle) {
      notFound()
    } else {
      isFallback = true;
      const shuffled = [...LABEL_ROSTER].sort(() => 0.5 - Math.random());
      artistsToFetch = shuffled.slice(0, 3);
    }
  }
  
  // Valid keyword found! Queue it for the dynamic sitemap asynchronously
  queueDiscoverySlug(slug).catch(console.error)
  
  // Fetch tracks & auto-link dictionaries in parallel
  const allTracks: any[] = []
  const [artistResults, allDbArtists, allDbLabels] = await Promise.all([
    Promise.all(
      artistsToFetch.map(async (artist) => {
        const ytArtist = await fetchYTMusicArtist(artist.slug, artist.name);
        let imageUrl: string | undefined | null = artist.image;

        if (ytArtist) {
          if (!imageUrl && ytArtist.thumbnails?.length) {
            imageUrl = ytArtist.thumbnails[ytArtist.thumbnails.length - 1].url;
          }

          const songsOrSingles = ytArtist.songs?.results || (ytArtist as any).singles?.results || [];
          const mappedTracks = songsOrSingles.map((track: any) => ({
            id: track.videoId || track.browseId || track.title,
            title: track.title,
            artistName: artist.name,
            artistSlug: artist.slug,
            type: track.album?.name || track.type || 'Single',
            coverArt: track.thumbnails?.length ? track.thumbnails[track.thumbnails.length - 1].url : null,
          }));
          allTracks.push(...mappedTracks);
        }

        return {
          ...artist,
          image: imageUrl || generateAvatar(artist.name),
        };
      })
    ),
    getCachedAllArtists(),
    getCachedAllLabels(),
  ]);
  const enrichedArtists = artistResults;

  // Generate Auto-Links Dictionary
  const autoLinksDict: Record<string, string> = {};
  allDbArtists.forEach((data: any) => {
    if (data.name) autoLinksDict[data.name] = `/${lang}/artists/${data.slug}`;
  });
  LABEL_ROSTER.forEach(artist => {
    autoLinksDict[artist.name] = `/${lang}/artists/${artist.slug}`;
  });
  allDbLabels.forEach((data: any) => {
    if (data.name) autoLinksDict[data.name] = `/${lang}/labels/${data.slug}`;
  });
  
  // Apply Auto-Linker and Sanitize for XSS defense
  const rawLinkedContent = autoLinkContent(displayContent, autoLinksDict);
  const linkedContent = sanitizeHtml(rawLinkedContent);
  
  // Deduplicate and limit to 12 tracks
  const uniqueTracks = Array.from(new Map(allTracks.map(t => [t.id, t])).values()).slice(0, 12)

  // Generate JSON-LD for Article
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: customArticle ? displayTitle : `Discover: ${keywords.join(' ')}`,
    image: customArticle?.coverImage || `https://hypersound.space/hypersound-wh-logo.png`,
    datePublished: customArticle?.createdAt || new Date().toISOString(),
    dateModified: customArticle?.updatedAt || new Date().toISOString(),
    author: [{
        '@type': 'Organization',
        name: 'Hypersound Music',
        url: 'https://hypersound.space'
    }]
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <header className={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link href={`/${lang}`} className={styles.backLink}>
            <ChevronLeft size={20} />
            <span>Back to Home</span>
          </Link>
          <div className={styles.brand}>
            <Disc3 size={18} />
            <span>Hypersound Space</span>
          </div>
        </div>
        <LanguageSwitcher />
      </header>

      <main className={styles.main}>
        <div className={styles.contentLayout}>
          <div className={styles.hero} style={{ margin: 0 }}>
            <div className={styles.heroMeta}>
              <Link href={`/${lang}/discover`} className={styles.tag} style={{ textDecoration: 'none', transition: 'color 0.2s', cursor: 'pointer' }}>
                DISCOVER
              </Link>
              <ChevronRight size={12} color="var(--text-subtle)" />
              <span className={styles.tag} style={{ color: 'var(--text-secondary)' }}>
                {customArticle?.category?.toUpperCase() || 'TOPIC'}
              </span>
              <ChevronRight size={12} color="var(--text-subtle)" />
              <span className={styles.tag} style={{ color: 'var(--text)' }}>
                {customArticle ? displayTitle.toUpperCase() : keywords.join(' ').toUpperCase()}
              </span>
            </div>
            <h1 className={styles.title}>
              {customArticle ? displayTitle : `Discover: ${keywords.join(' ')}`}
            </h1>
            
            {customArticle ? (
            <div className="seo-topic-hub-intro" style={{ marginTop: '1.5rem', marginBottom: '2rem' }}>
              <div 
                className="tiptap-content prose prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: linkedContent }}
              />
            </div>
          ) : (
            <div className="seo-topic-hub-intro" style={{ marginTop: '1.5rem', marginBottom: '2rem' }}>
              <p style={{ fontSize: '1.125rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
                Are you looking for the best <strong>{keywords.join(' ')}</strong> tracks and artists? You are in the right place. 
                HyperSound Space is home to top-tier producers and creators shaping the sound of {keywords.join(' ').toLowerCase()}. 
                Listen to the latest releases, discover fresh instrumentals, and immerse yourself in the definitive collection of {keywords.join(' ')} music from our roster.
              </p>
            </div>
          )}

          {suggestedArticles.length > 0 && (
            <div style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
                Related Articles
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
                {suggestedArticles.map((article) => {
                  const fallbackLang = 'en';
                  const t = article.translations?.[lang] || article.translations?.[fallbackLang] || {};
                  const title = t.title || article.title || article.id;
                  const desc = t.description || article.description || '';
                  
                  return (
                    <Link key={article.id} href={`/${lang}/discover/${article.id}`} className={styles.topicCard} style={{ padding: '1.5rem' }}>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--text)' }}>{title}</h3>
                      {desc && (
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {desc}
                        </p>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
          </div>

          <div className={styles.sidebar}>
            <ShareButtons title={customArticle ? displayTitle : `Discover: ${keywords.join(' ')}`} />

            {enrichedArtists.length > 0 && (
              <div>
                <h2 style={{ fontSize: '0.85rem', letterSpacing: '0.1em', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                  {isFallback ? 'Suggested Artists' : 'Related Artists'}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {enrichedArtists.map(artist => (
                    <Link key={artist.slug} href={`/${lang}/artists/${artist.slug}`} className={styles.compactTrackCard}>
                      <div style={{ position: 'relative', width: '48px', height: '48px', flexShrink: 0, borderRadius: '50%', overflow: 'hidden', border: '1px solid var(--border)' }}>
                        <Image src={artist.image!} alt={artist.name} fill style={{ objectFit: 'cover' }} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <span style={{ fontWeight: '600', fontSize: '0.95rem', color: 'var(--text)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{artist.name}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{artist.label || 'Artist'}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 style={{ fontSize: '0.85rem', letterSpacing: '0.1em', fontWeight: 'bold', marginBottom: '1.5rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                {isFallback ? 'Suggested Tracks' : 'Related Tracks'}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {uniqueTracks.map((track) => (
                  <Link href={`/${lang}/artists/${track.artistSlug}`} key={track.id} className={styles.compactTrackCard}>
                    <div style={{ position: 'relative', width: '56px', height: '56px', flexShrink: 0, borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                      {track.coverArt ? (
                        <Image src={track.coverArt} alt={track.title} fill style={{ objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', backgroundColor: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Disc3 size={24} color="var(--text-subtle)" />
                        </div>
                      )}
                      <div className={styles.trackHoverOverlay}>
                        <Play fill="currentColor" size={20} color="#fff" />
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                      <span style={{ fontWeight: '600', fontSize: '0.95rem', color: 'var(--text)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{track.title}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{track.artistName} • {track.type}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>
  )
}
