import Link from 'next/link'
import Image from 'next/image'
import styles from './artistCard.module.css'

interface ArtistCardProps {
  slug: string
  name: string
  label: string
  style: string
  image?: string | null
  refParam?: string
  lang?: string
}

const CATALOG_CODES: Record<string, string> = {
  'mochix': 'HS-01',
  'nevermore': 'HS-02',
  'rezzomcwizzart': 'HS-03',
  'mean': 'HS-04',
  'unseen': 'HS-05',
  'kagi': 'HS-06',
  'yeqinghe': 'HS-07',
  'hanna': 'HS-08',
};

export default function ArtistCard({ slug, name, label, style, image, refParam, lang }: ArtistCardProps) {
  // For Chinese names, use the Chinese character as initial
  const initial = slug === 'yeqinghe' ? '叶' : name.charAt(0).toUpperCase()
  const catCode = CATALOG_CODES[slug] || 'HS-XX'
  const basePath = lang ? `/${lang}/artists/${slug}` : `/artists/${slug}`
  const href = refParam ? `${basePath}?ref=${refParam}` : basePath;

  return (
    <div className={styles.cardContainer}>
      <Link href={href} className={styles.card} data-artist={slug} aria-label={`${name} — ${label}`}>
        
        {/* Vinyl Disc that slides out on hover */}
        <div className={styles.vinylDisc} aria-hidden="true">
          <div className={styles.vinylGroove1} />
          <div className={styles.vinylGroove2} />
          <div className={styles.vinylGroove3} />
          <div className={styles.vinylLabel}>
            <div className={styles.vinylCenterHole} />
            <span className={styles.vinylInitial}>{initial}</span>
          </div>
        </div>

        {/* Outer Vinyl Sleeve Cover */}
        <div className={styles.sleeveCover}>
          <div className={styles.imageArea}>
            {image ? (
              <Image
                src={image}
                alt={name}
                fill
                sizes="(max-width: 540px) 100vw, (max-width: 900px) 50vw, 33vw"
                className={styles.image}
              />
            ) : (
              <div className={styles.placeholder}>
                <span className={styles.placeholderLetter}>{initial}</span>
              </div>
            )}
            <div className={styles.grainOverlay} />
          </div>

          {/* Technical Catalog Header */}
          <div className={styles.catalogBadge}>
            <span className={styles.catalogCode}>[{catCode}]</span>
            <span className={styles.editionIndicator}>ED. 2026</span>
          </div>

          <div className={styles.accentLine} />

          {/* Editorial Meta Block */}
          <div className={styles.meta}>
            <div className={styles.metaTopRow}>
              <span className={styles.stylePill}>{style}</span>
              <span className={styles.viewDiscography}>DISCOGRAPHY ↗</span>
            </div>
            <h3 className={styles.name}>{name}</h3>
            <p className={styles.labelText}>{label}</p>
          </div>
        </div>
      </Link>
    </div>
  )
}
