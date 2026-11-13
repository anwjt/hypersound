'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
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
        <p style={{ fontSize: '0.75rem', letterSpacing: '0.2em', color: '#fda4af', marginBottom: '0.75rem' }}>
          SYSTEM RECOVERY
        </p>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', margin: '0 0 1rem 0' }}>
          Unexpected Application Error
        </h1>
        <p style={{ color: '#a1a1aa', maxWidth: '460px', marginBottom: '2rem', lineHeight: 1.6 }}>
          A critical runtime error occurred. Reload to restore the application.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            padding: '12px 24px',
            borderRadius: '999px',
            background: '#ffffff',
            color: '#070707',
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          Reload Page
        </button>
      </body>
    </html>
  );
}

