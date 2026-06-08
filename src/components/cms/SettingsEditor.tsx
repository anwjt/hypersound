'use client';

import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Loader2, Save } from 'lucide-react';
import dynamic from 'next/dynamic';

const TiptapEditor = dynamic(() => import('./TiptapEditor'), {
  ssr: false,
  loading: () => <div className="h-64 border rounded-md flex items-center justify-center text-muted-foreground bg-muted/20">Loading Editor...</div>
});

interface SettingsEditorProps {
  type: 'homepage' | 'general' | 'policies';
  onSaved: () => void;
}

export default function SettingsEditor({ type, onSaved }: SettingsEditorProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, 'settings', type);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setFormData(docSnap.data());
        } else {
          // Defaults
          if (type === 'homepage') {
            setFormData({
              heroTitle: 'Redefining the Sound of Tomorrow.',
              heroSubtitle: 'Hypersound Music is a global collective of independent labels shaping the future of pop, electronic, and underground music. From K-Pop to Phonk, from human emotion to artificial precision.',
              marqueeItems: 'mochix, ASAP LABEL, Nevermore., DRXAMCORE LAB, RezzoMcWizzart, M3AN, M3AN division, UN:SEEN, UN:SEEN RECORDS, Kagi, Robots & Humans, 叶轻荷 Yè Qīnghé, HypeSound CN Labels, H4N:N/A'
            });
          } else if (type === 'general') {
            setFormData({
              siteName: 'Hypersound Music',
              estYear: 'EST. 2024',
              domain: 'hypersound.space',
              copyright: 'Hypersound Music · All rights reserved',
              footerLinks: [
                { label: 'ASAP LABEL', url: '/labels/asap-label' },
                { label: 'DRXAMCORE LAB', url: '/labels/drxamcore-lab' },
                { label: 'UN:SEEN RECORDS', url: '/labels/unseen-records' },
                { label: 'HypeSound CN Labels', url: '/labels/hypersound-cn-labels' }
              ]
            });
          } else if (type === 'policies') {
            setFormData({
              terms: '<h1>Terms of Service</h1><p>Welcome to Hypersound Space...</p>',
              privacy: '<h1>Privacy Policy</h1><p>Your privacy is important to us...</p>',
            });
          }
        }
      } catch (err: any) {
        setError('Failed to fetch settings: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [type]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev: any) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleLinkChange = (index: number, field: 'label' | 'url', value: string) => {
    setFormData((prev: any) => {
      const links = [...(prev.footerLinks || [])];
      links[index] = { ...links[index], [field]: value };
      return { ...prev, footerLinks: links };
    });
  };

  const addLink = () => {
    setFormData((prev: any) => ({
      ...prev,
      footerLinks: [...(prev.footerLinks || []), { label: '', url: '' }]
    }));
  };

  const removeLink = (index: number) => {
    setFormData((prev: any) => ({
      ...prev,
      footerLinks: (prev.footerLinks || []).filter((_: any, i: number) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    
    try {
      await setDoc(doc(db, 'settings', type), formData, { merge: true });
      onSaved();
    } catch (err: any) {
      setError(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground"><Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" /> Loading settings...</div>;
  }

  return (
    <div className="bg-card text-card-foreground border rounded-xl shadow-sm p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {type === 'homepage' && 'Homepage Banner Settings'}
            {type === 'general' && 'General Site Settings'}
            {type === 'policies' && 'Terms & Policies'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {type === 'homepage' && 'Customize the text and marquee on the main landing page.'}
            {type === 'general' && 'Update global website information and footer links.'}
            {type === 'policies' && 'Manage your Terms of Service and Privacy Policy pages using the rich text editor.'}
          </p>
        </div>
      </div>

      {error && <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md border border-destructive/20">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {type === 'homepage' && (
          <>
            <div className="space-y-2">
              <Label>Hero Title</Label>
              <Input name="heroTitle" value={formData.heroTitle || ''} onChange={handleChange} required />
              <p className="text-[10px] text-muted-foreground">The very large text appearing in the center of the homepage.</p>
            </div>
            
            <div className="space-y-2">
              <Label>Hero Subtitle</Label>
              <Textarea name="heroSubtitle" value={formData.heroSubtitle || ''} onChange={handleChange} rows={3} required />
              <p className="text-[10px] text-muted-foreground">The paragraph below the hero title.</p>
            </div>

            <div className="space-y-2">
              <Label>Marquee Items (Comma separated)</Label>
              <Textarea name="marqueeItems" value={formData.marqueeItems || ''} onChange={handleChange} rows={4} required />
              <p className="text-[10px] text-muted-foreground">The infinitely scrolling text at the top of the site. Separate each phrase with a comma.</p>
            </div>
          </>
        )}

        {type === 'general' && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Site Name / Brand</Label>
                <Input name="siteName" value={formData.siteName || ''} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label>Established Year Text</Label>
                <Input name="estYear" value={formData.estYear || ''} onChange={handleChange} required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Domain Name (Topbar)</Label>
                <Input name="domain" value={formData.domain || ''} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label>Footer Copyright Text</Label>
                <Input name="copyright" value={formData.copyright || ''} onChange={handleChange} required />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center justify-between">
                <Label className="text-base">Footer Links</Label>
                <Button type="button" variant="outline" size="sm" onClick={addLink}>
                  <Plus className="w-4 h-4 mr-2" /> Add Link
                </Button>
              </div>
              
              <div className="space-y-3">
                {formData.footerLinks?.map((link: any, i: number) => (
                  <div key={i} className="flex gap-2 items-center">
                    <Input 
                      value={link.label} 
                      onChange={(e) => handleLinkChange(i, 'label', e.target.value)} 
                      placeholder="Display Text"
                      className="w-1/3"
                    />
                    <Input 
                      value={link.url} 
                      onChange={(e) => handleLinkChange(i, 'url', e.target.value)} 
                      placeholder="URL (/labels/... or https://...)"
                      className="flex-1"
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeLink(i)} className="text-muted-foreground hover:text-destructive shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {type === 'policies' && (
          <div className="space-y-10">
            <div className="space-y-4">
              <div>
                <Label className="text-lg font-semibold">Terms of Service</Label>
                <p className="text-sm text-muted-foreground mb-2">Content for the /terms page.</p>
              </div>
              <div className="border rounded-md bg-background">
                <TiptapEditor 
                  content={formData.terms || ''} 
                  onChange={(html) => setFormData((prev: any) => ({ ...prev, terms: html }))} 
                />
              </div>
            </div>

            <div className="space-y-4 pt-6 border-t">
              <div>
                <Label className="text-lg font-semibold">Privacy Policy</Label>
                <p className="text-sm text-muted-foreground mb-2">Content for the /privacy page.</p>
              </div>
              <div className="border rounded-md bg-background">
                <TiptapEditor 
                  content={formData.privacy || ''} 
                  onChange={(html) => setFormData((prev: any) => ({ ...prev, privacy: html }))} 
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-6 border-t">
          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}
