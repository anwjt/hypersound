import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { LABEL_ROSTER } from '@/lib/artists';

export async function GET() {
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
