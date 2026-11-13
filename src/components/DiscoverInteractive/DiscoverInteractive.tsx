"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Hash, ArrowRight } from 'lucide-react';
import styles from './discoverInteractive.module.css';

function formatTopicName(slug: string) {
  return slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

export default function DiscoverInteractive({ 
  customArticles, 
  autoTopics, 
  lang 
}: { 
  customArticles: any[], 
  autoTopics: any[], 
  lang: string 
}) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(customArticles.map(a => a.category).filter(Boolean)))];
  const filteredArticles = customArticles.filter(a => category === 'All' || a.category === category);
  
  const featuredArticle = category === 'All' ? filteredArticles[0] : null;
  const gridArticles = category === 'All' ? filteredArticles.slice(1) : filteredArticles;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    const asciiSlug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const targetSlug = asciiSlug || encodeURIComponent(trimmed);
    router.push(`/${lang}/discover/${targetSlug}`);
  };

  const getDisplayTitle = (topic: any) => {
    let displayTitle = formatTopicName(topic.slug);
    if (topic.isCustomArticle) {
      const fallbackLang = 'en';
      const translation = topic.translations?.[lang] || topic.translations?.[fallbackLang] || {};
      displayTitle = translation.title || topic.title || displayTitle;
    }
    return displayTitle;
  };

  const getDisplayDesc = (topic: any) => {
    const fallbackLang = 'en';
    const translation = topic.translations?.[lang] || topic.translations?.[fallbackLang] || {};
    return translation.description || topic.description || '';
  };

  return (
    <div className={styles.container}>
      <form onSubmit={handleSearch} className={styles.searchBar}>
        <Search size={20} color="var(--text-subtle)" />
        <input 
          type="text" 
          placeholder="Search for an artist, genre, or mood..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
        <button type="submit" className={styles.searchButton}>Discover</button>
      </form>

      {categories.length > 1 && (
        <div className={styles.categoryFilters}>
          {categories.map(cat => (
            <button 
              key={cat as string} 
              className={`${styles.filterPill} ${category === cat ? styles.activePill : ''}`}
              onClick={() => setCategory(cat as string)}
            >
              {cat as string}
            </button>
          ))}
        </div>
      )}

      {featuredArticle && (
        <div className={styles.featuredSection}>
          <h2 className={styles.sectionTitle}>FEATURED</h2>
          <Link href={`/${lang}/discover/${featuredArticle.slug}`} className={styles.featuredCard}>
            <div className={styles.featuredContent}>
              <div className={styles.featuredMeta}>
                <Hash size={20} />
                <span>{featuredArticle.category?.toUpperCase() || 'ARTICLE'}</span>
              </div>
              <h3 className={styles.featuredTitle}>{getDisplayTitle(featuredArticle)}</h3>
              <p className={styles.featuredDesc}>{getDisplayDesc(featuredArticle)}</p>
              <div className={styles.featuredFooter}>
                <span>Read Article</span>
                <ArrowRight size={20} />
              </div>
            </div>
          </Link>
        </div>
      )}

      {gridArticles.length > 0 && (
        <div className={styles.gridSection}>
          {featuredArticle && <h2 className={styles.sectionTitle}>LATEST ARTICLES</h2>}
          <div className={styles.grid}>
            {gridArticles.map((topic) => (
              <Link 
                key={topic.slug} 
                href={`/${lang}/discover/${topic.slug}`}
                className={styles.topicCard}
              >
                <div className={styles.cardMeta}>
                  <Hash size={18} />
                  <span>{topic.category?.toUpperCase() || 'ARTICLE'}</span>
                </div>
                <h3 className={styles.cardTitle}>{getDisplayTitle(topic)}</h3>
                <p className={styles.cardDesc}>{getDisplayDesc(topic)}</p>
                <div className={styles.cardFooter}>
                  <span>Read article</span>
                  <ArrowRight size={16} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {autoTopics.length > 0 && (
        <div className={styles.autoTopicsSection}>
          <h2 className={styles.sectionTitle}>GENERATED TOPICS</h2>
          <div className={styles.autoTopicsGrid}>
            {autoTopics.map((topic) => (
              <Link 
                key={topic.slug} 
                href={`/${lang}/discover/${topic.slug}`}
                className={styles.compactTopicPill}
              >
                <span className={styles.pillHash}>#</span> {formatTopicName(topic.slug)}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
