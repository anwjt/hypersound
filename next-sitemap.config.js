/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.SITE_URL || 'https://hypersound.space',
  generateRobotsTxt: false, // We already use robots.ts with advanced settings
  sitemapSize: 7000,
  exclude: ['/cms', '/cms/*', '/api/*'],
  changefreq: 'daily',
  priority: 0.7,
  // Additional configuration to include localized routes if needed
  // ...
}
