import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import styles from './DistributionCTA.module.css';

export default function DistributionCTA({ keyword }: { keyword: string }) {
  // Use URL encoding for the keyword to pass it safely via query params
  const encodedKeyword = encodeURIComponent(keyword);

  return (
    <div className={styles.ctaWrapper}>
      <h2 className={styles.ctaTitle}>Looking for a distributor for your own {keyword} track?</h2>
      <p className={styles.ctaDesc}>
        We are always looking for fresh talent. Submit your track to our A&R team and get your music heard.
      </p>
      <Link href={`/submit?keyword=${encodedKeyword}`} className={styles.ctaButton}>
        Submit Demo <ArrowRight size={18} style={{ marginLeft: '0.5rem' }} />
      </Link>
    </div>
  );
}
