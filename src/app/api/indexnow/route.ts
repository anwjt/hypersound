import { NextRequest, NextResponse } from 'next/server';

const INDEXNOW_KEY = 'c80b5e022fd840a18eb5860d5b1285cb';
const HOST = 'hypersound.space';
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const urls = Array.isArray(body.urls) && body.urls.length > 0 
      ? body.urls 
      : [
          `https://${HOST}/en`,
          `https://${HOST}/th`,
          `https://${HOST}/zh`,
          `https://${HOST}/ko`,
          `https://${HOST}/en/discover`,
          `https://${HOST}/en/submit`,
        ];

    const payload = {
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: KEY_LOCATION,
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
    host: HOST,
    keyLocation: KEY_LOCATION,
  });
}
