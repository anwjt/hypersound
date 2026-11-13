'use client';

import React, { useState } from 'react';
import styles from './PlatformLinks.module.css';

interface PlatformLink {
  platform: string;
  url: string;
}

export default function PlatformLinks({ links }: { links?: PlatformLink[] }) {
  const [failedIcons, setFailedIcons] = useState<Record<number, boolean>>({});

  if (!links || links.length === 0) return null;

  // Allow only valid http(s) URLs to avoid unsafe schemes
  const activeLinks = links.filter((link) => {
    const raw = link.url?.trim();
    return Boolean(raw && /^https?:\/\//i.test(raw));
  });

  if (activeLinks.length === 0) return null;

  // Map platform names to simple-icons slugs
  const getSlug = (name: string) => {
    const map: Record<string, string> = {
      'youtube': 'youtube',
      'youtube music': 'youtubemusic',
      'spotify': 'spotify',
      'apple music': 'applemusic',
      'tiktok': 'tiktok',
      'meta': 'meta',
      'facebook': 'facebook',
      'instagram': 'instagram',
      'x': 'x',
      'twitter': 'twitter',
      'soundcloud': 'soundcloud',
      'deezer': 'deezer',
      'tidal': 'tidal'
    };
    return map[name.toLowerCase()] || name.toLowerCase().replace(/\s+/g, '');
  };

  return (
    <div className={styles.platformContainer}>
      {activeLinks.map((link, i) => (
        <a 
          key={`${link.platform}-${i}`} 
          href={link.url} 
          target="_blank" 
          rel="noopener noreferrer" 
          className={styles.platformLink}
          title={link.platform}
        >
          {failedIcons[i] ? (
            <span style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              {link.platform}
            </span>
          ) : (
            <img 
              src={`https://cdn.simpleicons.org/${getSlug(link.platform)}/white`} 
              alt={`${link.platform} icon`} 
              className={styles.platformIcon}
              loading="lazy"
              onError={() => setFailedIcons((prev) => ({ ...prev, [i]: true }))}
            />
          )}
        </a>
      ))}
    </div>
  );
}
