'use client';

import React from 'react';
import styles from './PlatformLinks.module.css';

interface PlatformLink {
  platform: string;
  url: string;
}

export default function PlatformLinks({ links }: { links?: PlatformLink[] }) {
  if (!links || links.length === 0) return null;

  // Filter out empty URLs
  const activeLinks = links.filter(link => link.url && link.url.trim() !== '');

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
          key={i} 
          href={link.url} 
          target="_blank" 
          rel="noopener noreferrer" 
          className={styles.platformLink}
          title={link.platform}
        >
          <img 
            src={`https://cdn.simpleicons.org/${getSlug(link.platform)}/white`} 
            alt={`${link.platform} icon`} 
            className={styles.platformIcon}
            loading="lazy"
            onError={(e) => {
              // Hide the image if simple-icons doesn't have it
              (e.target as HTMLImageElement).style.display = 'none';
              // Could fallback to text, but usually missing icon means typo or unsupported
            }}
          />
        </a>
      ))}
    </div>
  );
}
