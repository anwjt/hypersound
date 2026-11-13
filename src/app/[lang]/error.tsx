'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { RotateCcw, ArrowLeft } from 'lucide-react';

export default function LocalizedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const params = useParams();
  const lang = typeof params?.lang === 'string' ? params.lang : 'en';

  useEffect(() => {
    console.error('Route boundary caught error:', error);
  }, [error]);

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
      <span
        style={{
          fontFamily: 'var(--font-space-mono, monospace)',
          fontSize: '0.72rem',
          letterSpacing: '0.2em',
          color: '#fda4af',
          marginBottom: '1rem',
        }}
      >
        AUDIO STREAM INTERRUPTED
      </span>
      <h1
        style={{
          fontFamily: 'var(--font-space-grotesk, sans-serif)',
          fontSize: 'clamp(1.9rem, 4.5vw, 3rem)',
          fontWeight: 800,
          margin: '0 0 1rem 0',
        }}
      >
        Something went wrong
      </h1>
      <p style={{ maxWidth: '500px', color: '#a1a1aa', lineHeight: 1.65, margin: '0 0 2rem 0' }}>
        We could not render this section right now. You can retry loading or return to Hypersound Music home.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 22px',
            borderRadius: '999px',
            background: '#ffffff',
            color: '#070707',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'var(--font-space-mono, monospace)',
            fontSize: '0.74rem',
            fontWeight: 700,
            textTransform: 'uppercase',
          }}
        >
          <RotateCcw size={15} />
          <span>Try Again</span>
        </button>
        <Link
          href={`/${lang}`}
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
          <ArrowLeft size={15} />
          <span>Home</span>
        </Link>
      </div>
    </main>
  );
}

