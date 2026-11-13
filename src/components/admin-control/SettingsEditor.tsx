'use client';

import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Loader2, Save, Globe2, RotateCcw } from 'lucide-react';
import { adminFetch } from '@/lib/admin-client';
import dynamic from 'next/dynamic';

const TiptapEditor = dynamic(() => import('./TiptapEditor'), {
  ssr: false,
  loading: () => <div className="h-64 border rounded-md flex items-center justify-center text-muted-foreground bg-muted/20">Loading Editor...</div>
});

interface SettingsEditorProps {
  type: 'homepage' | 'general' | 'policies';
  onSaved: () => void;
}

const DEFAULT_TRANSLATIONS = {
  en: {
    heroTitle: 'Redefining the Sound of Tomorrow.',
    heroSubtitle: 'Hypersound Music is a global collective of independent labels shaping the future of pop, electronic, and underground music. From K-Pop to Phonk, from human emotion to artificial precision.'
  },
  th: {
    heroTitle: 'นิยามใหม่แห่งเสียงดนตรีแห่งอนาคต',
    heroSubtitle: 'Hypersound Music คือกลุ่มค่ายเพลงอิสระระดับโลกที่ร่วมกันสร้างสรรค์อนาคตของดนตรีป็อป อิเล็กทรอนิกส์ และอันเดอร์กราวด์ ตั้งแต่ K-Pop ไปจนถึง Phonk เชื่อมโยงอารมณ์ความรู้สึกของมนุษย์เข้ากับความแม่นยำของเทคโนโลยี'
  },
  zh: {
    heroTitle: '重塑明日之音',
    heroSubtitle: 'Hypersound Music 是一个全球性的独立厂牌联盟，致力于塑造流行、电子与地下音乐的未来。从 K-Pop 到 Phonk，从人类情感的共鸣到人工智能的精准。'
  },
  ko: {
    heroTitle: '내일의 사운드를 재정의하다',
    heroSubtitle: 'Hypersound Music은 팝, 일렉트로닉, 언더그라운드 음악의 미래를 만들어가는 글로벌 독립 음반사 연합입니다. K-Pop부터 Phonk까지, 인간의 감성에서 인공적인 정교함까지.'
  }
};

