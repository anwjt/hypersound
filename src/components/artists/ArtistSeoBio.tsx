'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { sanitizeHtml } from '@/lib/sanitize';

interface ArtistSeoBioProps {
  artist: {
    name: string;
    fullName?: string;
    label: string;
    style: string;
    description?: string;
    bio?: string | null;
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

  const richBio =
    artist.translations?.[lang]?.bio ||
    (lang === 'en' ? artist.bio || artist.translations?.['en']?.bio : null) ||
    artist.translations?.['en']?.bio ||
    artist.bio;

  const hasRichBio = richBio && richBio.replace(/<p><\/p>|<p><br><\/p>|\s/g, '').length > 0;

  if (hasRichBio && richBio) {
    const safeRichBio = sanitizeHtml(richBio);
    return (
      <section className={`seo-bio-container ${className || ''}`} style={{ marginBottom: '2rem' }}>
        <div
          className="tiptap-content prose prose-invert max-w-none"
          style={{ color: 'var(--text-secondary)', lineHeight: '1.75' }}
          dangerouslySetInnerHTML={{ __html: safeRichBio }}
        />
      </section>
    );
  }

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
    ? `${artist.name} ${artist.fullName && artist.fullName !== artist.name ? `(${artist.fullName})` : ''} เป็นศิลปินและโปรดิวเซอร์แนว ${artist.style || 'ดนตรีร่วมสมัย'} สังกัดค่าย ${artist.label || 'Hypersound Music'} ติดตามผลงานล่าสุดและการเดินทางทางดนตรีได้ที่นี่`
    : isChinese
    ? `${artist.name} ${artist.fullName && artist.fullName !== artist.name ? `(${artist.fullName})` : ''} 是隶属于 ${artist.label || 'Hypersound Music'} 的 ${artist.style || '现代音乐'} 艺人与音乐人。探索最新作品与艺术旅程。`
    : isKorean
    ? `${artist.name} ${artist.fullName && artist.fullName !== artist.name ? `(${artist.fullName})` : ''}는 ${artist.label || 'Hypersound Music'} 소속의 ${artist.style || '현대 음악'} 아티스트입니다. 최신 발매작과 음악적 여정을 확인해보세요.`
    : `${artist.name} ${artist.fullName && artist.fullName !== artist.name ? `(${artist.fullName})` : ''} is a ${artist.style || 'contemporary'} artist and producer under ${artist.label || 'Hypersound Music'}. Discover their latest releases and discography on Hypersound.`;

  return (
    <section className={`seo-bio-container ${className || ''}`} style={{ marginBottom: '2rem' }}>
      <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.85rem', color: 'var(--text-primary, var(--text))' }}>
        {headingText}
      </h2>
      <p style={{ fontSize: '1.02rem', lineHeight: '1.75', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
        {bodyText}
      </p>

      {artist.description && (
        <p style={{ fontSize: '0.95rem', lineHeight: '1.65', marginBottom: '1rem', color: 'var(--text-secondary)', opacity: 0.9 }}>
          {artist.description}
        </p>
      )}
    </section>
  );
}
