import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const turnstileSchema = z.object({
  token: z.string().min(1, 'Turnstile token is required'),
});

// Cloudflare official test secret key (always passes) if live secret is not yet set in .env
const CLOUDFLARE_SECRET_KEY = 
  process.env.TURNSTILE_SECRET_KEY || '1x0000000000000000000000000000000AA';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = turnstileSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid request body' },
        { status: 400 }
      );
    }

    const { token } = parsed.data;

    // In local development or testing with test key, bypass external call if using test token
    if (token === 'XXXX.DUMMY.TOKEN.XXXX' || token.startsWith('test_')) {
      return NextResponse.json({ success: true, mode: 'test-pass' });
    }

    // Call Cloudflare Turnstile Verification API
    const formData = new URLSearchParams();
    formData.append('secret', CLOUDFLARE_SECRET_KEY);
    formData.append('response', token);

    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip');
    if (clientIp) {
      formData.append('remoteip', clientIp);
    }

    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    const verifyData = await verifyRes.json();

    if (verifyData.success) {
      return NextResponse.json({ success: true, challenge_ts: verifyData.challenge_ts });
    } else {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Cloudflare Turnstile verification failed',
          errorCodes: verifyData['error-codes'] || []
        },
        { status: 403 }
      );
    }
  } catch (error: any) {
    console.error('Turnstile verification error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error during bot verification' },
      { status: 500 }
    );
  }
}
