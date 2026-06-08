import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Metadata } from 'next'
import Link from 'next/link'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import { ChevronLeft } from 'lucide-react'

export const revalidate = 0

type PageProps = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return {
    title: `Terms of Service | HyperSound Space`,
    description: `Terms of Service for HyperSound Space.`,
  }
}

export default async function ToSPage({ params }: PageProps) {
  const { lang } = await params
  
  let content = '<p>No terms of service content available.</p>'
  
  try {
    const docRef = doc(db, 'settings', 'policies')
    const docSnap = await getDoc(docRef)
    if (docSnap.exists() && docSnap.data().terms) {
      content = docSnap.data().terms
    }
  } catch (err) {
    console.error("Error fetching ToS:", err)
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
      <header style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
        <Link href={`/${lang}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none' }}>
          <ChevronLeft size={20} />
          <span>Back to Home</span>
        </Link>
        <LanguageSwitcher />
      </header>

      <main style={{ maxWidth: '800px', margin: '0 auto', padding: '4rem 2rem' }}>
        <div 
          className="tiptap-content prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </main>
    </div>
  )
}