export default function SettingsEditor({ type, onSaved }: SettingsEditorProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [formData, setFormData] = useState<any>({});
  const [activeLang, setActiveLang] = useState<'en' | 'th' | 'zh' | 'ko'>('en');

  const fetchSettings = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Check app_settings first
      let data: any = null;
      try {
        const appSnap = await getDoc(doc(db, 'app_settings', type));
        if (appSnap.exists()) data = appSnap.data();
      } catch (err) {
        console.warn('Could not read from app_settings:', err);
      }

      // 2. Fallback to settings
      if (!data) {
        try {
          const docSnap = await getDoc(doc(db, 'settings', type));
          if (docSnap.exists()) data = docSnap.data();
        } catch (err) {
          console.warn('Could not read from settings:', err);
        }
      }

      if (data) {
        if (type === 'homepage') {
          // Ensure translations structure
          data.translations = {
            en: { ...DEFAULT_TRANSLATIONS.en, ...(data.translations?.en || {}), heroTitle: data.heroTitle || data.translations?.en?.heroTitle },
            th: { ...DEFAULT_TRANSLATIONS.th, ...(data.translations?.th || {}) },
            zh: { ...DEFAULT_TRANSLATIONS.zh, ...(data.translations?.zh || {}) },
            ko: { ...DEFAULT_TRANSLATIONS.ko, ...(data.translations?.ko || {}) },
          };
        }
        setFormData(data);
      } else {
        // Defaults
        applyDefaults();
      }
    } catch (err: any) {
      setError('Failed to fetch settings: ' + err.message);
      applyDefaults();
    } finally {
      setLoading(false);
    }
  };

  const applyDefaults = () => {
    if (type === 'homepage') {
      setFormData({
        heroTitle: DEFAULT_TRANSLATIONS.en.heroTitle,
        heroSubtitle: DEFAULT_TRANSLATIONS.en.heroSubtitle,
        marqueeItems: 'mochix, ASAP MUSIC LABEL, Nevermore., DRXAMCORE LAB, RezzoMcWizzart, M3AN, M3AN division, UN:SEEN, UN:SEEN RECORDS, Kagi, Robots & Humans, 叶轻荷 Yè Qīnghé, HypeSound CN Labels, H4N:N/A',
        translations: DEFAULT_TRANSLATIONS
      });
    } else if (type === 'general') {
      setFormData({
        siteName: 'Hypersound Music',
        estYear: 'EST. 2025',
        domain: 'hypersound.space',
        copyright: 'Hypersound Music · All rights reserved',
        footerLinks: [
          { label: 'ASAP MUSIC LABEL', url: '/labels/asap-label' },
          { label: 'DRXAMCORE LAB', url: '/labels/drxamcore-lab' },
          { label: 'UN:SEEN RECORDS', url: '/labels/unseen-records' },
          { label: 'HypeSound CN Labels', url: '/labels/hypersound-cn-labels' },
          { label: 'M3AN Division', url: '/labels/m3an-division' },
          { label: 'Kagi Division', url: '/labels/kagi-division' }
        ]
      });
    } else if (type === 'policies') {
      setFormData({
        terms: '<h1>Terms of Service</h1><p>Welcome to Hypersound Space...</p>',
        privacy: '<h1>Privacy Policy</h1><p>Your privacy is important to us...</p>',
      });
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [type]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev: any) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTransChange = (lang: 'en' | 'th' | 'zh' | 'ko', field: 'heroTitle' | 'heroSubtitle', value: string) => {
    setFormData((prev: any) => {
      const translations = { ...(prev.translations || DEFAULT_TRANSLATIONS) };
      translations[lang] = { ...(translations[lang] || {}), [field]: value };
      
      const updated = {
        ...prev,
        translations
      };

      // Keep root synced if english
      if (lang === 'en') {
        updated[field] = value;
      }

      return updated;
    });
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
    setSuccessMsg('');
    
    try {
      const payload = {
        ...formData,
        updatedAt: new Date().toISOString()
      };

      // 1. Primary write to app_settings (authorized for reads & writes)
      await setDoc(doc(db, 'app_settings', type), payload, { merge: true });

      // 2. Secondary write to settings (if permitted)
      try {
        await setDoc(doc(db, 'settings', type), payload, { merge: true });
      } catch {
        // Silently skip if Firestore rules restrict settings
      }

      // 3. Trigger cache revalidation
      try {
        await adminFetch('/api/revalidate', {
          method: 'POST',
          body: JSON.stringify({ tag: 'settings', path: '/' })
        });
      } catch (revErr) {
        console.warn('Revalidation notice:', revErr);
      }

      setSuccessMsg('Settings saved successfully and cache revalidated!');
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

  const currentTrans = formData.translations?.[activeLang] || DEFAULT_TRANSLATIONS[activeLang];

  return (
    <div className="bg-card text-card-foreground border rounded-xl shadow-sm p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {type === 'homepage' && 'Homepage Banner & Config'}
            {type === 'general' && 'General Site Settings'}
            {type === 'policies' && 'Terms & Policies'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {type === 'homepage' && 'Customize multilingual hero text, slogans, and the top marquee on the landing page.'}
            {type === 'general' && 'Update global website information, EST year, domain name, and footer links.'}
            {type === 'policies' && 'Manage your Terms of Service and Privacy Policy pages using the rich text editor.'}
          </p>
        </div>
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          onClick={() => {
            if (confirm('Reset form fields to high-fidelity defaults?')) {
              applyDefaults();
            }
          }}
          className="text-xs flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Restore Defaults
        </Button>
      </div>

      {error && <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md border border-destructive/20">{error}</div>}
      {successMsg && <div className="p-3 bg-emerald-500/10 text-emerald-600 text-sm rounded-md border border-emerald-500/20">{successMsg}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {type === 'homepage' && (
          <>
            {/* Language Selector Tabs */}
            <div className="bg-muted/40 p-4 rounded-xl border space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold">Hero Multilingual Copy</span>
                </div>
                <div className="flex gap-1.5 bg-background p-1 rounded-lg border">
                  {(['en', 'th', 'zh', 'ko'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setActiveLang(lang)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        activeLang === lang 
                          ? 'bg-primary text-primary-foreground shadow-sm' 
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {lang === 'en' && 'English (EN)'}
                      {lang === 'th' && 'ไทย (TH)'}
                      {lang === 'zh' && '中文 (ZH)'}
                      {lang === 'ko' && '한국어 (KO)'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label>Hero Title ({activeLang.toUpperCase()})</Label>
                    <span className="text-[11px] text-muted-foreground">Appears prominent on hero</span>
                  </div>
                  <Input 
                    value={currentTrans.heroTitle || ''} 
                    onChange={(e) => handleTransChange(activeLang, 'heroTitle', e.target.value)} 
                    placeholder="Enter hero title..."
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label>Hero Subtitle / Slogan ({activeLang.toUpperCase()})</Label>
                    <span className="text-[11px] text-muted-foreground">Appears under the title</span>
                  </div>
                  <Textarea 
                    value={currentTrans.heroSubtitle || ''} 
                    onChange={(e) => handleTransChange(activeLang, 'heroSubtitle', e.target.value)} 
                    placeholder="Enter hero subtitle or description..."
                    rows={3} 
                    required 
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Marquee Items (Comma separated)</Label>
              <Textarea 
                name="marqueeItems" 
                value={formData.marqueeItems || ''} 
                onChange={handleChange} 
                rows={4} 
                required 
              />
              <p className="text-[11px] text-muted-foreground">The infinitely scrolling ticker at the top of the site. Separate each artist or division with a comma.</p>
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
                <Label className="text-base font-medium">Footer Links</Label>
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
