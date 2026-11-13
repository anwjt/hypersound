'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Disc3, ExternalLink, Mail, Search } from 'lucide-react';
import { getLabelSlug } from '@/lib/artists';
import type { LabelDivisionMeta } from '@/lib/seo';
import { trackClientEvent } from '@/components/Tracker';
import styles from './sync.module.css';

export interface SyncArtistItem {
  slug: string;
  name: string;
  label: string;
  style: string;
  image: string;
  description?: string | null;
  bookingEmail?: string | null;
  platformLinks?: { platform: string; url: string }[];
}

interface SyncCatalogClientProps {
  artists: SyncArtistItem[];
  divisions: LabelDivisionMeta[];
  lang: string;
}

const COPY: Record<
  string,
  {
    searchPlaceholder: string;
    allDivisions: string;
    allStyles: string;
    showing: (shown: number, total: number) => string;
    reset: string;
    viewCatalog: string;
    emailBtn: string;
    emptyState: string;
    divisionsHeading: string;
  }
> = {
  en: {
    searchPlaceholder: 'Search artists, genres, or imprints...',
    allDivisions: 'All Imprints',
    allStyles: 'All Genres',
    showing: (shown, total) => `${shown} of ${total} catalog artists`,
    reset: 'Reset',
    viewCatalog: 'Open Catalog',
    emailBtn: 'Email',
    emptyState: 'No catalog artists matched your current search or imprint filter.',
    divisionsHeading: 'Browse by Label Imprint',
  },
  th: {
    searchPlaceholder: 'ค้นหาศิลปิน แนวเพลง หรือค่ายย่อย...',
    allDivisions: 'ทุกค่ายย่อย',
    allStyles: 'ทุกแนวเพลง',
    showing: (shown, total) => `แสดง ${shown} จาก ${total} ศิลปิน`,
    reset: 'ล้างตัวกรอง',
    viewCatalog: 'ดูแคตตาล็อก',
    emailBtn: 'อีเมล',
    emptyState: 'ไม่พบศิลปินที่ตรงกับคำค้นหาหรือตัวกรองในขณะนี้',
    divisionsHeading: 'สำรวจตามค่ายย่อยในเครือ',
  },
  zh: {
    searchPlaceholder: '搜索艺人、流派或厂牌分支...',
    allDivisions: '全部厂牌',
    allStyles: '全部流派',
    showing: (shown, total) => `共 ${total} 位艺人，当前显示 ${shown} 位`,
    reset: '重置',
    viewCatalog: '查看目录',
    emailBtn: '邮件联系',
    emptyState: '当前筛选条件下暂无匹配的目录艺人。',
    divisionsHeading: '按厂牌分支浏览',
  },
  ko: {
    searchPlaceholder: '아티스트, 장르 또는 레이블 검색...',
    allDivisions: '전체 레이블',
    allStyles: '전체 장르',
    showing: (shown, total) => `전체 ${total}명 중 ${shown}명 표시`,
    reset: '초기화',
    viewCatalog: '카탈로그 보기',
    emailBtn: '이메일',
    emptyState: '현재 검색 또는 레이블 필터와 일치하는 아티스트가 없습니다.',
    divisionsHeading: '레이블별 카탈로그 보기',
  },
};

const GENRE_FILTERS = [
  { id: 'all', label: null, matchers: [] as string[] },
  { id: 'pop', label: 'Pop / T-Pop', matchers: ['pop', 't-pop', 'thai'] },
  { id: 'kpop', label: 'K-Pop', matchers: ['k-pop', 'kpop'] },
  { id: 'phonk', label: 'Phonk / Jersey', matchers: ['phonk', 'drift', 'jersey'] },
  { id: 'electronic', label: 'Electronic / Bass', matchers: ['electronic', 'edm', 'future', 'house', 'bass', 'synth', 'techno'] },
  { id: 'hiphop', label: 'Hip-Hop / R&B', matchers: ['hip', 'rap', 'trap', 'r&b'] },
  { id: 'ost', label: 'OST / Acoustic', matchers: ['ost', 'cinematic', 'acoustic', 'indie', 'lo-fi', 'lofi'] },
];

