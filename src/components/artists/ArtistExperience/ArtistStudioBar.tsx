import { Play } from 'lucide-react';
import AudioWaveform from '@/components/AudioWaveform/AudioWaveform';
import ShareButtons from '@/components/ShareButtons/ShareButtons';
import styles from './artistExperience.module.css';

interface ArtistStudioBarProps {
  artistName: string;
  style: string;
  label: string;
  releaseCount: number;
  latestYear: number | null;
  primaryListenUrl?: string | null;
  themeMode?: 'dark' | 'light';
  accentColor?: string;
}

export default function ArtistStudioBar({
  artistName,
  style,
  label,
  releaseCount,
  latestYear,
  primaryListenUrl,
  themeMode = 'dark',
  accentColor = '#4F46E5',
}: ArtistStudioBarProps) {
  const isLight = themeMode === 'light';

  return (
    <section
      className={styles.studioBar}
      style={{ '--artist-accent': accentColor } as React.CSSProperties}
      aria-label="Artist Studio Overview"
    >
      <div className={`${styles.studioBarInner} ${isLight ? styles.studioBarLight : styles.studioBarDark}`}>
        <div className={styles.statsGrid}>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Division</span>
            <span className={styles.statValue}>{label}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Genre</span>
            <span className={styles.statValue}>{style}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Catalog</span>
            <span className={styles.statValue}>
              {releaseCount} {releaseCount === 1 ? 'Release' : 'Releases'}
              {latestYear ? ` · ${latestYear}` : ''}
            </span>
          </div>
        </div>

        <AudioWaveform label={`${artistName.toUpperCase()} // MASTER PROFILE`} />

        <div className={styles.actionGroup}>
          {primaryListenUrl && (
            <a
              href={primaryListenUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.listenBtn}
            >
              <Play size={14} fill="currentColor" />
              <span>Stream Now</span>
            </a>
          )}
          <ShareButtons title={`${artistName} — ${label}`} />
        </div>
      </div>
    </section>
  );
}
