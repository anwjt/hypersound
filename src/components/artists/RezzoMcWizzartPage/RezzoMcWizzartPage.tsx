import Link from 'next/link'
import { getLabelSlug } from '@/lib/artists'
import Image from 'next/image'
import { getPrimaryListenUrl, getLatestReleaseYear } from '@/lib/artist-helpers'
import ArtistTopNav from '@/components/artists/ArtistExperience/ArtistTopNav'
import ArtistStudioBar from '@/components/artists/ArtistExperience/ArtistStudioBar'
import ArtistDiscography from '@/components/artists/ArtistExperience/ArtistDiscography'
import ArtistSeoBio from '@/components/artists/ArtistSeoBio'
import PlatformLinks from '@/components/PlatformLinks/PlatformLinks'
import RelatedArtists from '@/components/RelatedArtists/RelatedArtists'
import styles from './rezzomcwizzart.module.css'

interface Artist {
  id: string; slug: string; name: string; fullName: string
  label: string; description: string; bio?: string | null
  image?: string | null; style: string
  translations?: any
  platformLinks?: any[]
}
interface Release {
  id: string; title: string; type: string; category?: string
  description?: string | null; releaseDate?: Date | null
  coverArt?: string | null; videoId?: string | null
  playlistId?: string | null; browseId?: string | null
}

export default function RezzoMcWizzartPage({ artist, releases, dict, lang = 'en' }: { artist: Artist; releases: Release[]; dict?: any; lang?: string }) {
  const styleTags = artist.style.split('/').map(s => s.trim())

  return (
    <div className={styles.page}>
      <div className={styles.scanlines} />
      <div className={styles.noise} />
      <div className={styles.vhsStripe} />

      <ArtistTopNav lang={lang} artistName={artist.name} label={artist.label} themeMode="dark" />

      <main className={styles.main}>
        <div className={styles.hero}>
          <p className={styles.heroTag}>// Underground · {artist.style}</p>
          <h1 className={styles.artistName}>{artist.name}</h1>
          <Link href={`/${lang}/labels/${getLabelSlug(artist.label)}`} className={styles.labelBadge} style={{textDecoration: "none"}}>{artist.label}</Link>
          <div className={styles.styleTags}>
            {styleTags.map((tag) => (
              <span key={tag} className={styles.styleTag}>{tag}</span>
            ))}
          </div>
          <ArtistSeoBio artist={artist as any} lang={lang} />
          <PlatformLinks links={artist.platformLinks} />
        </div>

        <div className={styles.divider} />

        <ArtistStudioBar
          artistName={artist.name}
          style={artist.style}
          label={artist.label}
          releaseCount={releases.length}
          latestYear={getLatestReleaseYear(releases)}
          primaryListenUrl={getPrimaryListenUrl(artist.platformLinks, releases)}
          themeMode="dark"
          accentColor="#FF3366"
        />

        <section className={styles.releasesSection}>
          <ArtistDiscography
            releases={releases as any}
            themeMode="dark"
            accentColor="#FF3366"
            heading="RELEASES"
            emptyLabel="// NO RELEASES FOUND"
          />
        </section>

        {/* Related Artists (Internal Linking) */}
        <RelatedArtists currentSlug={artist.slug} currentLabel={artist.label} lang={lang} />
      </main>
    </div>
  )
}
