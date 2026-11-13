'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Copy, Check, Mail, ExternalLink } from 'lucide-react';
import { sanitizeHtml } from '@/lib/sanitize';

interface ArtistSeoBioProps {
  artist: {
    slug?: string;
    name: string;
    fullName?: string;
    label: string;
    style: string;
    description?: string;
    bio?: string | null;
    bookingEmail?: string | null;
    epkBioShort?: string | null;
    wikidataUrl?: string | null;
    musicBrainzId?: string | null;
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
  const [copiedEpk, setCopiedEpk] = useState(false);

  const richBio =
    artist.translations?.[lang]?.bio ||
    (lang === 'en' ? artist.bio || artist.translations?.['en']?.bio : null) ||
    artist.translations?.['en']?.bio ||
    artist.bio;

  const hasRichBio = richBio && richBio.replace(/<p><\/p>|<p><br><\/p>|\s/g, '').length > 0;
  const plainBioForEpk =
    artist.epkBioShort ||
    (richBio ? richBio.replace(/<[^>]*>?/gm, '').trim() : '') ||
    artist.description ||
    `${artist.name} is an official recording artist under ${artist.label} (Hypersound Music).`;

  const handleCopyEpk = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(plainBioForEpk);
      setCopiedEpk(true);
      setTimeout(() => setCopiedEpk(false), 2000);
    }
  };

  const renderEpkBar = () => (
    <div
      style={{
        marginTop: '1.5rem',
        padding: '1rem 1.25rem',
        borderRadius: '10px',
        border: '1px solid var(--border, rgba(255,255,255,0.12))',
        background: 'var(--surface, rgba(255,255,255,0.03))',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.6 }}>
          PRESS &amp; LICENSING EPK
        </span>
        {artist.bookingEmail ? (
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Management / Press: <a href={`mailto:${artist.bookingEmail}`} style={{ textDecoration: 'underline', color: 'var(--text)' }}>{artist.bookingEmail}</a>
          </span>
        ) : (
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {artist.label} — Official Artist Profile &amp; Master Catalog
          </span>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={handleCopyEpk}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid var(--border, rgba(255,255,255,0.16))',
            background: 'transparent',
            color: 'var(--text)',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}
        >
          {copiedEpk ? <Check size={14} /> : <Copy size={14} />}
          {copiedEpk ? 'EPK Bio Copied' : 'Copy Press Bio'}
        </button>
        <Link
          href={`/${lang}/sync`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid var(--border, rgba(255,255,255,0.16))',
            color: 'var(--text-secondary)',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}
        >
          <Mail size={13} /> Sync License
        </Link>
        {artist.wikidataUrl && /^https?:\/\//i.test(artist.wikidataUrl) && (
          <a
            href={artist.wikidataUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 10px',
              borderRadius: '6px',
              border: '1px solid var(--border, rgba(255,255,255,0.16))',
              color: 'var(--text-secondary)',
              fontSize: '0.72rem',
            }}
          >
            Wikidata <ExternalLink size={12} />
          </a>
        )}
      </div>
    </div>
  );

  if (hasRichBio && richBio) {
    const safeRichBio = sanitizeHtml(richBio);
    return (
      <section className={`seo-bio-container ${className || ''}`} style={{ marginBottom: '2rem' }}>
        <div
          className="tiptap-content max-w-none"
          style={{ color: 'var(--text-secondary)', lineHeight: '1.75' }}
          dangerouslySetInnerHTML={{ __html: safeRichBio }}
        />
        {renderEpkBar()}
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
      {renderEpkBar()}
    </section>
  );
}
