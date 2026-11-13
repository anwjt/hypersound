import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Hypersound Music — ASAP MUSIC LABEL Collective',
    short_name: 'Hypersound',
    description:
      'Independent record collective featuring ASAP MUSIC LABEL, DRXAMCORE LAB, UN:SEEN RECORDS, and HypeSound CN Labels.',
    start_url: '/en',
    display: 'standalone',
    background_color: '#070707',
    theme_color: '#070707',
    icons: [
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}

