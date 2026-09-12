import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Radio } from 'lucide-react';
import styles from './DistributionCTA.module.css';

export default function DistributionCTA({ keyword = 'music' }: { keyword?: string }) {
  const encodedKeyword = encodeURIComponent(keyword);

  return (
    <section className={styles.terminalWrapper} aria-label="A&R Submission Terminal">
      {/* Corner crosshairs */}
      <span className={`${styles.crosshair} ${styles.tl}`}>+</span>
      <span className={`${styles.crosshair} ${styles.tr}`}>+</span>
      <span className={`${styles.crosshair} ${styles.bl}`}>+</span>
      <span className={`${styles.crosshair} ${styles.br}`}>+</span>

      <div className={styles.terminalHeader}>
        <div className={styles.statusGroup}>
          <span className={styles.statusDot} />
          <span className={styles.statusText}>A&R DESK // DEMOS OPEN</span>
        </div>
        <div className={styles.formatBadge}>
          [FORMATS: WAV / FLAC // 44.1kHz - 96kHz]
        </div>
      </div>

      <div className={styles.terminalContent}>
        <h2 className={styles.title}>
          Have unreleased {keyword} tracks? Submit directly to our executive roster.
        </h2>
        
        <p className={styles.subtitle}>
          Hypersound Music partners with visionary independent artists, beatmakers, and producers worldwide. 
          Every submission is reviewed directly by our in-house label directors.
        </p>

        <div className={styles.featuresRow}>
          <div className={styles.featureItem}>
            <span className={styles.featureNum}>01</span>
            <span className={styles.featureText}>Global Streaming Delivery</span>
          </div>
          <div className={styles.featureItem}>
            <span className={styles.featureNum}>02</span>
            <span className={styles.featureText}>Full Master Ownership Retained</span>
          </div>
          <div className={styles.featureItem}>
            <span className={styles.featureNum}>03</span>
            <span className={styles.featureText}>72-Hour Direct A&R Response</span>
          </div>
        </div>

        <div className={styles.actionRow}>
          <Link href={`/submit?keyword=${encodedKeyword}`} className={styles.submitButton}>
            <span>SUBMIT DEMO TRACK</span>
            <ArrowUpRight size={16} className={styles.arrowIcon} />
          </Link>
          <span className={styles.subNote}>* No account creation required. Direct upload.</span>
        </div>
      </div>
    </section>
  );
}