function isValidHttpUrl(url: string | undefined): url is string {
  return Boolean(url && /^https?:\/\//i.test(url));
}

export default function SyncCatalogClient({ artists, divisions, lang }: SyncCatalogClientProps) {
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const t = COPY[lang] || COPY.en;

  const divisionColorMap = useMemo(() => {
    const map = new Map<string, string>();
    divisions.forEach((d) => map.set(d.slug, d.color));
    return map;
  }, [divisions]);

  const activeGenreGroups = useMemo(() => {
    return GENRE_FILTERS.filter((group) => {
      if (group.id === 'all') return true;
      return artists.some((artist) => {
        const hay = `${artist.style} ${artist.label}`.toLowerCase();
        return group.matchers.some((m) => hay.includes(m));
      });
    });
  }, [artists]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const genreDef = GENRE_FILTERS.find((g) => g.id === selectedGenre);

    return artists.filter((artist) => {
      if (selectedDivision !== 'all' && getLabelSlug(artist.label) !== selectedDivision) {
        return false;
      }

      if (genreDef && genreDef.id !== 'all') {
        const hay = `${artist.style} ${artist.label}`.toLowerCase();
        if (!genreDef.matchers.some((m) => hay.includes(m))) {
          return false;
        }
      }

      if (q) {
        const hay = `${artist.name} ${artist.style} ${artist.label} ${artist.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [artists, selectedDivision, selectedGenre, searchQuery]);

  const hasActiveFilters = selectedDivision !== 'all' || selectedGenre !== 'all' || searchQuery.trim().length > 0;

  return (
    <div>
      <section className={styles.controls} aria-label="Filter sync catalog">
        <div className={styles.searchRow}>
          <div className={styles.searchBox}>
            <Search size={15} className={styles.searchIcon} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className={styles.searchInput}
              aria-label={t.searchPlaceholder}
            />
          </div>

          <div className={styles.resultMeta}>
            <span className={styles.resultCount}>{t.showing(filtered.length, artists.length)}</span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDivision('all');
                  setSelectedGenre('all');
                  setSearchQuery('');
                }}
                className={styles.resetBtn}
              >
                {t.reset}
              </button>
            )}
          </div>
        </div>

        <div className={styles.filterGroup}>
          <div className={styles.filterRow} role="tablist" aria-label="Label imprints">
            <button
              type="button"
              role="tab"
              aria-selected={selectedDivision === 'all'}
              onClick={() => setSelectedDivision('all')}
              className={`${styles.filterBtn} ${selectedDivision === 'all' ? styles.filterBtnActive : ''}`}
            >
              <Disc3 size={13} />
              <span>{t.allDivisions}</span>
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
                <span>{div.shortName}</span>
              </button>
            ))}
          </div>

          {activeGenreGroups.length > 1 && (
            <div className={styles.filterRow} aria-label="Genres">
              {activeGenreGroups.map((genre) => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => setSelectedGenre(genre.id)}
                  className={`${styles.styleBtn} ${selectedGenre === genre.id ? styles.styleBtnActive : ''}`}
                >
                  {genre.label || t.allStyles}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {filtered.length > 0 ? (
        <section className={styles.catalogGrid} aria-label="Sync licensing catalog">
          {filtered.map((artist) => {
            const divSlug = getLabelSlug(artist.label);
            const divColor = divisionColorMap.get(divSlug) || '#a5b4fc';
            const cleanBookingEmail = artist.bookingEmail?.trim() || null;
            const validPlatforms = (artist.platformLinks || [])
              .filter((p) => isValidHttpUrl(p.url))
              .slice(0, 2);

            return (
              <article key={artist.slug} className={styles.card}>
                <div className={styles.cardTop}>
                  <Link href={`/${lang}/artists/${artist.slug}`} className={styles.avatarWrap}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={artist.image}
                      alt={`${artist.name} — ${artist.label}`}
                      className={styles.avatar}
                      loading="lazy"
                    />
                  </Link>

                  <div className={styles.cardIdentity}>
                    <Link href={`/${lang}/labels/${divSlug}`} className={styles.divisionBadge}>
                      <span className={styles.colorDot} style={{ background: divColor }} />
                      <span>{artist.label}</span>
                    </Link>
                    <h2 className={styles.artistName}>{artist.name}</h2>
                    <p className={styles.artistStyle}>{artist.style}</p>
                    {artist.description && (
                      <p className={styles.artistDesc}>{artist.description}</p>
                    )}
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <div className={styles.platformRow}>
                    {validPlatforms.map((platform) => (
                      <a
                        key={`${artist.slug}-${platform.platform}`}
                        href={platform.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.platformPill}
                      >
                        <span>{platform.platform}</span>
                        <ExternalLink size={11} />
                      </a>
                    ))}
                  </div>

                  <div className={styles.actionRow}>
                    {cleanBookingEmail && (
                      <a
                        href={`mailto:${cleanBookingEmail}?subject=${encodeURIComponent(
                          `Sync / Licensing Inquiry — ${artist.name}`
                        )}`}
                        onClick={() =>
                          trackClientEvent('sync_inquiry_click', {
                            artist: artist.name,
                            label: artist.label,
                          })
                        }
                        className={styles.emailAction}
                      >
                        <Mail size={13} />
                        <span>{t.emailBtn}</span>
                      </a>
                    )}

                    <Link
                      href={`/${lang}/artists/${artist.slug}`}
                      onClick={() =>
                        trackClientEvent('sync_catalog_profile_click', {
                          artist: artist.name,
                          label: artist.label,
                        })
                      }
                      className={styles.primaryAction}
                    >
                      <span>{t.viewCatalog}</span>
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className={styles.emptyState}>{t.emptyState}</div>
      )}

      <section className={styles.divisionsSection} aria-label={t.divisionsHeading}>
        <h2 className={styles.divisionsTitle}>{t.divisionsHeading}</h2>
        <div className={styles.divisionsGrid}>
          {divisions.map((div) => (
            <Link
              key={div.slug}
              href={`/${lang}/labels/${div.slug}`}
              className={styles.divisionCard}
            >
              <div className={styles.divisionHeader}>
                <span>{div.code}</span>
                <ArrowUpRight size={14} />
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
  );
}
