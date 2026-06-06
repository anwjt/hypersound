import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import Link from 'next/link'
import { getLabelSlug } from '@/lib/artists'
import Image from 'next/image'
import { ArrowLeft, Disc3 } from 'lucide-react'
import ReleaseCard from '@/components/ReleaseCard/ReleaseCard'
import PlatformLinks from '@/components/PlatformLinks/PlatformLinks'
import styles from './rezzomcwizzart.module.css'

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

export default function RezzoMcWizzartPage({ artist, releases, dict }: { artist: Artist; releases: Release[]; dict?: any }) {
  const styleTags = artist.style.split('/').map(s => s.trim())

  return (
    <div className={styles.page}>
      <div className={styles.scanlines} />
      <div className={styles.noise} />
      <div className={styles.vhsStripe} />

      <nav className={styles.nav}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img src="/hypersound-wh-logo.png" alt="Hypersound" style={{ height: '20px', filter: 'var(--logo-filter, invert(0))' }} className="artist-logo" />
          <Link href="/" className={styles.backBtn}><ArrowLeft size={16} /> {dict?.nav?.back || "Back"}</Link>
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
          <p className={styles.description}>{artist.description}</p>
          <PlatformLinks links={(artist as any).platformLinks} />
        </div>

        <div className={styles.divider} />

        {artist.bio && (
          <section className={styles.bioSection}>
            <p className={styles.sectionTitle}>PROFILE</p>
            <div className={styles.bioCard}>
              <p>{artist.bio}</p>
            </div>
          </section>
        )}

        <section className={styles.releasesSection}>
          <p className={styles.sectionTitle}>RELEASES</p>
          {releases.length > 0 ? (
            <div className={styles.releasesGrid}>
              {releases.map((r) => (
                <div key={r.id} className={styles.releaseCard}>
                  {r.coverArt ? (
                    <Image src={r.coverArt} alt={r.title} width={400} height={225} className={styles.releaseCover} />
                  ) : (
                    <div className={styles.cassettePlaceholder}><Disc3 size={32} /></div>
                  )}
                  <p className={styles.releaseType}>{r.type}</p>
                  <p className={styles.releaseTitle}>{r.title}</p>
                  {r.releaseDate && (
                    <p className={styles.releaseDate}>{new Date(r.releaseDate).getFullYear()}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>// NO RELEASES FOUND</div>
          )}
        </section>
      </main>
    </div>
  )
}

