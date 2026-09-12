import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LABEL_ROSTER } from '@/lib/artists';
import { generateAvatar } from '@/lib/utils';
import styles from './related-artists.module.css';

interface RelatedArtistsProps {
  currentSlug: string;
  currentLabel?: string;
  lang?: string;
}

export default function RelatedArtists({ currentSlug, currentLabel, lang = 'en' }: RelatedArtistsProps) {
  const normCurrentSlug = currentSlug.toLowerCase().trim();
  const otherArtists = LABEL_ROSTER.filter(a => a.slug.toLowerCase().trim() !== normCurrentSlug);

  // Split into same-label artists and others
  const sameLabelArtists = otherArtists.filter(a => 
    currentLabel && a.label.toLowerCase().includes(currentLabel.toLowerCase())
  );
  const differentLabelArtists = otherArtists.filter(a => 
    !currentLabel || !a.label.toLowerCase().includes(currentLabel.toLowerCase())
  );

  // Prioritize same label, take up to 4
  const related = [...sameLabelArtists, ...differentLabelArtists].slice(0, 4);

  if (related.length === 0) return null;

  const headings: Record<string, { label: string; viewAll: string }> = {
    en: { label: 'EXPLORE MORE ARTISTS', viewAll: 'View All Roster ↗' },
    th: { label: 'สำรวจศิลปินอื่นๆ ในค่าย', viewAll: 'ดูศิลปินทั้งหมด ↗' },
    zh: { label: '探索更多音乐人', viewAll: '查看完整阵容 ↗' },
    ko: { label: '더 많은 아티스트 탐색', viewAll: '전체 명단 보기 ↗' }
  };

  const text = headings[lang] || headings.en;

  return (
    <section className={styles.relatedSection} aria-label="Related Artists">
      <div className={styles.sectionMeta}>
        <span className={styles.sectionLabel}>{text.label}</span>
        <Link href={`/${lang}#artists`} className={styles.viewAllLink}>
          {text.viewAll}
        </Link>
      </div>

      <div className={styles.grid}>
        {related.map((artist) => {
          const rawImg = (artist as any).image;
          const imgUrl = typeof rawImg === 'string' && (rawImg.startsWith('http://') || rawImg.startsWith('https://'))
            ? rawImg 
            : generateAvatar(artist.name);

          return (
            <Link 
              key={artist.slug}
              href={`/${lang}/artists/${artist.slug}?ref=related_artists`}
              className={styles.card}
            >
              <div className={styles.imageWrap}>
                <Image 
                  src={imgUrl} 
                  alt={artist.name} 
                  fill 
                  className={styles.image}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 240px"
                />
              </div>
              <div className={styles.info}>
                <span className={styles.labelBadge}>{artist.label}</span>
                <h3 className={styles.artistName}>{artist.name}</h3>
                <p className={styles.styleTag}>{artist.style}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
