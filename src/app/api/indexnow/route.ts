import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { LABEL_ROSTER } from '@/lib/artists';

const DEFAULT_HOST = 'hypersound.space';

export async function POST(req: NextRequest) {
  try {
    const { authorized } = await verifyAdminRequest(req, process.env.INDEXNOW_ADMIN_SECRET);
    if (!authorized) {
      return NextResponse.json({ error: 'Unauthorized. Admin authentication required.' }, { status: 401 });
    }

    const indexNowKey = process.env.INDEXNOW_KEY || 'c80b5e022fd840a18eb5860d5b1285cb';
    const keyLocation = `https://${DEFAULT_HOST}/${indexNowKey}.txt`;

    const body = await req.json().catch(() => ({}));
    const defaultUrls = [
      `https://${DEFAULT_HOST}/en`,
      `https://${DEFAULT_HOST}/th`,
      `https://${DEFAULT_HOST}/zh`,
      `https://${DEFAULT_HOST}/ko`,
      `https://${DEFAULT_HOST}/en/artists`,
      `https://${DEFAULT_HOST}/en/discover`,
      ...LABEL_ROSTER.map((a) => `https://${DEFAULT_HOST}/en/artists/${a.slug}`),
    ];

    let urls = defaultUrls;
    if (Array.isArray(body.urls) && body.urls.length > 0) {
      // Strictly allow only URLs belonging to our official host
      urls = body.urls
        .filter((u: unknown): u is string => typeof u === 'string')
        .filter((u: string) => {
          try {
            const parsed = new URL(u);
            return parsed.protocol === 'https:' && parsed.hostname === DEFAULT_HOST;
          } catch {
            return false;
          }
        })
        .slice(0, 100);

      if (urls.length === 0) {
        return NextResponse.json({ error: 'No valid hypersound.space URLs provided' }, { status: 400 });
      }
    }

    const payload = {
      host: DEFAULT_HOST,
      key: indexNowKey,
      keyLocation,
      urlList: urls,
    };

    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    return NextResponse.json({
      success: response.ok,
      status: response.status,
      submittedUrls: urls.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to submit to IndexNow' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'online',
    protocol: 'IndexNow v1',
    host: DEFAULT_HOST,
  });
}
