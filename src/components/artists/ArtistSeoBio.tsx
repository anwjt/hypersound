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
  lang?: string;
  className?: string;
}

export default function ArtistSeoBio({ artist, lang: propLang, className }: ArtistSeoBioProps) {
  const params = useParams();
  const lang = propLang || (params?.lang as string) || 'en';
  const currentYear = new Date().getFullYear();
  
  // Prefer active language translation, then English translation, then root bio
  const richBio = artist.translations?.[lang]?.bio 
    || (lang === 'en' ? (artist.bio || artist.translations?.['en']?.bio) : null)
    || artist.translations?.['en']?.bio
    || artist.bio;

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
          style={{ color: 'var(--text-secondary)', lineHeight: '1.7' }}
          dangerouslySetInnerHTML={{ __html: richBio }}
        />
      </section>
    );
  }

  // Multilingual fallback template if no rich bio exists
  const isThai = lang === 'th';
  const isChinese = lang === 'zh';
  const isKorean = lang === 'ko';

  const headingText = isThai 
    ? `ประวัติของ ${artist.name}`
    : isChinese
    ? `关于 ${artist.name}`
    : isKorean
    ? `${artist.name} 소개`
    : `About ${artist.name}`;

  const bodyText = isThai
    ? `${artist.name} ${artist.fullName ? `(${artist.fullName})` : ''} เป็นศิลปินและโปรดิวเซอร์แนว ${artist.style || 'ดนตรีร่วมสมัย'} สังกัดค่าย ${artist.label || 'Hypersound Music'} ติดตามผลงานล่าสุดและการเดินทางทางดนตรีได้ที่นี่`
    : isChinese
    ? `${artist.name} ${artist.fullName ? `(${artist.fullName})` : ''} 是隶属于 ${artist.label || 'Hypersound Music'} 的 ${artist.style || '现代音乐'} 艺人与音乐人。探索最新作品与艺术旅程。`
    : isKorean
    ? `${artist.name} ${artist.fullName ? `(${artist.fullName})` : ''}는 ${artist.label || 'Hypersound Music'} 소속의 ${artist.style || '현대 음악'} 아티스트입니다. 최신 발매작과 음악적 여정을 확인해보세요.`
    : `${artist.name} ${artist.fullName ? `(${artist.fullName})` : ''} is a ${artist.style || 'contemporary'} artist and producer under ${artist.label || 'Hypersound Music'}. Discover their latest releases and discography on Hypersound.`;

  return (
    <section className={`seo-bio-container ${className || ''}`} style={{ marginBottom: '2rem' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h2 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--text-primary)' }}>
        {headingText}
      </h2>
      <p style={{ fontSize: '1.05rem', lineHeight: '1.7', marginBottom: '1.25rem', color: 'var(--text-secondary)' }}>
        {bodyText}
      </p>
      
      {artist.description && (
        <p style={{ fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1rem', color: 'var(--text-secondary)', opacity: 0.9 }}>
          {artist.description}
        </p>
      )}
    </section>
  );
}
