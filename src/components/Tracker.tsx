'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Only track if not in CMS
    if (pathname && !pathname.startsWith('/cms')) {
      const sendTracking = async () => {
        try {
          await fetch('/api/track', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              path: pathname,
              referrer: document.referrer,
              userAgent: navigator.userAgent,
              title: document.title,
              screenWidth: window.innerWidth,
            }),
          });
        } catch (e) {
          // Silent fail for tracking
        }
      };

      // Slight delay to ensure title is updated
      const timer = setTimeout(sendTracking, 500);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return null;
}
