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

    // Get IP Address
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    let ip = '';
    
    if (forwardedFor) {
      ip = forwardedFor.split(',')[0].trim();
    } else if (realIp) {
      ip = realIp;
    }

    // Fetch Geolocation
    let geoData = null;
    if (ip && ip !== '::1' && ip !== '127.0.0.1') {
      try {
        const geoRes = await fetch(`http://ip-api.com/json/${ip}?fields=status,message,continent,continentCode,country,countryCode,region,regionName,city,district,zip,lat,lon,timezone,offset,currency,isp,org,as,asname,mobile,proxy,hosting,query`);
        if (geoRes.ok) {
          const geoJson = await geoRes.json();
          if (geoJson.status === 'success') {
            geoData = geoJson;
          }
        }
      } catch (e) {
        console.error('Failed to fetch geolocation for IP:', ip, e);
      }
    }

    // Save to Firebase
    await addDoc(collection(db, 'page_views'), {
      path: path || '/',
      referrer: referrer || '',
      userAgent: userAgent || '',
      title: title || '',
      screenWidth: screenWidth || 0,
      ip: ip || 'unknown',
      geoData: geoData,
      timestamp: serverTimestamp(), // Use Firestore server time
      createdAt: new Date().toISOString() // Fallback string for easy client sorting
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Tracking Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to track' }, { status: 500 });
  }
}
