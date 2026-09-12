import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { LABEL_ROSTER } from '@/lib/artists';

export async function GET(req: NextRequest) {
  // Security verification: require secret key to prevent unauthorized database wipes/overwrites
  const { searchParams } = new URL(req.url);
  const authHeader = req.headers.get('authorization') || req.headers.get('x-admin-secret');
  const queryKey = searchParams.get('key');
  const expectedSecret = process.env.ADMIN_SEED_SECRET;

  const isAuthorized = 
    (expectedSecret && (authHeader === `Bearer ${expectedSecret}` || authHeader === expectedSecret || queryKey === expectedSecret)) ||
    (process.env.NODE_ENV === 'development' && queryKey === 'dev-seed-admin');

  if (!isAuthorized) {
    return NextResponse.json({ 
      success: false, 
      error: 'Unauthorized. Admin key required to execute seed operations.' 
    }, { status: 401 });
  }

  try {
    let successCount = 0;
    
    for (const artist of LABEL_ROSTER) {
      const { slug, name, fullName, label, description, bio, style, image, platformLinks } = artist;
      
      const artistData = {
        slug,
        name,
        fullName,
        label,
        description,
        bio: bio || '',
        style,
        image: image || '',
        platformLinks: platformLinks || []
      };
      
      await setDoc(doc(db, 'artists', slug), artistData, { merge: true });
      successCount++;
    }
    
    return NextResponse.json({ 
      success: true, 
      message: `Successfully seeded ${successCount} artists to Firebase Firestore.` 
    });
  } catch (error: any) {
    console.error('Seed Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || 'Unknown error occurred during seeding.' 
    }, { status: 500 });
  }
}
