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
import styles from './hanna.module.css'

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

export default function HannaPage({ artist, releases, dict, lang = 'en' }: { artist: Artist; releases: Release[]; dict?: any; lang?: string }) {
  return (
    <div className={styles.page}>
      {/* Nav */}
      <ArtistTopNav lang={lang} artistName={artist.name} label={artist.label} themeMode="light" />

      <main className={styles.main}>
        {/* Hero */}
        <div className={styles.hero}>
          {artist.image && (
            <div className={styles.heroBg}>
              <Image src={artist.image} alt="blur" fill style={{ objectFit: 'cover', objectPosition: 'center' }} className={styles.heroBgImageBlurred} priority />
              <Image src={artist.image} alt="clear" fill style={{ objectFit: 'cover', objectPosition: 'center' }} className={styles.heroBgImageClear} priority />
              <div className={styles.heroOverlay} />
            </div>
          )}
          <div className={styles.heroContent}>
            <div className={styles.heroEyebrow}>{artist.label}</div>
            <h1 className={styles.artistName}>{artist.name}</h1>
            <div className={styles.artistMeta}>
              <Link href={`/${lang}/labels/${getLabelSlug(artist.label)}`} className={styles.labelTag}>{artist.label}</Link>
              <span className={styles.styleTag}>{artist.style}</span>
            </div>
          </div>
        </div>

        <div className={styles.content}>
          <div className={styles.contentMain}>
            <ArtistSeoBio artist={artist as any} lang={lang} />
            <PlatformLinks links={artist.platformLinks} />
          </div>

          <div className={styles.contentSide}>
            <p className={styles.sideLabel}>Releases</p>
            {releases.length === 0 && <p className={styles.empty}>No recent releases</p>}
          </div>
        </div>

        <ArtistStudioBar
          artistName={artist.name}
          style={artist.style}
          label={artist.label}
          releaseCount={releases.length}
          latestYear={getLatestReleaseYear(releases)}
          primaryListenUrl={getPrimaryListenUrl(artist.platformLinks, releases)}
          themeMode="light"
          accentColor="#FF00FF"
        />

        {/* Releases */}
        <section className={styles.releasesSection}>
          <ArtistDiscography
            releases={releases as any}
            themeMode="light"
            accentColor="#FF00FF"
            useImageColorForTitle={true}
          />
        </section>

        {/* Related Artists (Internal Linking) */}
        <RelatedArtists currentSlug={artist.slug} currentLabel={artist.label} lang={lang} />
      </main>
    </div>
  )
}
