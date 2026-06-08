import React from 'react';
import { Metadata } from 'next';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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
  const docRef = doc(db, 'settings', 'policies');
  const docSnap = await getDoc(docRef);
  let content = '<h1>Privacy Policy</h1><p>Our Privacy Policy is currently being updated. Please check back later.</p>';
  
  if (docSnap.exists() && docSnap.data().privacy) {
    content = docSnap.data().privacy;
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
