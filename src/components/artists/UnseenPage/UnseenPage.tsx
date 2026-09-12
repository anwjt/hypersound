import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import Link from 'next/link'
import { getLabelSlug } from '@/lib/artists'
import Image from 'next/image'
import { ArrowLeft } from 'lucide-react'
import ReleaseCard from '@/components/ReleaseCard/ReleaseCard'
import ArtistSeoBio from '@/components/artists/ArtistSeoBio'
import PlatformLinks from '@/components/PlatformLinks/PlatformLinks'
import RelatedArtists from '@/components/RelatedArtists/RelatedArtists'
import styles from './unseen.module.css'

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

export default function UnseenPage({ artist, releases, dict, lang = 'en' }: { artist: Artist; releases: Release[]; dict?: any; lang?: string }) {
  return (
    <div className={styles.page}>
      <div className={styles.grid} />
      <div className={styles.scanline} />

      <nav className={styles.nav}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link href={`/${lang}`}>
            <img src="/hypersound-wh-logo.png" alt="Hypersound" style={{ height: '20px', filter: 'var(--logo-filter, invert(0))' }} className="artist-logo" />
          </Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span className={styles.navLabel}>{artist.label}</span>
          <LanguageSwitcher />
        </div>
      </nav>

      <main className={styles.main}>
        <div className={styles.hero}>
          {artist.image && (
            <div className={styles.heroBg}>
              <Image src={artist.image} alt="blur" fill style={{ objectFit: 'cover', objectPosition: 'center' }} className={styles.heroBgImage} priority />
              <div className={styles.heroOverlay} />
            </div>
          )}
          <div className={styles.heroContent}>
            <p className={styles.heroTop}>ACCESS LEVEL: PUBLIC // IDENTITY: UNKNOWN</p>
            <div className={styles.artistNameWrap}>
              <h1 className={styles.artistName}>{artist.name}</h1>
              <div className={styles.artistNameShadow}>{artist.name}</div>
            </div>
            <Link href={`/labels/${getLabelSlug(artist.label)}`} className={styles.labelBadge} style={{textDecoration: "none"}}>{artist.label}</Link>
            <ArtistSeoBio artist={artist as any} lang={lang} />
            <PlatformLinks links={artist.platformLinks} />
          </div>
        </div>

        <section className={styles.releasesSection}>
          {releases.filter(r => r.category === 'Song').length > 0 && (
            <>
              <p className={styles.sectionTitle}>Latest Tracks</p>
              <div className={styles.releasesGrid}>
                {releases.filter(r => r.category === 'Song').map((r) => (
                  <ReleaseCard key={r.id} release={r} />
                ))}
              </div>
            </>
          )}

          {releases.filter(r => r.category === 'Album' || r.category === 'Single' || r.category === 'EP').length > 0 && (
            <>
              <p className={styles.sectionTitle} style={{ marginTop: '3rem' }}>Albums & Singles</p>
              <div className={styles.releasesGrid}>
                {releases.filter(r => r.category === 'Album' || r.category === 'Single' || r.category === 'EP').map((r) => (
                  <ReleaseCard key={r.id} release={r} />
                ))}
              </div>
            </>
          )}

          {releases.length === 0 && (
            <div className={styles.emptyState}>Coming soon...</div>
          )}
        </section>

        {/* Related Artists (Internal Linking) */}
        <RelatedArtists currentSlug={artist.slug} currentLabel={artist.label} lang={lang} />
      </main>
    </div>
  )
}
