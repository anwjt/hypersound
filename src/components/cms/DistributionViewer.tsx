"use client";

import React, { useState } from 'react';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Mail, User, Music, FileText, Link as LinkIcon, ExternalLink, Calendar, CheckCircle2 } from 'lucide-react';
import styles from './DistributionViewer.module.css';

export default function DistributionViewer({ submission, onUpdate }: { submission: any, onUpdate?: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleUpdateStatus = async (newStatus: string) => {
    setLoading(true);
    try {
      await updateDoc(doc(db, 'distribution_submissions', submission.slug), {
        status: newStatus
      });
      if (onUpdate) onUpdate();
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const formattedDate = new Date(submission.createdAt).toLocaleString();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h2 className={styles.title}>{submission.trackName}</h2>
          <p className={styles.subtitle}>By {submission.artistName}</p>
        </div>
        <div className={styles.headerRight}>
          <span className={`${styles.statusBadge} ${styles[submission.status?.toLowerCase() || 'pending']}`}>
            {submission.status || 'Pending'}
          </span>
        </div>
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Contact Details</h3>
          <div className={styles.infoRow}>
            <User size={16} />
            <span><strong>Name:</strong> {submission.contactName}</span>
          </div>
          <div className={styles.infoRow}>
            <Mail size={16} />
            <span><strong>Email:</strong> <a href={`mailto:${submission.email}`}>{submission.email}</a></span>
          </div>
          <div className={styles.infoRow}>
            <Calendar size={16} />
            <span><strong>Submitted:</strong> {formattedDate}</span>
          </div>
        </div>

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Track Information</h3>
          <div className={styles.infoRow}>
            <Music size={16} />
            <span><strong>Track:</strong> {submission.trackName}</span>
          </div>
          <div className={styles.infoRow}>
            <User size={16} />
            <span><strong>Artist:</strong> {submission.artistName}</span>
          </div>
          <div className={styles.infoRow}>
            <FileText size={16} />
            <span><strong>Copyright:</strong> {submission.copyrightOwner}</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.badge}>Keyword: {submission.keyword}</span>
          </div>
        </div>

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Links</h3>
          <div className={styles.infoRow}>
            <LinkIcon size={16} />
            <span><strong>Demo:</strong> 
              <a href={submission.demoLink} target="_blank" rel="noopener noreferrer" className={styles.link}>
                Listen <ExternalLink size={14} style={{ display: 'inline', marginLeft: '4px' }} />
              </a>
            </span>
          </div>
          {submission.socialMedia && (
            <div className={styles.infoRow}>
              <LinkIcon size={16} />
              <span><strong>Socials:</strong> 
                <a href={submission.socialMedia} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  View Profile <ExternalLink size={14} style={{ display: 'inline', marginLeft: '4px' }} />
                </a>
              </span>
            </div>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <h3 className={styles.actionsTitle}>Admin Actions</h3>
        <div className={styles.buttonGroup}>
          <button 
            className={styles.actionBtn} 
            disabled={loading || submission.status === 'Pending'} 
            onClick={() => handleUpdateStatus('Pending')}
          >
            Mark as Pending
          </button>
          <button 
            className={`${styles.actionBtn} ${styles.actionBtnPrimary}`} 
            disabled={loading || submission.status === 'Reviewed'} 
            onClick={() => handleUpdateStatus('Reviewed')}
          >
            Mark as Reviewed
          </button>
          <button 
            className={`${styles.actionBtn} ${styles.actionBtnSuccess}`} 
            disabled={loading || submission.status === 'Contacted'} 
            onClick={() => handleUpdateStatus('Contacted')}
          >
            <CheckCircle2 size={16} /> Mark as Contacted
          </button>
        </div>
      </div>
    </div>
  );
}
