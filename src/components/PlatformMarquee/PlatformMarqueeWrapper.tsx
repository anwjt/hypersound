'use client';

import { usePathname } from 'next/navigation';
import PlatformMarquee from './PlatformMarquee';

export default function PlatformMarqueeWrapper() {
  const pathname = usePathname();

  // Hide on Admin Control routes
  if (pathname?.startsWith('/admin-control') || pathname?.startsWith('/cms')) {
    return null;
  }

  return <PlatformMarquee />;
}
