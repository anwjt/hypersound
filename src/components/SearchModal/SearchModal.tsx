'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Search, Music, Disc3, ArrowRight, CornerDownLeft, X, Sparkles } from 'lucide-react';
import { LABEL_ROSTER } from '@/lib/artists';
import { generateAvatar } from '@/lib/utils';
import styles from './search-modal.module.css';

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  type: 'artist' | 'label' | 'article' | 'action';
  url: string;
  image?: string;
  tags?: string[];
}

const STATIC_LABELS: SearchItem[] = [
  { id: 'asap', title: 'ASAP MUSIC LABEL', subtitle: 'K-Pop · Hyper-Pop · Vocal Textures', type: 'label', url: '/labels/asap-label' },
  { id: 'drxamcore', title: 'DRXAMCORE LAB', subtitle: 'Underground Phonk · Drift · Jersey Club', type: 'label', url: '/labels/drxamcore-lab' },
  { id: 'unseen', title: 'UN:SEEN RECORDS', subtitle: 'Anonymous · Experimental Electronic', type: 'label', url: '/labels/unseen-records' },
  { id: 'cn', title: 'HypeSound CN Labels', subtitle: 'Eastern Acoustics · Cinematic Strings', type: 'label', url: '/labels/hypersound-cn-labels' },
  { id: 'm3an', title: 'M3AN Division · ASAP MUSIC LABEL', subtitle: 'Contemporary Thai Pop · Melodic Strings', type: 'label', url: '/labels/m3an-division' },
  { id: 'kagi', title: 'Kagi Division · ASAP MUSIC LABEL', subtitle: 'Futuristic Electronica · Cybernetic Sound', type: 'label', url: '/labels/kagi-division' },
  { id: 'artists-roster', title: 'All Artists Roster', subtitle: 'Browse the complete Hypersound Music artist directory', type: 'action', url: '/artists' },
  { id: 'discover', title: 'Discover Music Hub', subtitle: 'Explore genres, editorial stories, and scenes', type: 'action', url: '/discover' },
  { id: 'sync', title: 'Sync & Licensing Catalog', subtitle: 'Broadcast, film, and game master licensing', type: 'action', url: '/sync' },
];

export default function SearchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<SearchItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const params = useParams();
  const lang = (params?.lang as string) || 'en';

  // Fetch live catalog results from /api/search when typing
  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || trimmed.length < 2) {
      setRemoteResults([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.results)) {
          setRemoteResults(
            data.results.map((r: any, idx: number) => ({
              id: `remote-${r.type}-${r.url}-${idx}`,
              title: r.title,
              subtitle: r.subtitle || '',
              type: r.type || 'action',
              url: r.url,
              image: r.image || undefined,
            }))
          );
        }
      } catch {
        // Ignore aborted search requests
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  // Build searchable static items
  const allItems: SearchItem[] = [
    ...LABEL_ROSTER.map(a => ({
      id: a.slug,
      title: a.name,
      subtitle: `${a.label} · ${a.style}`,
      type: 'artist' as const,
      url: `/artists/${a.slug}`,
      image: typeof (a as any).image === 'string' && (a as any).image.startsWith('http') ? (a as any).image : generateAvatar(a.name),
      tags: [a.name, a.label, a.style, a.slug]
    })),
    ...STATIC_LABELS
  ];

  // Merge static matches with remote API matches (deduped by URL)
  const localFiltered = query.trim() === ''
    ? allItems.slice(0, 7)
    : allItems.filter(item => {
        const q = query.toLowerCase().trim();
        const inTitle = item.title.toLowerCase().includes(q);
        const inSubtitle = item.subtitle.toLowerCase().includes(q);
        const inTags = item.tags?.some(t => t.toLowerCase().includes(q));
        return inTitle || inSubtitle || inTags;
      });

  const mergedByUrl = new Map<string, SearchItem>();
  [...localFiltered, ...remoteResults].forEach((item) => {
    if (!mergedByUrl.has(item.url)) {
      mergedByUrl.set(item.url, item);
    }
  });
  const filtered = Array.from(mergedByUrl.values()).slice(0, 14);

  // Keyboard shortcut listener (Cmd+K / Ctrl+K / slash)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      } else if (e.key === '/' && !isOpen && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setIsOpen(true);
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const handleSelect = (item: SearchItem) => {
    setIsOpen(false);
    const destination = `/${lang}${item.url}`;
    router.push(destination);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (filtered.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filtered.length) % (filtered.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        handleSelect(filtered[selectedIndex]);
      }
    }
  };

  return (
    <>
      <button 
        type="button"
        className={styles.triggerBtn} 
        onClick={() => setIsOpen(true)}
        aria-label="Search catalog"
      >
        <Search size={14} />
        <span>Search</span>
        <span className={styles.kbd}>⌘K</span>
      </button>

      {isOpen && (
        <div className={styles.overlay} onClick={() => setIsOpen(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.searchBar}>
              <Search size={20} className={styles.searchIcon} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Search artists, labels, genres, tracks..."
                className={styles.input}
              />
              <button 
                type="button"
                onClick={() => setIsOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#71717a', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <ul className={styles.resultsList}>
              {filtered.length > 0 ? (
                filtered.map((item, idx) => (
                  <li 
                    key={item.id}
                    className={`${styles.resultItem} ${idx === selectedIndex ? styles.selected : ''}`}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                  >
                    <div className={styles.itemLeft}>
                      {item.image ? (
                        <img src={item.image} alt={item.title} className={styles.itemAvatar} />
                      ) : (
                        <div className={styles.itemAvatar} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a1a1aa' }}>
                          {item.type === 'label' ? <Disc3 size={18} /> : <Sparkles size={18} />}
                        </div>
                      )}
                      <div className={styles.itemTexts}>
                        <span className={styles.itemName}>{item.title}</span>
                        <span className={styles.itemSub}>{item.subtitle}</span>
                      </div>
                    </div>
                    <span className={styles.itemBadge}>
                      {item.type}
                    </span>
                  </li>
                ))
              ) : (
                <li className={styles.emptyState}>
                  No artists or labels found for &ldquo;{query}&rdquo;
                </li>
              )}
            </ul>

            <div className={styles.footer}>
              <div className={styles.footerKeys}>
                <span>Navigate <kbd className={styles.kbd}>↑</kbd> <kbd className={styles.kbd}>↓</kbd></span>
                <span>Select <kbd className={styles.kbd}>↵</kbd></span>
                <span>Close <kbd className={styles.kbd}>ESC</kbd></span>
              </div>
              <span>Hypersound Catalog</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
