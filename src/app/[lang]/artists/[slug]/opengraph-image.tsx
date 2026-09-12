import { ImageResponse } from 'next/og';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { LABEL_ROSTER } from '@/lib/artists';

export const alt = 'Hypersound Artist';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  // Default data
  let name = slug;
  let label = 'Hypersound Music';
  
  const rosterData = LABEL_ROSTER.find(a => a.slug === slug);
  if (rosterData) {
    name = rosterData.name;
    label = rosterData.label;
  }

  // Try DB
  try {
    const docRef = doc(db, 'artists', slug);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      name = data.name || name;
      label = data.label || label;
    }
  } catch (err) {
    console.error('Failed to fetch artist for OG image:', err);
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#080808',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background glow */}
        <div
          style={{
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, rgba(8,8,8,1) 50%)',
            zIndex: 0,
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1 }}>
          <div style={{ 
            fontSize: 48, 
            letterSpacing: '0.2em', 
            textTransform: 'uppercase', 
            color: 'rgba(255,255,255,0.5)',
            marginBottom: 20 
          }}>
            {label}
          </div>
          
          <div style={{ 
            fontSize: 120, 
            fontWeight: 'bold', 
            letterSpacing: '-0.02em',
            textAlign: 'center',
            background: 'linear-gradient(to bottom right, #ffffff, #aaaaaa)',
            backgroundClip: 'text',
            color: 'transparent',
            marginBottom: 40
          }}>
            {name}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', marginTop: 40 }}>
            {/* We use standard HTML img instead of next/image in ImageResponse */}
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 16
            }}>
              <div style={{ width: 24, height: 24, backgroundColor: 'black', borderRadius: 12 }} />
            </div>
            <div style={{ fontSize: 32, letterSpacing: '0.1em', fontWeight: 600 }}>
              HYPERSOUND SPACE
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
