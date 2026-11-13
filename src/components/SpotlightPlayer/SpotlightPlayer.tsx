'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Disc3,
  X,
  ExternalLink,
} from 'lucide-react';
import { trackClientEvent } from '@/components/Tracker';
import styles from './SpotlightPlayer.module.css';

export interface SpotlightTrack {
  id: string;
  title: string;
  artist: string;
  artistSlug: string;
  label: string;
  cover: string;
}

const DEFAULT_SPOTLIGHT_TRACKS: SpotlightTrack[] = [
  {
    id: '5Xiw5n7oQXY',
    title: 'I Said It Anyway',
    artist: 'mochix',
    artistSlug: 'mochix',
    label: 'ASAP MUSIC LABEL',
    cover: 'https://i.ytimg.com/vi/5Xiw5n7oQXY/hqdefault.jpg',
  },
  {
    id: 'q_vWTuNdd18',
    title: 'Moonrise (Through Mirrors of Death)',
    artist: 'Nevermore.',
    artistSlug: 'nevermore',
    label: 'DRXAMCORE LAB',
    cover: 'https://i.ytimg.com/vi/q_vWTuNdd18/hqdefault.jpg',
  },
  {
    id: 'fGntYTOMOJU',
    title: 'Accendio (Cover)',
    artist: 'mochix',
    artistSlug: 'mochix',
    label: 'ASAP MUSIC LABEL',
    cover: 'https://i.ytimg.com/vi/fGntYTOMOJU/hqdefault.jpg',
  },
];

export default function SpotlightPlayer({ tracks }: { tracks?: SpotlightTrack[] }) {
  const params = useParams();
  const lang = (params?.lang as string) || 'en';
  const trackList = tracks && tracks.length > 0 ? tracks : DEFAULT_SPOTLIGHT_TRACKS;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasActivated, setHasActivated] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMinimized, setIsMinimized] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const currentTrack = trackList[currentIndex % trackList.length];

  const sendPlayerCommand = (func: string) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func, args: [] }),
        'https://www.youtube.com'
      );
    } catch {
      // Ignore cross-origin timing errors before player init
    }
  };

  useEffect(() => {
    if (!hasActivated) return;
    if (isPlaying) {
      sendPlayerCommand('playVideo');
    } else {
      sendPlayerCommand('pauseVideo');
    }
  }, [isPlaying, hasActivated]);

  const handleTogglePlay = () => {
    if (!hasActivated) {
      setHasActivated(true);
      setIsPlaying(true);
      setIsExpanded(true);
      setIsMinimized(false);
      trackClientEvent('spotlight_play', {
        track: currentTrack.title,
        artist: currentTrack.artist,
        videoId: currentTrack.id,
      });
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % trackList.length;
    setCurrentIndex(nextIdx);
    if (hasActivated) setIsPlaying(true);
    trackClientEvent('spotlight_next', { track: trackList[nextIdx].title });
  };

  const handlePrev = () => {
    const prevIdx = (currentIndex - 1 + trackList.length) % trackList.length;
    setCurrentIndex(prevIdx);
    if (hasActivated) setIsPlaying(true);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (hasActivated) {
      sendPlayerCommand(nextMuted ? 'mute' : 'unMute');
    }
  };

  if (isMinimized) {
    return (
      <div className={styles.dockMinimized}>
        <button
          type="button"
          className={styles.pillBtn}
          onClick={() => setIsMinimized(false)}
          aria-label="Open Spotlight Player"
        >
          <span className={`${styles.liveDot} ${isPlaying ? styles.liveDotActive : ''}`} />
          <Disc3 size={15} className={isPlaying ? styles.spinSlow : ''} />
          <span className={styles.pillText}>
            {isPlaying ? `${currentTrack.artist} — ${currentTrack.title}` : 'SPOTLIGHT AUDIO'}
          </span>
        </button>
      </div>
    );
  }

  return (
    <aside className={styles.dockContainer} aria-label="Spotlight Audio Player">
      {hasActivated && (
        <div className={`${styles.videoDrawer} ${isExpanded ? styles.videoDrawerOpen : styles.videoDrawerHidden}`}>
          <div className={styles.videoHeader}>
            <span className={styles.videoBadge}>HYPERSOUND // SPOTLIGHT</span>
            <Link
              href={`/${lang}/artists/${currentTrack.artistSlug}`}
              className={styles.artistLink}
            >
              {currentTrack.artist} <ExternalLink size={11} />
            </Link>
          </div>
          <div className={styles.iframeWrap}>
            <iframe
              ref={iframeRef}
              key={currentTrack.id}
              src={`https://www.youtube-nocookie.com/embed/${currentTrack.id}?enablejsapi=1&autoplay=1&rel=0&modestbranding=1`}
              title={`${currentTrack.artist} - ${currentTrack.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className={styles.iframe}
            />
          </div>
        </div>
      )}

      <div className={styles.playerBar}>
        <div className={styles.coverBox}>
          <img src={currentTrack.cover} alt={currentTrack.title} className={styles.coverImg} />
        </div>

        <div className={styles.meta}>
          <div className={styles.badgeRow}>
            <span className={styles.spotlightBadge}>SPOTLIGHT</span>
            <span className={styles.labelName}>{currentTrack.label}</span>
          </div>
          <div className={styles.trackTitle}>{currentTrack.title}</div>
          <Link href={`/${lang}/artists/${currentTrack.artistSlug}`} className={styles.trackArtist}>
            {currentTrack.artist}
          </Link>
        </div>

        <div className={styles.controls}>
          <button type="button" className={styles.iconBtn} onClick={handlePrev} aria-label="Previous track">
            <SkipBack size={16} />
          </button>
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.playBtn}`}
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
          </button>
          <button type="button" className={styles.iconBtn} onClick={handleNext} aria-label="Next track">
            <SkipForward size={16} />
          </button>
          <button type="button" className={styles.iconBtn} onClick={handleToggleMute} aria-label={isMuted ? 'Unmute' : 'Mute'}>
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          {hasActivated && (
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-label={isExpanded ? 'Collapse player video' : 'Expand player video'}
            >
              {isExpanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          )}
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setIsMinimized(true)}
            aria-label="Minimize player"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
