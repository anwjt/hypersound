import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import Link from 'next/link'
import { getLabelSlug } from '@/lib/artists'
import Image from 'next/image'
import { ArrowLeft, Disc3 } from 'lucide-react'
import ReleaseCard from '@/components/ReleaseCard/ReleaseCard'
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
          <p className={styles.heroTag}>// Underground · {artist.style}</p>
          <h1 className={styles.artistName}>{artist.name}</h1>
          <Link href={`/labels/${getLabelSlug(artist.label)}`} className={styles.labelBadge} style={{textDecoration: "none"}}>{artist.label}</Link>
          <div className={styles.styleTags}>
            {styleTags.map((tag) => (
              <span key={tag} className={styles.styleTag}>{tag}</span>
            ))}
          </div>
          <ArtistSeoBio artist={artist as any} lang={lang} />
          <PlatformLinks links={artist.platformLinks} />
        </div>

        <div className={styles.divider} />

        <section className={styles.releasesSection}>
          <p className={styles.sectionTitle}>RELEASES</p>
          {releases.length > 0 ? (
            <div className={styles.releasesGrid}>
              {releases.map((r) => (
                <ReleaseCard key={r.id} release={r} />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>// NO RELEASES FOUND</div>
          )}
        </section>

        {/* Related Artists (Internal Linking) */}
        <RelatedArtists currentSlug={artist.slug} currentLabel={artist.label} lang={lang} />
      </main>
    </div>
  )
}
