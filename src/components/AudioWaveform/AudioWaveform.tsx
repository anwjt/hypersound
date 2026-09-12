'use client';

import React, { useState, useEffect } from 'react';
import styles from './AudioWaveform.module.css';

interface AudioWaveformProps {
  label?: string;
  active?: boolean;
}

export default function AudioWaveform({ 
  label = "STUDIO MASTER // 44.1kHz 24-BIT", 
  active = true 
}: AudioWaveformProps) {
  // 24 animated equalizer bars with varied heights and speeds
  const [bars, setBars] = useState<number[]>([]);

  useEffect(() => {
    // Generate initial dynamic bar heights
    const initial = Array.from({ length: 24 }, () => Math.floor(Math.random() * 65) + 20);
    setBars(initial);
  }, []);

  return (
    <div className={styles.container} aria-hidden="true">
      <div className={styles.header}>
        <div className={styles.liveIndicator}>
          <span className={`${styles.liveDot} ${active ? styles.pulsing : ''}`} />
          <span className={styles.liveText}>{label}</span>
        </div>
        <div className={styles.metaFreq}>
          <span>20Hz</span>
          <span>1kHz</span>
          <span>20kHz</span>
        </div>
      </div>
      
      <div className={styles.spectrumBar}>
        {bars.map((height, i) => (
          <div
            key={i}
            className={styles.barColumn}
            style={{
              height: `${height}%`,
              animationDelay: `${(i * 0.08) % 1.2}s`,
              animationDuration: `${0.6 + (i % 5) * 0.18}s`
            }}
          />
        ))}
      </div>
    </div>
  );
}
