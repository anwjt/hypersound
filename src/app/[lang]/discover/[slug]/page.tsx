import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Play, Disc3, ChevronLeft } from 'lucide-react'
import { LABEL_ROSTER } from '@/lib/artists'
import { fetchYTMusicArtist, isYTImageValid } from '@/lib/ytmusic'
import styles from './discover.module.css'

export const revalidate = 0

type PageProps = { params: Promise<{ slug: string }> }

function parseSlug(slug: string) {
  return slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const keywords = parseSlug(slug).join(' ')
  
  return {
    title: `${keywords} | HyperSound Space`,
    description: `Explore the best ${keywords.toLowerCase()} on HyperSound Space. Listen, download instrumentals, and discover fresh sounds from our top-tier artists.`,
  }
}

export default async function DiscoverPage({ params }: PageProps) {
  const { slug } = await params
  const keywords = parseSlug(slug)
  const queryWords = keywords.map(k => k.toLowerCase())
  
  // Find matching artists based on style, label, name, or description
  const matchingArtists = LABEL_ROSTER.filter(artist => {
    const searchableText = `${artist.style} ${artist.label} ${artist.name} ${artist.description}`.toLowerCase()
    return queryWords.some(word => searchableText.includes(word))
  })
  
  let fallbackMode = false
  let artistsToFetch = matchingArtists
  
  // Soft 404 avoidance: Fallback to "Trending" (nevermore, mochix)
  if (artistsToFetch.length === 0) {
    fallbackMode = true
    artistsToFetch = LABEL_ROSTER.filter(a => ['nevermore', 'mochix'].includes(a.slug))
  }
  
  // Fetch tracks for these artists
  const allTracks = []
  
  for (const artist of artistsToFetch) {
    const ytArtist = await fetchYTMusicArtist(artist.slug, artist.name)
    if (ytArtist) {
      const songsOrSingles = ytArtist.songs?.results || (ytArtist as any).singles?.results || []
      const mappedTracks = songsOrSingles.map((track: any) => ({
        id: track.videoId || track.browseId || track.title,
        title: track.title,
        artistName: artist.name,
        artistSlug: artist.slug,
        type: track.album?.name || track.type || 'Single',
        coverArt: track.thumbnails?.length ? track.thumbnails[track.thumbnails.length - 1].url : null,
      }))
      allTracks.push(...mappedTracks)
    }
  }
  
  // Deduplicate and limit to 12 tracks
  const uniqueTracks = Array.from(new Map(allTracks.map(t => [t.id, t])).values()).slice(0, 12)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.backLink}>
          <ChevronLeft size={20} />
          <span>Back to Home</span>
        </Link>
        <div className={styles.brand}>
          <Disc3 size={18} />
          <span>Hypersound Space</span>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.hero}>
          <div className={styles.heroMeta}>
            <span className={styles.tag}>DISCOVER</span>
            {fallbackMode && <span className={styles.badge}>TRENDING SOUNDS YOU MIGHT LIKE</span>}
          </div>
          <h1 className={styles.title}>
            {fallbackMode ? 'Trending Tracks' : `Discover: ${keywords.join(' ')}`}
          </h1>
          <p className={styles.description}>
            {fallbackMode 
              ? 'We couldn\\'t find exact matches for your search, but here are some of the most popular sounds shaping the future of music.' 
              : `Explore the best ${keywords.join(' ').toLowerCase()} on HyperSound Space. Listen and discover fresh sounds from our top-tier artists.`}
          </p>
        </div>

        <div className={styles.grid}>
          {uniqueTracks.map((track) => (
            <div key={track.id} className={styles.trackCard}>
              <div className={styles.imageWrapper}>
                {track.coverArt ? (
                  <Image src={track.coverArt} alt={track.title} fill className={styles.coverArt} />
                ) : (
                  <div className={styles.placeholder}>
                    <Disc3 size={48} className={styles.placeholderIcon} />
                  </div>
                )}
                <div className={styles.overlay}>
                  <button className={styles.playButton}>
                    <Play fill="currentColor" size={24} />
                  </button>
                </div>
              </div>
              <div className={styles.trackInfo}>
                <h3 className={styles.trackTitle}>{track.title}</h3>
                <Link href={`/artists/${track.artistSlug}`} className={styles.artistName}>
                  {track.artistName}
                </Link>
                <span className={styles.trackType}>{track.type}</span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
