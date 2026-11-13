'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function sendTelemetry(data: Record<string, any>) {
  if (typeof window === 'undefined') return;

  const payload = JSON.stringify({
    ...data,
    referrer: document.referrer || '',
    userAgent: navigator.userAgent || '',
    title: document.title || '',
    screenWidth: window.innerWidth || 0,
    timestamp: new Date().toISOString(),
  });

  // Use navigator.sendBeacon for non-blocking asynchronous edge transmission
  if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
    const blob = new Blob([payload], { type: 'application/json' });
    navigator.sendBeacon('/api/track', blob);
  } else {
    // Fallback to fetch with keepalive
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }
}

export function trackClientEvent(eventName: string, eventDetails: Record<string, any> = {}) {
  sendTelemetry({
    type: 'event',
    eventName,
    eventDetails,
    path: typeof window !== 'undefined' ? window.location.pathname : '/',
  });
}

export default function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    const isAdminHost =
      typeof window !== 'undefined' && window.location.hostname.startsWith('admin-control.');
    // Only track if not in Admin Control (subdomain or path)
    if (!isAdminHost && pathname && !pathname.startsWith('/admin-control') && !pathname.startsWith('/cms')) {
      const timer = setTimeout(() => {
        sendTelemetry({
          type: 'pageview',
          path: pathname,
        });
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return null;
}
