'use client';

import { usePathname } from 'next/navigation';
import PlatformMarquee from './PlatformMarquee';

export default function PlatformMarqueeWrapper() {
  const pathname = usePathname();

  // Hide on CMS routes
  if (pathname?.startsWith('/cms')) {
    return null;
  }

  return <PlatformMarquee />;
}
