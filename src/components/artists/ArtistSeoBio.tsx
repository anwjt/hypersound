'use client';

import React from 'react';
import { useParams } from 'next/navigation';

interface ArtistSeoBioProps {
  artist: {
    name: string;
    fullName?: string;
    label: string;
    style: string;
    description?: string;
    bio?: string;
    translations?: {
      [key: string]: {
        bio?: string;
      };
    };
  };
  className?: string;
}

export default function ArtistSeoBio({ artist, className }: ArtistSeoBioProps) {
  const params = useParams();
  const lang = (params?.lang as string) || 'en';
  const currentYear = new Date().getFullYear();
  
  const richBio = artist.translations?.[lang]?.bio || artist.translations?.['en']?.bio;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    "name": artist.name,
    "description": artist.description || (typeof richBio === 'string' ? richBio.replace(/<[^>]*>?/gm, '').substring(0, 160) : ''),
    "genre": artist.style,
  };

  // Consider richBio empty if it's just empty paragraphs
  const hasRichBio = richBio && richBio.replace(/<p><\/p>|<p><br><\/p>|\s/g, '').length > 0;

  if (hasRichBio) {
    return (
      <section className={`seo-bio-container ${className || ''}`} style={{ marginBottom: '2rem' }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <div 
          className="tiptap-content prose prose-invert max-w-none"
          style={{ color: 'var(--text-secondary)' }}
          dangerouslySetInnerHTML={{ __html: richBio }}
        />
      </section>
    );
  }

  // Fallback to old Thai template if no rich text bio exists
  return (
    <section className={`seo-bio-container ${className || ''}`} style={{ marginBottom: '2rem' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-primary)' }}>
        ประวัติของ {artist.name} คือใคร?
      </h2>
      <p style={{ fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
        <strong>{artist.name}</strong> {artist.fullName ? `(${artist.fullName})` : ''} เป็นศิลปินและโปรดิวเซอร์แนว {artist.style || 'อิเล็กทรอนิกส์'}  สังกัดค่าย {artist.label || 'HyperSound Space'} 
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
    </section>
  );
}
