'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, Disc3, ArrowUpRight } from 'lucide-react';
import ArtistCard from '@/components/ArtistCard/ArtistCard';
import AudioWaveform from '@/components/AudioWaveform/AudioWaveform';
import { getLabelSlug } from '@/lib/artists';
import type { ResolvedRosterArtist } from '@/lib/artist-helpers';
import type { LabelDivisionMeta } from '@/lib/seo';
import styles from './artistsRoster.module.css';

interface ArtistsRosterClientProps {
  artists: ResolvedRosterArtist[];
  divisions: LabelDivisionMeta[];
  lang: string;
  heading: string;
  subheading: string;
}

export default function ArtistsRosterClient({
  artists,
  divisions,
  lang,
  heading,
  subheading,
}: ArtistsRosterClientProps) {
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [query, setQuery] = useState('');

  const filteredArtists = useMemo(() => {
    const q = query.trim().toLowerCase();
    return artists.filter((artist) => {
      const divSlug = getLabelSlug(artist.label);
      if (selectedDivision !== 'all' && divSlug !== selectedDivision) {
        return false;
      }
      if (!q) return true;
      return (
        artist.name.toLowerCase().includes(q) ||
        artist.style.toLowerCase().includes(q) ||
        artist.label.toLowerCase().includes(q) ||
        (artist.description || '').toLowerCase().includes(q)
      );
    });
  }, [artists, selectedDivision, query]);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <Link href={`/${lang}`} className={styles.backLink}>
            <ArrowLeft size={15} />
            <span>Hypersound Home</span>
          </Link>
          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <Link href={`/${lang}`}>Home</Link>
            <span>/</span>
            <span>Artists</span>
          </nav>
        </div>

        <header className={styles.hero}>
          <div>
            <div className={styles.eyebrow}>
              <span className={styles.newDot} aria-hidden="true" />
              <span>OFFICIAL LABEL ROSTER · CATALOG</span>
            </div>
            <h1 className={styles.title}>{heading}</h1>
            <p className={styles.subtitle}>{subheading}</p>
          </div>

          <div className={styles.heroMetrics}>
            <AudioWaveform isPlaying bars={10} color="#A5B4FC" height={28} />
            <div className={styles.metricItem}>
              <span className={styles.metricValue}>{artists.length}</span>
              <span className={styles.metricLabel}>Signed Artists</span>
            </div>
            <div className={styles.metricItem}>
              <span className={styles.metricValue}>{divisions.length}</span>
              <span className={styles.metricLabel}>Label Divisions</span>
            </div>
          </div>
        </header>

        <section className={styles.controls} aria-label="Filter artists">
          <div className={styles.searchRow}>
            <div className={styles.searchBox}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search artists, genres, or divisions..."
                className={styles.searchInput}
                aria-label="Search roster artists"
              />
            </div>
            <span className={styles.resultCount}>
              Showing {filteredArtists.length} of {artists.length} artists
            </span>
          </div>

          <div className={styles.filterRow} role="tablist" aria-label="Label divisions">
            <button
              type="button"
              role="tab"
              aria-selected={selectedDivision === 'all'}
              onClick={() => setSelectedDivision('all')}
              className={`${styles.filterBtn} ${selectedDivision === 'all' ? styles.filterBtnActive : ''}`}
            >
              <Disc3 size={14} />
              All Divisions
            </button>
            {divisions.map((div) => (
              <button
                key={div.slug}
                type="button"
                role="tab"
                aria-selected={selectedDivision === div.slug}
                onClick={() => setSelectedDivision(div.slug)}
                className={`${styles.filterBtn} ${selectedDivision === div.slug ? styles.filterBtnActive : ''}`}
              >
                <span className={styles.colorDot} style={{ background: div.color }} />
                {div.shortName}
              </button>
            ))}
          </div>
        </section>

        {filteredArtists.length > 0 ? (
          <section className={styles.grid} aria-label="Artist roster grid">
            {filteredArtists.map((artist) => (
              <ArtistCard
                key={artist.slug}
                slug={artist.slug}
                name={artist.name}
                label={artist.label}
                style={artist.style}
                image={artist.image}
                lang={lang}
                refParam="roster_directory"
              />
            ))}
          </section>
        ) : (
          <div className={styles.emptyState}>
            No artists matched &ldquo;{query}&rdquo; in this division. Try clearing the search or switching divisions.
          </div>
        )}

        <section className={styles.divisionsSection} aria-label="Record label divisions">
          <h2 className={styles.divisionsTitle}>Explore Record Label Divisions</h2>
          <div className={styles.divisionsGrid}>
            {divisions.map((div) => (
              <Link
                key={div.slug}
                href={`/${lang}/labels/${div.slug}`}
                className={styles.divisionCard}
              >
                <div className={styles.divisionHeader}>
                  <span>{div.code}</span>
                  <ArrowUpRight size={15} />
                </div>
                <span className={styles.divisionName} style={{ color: div.color }}>
                  {div.name}
                </span>
                <span className={styles.divisionTagline}>{div.tagline}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
