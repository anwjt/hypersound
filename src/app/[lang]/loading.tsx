export default function LocalizedLoading() {
  return (
    <div
      style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#070707',
        color: '#a1a1aa',
        gap: '14px',
      }}
      aria-busy="true"
      aria-label="Loading Hypersound Music"
    >
      <div
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '999px',
          border: '2px solid rgba(255, 255, 255, 0.14)',
          borderTopColor: '#a5b4fc',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <span
        style={{
          fontFamily: 'var(--font-space-mono, monospace)',
          fontSize: '0.68rem',
          letterSpacing: '0.22em',
          textTransform: 'uppercase',
        }}
      >
        LOADING CATALOG...
      </span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

