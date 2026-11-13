import React from 'react';
import { Metadata } from 'next';
import { getCachedSettings } from '@/lib/fetchers';
import { sanitizeHtml } from '@/lib/sanitize';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import styles from './policy.module.css';

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;

  return {
    title: 'Terms of Service',
    description: 'Official Terms of Service, copyright licensing, and platform policies for Hypersound Music.',
    alternates: {
      canonical: `/${lang}/terms`,
      languages: {
        en: '/en/terms',
        th: '/th/terms',
        zh: '/zh/terms',
        ko: '/ko/terms',
        'x-default': '/en/terms',
      },
    },
    openGraph: {
      title: 'Terms of Service | Hypersound Music',
      description: 'Official Terms of Service and copyright licensing for Hypersound Music.',
      type: 'website',
    },
  };
}

export default async function TermsPage({ params }: PageProps) {
  const { lang } = await params;
  let content = '<h1>Terms of Service</h1><p>Our Terms of Service are currently being updated. Please check back later.</p>';
  try {
    const policies = await getCachedSettings('policies');
    if (policies?.terms) {
      content = policies.terms;
    }
  } catch (err) {
    console.warn('Failed to load terms policy:', err);
  }

  const safeContent = sanitizeHtml(content);

  return (
    <div className={styles.page}>
      <div className={styles.topNav}>
        <Link href={`/${lang}`} className={styles.navLink}>
          <ChevronLeft size={20} /> Back to Home
        </Link>
      </div>
      <div className={styles.container}>
        <div
          className="tiptap-content prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: safeContent }}
        />
      </div>
    </div>
  );
}
