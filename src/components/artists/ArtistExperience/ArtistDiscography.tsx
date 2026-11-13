'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import ReleaseCard, { ReleaseItem } from '@/components/ReleaseCard/ReleaseCard';
import styles from './artistExperience.module.css';

interface ArtistDiscographyProps {
  releases: ReleaseItem[];
  themeMode?: 'dark' | 'light';
  accentColor?: string;
  useImageColorForTitle?: boolean;
  heading?: string;
  emptyLabel?: string;
}

type FilterKey = 'ALL' | 'Album' | 'EP' | 'Single' | 'Song';

export default function ArtistDiscography({
  releases,
  themeMode = 'dark',
  accentColor = '#4F46E5',
  useImageColorForTitle = false,
  heading = 'DISCOGRAPHY & RELEASES',
  emptyLabel = 'Coming soon — official releases are synced continuously.',
}: ArtistDiscographyProps) {
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const isLight = themeMode === 'light';

  const counts = useMemo(() => {
    const c = { ALL: releases.length, Album: 0, EP: 0, Single: 0, Song: 0 };
    for (const r of releases) {
      const cat = r.category || r.type || 'Single';
      if (cat === 'Album') c.Album += 1;
      else if (cat === 'EP') c.EP += 1;
      else if (cat === 'Song') c.Song += 1;
      else c.Single += 1;
    }
    return c;
  }, [releases]);

  const tabs: { key: FilterKey; label: string; count: number }[] = [
    { key: 'ALL', label: 'All', count: counts.ALL },
    { key: 'Album', label: 'Albums', count: counts.Album },
    { key: 'EP', label: 'EPs', count: counts.EP },
    { key: 'Single', label: 'Singles', count: counts.Single },
    { key: 'Song', label: 'Tracks', count: counts.Song },
  ].filter((t) => t.key === 'ALL' || t.count > 0) as { key: FilterKey; label: string; count: number }[];

  const filteredReleases = useMemo(() => {
    if (filter === 'ALL') return releases;
    return releases.filter((r) => {
      const cat = r.category || r.type || 'Single';
      if (filter === 'Single') {
        return cat !== 'Album' && cat !== 'EP' && cat !== 'Song';
      }
      return cat === filter;
    });
  }, [releases, filter]);

  return (
    <section
      className={styles.discoWrap}
      style={{ '--artist-accent': accentColor } as React.CSSProperties}
      aria-label="Artist Discography"
    >
      <div className={styles.discoHeader}>
        <div className={styles.discoTitleGroup}>
          <h2 className={styles.discoHeading}>{heading}</h2>
          <span className={styles.discoCount}>[{filteredReleases.length}]</span>
        </div>

        {tabs.length > 1 && (
          <div className={styles.filterTabs} role="tablist" aria-label="Filter releases by format">
            {tabs.map((tab) => {
              const isActive = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.key)}
                  className={`${styles.filterTab} ${
                    isLight ? styles.filterTabLight : styles.filterTabDark
                  } ${isActive ? styles.filterTabActive : ''}`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {filteredReleases.length > 0 ? (
        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className={styles.discoGrid}
        >
          {filteredReleases.map((release) => (
            <ReleaseCard
              key={release.id}
              release={release}
              useImageColorForTitle={useImageColorForTitle}
            />
          ))}
        </motion.div>
      ) : (
        <div className={styles.emptyDisco}>{emptyLabel}</div>
      )}
    </section>
  );
}
