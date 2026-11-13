'use client';

import { useParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Globe } from 'lucide-react';
import { useState } from 'react';
import styles from './LanguageSwitcher.module.css';
import { i18n } from '@/i18n';
import { isSupportedLocale, writeLocaleCookie } from '@/lib/locale-detect';

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const params = useParams();
  const [isOpen, setIsOpen] = useState(false);
  const activeLocale = typeof params?.lang === 'string' && isSupportedLocale(params.lang) ? params.lang : i18n.defaultLocale;

  const getLocalizedHref = (newLocale: string) => {
    if (!pathname) return `/${newLocale}`;
    const segments = pathname.split('/');
    if (isSupportedLocale(segments[1])) {
      segments[1] = newLocale;
      return segments.join('/');
    }
    return `/${newLocale}${pathname}`;
  };

  const handleLangChange = (langCode: string) => {
    writeLocaleCookie(langCode);
    setIsOpen(false);
  };

  const langs = [
    { code: 'en', label: 'English' },
    { code: 'th', label: 'ภาษาไทย' },
    { code: 'zh', label: '中文' },
    { code: 'ko', label: '한국어' }
  ];

  return (
    <div className={styles.container} onMouseLeave={() => setIsOpen(false)}>
      <button 
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
        aria-label="Change Language"
      >
        <Globe size={18} />
      </button>
      {isOpen && (
        <div className={styles.dropdown}>
          {langs.map(lang => (
            <Link 
              key={lang.code}
              href={getLocalizedHref(lang.code)}
              className={styles.option}
              aria-current={activeLocale === lang.code ? 'true' : undefined}
              style={activeLocale === lang.code ? { fontWeight: 700, opacity: 1, background: '#1c1c1c' } : undefined}
              onClick={() => handleLangChange(lang.code)}
            >
              {lang.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
