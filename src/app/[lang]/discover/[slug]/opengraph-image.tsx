import { ImageResponse } from 'next/og';
import { getCachedArticle } from '@/lib/fetchers';

export const alt = 'Hypersound Discover Article';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

function parseSlug(slug: string) {
  return slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  let title = `Discover: ${parseSlug(slug)}`;
  let category = 'TOPIC';
  
  try {
    const data = await getCachedArticle(slug);
    if (data) {
      // We'll use the english title as a fallback if language isn't available in OG generation easily
      title = data.translations?.['en']?.title || data.title || title;
      category = data.category || category;
    }
  } catch (err) {
    console.error('Failed to fetch discover article for OG image:', err);
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          backgroundColor: '#050505',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
          padding: '80px',
        }}
      >
        {/* Accent glow */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            right: '-20%',
            width: '80%',
            height: '80%',
            background: 'radial-gradient(circle at center, rgba(200,200,255,0.15) 0%, rgba(5,5,5,0) 70%)',
            zIndex: 0,
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', zIndex: 1, width: '100%' }}>
          <div style={{ 
            fontSize: 32, 
            letterSpacing: '0.2em', 
            textTransform: 'uppercase', 
            color: 'rgba(255,255,255,0.5)',
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
          }}>
            <span style={{ color: '#00E5FF' }}>DISCOVER</span> 
            <span style={{ margin: '0 16px' }}>/</span> 
            <span>{category}</span>
          </div>
          
          <div style={{ 
            fontSize: 78, 
            fontWeight: 'bold', 
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: 'white',
            marginBottom: 60,
            maxWidth: '900px',
            maxHeight: '280px',
            overflow: 'hidden'
          }}>
            {title.length > 90 ? `${title.slice(0, 87)}...` : title}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', marginTop: 'auto' }}>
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
