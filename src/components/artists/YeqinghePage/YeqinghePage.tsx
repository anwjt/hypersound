import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import Link from 'next/link'
import { getLabelSlug } from '@/lib/artists'
import Image from 'next/image'
import { ArrowLeft, Disc3 } from 'lucide-react'
import ReleaseCard from '@/components/ReleaseCard/ReleaseCard'
import ArtistSeoBio from '@/components/artists/ArtistSeoBio'
import PlatformLinks from '@/components/PlatformLinks/PlatformLinks'
import styles from './yeqinghe.module.css'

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

export default function YeqinghePage({ artist, releases, dict }: { artist: Artist; releases: Release[]; dict?: any }) {
  const nameParts = artist.name.split(' ')
  const chinese = nameParts[0]
  const roman = nameParts.slice(1).join(' ')

  return (
    <div className={styles.page}>
      <div className={styles.inkBg} />
      <div className={styles.inkReveal} />
      <div className={styles.decoChar}>叶</div>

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
        <div className={styles.hero}>
          <p className={styles.heroTag}>{artist.style} · {artist.label}</p>

          <div className={styles.artistNameBlock}>
            <span className={styles.artistNameChinese}>{chinese}</span>
            <span className={styles.artistNameRoman}>{roman}</span>
          </div>

          <div className={styles.redAccent} />
          <Link href={`/labels/${getLabelSlug(artist.label)}`} className={styles.labelBadge} style={{textDecoration: "none"}}>{artist.label}</Link>
          <ArtistSeoBio artist={artist as any} /><PlatformLinks links={(artist as any).platformLinks} />
        </div>

        {artist.bio && (
          <section className={styles.bioSection}>
            <div className={styles.sectionTitle}>
              <span className={styles.sectionTitleChinese}>简介</span>
              <span className={styles.sectionTitleEn}>ABOUT</span>
            </div>
            <div className={styles.bioCard}>{artist.bio}</div>
          </section>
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

