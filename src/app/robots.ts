import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin-control', '/admin-control/', '/api/'],
      },
      {
        userAgent: ['facebookexternalhit', 'Twitterbot', 'LinkedInBot', 'WhatsApp', 'Slackbot', 'TelegramBot', 'Discordbot'],
        allow: '/',
      },
      {
        userAgent: ['Googlebot', 'Googlebot-Mobile', 'Google-Extended'],
        allow: '/',
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot'],
        allow: '/',
      },
      {
        userAgent: ['ClaudeBot', 'anthropic-ai', 'Claude-Web'],
        allow: '/',
      },
      {
        userAgent: ['PerplexityBot', 'Perplexity-Web'],
        allow: '/',
      },
      {
        userAgent: ['Bingbot', 'BingPreview', 'MSNBot'],
        allow: '/',
      },
      {
        userAgent: ['Applebot-Extended', 'Omgili', 'CCBot', 'cohere-ai', 'Together-AI', 'Replicate', 'Bytespider', 'Meta-AI'],
        allow: '/',
      }
    ],
    sitemap: [
      'https://hypersound.space/sitemap.xml',
      'https://hypersound.space/llms.txt',
      'https://hypersound.space/llms-full.txt',
      'https://hypersound.space/feed.xml'
    ],
  }
}
