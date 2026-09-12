import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { UAParser } from 'ua-parser-js';
import { z } from 'zod';

const trackPayloadSchema = z.object({
  type: z.enum(['pageview', 'event']).default('pageview'),
  path: z.string().max(250).default('/'),
  referrer: z.string().max(350).optional().default(''),
  userAgent: z.string().max(400).optional().default(''),
  title: z.string().max(250).optional().default(''),
  screenWidth: z.number().optional().default(0),
  eventName: z.string().max(100).optional(),
  eventDetails: z.record(z.string(), z.any()).optional(),
  timestamp: z.string().optional(),
});

function classifyVisitor(uaString: string) {
  if (!uaString) {
    return { visitorType: 'unknown' as const, clientName: 'Direct / Headless' };
  }

  const lower = uaString.toLowerCase();

  // 1. AI Crawlers (LLMs & Generative AI Search Engines)
  const aiBotMap: Record<string, string> = {
    'gptbot': 'OpenAI GPTBot',
    'chatgpt-user': 'ChatGPT Web',
    'oai-searchbot': 'OpenAI SearchBot',
    'claudebot': 'Anthropic ClaudeBot',
    'anthropic-ai': 'Anthropic AI',
    'claude-web': 'Claude Web',
    'perplexitybot': 'Perplexity AI',
    'perplexity-web': 'Perplexity Web',
    'applebot-extended': 'Applebot AI',
    'bytespider': 'ByteDance AI',
    'meta-ai': 'Meta AI',
    'cohere-ai': 'Cohere AI',
    'omgili': 'Webhose/Omgili',
    'ccbot': 'Common Crawl Bot',
  };

  for (const [pattern, label] of Object.entries(aiBotMap)) {
    if (lower.includes(pattern)) {
      return { visitorType: 'ai_crawler' as const, clientName: label };
    }
  }

  // 2. Traditional Search Engine Crawlers
  const searchBotMap: Record<string, string> = {
    'googlebot': 'Googlebot',
    'google-extended': 'Google Extended',
    'bingbot': 'Bingbot',
    'yandexbot': 'Yandexbot',
    'baiduspider': 'Baiduspider',
    'duckduckbot': 'DuckDuckBot',
  };

  for (const [pattern, label] of Object.entries(searchBotMap)) {
    if (lower.includes(pattern)) {
      return { visitorType: 'search_crawler' as const, clientName: label };
    }
  }

  // 3. Human Visitors: Parse with UAParser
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
    const rawData = await req.json().catch(() => ({}));
    const parsed = trackPayloadSchema.safeParse(rawData);

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid payload' }, { status: 400 });
    }

    const { type, path, referrer, userAgent, title, screenWidth, eventName, eventDetails } = parsed.data;

    // Classify visitor
    const classification = classifyVisitor(userAgent);

    // Get IP Address
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    let ip = '';
    
    if (forwardedFor) {
      ip = forwardedFor.split(',')[0].trim();
    } else if (realIp) {
      ip = realIp;
    }

    // PDPA / GDPR Privacy Compliance: Mask IP
    const anonymizeIp = (rawIp: string) => {
      if (!rawIp || rawIp === 'unknown') return 'anonymous';
      if (rawIp.includes('.')) {
        const parts = rawIp.split('.');
        return parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}.0` : rawIp;
      }
      if (rawIp.includes(':')) {
        const parts = rawIp.split(':');
        return parts.slice(0, 3).join(':') + '::';
      }
      return 'anonymous';
    };

    const maskedIp = anonymizeIp(ip);

    // Geolocation lookup (Only for humans or external bots, skip localhost)
    let geoData = null;
    if (ip && ip !== '::1' && ip !== '127.0.0.1' && !ip.startsWith('192.168.') && !ip.startsWith('10.')) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1500); // 1.5s timeout
        
        const geoRes = await fetch(`https://freeipapi.com/api/json/${encodeURIComponent(ip)}`, {
          signal: controller.signal,
          headers: { 'Accept': 'application/json' }
        });
        clearTimeout(timeoutId);
        
        if (geoRes.ok) {
          const geoJson = await geoRes.json();
          geoData = {
            countryName: geoJson.countryName || '',
            countryCode: geoJson.countryCode || '',
            cityName: geoJson.cityName || '',
            regionName: geoJson.regionName || '',
          };
        }
      } catch (e) {
        // Non-blocking failover
      }
    }

    // Save Telemetry Record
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
      browser: 'browser' in classification ? classification.browser : undefined,
      os: 'os' in classification ? classification.os : undefined,
      deviceType: 'deviceType' in classification ? classification.deviceType : undefined,
      eventName: eventName || null,
      eventDetails: eventDetails || null,
      timestamp: serverTimestamp(),
      createdAt: new Date().toISOString()
    });

    return NextResponse.json({ success: true, visitorType: classification.visitorType });
  } catch (error) {
    console.error('Tracking Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to track' }, { status: 500 });
  }
}
