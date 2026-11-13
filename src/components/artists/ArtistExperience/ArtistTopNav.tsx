import Link from 'next/link';
import { getLabelSlug } from '@/lib/artists';
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import styles from './artistExperience.module.css';

interface ArtistTopNavProps {
  lang: string;
  artistName: string;
  label: string;
  themeMode?: 'dark' | 'light';
}

export default function ArtistTopNav({
  lang,
  artistName,
  label,
  themeMode = 'dark',
}: ArtistTopNavProps) {
  const isLight = themeMode === 'light';
  const labelSlug = getLabelSlug(label);

  return (
    <nav className={`${styles.nav} ${isLight ? styles.navLight : styles.navDark}`} aria-label="Artist navigation">
      <div className={styles.navLeft}>
        <Link href={`/${lang}`} className={styles.logoLink} aria-label="Hypersound Music Home">
          <img
            src="/hypersound-wh-logo.png"
            alt="Hypersound Music"
            style={{ height: '20px', width: 'auto' }}
            className={isLight ? styles.logoImgLight : styles.logoImgDark}
          />
        </Link>

        <div className={styles.breadcrumbs}>
          <span className={styles.crumbSep}>/</span>
          <Link href={`/${lang}/artists`} className={styles.crumbLink}>
            Artists
          </Link>
          <span className={styles.crumbSep}>/</span>
          <span className={styles.crumbCurrent}>{artistName}</span>
        </div>
      </div>

      <div className={styles.navRight}>
        <Link href={`/${lang}/labels/${labelSlug}`} className={styles.labelPill}>
          {label}
        </Link>
        <LanguageSwitcher />
      </div>
    </nav>
  );
}
