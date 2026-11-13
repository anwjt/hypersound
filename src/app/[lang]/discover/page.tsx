import type { Metadata } from 'next'
import Link from 'next/link'
import { Disc3, ChevronLeft, ArrowRight, Hash } from 'lucide-react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import DiscoverInteractive from '@/components/DiscoverInteractive/DiscoverInteractive'
import styles from './[slug]/discover.module.css'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Discover Topics | HyperSound Space',
  description: 'Explore the latest trending music topics, genres, and moods on HyperSound Space.',
}

function formatTopicName(slug: string) {
  return slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

export default async function DiscoverIndexPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  let topics: { slug: string, lastModified: string, isCustomArticle?: boolean, translations?: any, title?: string }[] = []
  
  try {
    const qSnap = await getDocs(collection(db, 'discovery_sitemap_queue'))
    const queueTopics = qSnap.docs.map(doc => {
      const data = doc.data()
      return {
        slug: doc.id,
        lastModified: data.lastModified || new Date().toISOString(),
        isCustomArticle: false
      }
    })
    
    // Also fetch custom articles from CMS
    const articleSnap = await getDocs(collection(db, 'discovery_articles'))
    const articleTopics = articleSnap.docs.filter(doc => doc.data().status === 'Published').map(doc => {
      const data = doc.data()
      return {
        slug: doc.id,
        lastModified: data.updatedAt || new Date().toISOString(),
        isCustomArticle: true,
        translations: data.translations,
        title: data.title,
        description: data.description,
        category: data.category
      }
    })
    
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
            Explore Music Topics
          </h1>
          <p className={styles.description}>
            Browse our curated collection of trending genres, moods, and artist scenes currently shaping the sound of HyperSound Space.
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
