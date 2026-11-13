'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import { adminFetch } from '@/lib/admin-client';
import { Button } from '@/components/ui/button';
import { Save, Trash2, ChevronLeft, Globe } from 'lucide-react';
import dynamic from 'next/dynamic';

const TiptapEditor = dynamic(() => import('./TiptapEditor'), {
  ssr: false,
  loading: () => (
    <div className="h-[300px] flex items-center justify-center border border-slate-200 rounded-xl bg-slate-50 text-slate-500 text-sm">
      Loading Editor...
    </div>
  ),
});

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'th', label: 'Thai' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ko', label: 'Korean' },
] as const;

type Lang = (typeof LANGUAGES)[number]['code'];

export default function DiscoverArticleEditor({
  article,
  onClose,
  onSave,
}: {
  article?: any;
  onClose: () => void;
  onSave: () => void;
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
    },
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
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
        },
      });
      setIsEditing(!!article.slug);
    } else {
      setIsEditing(false);
    }
  }, [article]);

  const handleGlobalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'slug' ? value.toLowerCase().replace(/\s+/g, '-') : value,
    }));
  };

  const handleTranslationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [activeLang]: {
          ...prev.translations[activeLang as keyof typeof prev.translations],
          [name]: value,
        },
      },
    }));
  };

  const handleTiptapChange = (html: string) => {
    setFormData((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [activeLang]: {
          ...prev.translations[activeLang as keyof typeof prev.translations],
          content: html,
        },
      },
    }));
  };

  const revalidateAndIndex = async (slug: string, isPublished: boolean) => {
    const paths = [
      '/en/discover',
      '/th/discover',
      '/zh/discover',
      '/ko/discover',
      `/en/discover/${slug}`,
      `/th/discover/${slug}`,
      `/zh/discover/${slug}`,
      `/ko/discover/${slug}`,
    ];
    await adminFetch('/api/revalidate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tags: ['discover'], paths }),
    }).catch(console.error);

    if (isPublished) {
      await adminFetch('/api/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls: paths }),
      }).catch(console.error);
    }
  };

  const handleSave = async () => {
    setError('');
    const cleanSlug = formData.slug.trim().toLowerCase();
    if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      setError('Slug must use lowercase letters, numbers, and hyphens only (e.g. asian-hyperpop-guide).');
      return;
    }
    if (!formData.translations.en.title.trim()) {
      setError('Please enter at least an English Title.');
      return;
    }

    setSaving(true);
    try {
      const now = new Date().toISOString();
      await setDoc(
        doc(db, 'discovery_articles', cleanSlug),
        {
          ...formData,
          slug: cleanSlug,
          createdAt: article?.createdAt || now,
          updatedAt: now,
        },
        { merge: true }
      );
      await revalidateAndIndex(cleanSlug, formData.status === 'Published');
      onSave();
    } catch (err: any) {
      console.error('Error saving article:', err);
      setError(err.message || 'Failed to save article.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this article? This cannot be undone.')) return;
    setSaving(true);
    setError('');
    try {
      await deleteDoc(doc(db, 'discovery_articles', formData.slug));
      await revalidateAndIndex(formData.slug, false);
      onSave();
    } catch (err: any) {
      console.error('Error deleting article:', err);
      setError(err.message || 'Failed to delete article.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70">
        <div className="flex items-center gap-4">
          <Button type="button" variant="outline" size="icon" onClick={onClose}>
            <ChevronLeft size={18} />
          </Button>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {isEditing ? 'Edit Blog Post' : 'Create New Blog Post'}
            </h2>
            <p className="text-slate-500 text-sm">
              Write and localize editorial features for the Discover topic hub.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEditing && (
            <Button type="button" variant="destructive" onClick={handleDelete} disabled={saving}>
              <Trash2 size={16} className="mr-2" /> Delete
            </Button>
          )}
          <Button type="button" onClick={handleSave} disabled={saving}>
            <Save size={16} className="mr-2" /> {saving ? 'Saving...' : 'Save Article'}
          </Button>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-8">
        {error && (
          <div className="p-3 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-sm font-medium">
            {error}
          </div>
        )}

        {/* Global Settings */}
        <div className="p-5 border border-slate-200 rounded-xl bg-slate-50 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <Globe size={16} /> Global Settings (Applies to all languages)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Post URL Slug</label>
              <div className="flex border border-slate-200 rounded-lg overflow-hidden bg-white">
                <div className="px-3 py-2.5 bg-slate-100 text-slate-500 border-r border-slate-200 text-sm font-mono">
                  /discover/
                </div>
                <input
                  name="slug"
                  value={formData.slug}
                  onChange={handleGlobalChange}
                  disabled={isEditing}
                  placeholder="your-unique-slug"
                  className="flex-1 px-3 py-2.5 border-none bg-white text-slate-900 outline-none text-sm font-mono disabled:bg-slate-50 disabled:text-slate-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-1.5 text-sm font-medium text-slate-700">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleGlobalChange}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 text-sm"
                >
                  <option value="News">News / ข่าวสารทั่วไป</option>
                  <option value="Review">Review / รีวิวเพลง</option>
                  <option value="Editorial">Editorial / บทความพิเศษ</option>
                  <option value="Announcement">Announcement / ประกาศค่าย</option>
                </select>
              </div>
              <div>
                <label className="block mb-1.5 text-sm font-medium text-slate-700">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleGlobalChange}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 text-sm"
                >
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Language Tabs */}
        <div>
          <div className="flex flex-wrap border-b border-slate-200 mb-6 gap-1">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setActiveLang(lang.code)}
                className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                  activeLang === lang.code
                    ? 'text-indigo-600 border-indigo-600'
                    : 'text-slate-500 border-transparent hover:text-slate-800'
                }`}
              >
                {lang.label} ({lang.code.toUpperCase()})
              </button>
            ))}
          </div>

          <div className="space-y-6">
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">
                Post Title ({LANGUAGES.find((l) => l.code === activeLang)?.label})
              </label>
              <input
                name="title"
                value={formData.translations[activeLang as keyof typeof formData.translations].title}
                onChange={handleTranslationChange}
                placeholder={`Your blog post title in ${LANGUAGES.find((l) => l.code === activeLang)?.label}`}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">
                Post Description ({LANGUAGES.find((l) => l.code === activeLang)?.label})
              </label>
              <textarea
                name="description"
                value={formData.translations[activeLang as keyof typeof formData.translations].description}
                onChange={handleTranslationChange}
                placeholder="A short, catchy SEO meta description for this article."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 text-sm resize-y focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">
                Content ({LANGUAGES.find((l) => l.code === activeLang)?.label})
              </label>
              <TiptapEditor
                key={activeLang}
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
