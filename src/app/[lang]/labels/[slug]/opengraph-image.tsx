import { ImageResponse } from 'next/og';

export const alt = 'Hypersound Label Division';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const LABEL_MAP: Record<string, { name: string; color: string; desc: string; division: string }> = {
  'asap-label': {
    name: 'ASAP MUSIC LABEL',
    color: '#FF4D9E',
    desc: 'The frontier of hyper-pop, modern K-Pop, and vibrant future sounds.',
    division: 'DIV-01',
  },
  'drxamcore-lab': {
    name: 'DRXAMCORE LAB',
    color: '#C800FF',
    desc: 'Underground phonk, raw jersey club, and unfiltered energy.',
    division: 'DIV-02',
  },
  'unseen-records': {
    name: 'UN:SEEN RECORDS',
    color: '#00E5FF',
    desc: 'Anonymous, cryptic, and experimental electronic soundscapes.',
    division: 'DIV-03',
  },
  'hypersound-cn-labels': {
    name: 'HypeSound CN Labels',
    color: '#FF3D00',
    desc: 'Bridging traditional compositions with grand cinematic OST productions.',
    division: 'DIV-04',
  },
  'm3an-division': {
    name: 'M3AN division',
    color: '#C8A84B',
    desc: 'Elegant modern pop blending traditional strings with contemporary production.',
    division: 'DIV-05',
  },
  'kagi-division': {
    name: 'Kagi Division',
    color: '#00FF6E',
    desc: 'Electronic perfection bridging human emotion and machine precision.',
    division: 'DIV-06',
  },
};

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const label = LABEL_MAP[slug] || {
    name: slug.toUpperCase(),
    color: '#FFFFFF',
    desc: 'Official Record Label Division under Hypersound Music.',
    division: 'LABEL',
  };

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          backgroundColor: '#070707',
          color: 'white',
          padding: '80px',
          position: 'relative',
          overflow: 'hidden',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Subtle Ambient Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            right: '-10%',
            width: '600px',
            height: '600px',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${label.color}33 0%, rgba(7,7,7,0) 70%)`,
          }}
        />

        {/* Top Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <span
              style={{
                fontSize: '20px',
                fontWeight: 700,
                letterSpacing: '0.2em',
                color: '#888',
              }}
            >
              HYPERSOUND MUSIC
            </span>
            <span style={{ color: '#444' }}>//</span>
            <span
              style={{
                fontSize: '16px',
                fontFamily: 'monospace',
                color: label.color,
                border: `1px solid ${label.color}66`,
                padding: '4px 12px',
                borderRadius: '4px',
              }}
            >
              {label.division}
            </span>
          </div>

          <span
            style={{
              fontSize: '16px',
              fontFamily: 'monospace',
              color: '#666',
            }}
          >
            44.1kHz · MASTER CATALOG
          </span>
        </div>

        {/* Center Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            maxWidth: '900px',
          }}
        >
          <h1
            style={{
              fontSize: '68px',
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: '#FFFFFF',
              margin: 0,
            }}
          >
            {label.name}
          </h1>
          <p
            style={{
              fontSize: '24px',
              color: '#999',
              lineHeight: 1.4,
              margin: 0,
            }}
          >
            {label.desc}
          </p>
        </div>

        {/* Bottom Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            borderTop: '1px solid #222',
            paddingTop: '24px',
          }}
        >
          <span
            style={{
              fontSize: '16px',
              color: '#555',
              fontFamily: 'monospace',
            }}
          >
            https://hypersound.space
          </span>
          <span
            style={{
              fontSize: '16px',
              color: '#555',
            }}
          >
            Where Sound Becomes Identity
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
