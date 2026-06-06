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

interface LabelData {
  slug: string;
  name: string;
  description: string;
  logo?: string;
}

export default function LabelEditor({ label, onSaved, onCancel }: { label: LabelData, onSaved: () => void, onCancel: () => void }) {
  const [formData, setFormData] = useState<LabelData>({
    slug: label.slug || '',
    name: label.name || '',
    description: label.description || '',
    logo: label.logo || '',
  });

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
    <div className="bg-card text-card-foreground border rounded-xl shadow-sm p-6 space-y-8">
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
            <Input name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. ASAP LABEL" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Logo URL (Optional)</Label>
          <Input name="logo" value={formData.logo} onChange={handleChange} placeholder="https://..." />
        </div>

        <div className="space-y-2">
          <Label>Description</Label>
          <Textarea name="description" value={formData.description} onChange={handleChange} rows={4} required />
          <p className="text-[10px] text-muted-foreground">Displayed on the label's homepage.</p>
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
