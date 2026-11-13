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
import styles from './kagi.module.css'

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

export default function KagiPage({ artist, releases, dict, lang = 'en' }: { artist: Artist; releases: Release[]; dict?: any; lang?: string }) {
  const labels = artist.label.split('·').map(l => l.trim())

  return (
    <div className={styles.page}>
      <div className={styles.circuitBg} />
      <div className={styles.scanLine} />

      <ArtistTopNav lang={lang} artistName={artist.name} label={artist.label} themeMode="dark" />

      <main className={styles.main}>
        {artist.image && (
          <div className={styles.heroBg}>
            <Image src={artist.image} alt="blur" fill style={{ objectFit: 'cover', objectPosition: 'center' }} className={styles.heroBgImageBlurred} priority />
            <Image src={artist.image} alt="clear" fill style={{ objectFit: 'cover', objectPosition: 'center' }} className={styles.heroBgImageClear} priority />
            <div className={styles.heroOverlay} />
          </div>
        )}
        <div className={styles.hero}>
          <div className={styles.hudWrap}>
            <div className={styles.hudCornerBL} />
            <div className={styles.hudCornerBR} />
            <div className={styles.gearRow}>
              <div className={styles.gear} />
              <h1 className={styles.artistName}>[{artist.name.toUpperCase()}]</h1>
              <div className={styles.gear2} />
            </div>
          </div>

          <div className={styles.labelRow}>
            {labels.map((lbl, i) => (
              <Link key={i} href={`/${lang}/labels/${getLabelSlug(lbl)}`} className={styles.labelItem} style={{ textDecoration: 'none' }}>{lbl}</Link>
            ))}
          </div>

          <ArtistSeoBio artist={artist as any} lang={lang} />
          <PlatformLinks links={artist.platformLinks} />
        </div>

        <ArtistStudioBar
          artistName={artist.name}
          style={artist.style}
          label={artist.label}
          releaseCount={releases.length}
          latestYear={getLatestReleaseYear(releases)}
          primaryListenUrl={getPrimaryListenUrl(artist.platformLinks, releases)}
          themeMode="dark"
          accentColor="#00FF6E"
        />

        <section className={styles.releasesSection}>
          <ArtistDiscography
            releases={releases as any}
            themeMode="dark"
            accentColor="#00FF6E"
          />
        </section>

        {/* Related Artists (Internal Linking) */}
        <RelatedArtists currentSlug={artist.slug} currentLabel={artist.label} lang={lang} />
      </main>
    </div>
  )
}
