'use client'

import React from 'react'
import styles from './PlatformMarquee.module.css'

const PLATFORMS = [
  { name: 'Spotify', slug: 'spotify' },
  { name: 'Apple Music', slug: 'applemusic' },
  { name: 'YouTube Music', slug: 'youtubemusic' },
  { name: 'YouTube', slug: 'youtube' },
  { name: 'TikTok', slug: 'tiktok' },
  { name: 'Meta', slug: 'meta' },
  { name: 'Facebook', slug: 'facebook' },
  { name: 'Tidal', slug: 'tidal' },
  { name: 'SoundCloud', slug: 'soundcloud' },
  { name: 'Deezer', slug: 'deezer' },
  { name: 'Pandora', slug: 'pandora' },
  { name: 'Audiomack', slug: 'audiomack' },
  { name: 'NetEase', slug: 'neteasecloudmusic' },
  { name: 'iHeartRadio', slug: 'iheartradio' },
  { name: 'Mixcloud', slug: 'mixcloud' },
  { name: 'Peloton', slug: 'peloton' },
  { name: 'Pretzel', slug: 'pretzel' },
]

export default function PlatformMarquee() {
  return (
    <div className={styles.marqueeContainer}>
      <div className={styles.marqueeContent}>
        <div className={styles.marqueeGroup}>
          {PLATFORMS.map((platform, i) => (
            <div key={i} className={styles.platformIcon} title={platform.name}>
              {/* Using standard img for external CDN because Next/Image needs host config */}
              <img 
                src={`https://cdn.simpleicons.org/${platform.slug}/white`} 
                alt={`${platform.name} logo`} 
                className={styles.iconImg}
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).parentElement!.style.display = 'none';
                }}
              />
            </div>
          ))}
        </div>
        <div aria-hidden="true" className={styles.marqueeGroup}>
          {PLATFORMS.map((platform, i) => (
            <div key={`dup-${i}`} className={styles.platformIcon} title={platform.name}>
              <img 
                src={`https://cdn.simpleicons.org/${platform.slug}/white`} 
                alt={`${platform.name} logo`} 
                className={styles.iconImg}
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).parentElement!.style.display = 'none';
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
