'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Save, Trash2, ChevronLeft, Image as ImageIcon, Globe } from 'lucide-react';
import dynamic from 'next/dynamic';

const TiptapEditor = dynamic(() => import('./TiptapEditor'), {
  ssr: false,
  loading: () => <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', borderRadius: '8px' }}>Loading Editor...</div>
});

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'th', label: 'Thai' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ko', label: 'Korean' }
] as const;

type Lang = typeof LANGUAGES[number]['code'];

export default function DiscoverArticleEditor({ 
  article, 
  onClose, 
  onSave 
}: { 
  article?: any, 
  onClose: () => void, 
  onSave: () => void 
}) {
  const [activeLang, setActiveLang] = useState<Lang>('en');
  
  const [formData, setFormData] = useState({
    slug: '',
    category: 'News',
    status: 'Draft',
    translations: {
      en: { title: '', description: '', content: '' },
      th: { title: '', description: '', content: '' },
      zh: { title: '', description: '', content: '' },
      ko: { title: '', description: '', content: '' },
    }
  });
  
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (article) {
      const hasTranslations = !!article.translations;
      
      setFormData({
        slug: article.slug || '',
        category: article.category || 'News',
        status: article.status || 'Draft',
        translations: {
          en: { 
             title: hasTranslations ? article.translations.en?.title || '' : article.title || '',
             description: hasTranslations ? article.translations.en?.description || '' : article.description || '',
             content: hasTranslations ? article.translations.en?.content || '' : article.content || '',
          },
          th: { 
             title: hasTranslations ? article.translations.th?.title || '' : '',
             description: hasTranslations ? article.translations.th?.description || '' : '',
             content: hasTranslations ? article.translations.th?.content || '' : '',
          },
          zh: { 
             title: hasTranslations ? article.translations.zh?.title || '' : '',
             description: hasTranslations ? article.translations.zh?.description || '' : '',
             content: hasTranslations ? article.translations.zh?.content || '' : '',
          },
          ko: { 
             title: hasTranslations ? article.translations.ko?.title || '' : '',
             description: hasTranslations ? article.translations.ko?.description || '' : '',
             content: hasTranslations ? article.translations.ko?.content || '' : '',
          },
        }
      });
      setIsEditing(!!article.slug);
    }
  }, [article]);

  const handleGlobalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTranslationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      translations: {
        ...prev.translations,
        [activeLang]: {
          ...prev.translations[activeLang as keyof typeof prev.translations],
          [name]: value
        }
      }
    }));
  };

  const handleTiptapChange = (html: string) => {
    setFormData(prev => ({
      ...prev,
      translations: {
        ...prev.translations,
        [activeLang]: {
          ...prev.translations[activeLang as keyof typeof prev.translations],
          content: html
        }
      }
    }));
  };

  const handleSave = async () => {
    if (!formData.slug || !formData.translations.en.title) {
      alert("Please enter at least an English Title and a Slug.");
      return;
    }
    setSaving(true);
    try {
      await setDoc(doc(db, 'discovery_articles', formData.slug), {
        ...formData,
        updatedAt: new Date().toISOString()
      });
      onSave();
    } catch (error) {
      console.error("Error saving article:", error);
      alert("Failed to save article.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this article? This cannot be undone.")) return;
    setSaving(true);
    try {
      await deleteDoc(doc(db, 'discovery_articles', formData.slug));
      onSave();
    } catch (error) {
      console.error("Error deleting article:", error);
      alert("Failed to delete article.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--bg)', borderRadius: '8px', border: '1px solid var(--border)', overflow: 'hidden' }}>
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'var(--surface)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Button variant="outline" size="icon" onClick={onClose}>
            <ChevronLeft size={18} />
          </Button>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>Create New Blog Post</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>Write a new article for your topic hub.</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {isEditing && (
            <Button variant="destructive" onClick={handleDelete} disabled={saving}>
              <Trash2 size={16} className="mr-2" /> Delete
            </Button>
          )}
          <Button onClick={handleSave} disabled={saving} style={{ backgroundColor: 'var(--primary)', color: '#fff' }}>
            <Save size={16} className="mr-2" /> {saving ? 'Saving...' : 'Save Article'}
          </Button>
        </div>
      </div>

      <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Global Settings */}
        <div style={{ padding: '1.5rem', border: '1px solid var(--border)', borderRadius: '8px', backgroundColor: 'var(--surface-light)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Globe size={18} /> Global Settings (Applies to all languages)
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Post URL Slug</label>
              <div style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ padding: '0.75rem', backgroundColor: 'var(--surface-light)', color: 'var(--text-secondary)', borderRight: '1px solid var(--border)' }}>
                  /discover/
                </div>
                <input 
                  name="slug"
                  value={formData.slug}
                  onChange={handleGlobalChange}
                  disabled={isEditing}
                  placeholder="your-unique-slug"
                  style={{ flex: 1, padding: '0.75rem', border: 'none', backgroundColor: '#111111', color: '#f0f0f0', outline: 'none' }}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Category</label>
                <select 
                  name="category"
                  value={formData.category}
                  onChange={handleGlobalChange}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid var(--border)', backgroundColor: '#111111', color: '#f0f0f0' }}
                >
                  <option value="News" style={{ backgroundColor: '#111111', color: '#f0f0f0' }}>News / ข่าวสารทั่วไป</option>
                  <option value="Review" style={{ backgroundColor: '#111111', color: '#f0f0f0' }}>Review / รีวิวเพลง</option>
                  <option value="Editorial" style={{ backgroundColor: '#111111', color: '#f0f0f0' }}>Editorial / บทความพิเศษ</option>
                  <option value="Announcement" style={{ backgroundColor: '#111111', color: '#f0f0f0' }}>Announcement / ประกาศค่าย</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Status</label>
                <select 
                  name="status"
                  value={formData.status}
                  onChange={handleGlobalChange}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid var(--border)', backgroundColor: '#111111', color: '#f0f0f0' }}
                >
                  <option value="Draft" style={{ backgroundColor: '#111111', color: '#f0f0f0' }}>Draft</option>
                  <option value="Published" style={{ backgroundColor: '#111111', color: '#f0f0f0' }}>Published</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Language Tabs */}
        <div>
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: '1.5rem' }}>
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => setActiveLang(lang.code)}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: 'none',
                  color: activeLang === lang.code ? 'var(--primary)' : 'var(--text-secondary)',
                  borderBottom: activeLang === lang.code ? '2px solid var(--primary)' : '2px solid transparent',
                  fontWeight: activeLang === lang.code ? 'bold' : 'normal',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {lang.label} ({lang.code.toUpperCase()})
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Post Title ({LANGUAGES.find(l => l.code === activeLang)?.label})</label>
              <input 
                name="title"
                value={formData.translations[activeLang as keyof typeof formData.translations].title}
                onChange={handleTranslationChange}
                placeholder={`Your amazing blog post title in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid var(--border)', backgroundColor: '#111111', color: '#f0f0f0' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Post Description ({LANGUAGES.find(l => l.code === activeLang)?.label})</label>
              <textarea 
                name="description"
                value={formData.translations[activeLang as keyof typeof formData.translations].description}
                onChange={handleTranslationChange}
                placeholder="A short, catchy description for the blog list page."
                rows={3}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid var(--border)', backgroundColor: '#111111', color: '#f0f0f0', resize: 'vertical' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Content ({LANGUAGES.find(l => l.code === activeLang)?.label})</label>
              <TiptapEditor 
                key={activeLang} // Force remount when language changes so it loads new content properly
                content={formData.translations[activeLang as keyof typeof formData.translations].content} 
                onChange={handleTiptapChange} 
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
