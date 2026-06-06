import React from 'react';

interface ArtistSeoBioProps {
  artist: {
    name: string;
    fullName?: string;
    label: string;
    style: string;
    description?: string;
    bio?: string;
  };
  className?: string;
}

export default function ArtistSeoBio({ artist, className }: ArtistSeoBioProps) {
  const currentYear = new Date().getFullYear();
  
  return (
    <div className={`seo-bio-container ${className || ''}`} style={{ marginBottom: '2rem' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-primary)' }}>
        ประวัติของ {artist.name} คือใคร?
      </h2>
      <p style={{ fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
        <strong>{artist.name}</strong> {artist.fullName ? `(${artist.fullName})` : ''} เป็นศิลปินและโปรดิวเซอร์แนว {artist.style || 'อิเล็กทรอนิกส์'} ชาวไทย สังกัดค่าย {artist.label || 'HyperSound Space'} 
        มีผลงานล่าสุดในปี {currentYear} สามารถติดตามผลงานเพลงและอัปเดตใหม่ๆ ได้ที่นี่
      </p>
      
      {artist.description && (
        <p style={{ fontSize: '1rem', lineHeight: '1.6', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
          {artist.description}
        </p>
      )}
      
      {artist.bio && (
        <div 
          style={{ fontSize: '1rem', lineHeight: '1.6', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}
        >
          {artist.bio}
        </div>
      )}
    </div>
  );
}
