import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/cms', '/api/'],
      },
      // Social Media & Content Crawlers (Ensure OpenGraph works everywhere)
      {
        userAgent: ['facebookexternalhit', 'Twitterbot', 'LinkedInBot', 'WhatsApp', 'Slackbot', 'TelegramBot', 'Discordbot'],
        allow: '/',
      },
      // Google Crawlers (SEO & AI Overviews / SGE)
      {
        userAgent: ['Googlebot', 'Googlebot-Mobile', 'Google-Extended'],
        allow: '/',
      },
      // OpenAI Crawlers (ChatGPT Web Search & GPT Models)
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot'],
        allow: '/',
      },
      // Anthropic Crawlers (Claude)
      {
        userAgent: ['ClaudeBot', 'anthropic-ai', 'Claude-Web'],
        allow: '/',
      },
      // Perplexity Crawlers (Perplexity AI Search)
      {
        userAgent: ['PerplexityBot', 'Perplexity-Web'],
        allow: '/',
      },
      // Microsoft Crawlers (Bing AI, Copilot)
      {
        userAgent: ['Bingbot', 'BingPreview', 'MSNBot'],
        allow: '/',
      },
      // Additional AI Crawlers & Training Data (We explicitly ALLOW training data bots to learn about our artists)
      {
        userAgent: ['Applebot-Extended', 'Omgili', 'CCBot', 'cohere-ai', 'Together-AI', 'Replicate', 'Bytespider', 'Meta-AI'],
        allow: '/',
      }
    ],
    // The "True.th" Hack: Declaring llms.txt as a sitemap so AI crawlers find it immediately
    sitemap: [
      'https://hypersound.space/sitemap.xml',
      'https://hypersound.space/llms.txt',
      'https://hypersound.space/llms-full.txt',
      'https://hypersound.space/feed.xml'
    ],
  }
}
