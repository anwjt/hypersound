import { getCachedSettings } from '@/lib/fetchers';
import { sanitizeHtml } from '@/lib/sanitize';
import type { Metadata } from 'next';
import Link from 'next/link';
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import { ChevronLeft } from 'lucide-react';

export const revalidate = 300;

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: 'Terms of Service',
    description: 'Terms of Service for Hypersound Music.',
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
  };
}

export default async function ToSPage({ params }: PageProps) {
  const { lang } = await params;

  let content = '<p>No terms of service content available.</p>';

  try {
    const policies = await getCachedSettings('policies');
    if (policies?.terms) {
      content = policies.terms;
    }
  } catch (err) {
    console.error('Error fetching ToS:', err);
  }

  const safeContent = sanitizeHtml(content);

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
          dangerouslySetInnerHTML={{ __html: safeContent }}
        />
      </main>
    </div>
  );
}
