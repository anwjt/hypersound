"use client";

import React, { useState, useEffect } from 'react';
import { Link2, Check } from 'lucide-react';
import styles from './shareButtons.module.css';

const FacebookIcon = ({ size = 18 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

const TwitterIcon = ({ size = 18 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
  </svg>
);

export default function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState('');

  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  const getSafeUrl = () => {
    const raw = url || (typeof window !== 'undefined' ? window.location.href : '');
    if (!raw) return null;
    try {
      return new URL(raw);
    } catch {
      return null;
    }
  };

  const handleCopy = () => {
    const shareUrl = getSafeUrl();
    if (!shareUrl) return;
    shareUrl.searchParams.set('utm_source', 'clipboard');
    shareUrl.searchParams.set('utm_medium', 'social_share');
    navigator.clipboard?.writeText(shareUrl.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTwitter = () => {
    const shareUrl = getSafeUrl();
    if (!shareUrl) return;
    shareUrl.searchParams.set('utm_source', 'twitter');
    shareUrl.searchParams.set('utm_medium', 'social_share');
    const text = encodeURIComponent(`Check out this article: ${title} on HyperSound Space\n${shareUrl.toString()}`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleFacebook = () => {
    const shareUrl = getSafeUrl();
    if (!shareUrl) return;
    shareUrl.searchParams.set('utm_source', 'facebook');
    shareUrl.searchParams.set('utm_medium', 'social_share');
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl.toString())}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className={styles.shareContainer}>
      <span className={styles.shareLabel}>SHARE THIS</span>
      <div className={styles.buttonGroup}>
        <button className={styles.shareButton} onClick={handleCopy} title="Copy Link">
          {copied ? <Check size={18} color="var(--success, #4ade80)" /> : <Link2 size={18} />}
        </button>
        <button className={styles.shareButton} onClick={handleTwitter} title="Share on X (Twitter)">
          <TwitterIcon size={18} />
        </button>
        <button className={styles.shareButton} onClick={handleFacebook} title="Share on Facebook">
          <FacebookIcon size={18} />
        </button>
      </div>
    </div>
  );
}
