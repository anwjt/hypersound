'use client';

import React, { useState } from 'react';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"

import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Trash2, Search, Loader2, CheckCircle2, AlertTriangle, User, FileText, LinkIcon, Music } from 'lucide-react';
import { LABEL_ROSTER } from '@/lib/artists';
import { adminFetch } from '@/lib/admin-client';
import dynamic from 'next/dynamic';

const TiptapEditor = dynamic(() => import('./TiptapEditor'), {
  ssr: false,
  loading: () => (
    <div className="h-64 border rounded-md flex items-center justify-center text-muted-foreground bg-muted/20">
      Loading Editor...
    </div>
  ),
});

interface PlatformLink {
  platform: string;
  url: string;
}

export interface ManualRelease {
  id: string;
  title: string;
  category: 'Single' | 'EP' | 'Album';
  releaseDate: string;
  coverUrl: string;
  url: string;
  isrcCode?: string;
  duration?: string;
}

interface ArtistData {
  slug: string;
  name: string;
  fullName: string;
  label: string;
  description: string;
  bio?: string;
  image?: string;
  style: string;
  ytChannelId?: string;
  spotifyUrl?: string;
  appleMusicUrl?: string;
  wikidataUrl?: string;
  musicBrainzId?: string;
  bookingEmail?: string;
  epkBioShort?: string;
  platformLinks?: PlatformLink[];
  manualReleases?: ManualRelease[];
  hiddenReleases?: string[];
  updatedAt?: string;
  translations?: {
    [lang: string]: {
      bio?: string;
    };
  };
}

const DEFAULT_PLATFORMS = [
  { platform: 'YouTube', url: '' },
  { platform: 'Spotify', url: '' },
  { platform: 'Apple Music', url: '' }
];

