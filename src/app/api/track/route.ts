import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { UAParser } from 'ua-parser-js';
import { z } from 'zod';
import { isSameOriginRequest } from '@/lib/admin-auth';

const trackPayloadSchema = z.object({
  type: z.enum(['pageview', 'event']).default('pageview'),
  path: z.string().max(250).default('/'),
  referrer: z.string().max(350).optional().default(''),
  title: z.string().max(250).optional().default(''),
  screenWidth: z.number().min(0).max(20000).optional().default(0),
  eventName: z.string().max(100).optional(),
  eventDetails: z.record(z.string(), z.any()).optional(),
});

function classifyVisitor(uaString: string) {
  if (!uaString) {
    return { visitorType: 'unknown' as const, clientName: 'Direct / Headless' };
  }

  const lower = uaString.toLowerCase();

  const aiBotMap: Record<string, string> = {
    gptbot: 'OpenAI GPTBot',
    'chatgpt-user': 'ChatGPT Web',
    'oai-searchbot': 'OpenAI SearchBot',
    claudebot: 'Anthropic ClaudeBot',
    'anthropic-ai': 'Anthropic AI',
    'claude-web': 'Claude Web',
    perplexitybot: 'Perplexity AI',
    'perplexity-web': 'Perplexity Web',
    'applebot-extended': 'Applebot AI',
    bytespider: 'ByteDance AI',
    'meta-ai': 'Meta AI',
    'cohere-ai': 'Cohere AI',
    omgili: 'Webhose/Omgili',
    ccbot: 'Common Crawl Bot',
  };

  for (const [pattern, label] of Object.entries(aiBotMap)) {
    if (lower.includes(pattern)) {
      return { visitorType: 'ai_crawler' as const, clientName: label };
    }
  }

  const searchBotMap: Record<string, string> = {
    googlebot: 'Googlebot',
    'google-extended': 'Google Extended',
    bingbot: 'Bingbot',
    yandexbot: 'Yandexbot',
    baiduspider: 'Baiduspider',
    duckduckbot: 'DuckDuckBot',
  };

  for (const [pattern, label] of Object.entries(searchBotMap)) {
    if (lower.includes(pattern)) {
      return { visitorType: 'search_crawler' as const, clientName: label };
    }
  }

  try {
    const parser = new UAParser(uaString);
    const result = parser.getResult();
    const browser = result.browser.name || 'Browser';
    const os = result.os.name || 'OS';
    const deviceType = result.device.type || 'desktop';

    return {
      visitorType: 'human' as const,
      clientName: `${browser} (${os})`,
      browser,
      os,
      deviceType,
    };
  } catch {
    return { visitorType: 'human' as const, clientName: 'Standard Browser' };
  }
}

export async function POST(req: Request) {
  try {
    if (process.env.NODE_ENV === 'production' && !isSameOriginRequest(req)) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const rawData = await req.json().catch(() => ({}));
    const parsed = trackPayloadSchema.safeParse(rawData);

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid payload' }, { status: 400 });
    }

    const { type, path, referrer, title, screenWidth, eventName, eventDetails } = parsed.data;

    // Never record admin routes
    if (
      !path.startsWith('/') ||
      path.startsWith('/admin-control') ||
      path.startsWith('/cms')
    ) {
      return NextResponse.json({ success: true, ignored: true });
    }

    // Use real User-Agent header from HTTP request rather than trusting client payload
    const userAgent = (req.headers.get('user-agent') || '').slice(0, 400);
    const classification = classifyVisitor(userAgent);

    // Cloudflare-first IP detection
    const rawIp =
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      '';

    const anonymizeIp = (ip: string) => {
      if (!ip || ip === 'unknown') return 'anonymous';
      if (ip.includes('.')) {
        const parts = ip.split('.');
        return parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}.0` : 'anonymous';
      }
      if (ip.includes(':')) {
        const parts = ip.split(':');
        return parts.slice(0, 3).join(':') + '::';
      }
      return 'anonymous';
    };

    const maskedIp = anonymizeIp(rawIp);

    // Zero-latency Cloudflare native geolocation (no external blocking HTTP request)
    const cfInfo = (req as any).cf;
    const countryCode =
      cfInfo?.country || req.headers.get('cf-ipcountry') || '';
    const cityName =
      cfInfo?.city || req.headers.get('cf-ipcity') || '';
    const regionName =
      cfInfo?.region || req.headers.get('cf-region') || '';

    const geoData =
      countryCode && countryCode !== 'XX'
        ? {
            countryCode,
            countryName: countryCode,
            cityName,
            regionName,
          }
        : null;

    await addDoc(collection(db, 'page_views'), {
      type,
      path: path.slice(0, 200),
      referrer: (referrer || '').slice(0, 300),
      title: (title || '').slice(0, 200),
      screenWidth: screenWidth || 0,
      ip: maskedIp,
      geoData,
      visitorType: classification.visitorType,
      clientName: classification.clientName,
      browser: 'browser' in classification ? classification.browser || null : null,
      os: 'os' in classification ? classification.os || null : null,
      deviceType: 'deviceType' in classification ? classification.deviceType || null : null,
      eventName: eventName || null,
      eventDetails: eventDetails || null,
      timestamp: serverTimestamp(),
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, visitorType: classification.visitorType });
  } catch (error) {
    console.error('Tracking Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to track' }, { status: 500 });
  }
}
