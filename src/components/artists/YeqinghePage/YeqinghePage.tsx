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
import styles from './yeqinghe.module.css'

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

export default function YeqinghePage({ artist, releases, dict, lang = 'en' }: { artist: Artist; releases: Release[]; dict?: any; lang?: string }) {
  const nameParts = artist.name.split(' ')
  const chinese = nameParts[0]
  const roman = nameParts.slice(1).join(' ')

  return (
    <div className={styles.page}>
      <div className={styles.inkBg} />
      <div className={styles.inkReveal} />
      <div className={styles.decoChar}>叶</div>

      <ArtistTopNav lang={lang} artistName={artist.name} label={artist.label} themeMode="dark" />

      <main className={styles.main}>
        <div className={styles.hero}>
          <p className={styles.heroTag}>{artist.style} · {artist.label}</p>

          <h1 className={styles.artistNameBlock}>
            <span className={styles.artistNameChinese}>{chinese}</span>
            <span className={styles.artistNameRoman}>{roman}</span>
          </h1>

          <div className={styles.redAccent} />
          <Link href={`/${lang}/labels/${getLabelSlug(artist.label)}`} className={styles.labelBadge} style={{textDecoration: "none"}}>{artist.label}</Link>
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
          accentColor="#FF3D00"
        />

        <section className={styles.releasesSection}>
          <ArtistDiscography
            releases={releases as any}
            themeMode="dark"
            accentColor="#FF3D00"
          />
        </section>

        {/* Related Artists (Internal Linking) */}
        <RelatedArtists currentSlug={artist.slug} currentLabel={artist.label} lang={lang} />
      </main>
    </div>
  )
}
