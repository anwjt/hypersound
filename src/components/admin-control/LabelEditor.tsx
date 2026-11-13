'use client';

import React, { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Trash2, AlertTriangle } from 'lucide-react';
import { collection, query, where, getDocs, writeBatch } from 'firebase/firestore';
import { adminFetch } from '@/lib/admin-client';

interface LabelData {
  slug: string;
  name: string;
  description: string;
  logo?: string;
  translations?: {
    [lang: string]: {
      description?: string;
    };
  };
}

export default function LabelEditor({ label, onSaved, onCancel }: { label: LabelData, onSaved: () => void, onCancel: () => void }) {
  const [formData, setFormData] = useState<LabelData>({
    slug: label.slug || '',
    name: label.name || '',
    description: label.description || '',
    logo: label.logo || '',
    translations: label.translations || {},
  });

  const [activeLang, setActiveLang] = useState('en');
  const supportedLangs = [
    { code: 'en', name: 'English' },
    { code: 'th', name: 'Thai' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ko', name: 'Korean' }
  ];

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const defaultLabels = [
    'asap-label',
    'drxamcore-lab',
    'm3an-division',
    'unseen-records',
    'kagi-division',
    'hypersound-cn-labels'
  ];
  const isDefaultLabel = defaultLabels.includes(label.slug);
  const isExistingLabel = !!label.slug;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTranslationChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (activeLang === 'en') {
      handleChange(e);
      return;
    }
    setFormData(prev => ({
      ...prev,
      translations: {
        ...prev.translations,
        [activeLang]: {
          ...(prev.translations?.[activeLang] || {}),
          [e.target.name]: e.target.value
        }
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.slug) {
      setError('Slug is required.');
      return;
    }

    setSaving(true);
    setError('');
    
    try {
      const payload = {
        ...formData,
        updatedAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'labels', formData.slug), payload, { merge: true });
      await adminFetch('/api/revalidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tags: ['labels'],
          paths: ['/en', '/th', '/zh', '/ko', `/en/labels/${formData.slug}`],
        }),
      }).catch(console.error);
      onSaved();
    } catch (err: any) {
      setError(err.message || 'Failed to save label data.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setConfirmDelete(false);
    
    setDeleting(true);
    setError('');
    try {
      // 1. Delete the label
      const batch = writeBatch(db);
      batch.delete(doc(db, 'labels', label.slug));

      // 2. Find all artists assigned to this label name
      const artistsRef = collection(db, 'artists');
      // We check where label == label.name
      const q = query(artistsRef, where('label', '==', label.name));
      const snapshot = await getDocs(q);

      snapshot.forEach(artistDoc => {
        batch.update(artistDoc.ref, { label: 'Other' });
      });

      await batch.commit();
      onSaved(); // Triggers a refresh in parent
    } catch (err: any) {
      setError(err.message || 'Failed to delete label.');
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-sm p-6 md:p-8 space-y-8">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{label.name ? `Editing Label: ${label.name}` : 'New Label'}</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage label details and descriptions.</p>
        </div>
      </div>

      {error && <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md border border-destructive/20">{error}</div>}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Label Slug</Label>
            <Input name="slug" value={formData.slug} onChange={handleChange} required placeholder="e.g. asap-label" disabled={!!label.slug} />
            <p className="text-[10px] text-muted-foreground">Used in the URL. Cannot be changed once created.</p>
          </div>
          <div className="space-y-2">
            <Label>Label Name</Label>
            <Input name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. ASAP MUSIC LABEL" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Logo URL (Optional)</Label>
          <Input name="logo" value={formData.logo} onChange={handleChange} placeholder="https://..." />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Description</Label>
            <div className="flex gap-2">
              {supportedLangs.map(lang => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setActiveLang(lang.code)}
                  className={`text-xs px-2 py-1 rounded-md transition-colors ${activeLang === lang.code ? 'bg-primary text-primary-foreground font-medium' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                >
                  {lang.name}
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-muted/20 p-4 rounded-xl border space-y-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">
                Editing: <span className="text-foreground">{supportedLangs.find(l => l.code === activeLang)?.name}</span>
              </span>
            </div>
            <Textarea 
              name="description" 
              value={activeLang === 'en' ? formData.description : (formData.translations?.[activeLang]?.description || '')} 
              onChange={handleTranslationChange} 
              rows={4} 
              required={activeLang === 'en'} 
              placeholder={`Write the label description in ${supportedLangs.find(l => l.code === activeLang)?.name}...`}
            />
            {activeLang === 'en' && <p className="text-[10px] text-muted-foreground">This is the default description displayed if a translation is missing.</p>}
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t">
          {isExistingLabel && !isDefaultLabel ? (
            <Button type="button" variant="destructive" onClick={() => setConfirmDelete(true)} disabled={saving || deleting}>
              {deleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
              {deleting ? 'Deleting...' : 'Delete Label'}
            </Button>
          ) : (
            <div>
              {isDefaultLabel && <p className="text-[10px] text-muted-foreground">Default labels cannot be deleted.</p>}
            </div>
          )}
          
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onCancel} disabled={saving || deleting}>Cancel</Button>
            <Button type="submit" disabled={saving || deleting}>
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </form>

      {/* Confirm Delete Dialog */}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="w-5 h-5" /> Are you sure?</DialogTitle>
            <DialogDescription>
              Do you really want to delete this label? <br/><br/>
              <strong>Note:</strong> All artists currently assigned to this label will be automatically moved to the "Other" category. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 mt-4">
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Yes, Delete Label</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
