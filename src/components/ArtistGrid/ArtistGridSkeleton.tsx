import styles from './artistGridSkeleton.module.css'

export default function ArtistGridSkeleton() {
  const SKELETON_COUNT = 7

  return (
    <>
      {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
        <div key={i} className={styles.cardSkeleton}>
          <div className={styles.shimmer} />
        </div>
      ))}
    </>
  )
}
