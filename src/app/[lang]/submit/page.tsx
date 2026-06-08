import React, { Suspense } from 'react';
import { Loader2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { Metadata } from 'next';
import SubmitForm from './SubmitForm';
import styles from './submit.module.css';

type PageProps = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  
  return {
    title: 'Submit for Distribution - HyperSound Space',
    description: 'Submit your tracks for global distribution via HyperSound Space. Reach 150+ stores worldwide.',
    alternates: {
      languages: {
        'en': '/en/submit',
        'th': '/th/submit',
        'zh': '/zh/submit',
        'ko': '/ko/submit'
      }
    },
    openGraph: {
      title: 'Submit for Distribution - HyperSound Space',
      description: 'Submit your tracks for global distribution via HyperSound Space. Reach 150+ stores worldwide.',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Submit for Distribution - HyperSound Space',
      description: 'Release your music globally with HyperSound Space.',
    }
  }
}

export default async function SubmitPage({ params }: PageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.topNav}>
        <Link href="/" className={styles.navLink}>
          <ChevronLeft size={20} /> Back to Home
        </Link>
      </div>
      <div className={styles.container}>
        <Suspense fallback={<div className={styles.loadingState}><Loader2 className={styles.spinner} size={48} /></div>}>
          <SubmitForm />
        </Suspense>
      </div>
    </div>
  );
}
