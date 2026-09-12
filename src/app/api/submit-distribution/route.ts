import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { z } from 'zod';

const submissionSchema = z.object({
  contactName: z.string().min(1, 'Contact Name is required').max(100),
  email: z.string().email('Invalid email address').max(150),
  artistName: z.string().min(1, 'Artist Name is required').max(100),
  trackName: z.string().min(1, 'Track Name is required').max(150),
  copyrightOwner: z.string().min(1, 'Copyright Owner is required').max(100),
  demoLink: z.string().url('A valid URL link to your demo is required').max(300),
  socialMedia: z.string().max(200).optional().default(''),
  keyword: z.string().max(50).optional().default('music'),
  turnstileToken: z.string().optional(),
});

const CLOUDFLARE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY || '1x0000000000000000000000000000000AA';

export async function POST(req: Request) {
  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = submissionSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Validation error' },
        { status: 400 }
      );
    }

    const formData = parsed.data;
    const { email } = formData;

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

    // Optional / Development-aware Turnstile bot check
    if (formData.turnstileToken && formData.turnstileToken !== 'XXXX.DUMMY.TOKEN.XXXX') {
      try {
        const verifyBody = new URLSearchParams({
          secret: CLOUDFLARE_SECRET_KEY,
          response: formData.turnstileToken,
        });
        const turnstileRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          body: verifyBody,
        });
        const turnstileData = await turnstileRes.json();
        if (!turnstileData.success) {
          return NextResponse.json({ success: false, error: 'Bot verification failed. Please try again.' }, { status: 403 });
        }
      } catch (tErr) {
        console.warn('Turnstile verification warning:', tErr);
      }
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

    // Strict whitelisting and sanitization of form fields
    const sanitizedData = {
      contactName: String(formData.contactName || '').slice(0, 100).trim(),
      email: email.slice(0, 150).trim().toLowerCase(),
      artistName: String(formData.artistName || '').slice(0, 100).trim(),
      trackName: String(formData.trackName || '').slice(0, 150).trim(),
      copyrightOwner: String(formData.copyrightOwner || '').slice(0, 100).trim(),
      demoLink: String(formData.demoLink || '').slice(0, 300).trim(),
      socialMedia: String(formData.socialMedia || '').slice(0, 200).trim(),
      keyword: String(formData.keyword || 'music').slice(0, 50).trim(),
      ip,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    // Insert new submission with only sanitized fields
    const docRef = await addDoc(collection(db, 'distribution_submissions'), sanitizedData);

    return NextResponse.json({ success: true, id: docRef.id });

  } catch (error) {
    console.error('Submission API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error.' }, { status: 500 });
  }
}
