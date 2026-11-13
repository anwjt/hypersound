import Link from 'next/link';

export default function RootNotFound() {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#070707',
          color: '#f5f5f5',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          textAlign: 'center',
          padding: '2rem',
        }}
      >
        <p style={{ fontSize: '0.75rem', letterSpacing: '0.2em', color: '#a5b4fc', marginBottom: '0.75rem' }}>
          HYPERSOUND MUSIC · 404
        </p>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', margin: '0 0 1rem 0' }}>Page Not Found</h1>
        <p style={{ color: '#a1a1aa', maxWidth: '460px', marginBottom: '2rem', lineHeight: 1.6 }}>
          The requested URL could not be found on Hypersound Music.
        </p>
        <Link
          href="/en"
          style={{
            padding: '12px 24px',
            borderRadius: '999px',
            background: '#ffffff',
            color: '#070707',
            fontWeight: 700,
            fontSize: '0.8rem',
            textDecoration: 'none',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          Back to Hypersound
        </Link>
      </body>
    </html>
  );
}

