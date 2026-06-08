import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import Link from 'next/link'
import { getLabelSlug } from '@/lib/artists'
import Image from 'next/image'
import { ArrowLeft, Disc3 } from 'lucide-react'
import ReleaseCard from '@/components/ReleaseCard/ReleaseCard'
import ArtistSeoBio from '@/components/artists/ArtistSeoBio'
import PlatformLinks from '@/components/PlatformLinks/PlatformLinks'
import styles from './kagi.module.css'

interface Artist {
  id: string; slug: string; name: string; fullName: string
  label: string; description: string; bio?: string | null
  image?: string | null; style: string
}
interface Release {
  id: string; title: string; type: string; category?: string
  description?: string | null; releaseDate?: Date | null
  coverArt?: string | null; videoId?: string | null
  playlistId?: string | null; browseId?: string | null
}

export default function KagiPage({ artist, releases, dict }: { artist: Artist; releases: Release[]; dict?: any }) {
  const labels = artist.label.split('·').map(l => l.trim())
  const bioLines = artist.bio ? artist.bio.split('. ') : []

  return (
    <div className={styles.page}>
      <div className={styles.circuitBg} />
      <div className={styles.scanLine} />

      <nav className={styles.nav}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link href="/">
            <img src="/hypersound-wh-logo.png" alt="Hypersound" style={{ height: '20px', filter: 'var(--logo-filter, invert(0))' }} className="artist-logo" />
          </Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span className={styles.navLabel}>{artist.label}</span>
          <LanguageSwitcher />
        </div>
      </nav>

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
              <span key={i} className={styles.labelItem}>{lbl}</span>
            ))}
          </div>

          <ArtistSeoBio artist={artist as any} /><PlatformLinks links={(artist as any).platformLinks} />
        </div>

        {artist.bio && (
          <div className={styles.terminal}>
            <div className={styles.terminalWindow}>
              <div className={styles.terminalBar}>KAGI_CORE // BIO_MODULE</div>
              <div className={styles.terminalBody}>
                {bioLines.map((line, i) => (
                  <p key={i} className={styles.terminalLine}>{line}{i === bioLines.length - 1 ? <span className={styles.cursor} /> : '.'}</p>
                ))}
              </div>
            </div>
          </div>
        )}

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
      </main>
    </div>
  )
}

