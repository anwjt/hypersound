'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Globe } from 'lucide-react';
import { useState } from 'react';
import styles from './LanguageSwitcher.module.css';
import { i18n } from '@/i18n';

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const getLocalizedHref = (newLocale: string) => {
    if (!pathname) return '/';
    const segments = pathname.split('/');
    if (i18n.locales.includes(segments[1] as any)) {
      segments[1] = newLocale;
      return segments.join('/');
    }
    return `/${newLocale}${pathname}`;
  };

  const handleLangChange = (langCode: string) => {
    // Set a cookie that expires in 1 year
    document.cookie = `NEXT_LOCALE=${langCode}; path=/; max-age=31536000`;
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
