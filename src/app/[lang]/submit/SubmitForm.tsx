"use client";

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2, CheckCircle2, Disc3 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Turnstile } from '@marsidev/react-turnstile';
import styles from './submit.module.css';

export default function SubmitForm() {
  const searchParams = useSearchParams();
  const keyword = searchParams.get('keyword') || 'music';

  const [formData, setFormData] = useState({
    contactName: '',
    email: '',
    artistName: '',
    trackName: '',
    copyrightOwner: '',
    demoLink: '',
    socialMedia: '',
  });
  
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/submit-distribution', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, keyword, turnstileToken })
      });

      const data = await response.json();
      
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit demo.');
      }
      
      setSuccess(true);
    } catch (err: any) {
      console.error('Submission failed:', err);
      setError(err.message || 'Failed to submit. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (success) {
    return (
      <div className={styles.successContainer}>
        <div className={styles.successState}>
          <div className={styles.successIconWrapper}>
            <CheckCircle2 size={64} color="var(--success, #4ade80)" />
          </div>
          <h2 className={styles.successTitle}>Demo Received!</h2>
          <p className={styles.successDesc}>
            Thank you for submitting your {keyword} track. Our A&R team will review it and get back to you if we think it's a good fit.
          </p>
          <Link href="/" className={styles.backBtn}>Return Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.splitLayout}>
      <div className={styles.leftContent}>
        <div className={styles.logoWrapper}>
          <Image src="/hypersound-wh-logo.png" alt="Hypersound Space" width={240} height={56} className={styles.brandLogoImage} style={{ width: 'auto', height: '56px', objectFit: 'contain' }} priority />
        </div>
        <h1 className={styles.title}>
          Release Your <span className={styles.keywordHighlight}>{keyword}</span> Track
        </h1>
        <p className={styles.description}>
          Get your music on Spotify, Apple Music, and all major platforms. We are constantly looking for fresh talent and the next big sound.
        </p>
      </div>

      <div className={styles.rightContent}>
        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <h2 className={styles.formTitle}>Submit Demo</h2>
          
          <div className={styles.inputGroup}>
            <label>Contact Name *</label>
            <input required type="text" name="contactName" value={formData.contactName} onChange={handleChange} placeholder="Your legal name" />
          </div>
          
          <div className={styles.inputGroup}>
            <label>Email Address *</label>
            <input required type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" />
          </div>

          <div className={styles.inputRow}>
            <div className={styles.inputGroup}>
              <label>Artist Name *</label>
              <input required type="text" name="artistName" value={formData.artistName} onChange={handleChange} placeholder="Stage Name" />
            </div>
            <div className={styles.inputGroup}>
              <label>Track Name *</label>
              <input required type="text" name="trackName" value={formData.trackName} onChange={handleChange} placeholder="Song Title" />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Copyright Owner *</label>
            <input required type="text" name="copyrightOwner" value={formData.copyrightOwner} onChange={handleChange} placeholder="Legal Name / Label" />
          </div>

          <div className={styles.inputGroup}>
            <label>Demo Link (Required) *</label>
            <input required type="url" name="demoLink" value={formData.demoLink} onChange={handleChange} placeholder="SoundCloud, Drive, Dropbox..." />
          </div>

          <div className={styles.inputGroup}>
            <label>Social Media (Optional)</label>
            <input type="text" name="socialMedia" value={formData.socialMedia} onChange={handleChange} placeholder="Instagram, X, TikTok link..." />
          </div>

          <div style={{ margin: '1rem 0', display: 'flex', justifyContent: 'center' }}>
            <Turnstile
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'}
              onSuccess={(token) => setTurnstileToken(token)}
              options={{ theme: 'dark' }}
            />
          </div>

          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? <Loader2 className={styles.spinner} /> : 'Submit Demo'}
          </button>
        </form>
      </div>
    </div>
  );
}
