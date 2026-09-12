import React from 'react';
import { Metadata } from 'next';
import { getCachedSettings } from '@/lib/fetchers';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import styles from '../terms/policy.module.css';

type PageProps = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  
  return {
    title: 'Privacy Policy - HyperSound Space',
    description: 'Privacy Policy for HyperSound Space.',
    alternates: {
      languages: {
        'en': '/en/privacy',
        'th': '/th/privacy',
        'zh': '/zh/privacy',
        'ko': '/ko/privacy'
      }
    },
    openGraph: {
      title: 'Privacy Policy - HyperSound Space',
      description: 'Privacy Policy for HyperSound Space.',
      type: 'website',
    }
  }
}

export default async function PrivacyPage({ params }: PageProps) {
  let content = '<h1>Privacy Policy</h1><p>Our Privacy Policy is currently being updated. Please check back later.</p>';
  try {
    const policies = await getCachedSettings('policies');
    if (policies?.privacy) {
      content = policies.privacy;
    }
  } catch (err) {
    console.warn('Failed to load privacy policy:', err);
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
