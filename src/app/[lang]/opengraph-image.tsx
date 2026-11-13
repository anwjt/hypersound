import { ImageResponse } from 'next/og';
import { getCachedSettings } from '@/lib/fetchers';

export const alt = 'Hypersound Music - Independent Record Collective';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;

  let siteName = 'Hypersound Music';
  let heroTitle = 'Redefining the Sound of Tomorrow.';
  let domain = 'hypersound.space';

  try {
    const [hpData, genData] = await Promise.all([
      getCachedSettings('homepage'),
      getCachedSettings('general')
    ]);

    if (genData?.siteName) siteName = genData.siteName;
    if (genData?.domain) domain = genData.domain;
    if (hpData?.translations?.[lang]?.heroTitle) {
      heroTitle = hpData.translations[lang].heroTitle;
    } else if (hpData?.heroTitle) {
      heroTitle = hpData.heroTitle;
    }
  } catch {
    // defaults
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px 80px',
          backgroundColor: '#070709',
          backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(255, 77, 158, 0.18) 0%, transparent 40%), radial-gradient(circle at 20% 80%, rgba(0, 229, 255, 0.15) 0%, transparent 45%)',
          color: '#ffffff',
          position: 'relative',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                backgroundColor: '#ffffff',
                boxShadow: '0 0 16px rgba(255, 255, 255, 0.8)',
              }}
            />
            <span style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '0.12em' }}>
              {siteName.toUpperCase()}
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '8px 20px',
              borderRadius: '999px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              fontSize: '15px',
              fontWeight: 600,
              letterSpacing: '0.1em',
              color: 'rgba(255, 255, 255, 0.8)',
            }}
          >
            CATALOG // 2026
          </div>
        </div>

        {/* Center content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '980px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span
              style={{
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.2em',
                color: '#FF4D9E',
                textTransform: 'uppercase',
              }}
            >
              INDEPENDENT RECORD COLLECTIVE
            </span>
            <span style={{ color: 'rgba(255, 255, 255, 0.4)' }}>//</span>
            <span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.6)', letterSpacing: '0.1em' }}>
              06 ACTIVE DIVISIONS
            </span>
          </div>

          <h1
            style={{
              fontSize: '56px',
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              margin: 0,
              color: '#ffffff',
            }}
          >
            {heroTitle}
          </h1>

          <p
            style={{
              fontSize: '22px',
              color: 'rgba(255, 255, 255, 0.65)',
              margin: 0,
              lineHeight: 1.4,
            }}
          >
            K-Pop · Phonk · Cybernetic Electronic · Melodic Pop · Experimental
          </p>
        </div>

        {/* Bottom bar with division badges */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            paddingTop: '30px',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', gap: '16px' }}>
            {['ASAP MUSIC LABEL', 'DRXAMCORE LAB', 'UN:SEEN', 'HypeSound CN', 'M3AN', 'KAGI'].map((badge) => (
              <span
                key={badge}
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  color: 'rgba(255, 255, 255, 0.75)',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  padding: '6px 14px',
                  borderRadius: '6px',
                }}
              >
                {badge}
              </span>
            ))}
          </div>

          <span
            style={{
              fontSize: '16px',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#00E5FF',
            }}
          >
            {domain}
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
