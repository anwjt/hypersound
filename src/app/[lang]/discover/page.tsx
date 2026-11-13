import type { Metadata } from 'next'
import Link from 'next/link'
import { Disc3, ChevronLeft } from 'lucide-react'
import { getCachedDiscoveryQueue, getCachedPublishedArticles } from '@/lib/fetchers'
import { SITE_URL, SITE_NAME, OG_LOCALE_MAP, buildLanguageAlternates, getLocalizedDiscoverSeo } from '@/lib/seo'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import DiscoverInteractive from '@/components/DiscoverInteractive/DiscoverInteractive'
import styles from './[slug]/discover.module.css'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params;
  const seo = getLocalizedDiscoverSeo(lang);

  return {
    title: seo.title,
    description: seo.description,
    alternates: buildLanguageAlternates('/discover', lang),
    openGraph: {
      title: `${seo.title} | ${SITE_NAME}`,
      description: seo.description,
      url: `${SITE_URL}/${lang}/discover`,
      siteName: SITE_NAME,
      locale: OG_LOCALE_MAP[lang] || 'en_US',
      type: 'website',
    },
  };
}

export default async function DiscoverIndexPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const seo = getLocalizedDiscoverSeo(lang);
  let topics: { slug: string, lastModified: string, isCustomArticle?: boolean, translations?: any, title?: string }[] = []
  
  try {
    const [queueList, publishedArticles] = await Promise.all([
      getCachedDiscoveryQueue(),
      getCachedPublishedArticles(),
    ])

    const queueTopics = queueList.map(item => ({
      slug: item.slug,
      lastModified: item.lastModified || new Date().toISOString(),
      isCustomArticle: false
    }))
    
    const articleTopics = publishedArticles.map((data: any) => ({
      slug: data.id,
      lastModified: data.updatedAt || new Date().toISOString(),
      isCustomArticle: true,
      translations: data.translations,
      title: data.title,
      description: data.description,
      category: data.category
    }))
    
    // Merge and deduplicate (prefer custom article over queue topic if slug matches)
    const topicMap = new Map()
    queueTopics.forEach(t => topicMap.set(t.slug, t))
    articleTopics.forEach(t => topicMap.set(t.slug, t))
    
    topics = Array.from(topicMap.values())
    
    // Sort by most recently added/modified
    topics.sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime())
  } catch (err) {
    console.error('Failed to load discovery topics:', err)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link href={`/${lang}`} className={styles.backLink}>
            <ChevronLeft size={20} />
            <span>Back to Home</span>
          </Link>
          <div className={styles.brand}>
            <Disc3 size={18} />
            <span>Hypersound Space</span>
          </div>
        </div>
        <LanguageSwitcher />
      </header>

      <main className={styles.main}>
        <div className={styles.hero}>
          <div className={styles.heroMeta}>
            <span className={styles.tag}>DISCOVER DIRECTORY</span>
          </div>
          <h1 className={styles.title}>
            {seo.heading}
          </h1>
          <p className={styles.description}>
            {seo.description}
          </p>
        </div>

        {(() => {
          const customArticles = topics.filter(t => t.isCustomArticle);
          const autoTopics = topics.filter(t => !t.isCustomArticle);

          if (topics.length === 0) {
            return (
              <div style={{ padding: '4rem', textAlign: 'center', backgroundColor: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)', marginTop: '3rem' }}>
                <Disc3 size={48} color="var(--text-subtle)" style={{ margin: '0 auto 1.5rem auto' }} />
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>No topics discovered yet</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Try searching for a genre or mood to automatically generate a topic hub.</p>
              </div>
            )
          }

          return (
            <DiscoverInteractive 
              customArticles={customArticles} 
              autoTopics={autoTopics} 
              lang={lang} 
            />
          )
        })()}
      </main>
    </div>
  )
}
