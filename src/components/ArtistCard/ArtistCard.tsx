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
}

export default function ArtistCard({ slug, name, label, style, image, refParam }: ArtistCardProps) {
  // For Chinese names, use the Chinese character as initial
  const initial = slug === 'yeqinghe' ? '叶' : name.charAt(0).toUpperCase()

  const href = refParam ? `/artists/${slug}?ref=${refParam}` : `/artists/${slug}`;

  return (
    <Link href={href} className={styles.card} data-artist={slug}>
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
      </div>

      <div className={styles.accentLine} />
      <div className={styles.meta}>
        <p className={styles.stylePill}>{style}</p>
        <p className={styles.name}>{name}</p>
        <p className={styles.labelText}>{label}</p>
      </div>
    </Link>
  )
}
