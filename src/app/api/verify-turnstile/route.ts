import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const turnstileSchema = z.object({
  token: z.string().min(1, 'Turnstile token is required').max(2048),
});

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
    const isProd = process.env.NODE_ENV === 'production';
    const secretKey =
      process.env.TURNSTILE_SECRET_KEY ||
      (isProd ? '' : '1x0000000000000000000000000000000AA');

    if (!secretKey) {
      console.error('TURNSTILE_SECRET_KEY is not configured in production.');
      return NextResponse.json(
        { success: false, error: 'Security verification is misconfigured on server.' },
        { status: 500 }
      );
    }

    // Only permit Cloudflare dummy test tokens in non-production local environments
    if (!isProd && (token === 'XXXX.DUMMY.TOKEN.XXXX' || token.startsWith('test_'))) {
      return NextResponse.json({ success: true, mode: 'dev-test-pass' });
    }

    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', token);

    const clientIp =
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip');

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

    const verifyData = (await verifyRes.json()) as { success?: boolean; challenge_ts?: string; 'error-codes'?: string[] };

    if (verifyData.success) {
      return NextResponse.json({ success: true, challenge_ts: verifyData.challenge_ts });
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Cloudflare Turnstile verification failed',
        errorCodes: verifyData['error-codes'] || [],
      },
      { status: 403 }
    );
  } catch (error) {
    console.error('Turnstile verification error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error during bot verification' },
      { status: 500 }
    );
  }
}
