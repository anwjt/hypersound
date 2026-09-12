import React from 'react';
import { Metadata } from 'next';
import { getCachedSettings } from '@/lib/fetchers';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import styles from './policy.module.css';

type PageProps = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  
  return {
    title: 'Terms of Service - HyperSound Space',
    description: 'Terms of Service for HyperSound Space.',
    alternates: {
      languages: {
        'en': '/en/terms',
        'th': '/th/terms',
        'zh': '/zh/terms',
        'ko': '/ko/terms'
      }
    },
    openGraph: {
      title: 'Terms of Service - HyperSound Space',
      description: 'Terms of Service for HyperSound Space.',
      type: 'website',
    }
  }
}

export default async function TermsPage({ params }: PageProps) {
  let content = '<h1>Terms of Service</h1><p>Our Terms of Service are currently being updated. Please check back later.</p>';
  try {
    const policies = await getCachedSettings('policies');
    if (policies?.terms) {
      content = policies.terms;
    }
  } catch (err) {
    console.warn('Failed to load terms policy:', err);
  }

  return (
    <div className={styles.page}>
      <div className={styles.topNav}>
        <Link href="/" className={styles.navLink}>
          <ChevronLeft size={20} /> Back to Home
        </Link>
      </div>
      <div className={styles.container}>
        <div 
          className="tiptap-content prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    </div>
  );
}