export default function ArtistEditor({ artist, labels = [], styles = [], onSaved, onCancel }: { artist: ArtistData, labels?: any[], styles?: string[], onSaved: () => void, onCancel: () => void }) {
  const [formData, setFormData] = useState<ArtistData>({
    slug: artist.slug || '',
    name: artist.name || '',
    fullName: artist.fullName || '',
    label: artist.label || '',
    description: artist.description || '',
    bio: artist.bio || '',
    translations: artist.translations || {},
    image: artist.image || '',
    style: artist.style || '',
    ytChannelId: artist.ytChannelId || '',
    spotifyUrl: artist.spotifyUrl || '',
    appleMusicUrl: artist.appleMusicUrl || '',
    wikidataUrl: artist.wikidataUrl || '',
    musicBrainzId: artist.musicBrainzId || '',
    bookingEmail: artist.bookingEmail || '',
    epkBioShort: artist.epkBioShort || '',
    platformLinks: artist.platformLinks?.length ? artist.platformLinks : [...DEFAULT_PLATFORMS],
    manualReleases: artist.manualReleases || [],
    hiddenReleases: artist.hiddenReleases || []
  });

  const [activeTab, setActiveTab] = useState<'basic' | 'bio' | 'links' | 'releases'>('basic');
  const [activeBioLang, setActiveBioLang] = useState<'th' | 'en' | 'zh' | 'ko'>('en');
  const [ytReleases, setYtReleases] = useState<any[]>([]);
  const [fetchingReleases, setFetchingReleases] = useState(false);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [ytUrl, setYtUrl] = useState('');
  const [error, setError] = useState('');
  const [isNewStyle, setIsNewStyle] = useState(!styles.includes(artist.style) && !!artist.style);
  
  // Custom dialog states
  const [alertInfo, setAlertInfo] = useState<{title: string, desc: string} | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isDefaultArtist = LABEL_ROSTER.some(a => a.slug === artist.slug);
  const isExistingArtist = !!artist.slug;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePlatformChange = (index: number, field: 'platform' | 'url', value: string) => {
    setFormData(prev => {
      const links = [...(prev.platformLinks || [])];
      links[index] = { ...links[index], [field]: value };
      return { ...prev, platformLinks: links };
    });
  };

  const addPlatform = () => {
    setFormData(prev => ({
      ...prev,
      platformLinks: [...(prev.platformLinks || []), { platform: '', url: '' }]
    }));
  };

  const removePlatform = (index: number) => {
    setFormData(prev => ({
      ...prev,
      platformLinks: (prev.platformLinks || []).filter((_, i) => i !== index)
    }));
  };

  const handleBioChange = (html: string) => {
    setFormData(prev => {
      const updatedTranslations = { ...(prev.translations || {}) };
      updatedTranslations[activeBioLang] = {
        ...(updatedTranslations[activeBioLang] || {}),
        bio: html
      };
      return { ...prev, translations: updatedTranslations };
    });
  };

  const handleReleaseChange = (index: number, field: keyof ManualRelease, value: string) => {
    setFormData(prev => {
      const releases = [...(prev.manualReleases || [])];
      releases[index] = { ...releases[index], [field]: value };
      return { ...prev, manualReleases: releases };
    });
  };

  const addRelease = () => {
    setFormData(prev => ({
      ...prev,
      manualReleases: [...(prev.manualReleases || []), { 
        id: Math.random().toString(36).substring(7), 
        title: '', 
        category: 'Single', 
        releaseDate: new Date().toISOString().split('T')[0], 
        coverUrl: '', 
        url: '' 
      }]
    }));
  };

  const removeRelease = (index: number) => {
    setFormData(prev => ({
      ...prev,
      manualReleases: (prev.manualReleases || []).filter((_, i) => i !== index)
    }));
  };

  const handleFetchYT = async () => {
    if (!ytUrl) return;
    setFetching(true);
    setError('');
    try {
      const res = await adminFetch('/api/admin-control/fetch-yt', {
        method: 'POST',
        body: JSON.stringify({ query: ytUrl })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      
      const ytData = json.data;
      
      // Extract the ID from the URL exactly like the route does so we can save it
      let extractedId = ytUrl.trim();
      const yt = json.data;
      
      setFormData(prev => ({
        ...prev,
        ytChannelId: yt.extractedId || ytUrl,
        name: yt.name || prev.name,
        description: yt.description || prev.description,
        image: yt.thumbnails?.[yt.thumbnails.length - 1]?.url || prev.image,
      }));
      setYtUrl('');
      setAlertInfo({ title: 'Fetch Successful!', desc: 'Data has been populated into the form. Review and save.' });
    } catch (err: any) {
      setError(err.message || 'Failed to fetch from YouTube.');
    } finally {
      setFetching(false);
    }
  };

  const handleFetchReleases = async () => {
    if (!formData.ytChannelId && !formData.name) {
      setError('Please provide a YT Channel ID or Artist Name to fetch releases.');
      return;
    }
    setFetchingReleases(true);
    setError('');
    try {
      const res = await adminFetch('/api/admin-control/fetch-yt', {
        method: 'POST',
        body: JSON.stringify({ query: formData.ytChannelId || formData.name })
      });
      if (!res.ok) throw new Error('Failed to fetch from YouTube');
      const data = await res.json();
      
      const ytData = data.data;
      const songs = ytData.songs?.results || [];
      const singles = (ytData as any).singles?.results || [];
      const albums = ytData.albums?.results || [];
      
      const combined = [
        ...songs.map((s: any) => ({ ...s, _category: 'Song' })),
        ...singles.map((s: any) => ({ ...s, _category: 'Single' })),
        ...albums.map((a: any) => ({ ...a, _category: 'Album' }))
      ];
      
      let formattedReleases = combined.map((track: any) => ({
        id: track.videoId || track.browseId || track.title,
        title: track.title,
        type: track.enrichedCategory || track.type || track._category,
        category: track.enrichedCategory || track._category,
        releaseDate: track.year || '',
        coverArt: track.thumbnails?.length ? track.thumbnails[track.thumbnails.length - 1].url : null,
      }));

      // Deduplicate by title (prefer Albums/Singles over Songs)
      const priorityCategories = ['Album', 'Single', 'EP'];
      formattedReleases.sort((a, b) => {
        const aPriority = priorityCategories.includes(a.category) ? 1 : 0;
        const bPriority = priorityCategories.includes(b.category) ? 1 : 0;
        return bPriority - aPriority;
      });
      const seenTitles = new Set();
      const deduped = [];
      for (const r of formattedReleases) {
        const normalizedTitle = r.title.toLowerCase().trim();
        if (!seenTitles.has(normalizedTitle)) {
          seenTitles.add(normalizedTitle);
          deduped.push(r);
        }
      }
      setYtReleases(deduped);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch releases.');
    } finally {
      setFetchingReleases(false);
    }
  };

  const toggleReleaseVisibility = (id: string) => {
    setFormData(prev => {
      const hidden = prev.hiddenReleases || [];
      if (hidden.includes(id)) {
        return { ...prev, hiddenReleases: hidden.filter(hId => hId !== id) };
      } else {
        return { ...prev, hiddenReleases: [...hidden, id] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = formData.slug.trim().toLowerCase();
    if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      setError('Slug must contain only lowercase letters, numbers, and hyphens.');
      return;
    }

    setSaving(true);
    setError('');
    
    try {
      const payload = {
        ...formData,
        slug: cleanSlug,
        updatedAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'artists', cleanSlug), payload, { merge: true });
      
      const artistUrls = [
        `/en/artists/${cleanSlug}`,
        `/th/artists/${cleanSlug}`,
        `/zh/artists/${cleanSlug}`,
        `/ko/artists/${cleanSlug}`,
      ];
      // Auto revalidate artists cache and homepage
      try {
        await adminFetch('/api/revalidate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tags: ['artists'], paths: ['/', '/en', '/th', '/zh', '/ko', ...artistUrls] })
        });
        await adminFetch('/api/indexnow', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ urls: artistUrls })
        });
      } catch (revErr) {
        console.warn('Revalidation warning:', revErr);
      }

      onSaved();
    } catch (err: any) {
      setError(err.message || 'Failed to save artist data.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setConfirmDelete(false);
    setDeleting(true);
    setError('');
    try {
      await deleteDoc(doc(db, 'artists', artist.slug));

      // Auto revalidate artists cache and homepage
      try {
        await adminFetch('/api/revalidate', {
          method: 'POST',
          body: JSON.stringify({ tag: 'artists', path: '/' })
        });
      } catch (revErr) {
        console.warn('Revalidation warning:', revErr);
      }

      onSaved();
    } catch (err: any) {
      setError(err.message || 'Failed to delete artist.');
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-sm p-6 md:p-8">
      <div className="flex items-center justify-between border-b pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{artist.name ? `Editing: ${artist.name}` : 'New Artist'}</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage artist profile details, streaming links, and database metadata.</p>
        </div>
      </div>

      {error && <div className="p-3 mb-6 bg-destructive/10 text-destructive text-sm rounded-md border border-destructive/20">{error}</div>}
      
      {/* Navigation Tabs */}
      <div className="flex border-b overflow-x-auto mb-6">
        <button type="button" onClick={() => setActiveTab('basic')} className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'basic' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}><User className="w-4 h-4" /> Basic Info</button>
        <button type="button" onClick={() => setActiveTab('bio')} className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'bio' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}><FileText className="w-4 h-4" /> Biography</button>
        <button type="button" onClick={() => setActiveTab('links')} className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'links' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}><LinkIcon className="w-4 h-4" /> Links</button>
        <button type="button" onClick={() => setActiveTab('releases')} className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'releases' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}><Music className="w-4 h-4" /> Releases</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
       <div className="relative">
        {/* BASIC TAB */}
        {activeTab === 'basic' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="bg-accent/50 p-4 rounded-lg border flex flex-col gap-3">
            <Label className="text-sm font-semibold">Auto-fill from YouTube Music</Label>
            <div className="flex gap-2">
              <Input 
                placeholder="Paste YouTube Music Channel URL or Artist ID" 
                value={ytUrl} 
                onChange={(e) => setYtUrl(e.target.value)}
                className="bg-background"
              />
              <Button type="button" variant="secondary" onClick={handleFetchYT} disabled={fetching || !ytUrl}>
                {fetching ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Search className="w-4 h-4 mr-2" />}
                Fetch Data
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">This will overwrite the Artist Name, Description, and Image fields below.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Unique Slug</Label>
              <Input name="slug" value={formData.slug} onChange={handleChange} required placeholder="e.g. mochix" disabled={!!artist.slug} />
              <p className="text-[10px] text-muted-foreground">Used in the URL. Cannot be changed once created.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Artist Name</Label>
              <Input name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label>Full Name / Title</Label>
              <Input name="fullName" value={formData.fullName} onChange={handleChange} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Label</Label>
              <select 
                name="label" 
                value={formData.label} 
                onChange={(e) => setFormData(p => ({...p, label: e.target.value}))} 
                required 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="" disabled>Select a Label</option>
                {labels.map(l => (
                  <option key={l.slug} value={l.name}>{l.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Style</Label>
              {!isNewStyle ? (
                <div className="flex gap-2">
                  <select 
                    name="style" 
                    value={styles.includes(formData.style) ? formData.style : ""} 
                    onChange={(e) => setFormData(p => ({...p, style: e.target.value}))} 
                    required={!isNewStyle}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="" disabled>Select a Style</option>
                    {styles.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <Button type="button" variant="outline" onClick={() => setIsNewStyle(true)}>New</Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input name="style" value={formData.style} onChange={handleChange} required placeholder="e.g. K-Pop, Dark Phonk" />
                  <Button type="button" variant="outline" onClick={() => setIsNewStyle(false)}>Cancel</Button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Image URL</Label>
            <Input name="image" value={formData.image} onChange={handleChange} placeholder="https://..." />
          </div>

          <div className="space-y-2">
            <Label>YouTube Music ID (Auto-filled by Fetch)</Label>
            <Input name="ytChannelId" value={formData.ytChannelId} onChange={handleChange} placeholder="UC... or PL..." />
            <p className="text-[10px] text-muted-foreground">Used to fetch the correct songs and albums for this artist.</p>
          </div>

          <div className="space-y-2">
            <Label>Short Description</Label>
            <Textarea name="description" value={formData.description} onChange={handleChange} rows={3} required />
            <p className="text-[10px] text-muted-foreground">Displayed on the homepage and top of the artist profile.</p>
          </div>
          <div className="space-y-4 pt-4 border-t">
            <Label className="text-base">Official Knowledge Graph &amp; Press Identifiers</Label>
            <p className="text-xs text-muted-foreground">Used for Google MusicGroup Knowledge Panel sameAs entity disambiguation and the artist Press EPK bar.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs">Spotify Artist URL</Label>
                <Input name="spotifyUrl" type="url" value={formData.spotifyUrl || ''} onChange={handleChange} placeholder="https://open.spotify.com/artist/..." />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Apple Music Artist URL</Label>
                <Input name="appleMusicUrl" type="url" value={formData.appleMusicUrl || ''} onChange={handleChange} placeholder="https://music.apple.com/artist/..." />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Wikidata Entity URL</Label>
                <Input name="wikidataUrl" type="url" value={formData.wikidataUrl || ''} onChange={handleChange} placeholder="https://www.wikidata.org/wiki/Q..." />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">MusicBrainz ID / URL</Label>
                <Input name="musicBrainzId" value={formData.musicBrainzId || ''} onChange={handleChange} placeholder="mbid UUID or https://musicbrainz.org/artist/..." />
              </div>
              <div className="space-y-1 md:col-span-2">
                <Label className="text-xs">Booking / Press Contact Email</Label>
                <Input name="bookingEmail" type="email" value={formData.bookingEmail || ''} onChange={handleChange} placeholder="management@example.com (leave empty if none)" />
              </div>
              <div className="space-y-1 md:col-span-2">
                <Label className="text-xs">Short Press EPK Bio (1-paragraph press copy)</Label>
                <Textarea name="epkBioShort" value={formData.epkBioShort || ''} onChange={handleChange} rows={2} placeholder="Concise press release biography for journalists & sync supervisors..." />
              </div>
            </div>
          </div>
        </div>
        )}

        {/* BIO TAB */}
        {activeTab === 'bio' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base">Full Bio (Multilingual)</Label>
              <div className="flex bg-muted p-1 rounded-md">
                {(['en', 'th', 'zh', 'ko'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setActiveBioLang(lang)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors ${
                      activeBioLang === lang ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="border rounded-md bg-background">
              <TiptapEditor 
                key={activeBioLang}
                content={formData.translations?.[activeBioLang]?.bio || ''} 
                onChange={handleBioChange} 
              />
            </div>
            <p className="text-[10px] text-muted-foreground">Displayed on the artist profile page. If a translation is missing, it will fall back to English or the legacy bio field.</p>
          </div>
        </div>
        )}

        {/* LINKS TAB */}
        {activeTab === 'links' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base">Streaming Platforms</Label>
              <Button type="button" variant="outline" size="sm" onClick={addPlatform}>
                <Plus className="w-4 h-4 mr-2" /> Add Platform
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Enter platform name exactly as it sounds (e.g. "YouTube", "Apple Music", "TikTok"). Leave URL empty to hide.</p>
            
            <div className="space-y-3">
              {formData.platformLinks?.map((link, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <Input 
                    value={link.platform} 
                    onChange={(e) => handlePlatformChange(i, 'platform', e.target.value)} 
                    placeholder="Platform Name"
                    className="w-1/3"
                  />
                  <Input 
                    type="url" 
                    value={link.url} 
                    onChange={(e) => handlePlatformChange(i, 'url', e.target.value)} 
                    placeholder="URL (https://...)"
                    className="flex-1"
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => removePlatform(i)} className="text-muted-foreground hover:text-destructive shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
        )}

        {/* RELEASES TAB */}
        {activeTab === 'releases' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base">Manual Releases</Label>
              <Button type="button" variant="outline" size="sm" onClick={addRelease}>
                <Plus className="w-4 h-4 mr-2" /> Add Release
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Add singles, EPs, or albums that should appear on the artist profile. These will be shown alongside YouTube releases.</p>
            
            <div className="space-y-4">
              {formData.manualReleases?.map((release, i) => (
                <div key={release.id || i} className="p-4 bg-accent/30 rounded-lg border space-y-3 relative">
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeRelease(i)} className="absolute top-2 right-2 text-muted-foreground hover:text-destructive h-6 w-6">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  
                  <div className="grid grid-cols-2 gap-3 pr-8">
                    <div className="space-y-1">
                      <Label className="text-xs">Title</Label>
                      <Input value={release.title} onChange={(e) => handleReleaseChange(i, 'title', e.target.value)} placeholder="Song/Album Title" required />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Category</Label>
                      <select 
                        value={release.category} 
                        onChange={(e) => handleReleaseChange(i, 'category', e.target.value)} 
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                      >
                        <option value="Single">Single</option>
                        <option value="EP">EP</option>
                        <option value="Album">Album</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Release Date</Label>
                      <Input type="date" value={release.releaseDate} onChange={(e) => handleReleaseChange(i, 'releaseDate', e.target.value)} required />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Link (Spotify, YouTube, etc)</Label>
                      <Input type="url" value={release.url} onChange={(e) => handleReleaseChange(i, 'url', e.target.value)} placeholder="https://..." />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Cover Art URL</Label>
                      <Input type="url" value={release.coverUrl} onChange={(e) => handleReleaseChange(i, 'coverUrl', e.target.value)} placeholder="https://..." />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">ISRC Code (Optional)</Label>
                      <Input value={release.isrcCode || ''} onChange={(e) => handleReleaseChange(i, 'isrcCode', e.target.value)} placeholder="USRC17607839" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">ISO Duration (Optional)</Label>
                      <Input value={release.duration || ''} onChange={(e) => handleReleaseChange(i, 'duration', e.target.value)} placeholder="PT3M24S" />
                    </div>
                  </div>
                </div>
              ))}
              {formData.manualReleases?.length === 0 && (
                <div className="text-center p-6 border border-dashed rounded-lg text-sm text-muted-foreground">
                  No manual releases added.
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center justify-between">
              <Label className="text-base">YouTube Releases Visibility</Label>
              <div className="flex gap-2">
                {ytReleases.length > 0 && (
                  <Button 
                    type="button" 
                    variant="secondary" 
                    size="sm" 
                    onClick={() => {
                      const allVisible = ytReleases.every(r => !(formData.hiddenReleases || []).includes(r.id));
                      setFormData(prev => {
                        const existingHidden = prev.hiddenReleases || [];
                        const ytReleaseIds = ytReleases.map(r => r.id);
                        if (allVisible) {
                          return { ...prev, hiddenReleases: Array.from(new Set([...existingHidden, ...ytReleaseIds])) };
                        } else {
                          return { ...prev, hiddenReleases: existingHidden.filter(id => !ytReleaseIds.includes(id)) };
                        }
                      });
                    }}
                  >
                    {ytReleases.every(r => !(formData.hiddenReleases || []).includes(r.id)) ? 'Deselect All' : 'Select All'}
                  </Button>
                )}
                <Button type="button" variant="outline" size="sm" onClick={handleFetchReleases} disabled={fetchingReleases}>
                  {fetchingReleases ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />} 
                  Fetch Releases
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Fetch the latest releases from YouTube and choose which ones to show on the profile. Unchecked items will be hidden.</p>

            {ytReleases.length > 0 && (
              <div className="border rounded-md divide-y overflow-hidden max-h-96 overflow-y-auto bg-card">
                {ytReleases.map((release) => {
                  const isHidden = (formData.hiddenReleases || []).includes(release.id);
                  return (
                    <div key={release.id} className="flex items-center p-3 hover:bg-accent/50 transition-colors">
                      <Checkbox 
                        className="mr-4"
                        checked={!isHidden}
                        onCheckedChange={() => toggleReleaseVisibility(release.id)}
                      />
                      {release.coverArt ? (
                        <img src={release.coverArt} alt="" className="w-10 h-10 object-cover rounded mr-4" />
                      ) : (
                        <div className="w-10 h-10 bg-muted rounded mr-4 flex items-center justify-center">
                          <span className="text-[10px] text-muted-foreground">No art</span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{release.title}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{release.category} {release.releaseDate && `• ${release.releaseDate}`}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        )}
        </div>

        {/* FOOTER ACTIONS */}
        <div className="flex items-center justify-between pt-6 border-t mt-8">
          {isExistingArtist && !isDefaultArtist ? (
            <Button type="button" variant="destructive" onClick={() => setConfirmDelete(true)} disabled={saving || deleting}>
              {deleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
              {deleting ? 'Deleting...' : 'Delete Artist'}
            </Button>
          ) : (
            <div>
              {isDefaultArtist && <p className="text-[10px] text-muted-foreground">Default roster artists cannot be deleted.</p>}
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

      {/* Success Alert Dialog */}
      <Dialog open={!!alertInfo} onOpenChange={(open) => !open && setAlertInfo(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-green-500" /> {alertInfo?.title}</DialogTitle>
            <DialogDescription>{alertInfo?.desc}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setAlertInfo(null)}>OK</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Dialog */}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="w-5 h-5" /> Are you sure?</DialogTitle>
            <DialogDescription>
              Do you really want to delete this artist? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Yes, Delete Artist</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
