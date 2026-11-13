'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Disc3, ArrowLeft, Compass } from 'lucide-react';

const COPY: Record<
  string,
  { code: string; title: string; desc: string; home: string; artists: string; sync: string }
> = {
  en: {
    code: 'ERROR 404 // SIGNAL LOST',
    title: 'Page Not Found',
    desc: 'The artist page, release, or frequency you are looking for does not exist or has been relocated.',
    home: 'Return Home',
    artists: 'Artist Roster',
    sync: 'Sync Catalog',
  },
  th: {
    code: 'ERROR 404 // ไม่พบสัญญาณหน้าเว็บ',
    title: 'ไม่พบหน้าที่คุณต้องการ',
    desc: 'หน้าศิลปิน ผลงานเพลง หรือลิงก์ที่คุณกำลังค้นหาอาจถูกย้ายหรือไม่มีอยู่ในระบบ',
    home: 'กลับสู่หน้าหลัก',
    artists: 'ทำเนียบศิลปิน',
    sync: 'Sync Licensing',
  },
  zh: {
    code: 'ERROR 404 // 页面信号丢失',
    title: '未找到该页面',
    desc: '你访问的艺人主页、音乐发行页面或链接可能已被移动或不存在。',
    home: '返回首页',
    artists: '艺人阵容',
    sync: '版权授权目录',
  },
  ko: {
    code: 'ERROR 404 // 페이지를 찾을 수 없음',
    title: '페이지를 찾을 수 없습니다',
    desc: '요청하신 아티스트 페이지, 발매 정보 또는 링크가 존재하지 않거나 이동되었습니다.',
    home: '홈으로 돌아가기',
    artists: '아티스트 로스터',
    sync: '싱크 카탈로그',
  },
};

export default function LocalizedNotFound() {
  const params = useParams();
  const lang = typeof params?.lang === 'string' && COPY[params.lang] ? params.lang : 'en';
  const copy = COPY[lang];

  return (
    <main
      style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '4rem 1.5rem',
        textAlign: 'center',
        background: '#070707',
        color: '#f5f5f5',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          fontFamily: 'var(--font-space-mono, monospace)',
          fontSize: '0.72rem',
          letterSpacing: '0.18em',
          color: '#a5b4fc',
          marginBottom: '1.25rem',
          padding: '6px 14px',
          borderRadius: '999px',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          background: 'rgba(255, 255, 255, 0.03)',
        }}
      >
        <Disc3 size={14} />
        <span>{copy.code}</span>
      </div>

      <h1
        style={{
          fontFamily: 'var(--font-space-grotesk, sans-serif)',
          fontSize: 'clamp(2.2rem, 5vw, 3.75rem)',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          margin: '0 0 1rem 0',
        }}
      >
        {copy.title}
      </h1>

      <p
        style={{
          maxWidth: '520px',
          color: '#a1a1aa',
          lineHeight: 1.7,
          margin: '0 0 2.25rem 0',
        }}
      >
        {copy.desc}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
        <Link
          href={`/${lang}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 22px',
            borderRadius: '999px',
            background: '#ffffff',
            color: '#070707',
            fontFamily: 'var(--font-space-mono, monospace)',
            fontSize: '0.74rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            textDecoration: 'none',
          }}
        >
          <ArrowLeft size={15} />
          <span>{copy.home}</span>
        </Link>
        <Link
          href={`/${lang}/artists`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 20px',
            borderRadius: '999px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#f5f5f5',
            fontFamily: 'var(--font-space-mono, monospace)',
            fontSize: '0.74rem',
            textTransform: 'uppercase',
            textDecoration: 'none',
          }}
        >
          <Compass size={15} />
          <span>{copy.artists}</span>
        </Link>
        <Link
          href={`/${lang}/sync`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 20px',
            borderRadius: '999px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#f5f5f5',
            fontFamily: 'var(--font-space-mono, monospace)',
            fontSize: '0.74rem',
            textTransform: 'uppercase',
            textDecoration: 'none',
          }}
        >
          <span>{copy.sync}</span>
        </Link>
      </div>
    </main>
  );
}

