import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const { path, referrer, userAgent, title, screenWidth } = data;

    // Filter out bots if possible, or basic unwanted tracking
    if (userAgent && userAgent.toLowerCase().includes('bot')) {
      return NextResponse.json({ success: true, note: 'ignored bot' });
    }

    // Save to Firebase
    await addDoc(collection(db, 'page_views'), {
      path: path || '/',
      referrer: referrer || '',
      userAgent: userAgent || '',
      title: title || '',
      screenWidth: screenWidth || 0,
      timestamp: serverTimestamp(), // Use Firestore server time
      createdAt: new Date().toISOString() // Fallback string for easy client sorting
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Tracking Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to track' }, { status: 500 });
  }
}
