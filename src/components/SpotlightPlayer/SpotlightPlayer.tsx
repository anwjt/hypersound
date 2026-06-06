'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { Play, Pause, SkipForward, SkipBack, Volume2 } from 'lucide-react'
import styles from './SpotlightPlayer.module.css'

interface Track {
  id: string
  title: string
  artist: string
  cover: string
}

const SPOTLIGHT_TRACKS: Track[] = [
  {
    id: '5Xiw5n7oQXY',
    title: 'I Said It Anyway',
    artist: 'mochix',
    cover: 'https://i.ytimg.com/vi/5Xiw5n7oQXY/hq720.jpg?sqp=-oaymwEKCKAGEMIDIABIWg&rs=AMzJL3lX4eKdoSOMmnf-wBAh4wvqZG-Xgg',
  },
  {
    id: 'q_vWTuNdd18',
    title: 'Moonrise (Through Mirrors of Death)',
    artist: 'Nevermore.',
    cover: 'https://i.ytimg.com/vi/q_vWTuNdd18/hq720.jpg?sqp=-oaymwEXCKAGEMIDIAQqCwjVARCqCBh4INgESFo&rs=AMzJL3nMBuLYwSUcQry4IxpZFqBy1BvlSw',
  },
  {
    id: 'fGntYTOMOJU',
    title: 'Accendio (Cover)',
    artist: 'mochix',
    cover: 'https://i.ytimg.com/vi/fGntYTOMOJU/hq720.jpg?sqp=-oaymwEKCKAGEMIDIABIWg&rs=AMzJL3k4ue2Tvb18PNwNyIV9pGP3JozVLw',
  }
]

export default function SpotlightPlayer() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  const currentTrack = SPOTLIGHT_TRACKS[currentIndex]

  // Simulate progress
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            handleNext()
            return 0
          }
          return prev + 1
        })
      }, 300) // update roughly every 300ms
    }
    return () => clearInterval(interval)
  }, [isPlaying, currentIndex])

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % SPOTLIGHT_TRACKS.length)
    setProgress(0)
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + SPOTLIGHT_TRACKS.length) % SPOTLIGHT_TRACKS.length)
    setProgress(0)
  }

  const togglePlay = () => setIsPlaying(!isPlaying)

  return (
    <div className={styles.spotlightWrapper}>
      <div className={styles.playerCard}>
        <div className={styles.playerBg}>
          <Image src={currentTrack.cover} alt="blur" fill className={styles.bgImage} />
          <div className={styles.bgOverlay} />
        </div>
        
        <div className={styles.playerContent}>
          <div className={styles.coverWrapper}>
            <Image src={currentTrack.cover} alt={currentTrack.title} width={80} height={80} className={styles.coverImage} />
          </div>
          
          <div className={styles.trackInfo}>
            <div className={styles.spotlightBadge}>SPOTLIGHT</div>
            <h3 className={styles.trackTitle}>{currentTrack.title}</h3>
            <p className={styles.trackArtist}>{currentTrack.artist}</p>
          </div>
          
          <div className={styles.controls}>
            <button className={styles.iconBtn} onClick={handlePrev}>
              <SkipBack size={20} />
            </button>
            <button className={`${styles.iconBtn} ${styles.playBtn}`} onClick={togglePlay}>
              {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
            </button>
            <button className={styles.iconBtn} onClick={handleNext}>
              <SkipForward size={20} />
            </button>
          </div>
          
          <div className={styles.volume}>
            <Volume2 size={18} />
          </div>
        </div>
        
        {/* Progress bar */}
        <div className={styles.progressBarWrapper}>
          <div className={styles.progressBar} style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}
