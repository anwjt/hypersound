import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/cms', '/api/'],
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'Google-Extended', 'anthropic-ai', 'Claude-Web', 'PerplexityBot', 'Applebot-Extended', 'Omgili', 'CCBot'],
        allow: '/',
        disallow: ['/cms', '/api/'],
      }
    ],
    sitemap: 'https://hypersound.space/sitemap.xml',
  }
}
