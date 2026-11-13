'use client';

import { usePathname } from 'next/navigation';
import SpotlightPlayer from './SpotlightPlayer';

export default function SpotlightPlayerWrapper() {
  const pathname = usePathname();

  if (pathname?.startsWith('/admin-control') || pathname?.startsWith('/cms')) {
    return null;
  }

  return <SpotlightPlayer />;
}

