import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';

export async function POST(req: Request) {
  try {
    const formData = await req.json();

    // Get IP Address
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    let ip = '';
    
    if (forwardedFor) {
      ip = forwardedFor.split(',')[0].trim();
    } else if (realIp) {
      ip = realIp;
    }

    if (!ip) {
      ip = 'unknown';
    }

    const { email } = formData;
    if (!email) {
      return NextResponse.json({ success: false, error: 'Email is required.' }, { status: 400 });
    }

    const submissionsRef = collection(db, 'distribution_submissions');

    // To avoid complex composite indexes without setup, we will query by IP and Email separately,
    // or just fetch all pending/reviewed and check locally if it's small, OR check just IP and Email in two queries.
    // Let's do two separate queries to ensure we catch both.
    
    // Query 1: Check by IP
    const qIp = query(submissionsRef, where('ip', '==', ip));
    const ipSnapshot = await getDocs(qIp);
    const hasPendingIp = ipSnapshot.docs.some(doc => {
      const data = doc.data();
      return data.status !== 'Contacted';
    });

    if (hasPendingIp && ip !== 'unknown' && ip !== '127.0.0.1' && ip !== '::1') {
      return NextResponse.json({ 
        success: false, 
        error: 'You already have a pending submission from this network. Please wait for our team to contact you.' 
      }, { status: 429 });
    }

    // Query 2: Check by Email
    const qEmail = query(submissionsRef, where('email', '==', email));
    const emailSnapshot = await getDocs(qEmail);
    const hasPendingEmail = emailSnapshot.docs.some(doc => {
      const data = doc.data();
      return data.status !== 'Contacted';
    });

    if (hasPendingEmail) {
      return NextResponse.json({ 
        success: false, 
        error: 'This email address already has a pending submission. Please wait for our team to contact you.' 
      }, { status: 429 });
    }

    // Insert new submission
    const docRef = await addDoc(collection(db, 'distribution_submissions'), {
      ...formData,
      ip,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, id: docRef.id });

  } catch (error) {
    console.error('Submission API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error.' }, { status: 500 });
  }
}
