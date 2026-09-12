'use client';

import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { LABEL_ROSTER } from '@/lib/artists';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import ArtistEditor from '@/components/cms/ArtistEditor';
import LabelEditor from '@/components/cms/LabelEditor';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Plus, LogOut, CheckCircle2, Home, Settings, Loader2, Search, 
  RefreshCw, AlertTriangle, Database, Disc3, Music, FileText, 
  Send, ExternalLink, Layers, Check 
} from 'lucide-react';
import Overview from '@/components/cms/Overview';
import SettingsEditor from '@/components/cms/SettingsEditor';
import DiscoverArticleEditor from '@/components/cms/DiscoverArticleEditor';
import DistributionViewer from '@/components/cms/DistributionViewer';
import ArtistReorder from '@/components/cms/ArtistReorder';
import KeywordQueue from '@/components/cms/KeywordQueue';

export default function CMSDashboard() {
  const [artists, setArtists] = useState<any[]>([]);
  const [labels, setLabels] = useState<any[]>([]);
  const [discoverArticles, setDiscoverArticles] = useState<any[]>([]);
  const [distributionSubmissions, setDistributionSubmissions] = useState<any[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<{
    type: 'artist' | 'label' | 'settings' | 'policies' | 'discover_article' | 'distribution_submission' | 'artist_reorder' | 'keyword_queue';
    data: any;
  } | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [alertInfo, setAlertInfo] = useState<{ title: string; desc: string } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; issues: string[] }>({ connected: true, issues: [] });
  const router = useRouter();

  // Resilient multi-collection data fetching engine
  const fetchData = async () => {
    setLoading(true);
    const issues: string[] = [];

    // 1. Fetch Artists
    let dbArtists: any[] = [];
    try {
      const artistSnap = await getDocs(collection(db, 'artists'));
      artistSnap.forEach((docSnap) => {
        const d = docSnap.data();
        const slug = d.slug || docSnap.id;
        dbArtists.push({ id: docSnap.id, slug, ...d });
      });
    } catch (e: any) {
      console.warn('CMS: Failed to query artists collection from Firestore:', e);
      issues.push('artists');
    }

    const mergedArtists = LABEL_ROSTER.map((rosterA) => {
      const dbA = dbArtists.find((a) => a.slug === rosterA.slug || a.id === rosterA.slug);
      return dbA ? { ...rosterA, ...dbA } : rosterA;
    });
    dbArtists.forEach((dbA) => {
      if (!mergedArtists.find((a) => a.slug === dbA.slug)) mergedArtists.push(dbA);
    });

    // Fetch custom artist_order
    try {
      const docRef = doc(db, 'app_settings', 'artist_order');
      const orderDoc = await getDoc(docRef);
      const customOrder = orderDoc?.exists() ? orderDoc.data().order || [] : [];
      if (customOrder.length > 0) {
        mergedArtists.sort((a, b) => {
          const indexA = customOrder.indexOf(a.slug);
          const indexB = customOrder.indexOf(b.slug);
          if (indexA === -1 && indexB === -1) return 0;
          if (indexA === -1) return 1;
          if (indexB === -1) return -1;
          return indexA - indexB;
        });
      }
    } catch (e) {
      console.warn('CMS: Failed to fetch artist_order:', e);
    }
    setArtists(mergedArtists);

    // 2. Fetch Labels
    const DEFAULT_LABELS = [
      { slug: 'asap-label', name: 'ASAP LABEL', description: '' },
      { slug: 'drxamcore-lab', name: 'DRXAMCORE LAB', description: '' },
      { slug: 'm3an-division', name: 'M3AN division · ASAP LABEL', description: '' },
      { slug: 'unseen-records', name: 'UN:SEEN RECORDS', description: '' },
      { slug: 'kagi-division', name: 'Kagi Division · ASAP LABEL', description: '' },
      { slug: 'hypersound-cn-labels', name: 'HypeSound CN Labels', description: '' },
    ];
    let dbLabels: any[] = [];
    try {
      const labelSnap = await getDocs(collection(db, 'labels'));
      labelSnap.forEach((docSnap) => {
        const d = docSnap.data();
        const slug = d.slug || docSnap.id;
        dbLabels.push({ id: docSnap.id, slug, ...d });
      });
    } catch (e) {
      console.warn('CMS: Failed to query labels collection from Firestore:', e);
      issues.push('labels');
    }
    const mergedLabels = DEFAULT_LABELS.map((defaultL) => {
      const dbL = dbLabels.find((l) => l.slug === defaultL.slug || l.id === defaultL.slug);
      return dbL ? { ...defaultL, ...dbL } : defaultL;
    });
    dbLabels.forEach((dbL) => {
      if (!mergedLabels.find((l) => l.slug === dbL.slug)) mergedLabels.push(dbL);
    });
    setLabels(mergedLabels);

    // 3. Fetch Discover Articles
    let dbDiscover: any[] = [];
    try {
      const discoverSnap = await getDocs(collection(db, 'discovery_articles'));
      discoverSnap.forEach((docSnap) => {
        const d = docSnap.data();
        dbDiscover.push({ id: docSnap.id, slug: d.slug || docSnap.id, ...d });
      });
    } catch (e) {
      console.warn('CMS: Failed to query discovery_articles collection:', e);
      issues.push('discovery_articles');
    }
    setDiscoverArticles(dbDiscover);

    // 4. Fetch Distribution Submissions
    let dbSubmissions: any[] = [];
    try {
      const distributionSnap = await getDocs(collection(db, 'distribution_submissions'));
      distributionSnap.forEach((docSnap) => {
        const d = docSnap.data();
        dbSubmissions.push({ id: docSnap.id, slug: d.slug || docSnap.id, ...d });
      });
      dbSubmissions.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    } catch (e) {
      console.warn('CMS: Failed to query distribution_submissions collection:', e);
      issues.push('distribution_submissions');
    }
    setDistributionSubmissions(dbSubmissions);

    // Update active entity if selected
    if (selectedEntity) {
      if (selectedEntity.type === 'artist') {
        const updated = mergedArtists.find((a) => a.slug === selectedEntity.data.slug);
        if (updated) setSelectedEntity({ type: 'artist', data: updated });
      } else if (selectedEntity.type === 'label') {
        const updated = mergedLabels.find((l) => l.slug === selectedEntity.data.slug);
        if (updated) setSelectedEntity({ type: 'label', data: updated });
      } else if (selectedEntity.type === 'discover_article') {
        const updated = dbDiscover.find((a) => a.slug === selectedEntity.data.slug);
        if (updated) setSelectedEntity({ type: 'discover_article', data: updated });
      } else if (selectedEntity.type === 'distribution_submission') {
        const updated = dbSubmissions.find((s) => s.slug === selectedEntity.data.slug);
        if (updated) setSelectedEntity({ type: 'distribution_submission', data: updated });
      }
    }

    setDbStatus({
      connected: issues.length === 0,
      issues,
    });
    setLoading(false);
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setTimeout(() => setRefreshing(false), 400);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push('/cms/login');
      } else {
        setAuthChecked(true);
        fetchData();
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/cms/login');
  };

  const handleCreateNewArtist = () => {
    setSelectedEntity({ type: 'artist', data: { slug: '', name: '', style: '', label: '', description: '' } });
  };

  const handleCreateNewLabel = () => {
    setSelectedEntity({ type: 'label', data: { name: 'New Label', slug: 'new-label' } });
  };

  const handleCreateNewDiscoverArticle = (prefilledSlug?: string) => {
    setSelectedEntity({ type: 'discover_article', data: { title: '', slug: prefilledSlug || '' } });
  };

  const handleEntitySaved = () => {
    fetchData();
    setAlertInfo({ title: 'Success!', desc: 'Changes saved successfully.' });
  };

  const handleReorderArtists = () => {
    setSelectedEntity({ type: 'artist_reorder', data: artists });
  };

  if (!authChecked) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50 text-slate-800">
        <div className="flex flex-col items-center gap-4 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="font-medium text-sm text-slate-600">Verifying Studio Access...</p>
        </div>
      </div>
    );
  }

  const pendingSubmissionsCount = distributionSubmissions.filter((s) => s.status === 'Pending').length;

  return (
    <div className="h-screen w-full flex flex-col bg-[#F8FAFC] text-slate-900 overflow-hidden font-sans">
      {/* 2026 Light Studio Frosted Header */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 px-6 bg-white/95 backdrop-blur-md shadow-[0_1px_2px_rgba(0,0,0,0.02)] z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-200">
              <Disc3 className="w-5 h-5 animate-[spin_10s_linear_infinite]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-slate-900">HYPERSOUND</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                  STUDIO 2026
                </span>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 ml-4 pl-4 border-l border-slate-200">
            {dbStatus.connected ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Firestore Live Sync
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200" title={`Issues with: ${dbStatus.issues.join(', ')}`}>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                Rules Restrict: {dbStatus.issues.length} collections (using roster)
              </span>
            )}

            <button
              onClick={handleManualRefresh}
              disabled={refreshing}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Refresh Data from Firestore"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-indigo-600' : ''}`} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Live Site <ExternalLink className="w-3 h-3 ml-0.5" />
          </a>
          <span className="hidden lg:inline-block px-3 py-1 bg-slate-100/80 rounded-full text-xs text-slate-600 font-mono">
            {auth.currentUser?.email}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="border-slate-200 text-slate-700 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 text-xs font-medium transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 mr-1.5" /> Logout
          </Button>
        </div>
      </header>

      {/* Permission diagnostic warning if security rules block any collections */}
      {dbStatus.issues.length > 0 && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2 text-xs text-amber-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Firestore Permission Notice:</strong> Some collections ({dbStatus.issues.join(', ')}) require Firestore Security Rules update in Firebase Console for full client-side read/write. Static roster is used as fallback.
            </span>
          </div>
          <button 
            onClick={handleManualRefresh}
            className="text-amber-900 underline font-semibold hover:text-amber-700 ml-4 shrink-0"
          >
            Retry Connection
          </button>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Modern 2026 Light Studio Sidebar */}
        <aside className="w-72 border-r border-slate-200/80 bg-white flex flex-col shadow-[1px_0_2px_rgba(0,0,0,0.01)]">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-6">
              {loading ? (
                <div className="py-8 text-center space-y-3">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
                  <p className="text-xs text-slate-400 font-medium">Syncing Studio Data...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Primary Navigation */}
                  <div className="space-y-1">
                    <button
                      onClick={() => setSelectedEntity(null)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        selectedEntity === null
                          ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm border border-indigo-100'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Home className="w-4 h-4 text-indigo-600" />
                      <span>Overview Dashboard</span>
                    </button>

                    <button
                      onClick={() => setSelectedEntity({ type: 'keyword_queue', data: null })}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        selectedEntity?.type === 'keyword_queue'
                          ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm border border-indigo-100'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Search className="w-4 h-4 text-indigo-600" />
                      <span>SEO Trends & Queue</span>
                    </button>
                  </div>

                  {/* Accordion Categories */}
                  <Accordion type="multiple" defaultValue={['submissions', 'artists', 'labels', 'discover']} className="w-full space-y-3">
                    {/* Distribution Submissions */}
                    <AccordionItem value="submissions" className="border-0 bg-slate-50/50 rounded-xl p-1">
                      <AccordionTrigger className="hover:no-underline px-3 py-2 rounded-lg hover:bg-white text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center justify-between w-full pr-2">
                          <div className="flex items-center gap-2">
                            <Send className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Demo Submissions</span>
                          </div>
                          {pendingSubmissionsCount > 0 ? (
                            <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                              {pendingSubmissionsCount}
                            </span>
                          ) : (
                            <span className="text-[11px] font-mono text-slate-400 font-normal">
                              {distributionSubmissions.length}
                            </span>
                          )}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 px-1 pb-2">
                        <div className="flex flex-col gap-1">
                          {distributionSubmissions.map((sub) => (
                            <button
                              key={sub.slug || sub.id}
                              onClick={() => setSelectedEntity({ type: 'distribution_submission', data: sub })}
                              className={`flex flex-col items-start px-3 py-2 rounded-lg text-sm transition-all text-left ${
                                selectedEntity?.type === 'distribution_submission' && selectedEntity.data.slug === sub.slug
                                  ? 'bg-indigo-600 text-white font-medium shadow-sm'
                                  : 'hover:bg-white text-slate-700 border border-transparent hover:border-slate-200'
                              }`}
                            >
                              <span className="font-semibold text-xs truncate w-full">{sub.trackName || 'Untitled Track'}</span>
                              <span className="text-[10px] opacity-75 mt-0.5">
                                {sub.artistName} • {sub.status || 'Pending'}
                              </span>
                            </button>
                          ))}
                          {distributionSubmissions.length === 0 && (
                            <div className="px-3 py-2 text-xs text-slate-400">No submissions yet</div>
                          )}
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    {/* Artist Roster */}
                    <AccordionItem value="artists" className="border-0 bg-slate-50/50 rounded-xl p-1">
                      <AccordionTrigger className="hover:no-underline px-3 py-2 rounded-lg hover:bg-white text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center justify-between w-full pr-2">
                          <div className="flex items-center gap-2">
                            <Music className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Artist Roster</span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 font-normal">{artists.length}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 px-1 pb-2">
                        <div className="flex flex-col gap-1">
                          {artists.map((a) => (
                            <button
                              key={a.slug}
                              onClick={() => setSelectedEntity({ type: 'artist', data: a })}
                              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all text-left ${
                                selectedEntity?.type === 'artist' && selectedEntity.data.slug === a.slug
                                  ? 'bg-indigo-600 text-white font-medium shadow-sm'
                                  : 'hover:bg-white text-slate-700 border border-transparent hover:border-slate-200'
                              }`}
                            >
                              <div className="flex flex-col truncate">
                                <span className="font-semibold truncate">{a.name}</span>
                                <span className="text-[10px] opacity-75 uppercase truncate">{a.label || 'Hypersound'}</span>
                              </div>
                              <span className="text-[10px] opacity-60 font-mono ml-2 shrink-0">{a.style?.split('/')[0] || ''}</span>
                            </button>
                          ))}
                          <div className="flex items-center gap-2 pt-2 border-t border-slate-200/50 mt-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="flex-1 justify-center text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-medium"
                              onClick={handleCreateNewArtist}
                            >
                              <Plus className="w-3.5 h-3.5 mr-1" /> Add Artist
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 font-medium"
                              onClick={handleReorderArtists}
                              title="Reorder Artist Display Order"
                            >
                              <Settings className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    {/* Record Labels */}
                    <AccordionItem value="labels" className="border-0 bg-slate-50/50 rounded-xl p-1">
                      <AccordionTrigger className="hover:no-underline px-3 py-2 rounded-lg hover:bg-white text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center justify-between w-full pr-2">
                          <div className="flex items-center gap-2">
                            <Disc3 className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Record Labels</span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 font-normal">{labels.length}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 px-1 pb-2">
                        <div className="flex flex-col gap-1">
                          {labels.map((l) => (
                            <button
                              key={l.slug}
                              onClick={() => setSelectedEntity({ type: 'label', data: l })}
                              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all text-left ${
                                selectedEntity?.type === 'label' && selectedEntity.data.slug === l.slug
                                  ? 'bg-indigo-600 text-white font-medium shadow-sm'
                                  : 'hover:bg-white text-slate-700 border border-transparent hover:border-slate-200'
                              }`}
                            >
                              <span className="font-semibold truncate">{l.name}</span>
                            </button>
                          ))}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="mt-2 w-full justify-center text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-medium"
                            onClick={handleCreateNewLabel}
                          >
                            <Plus className="w-3.5 h-3.5 mr-1" /> Add Label
                          </Button>
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    {/* Discover Articles */}
                    <AccordionItem value="discover" className="border-0 bg-slate-50/50 rounded-xl p-1">
                      <AccordionTrigger className="hover:no-underline px-3 py-2 rounded-lg hover:bg-white text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center justify-between w-full pr-2">
                          <div className="flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Discover Articles</span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 font-normal">{discoverArticles.length}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 px-1 pb-2">
                        <div className="flex flex-col gap-1">
                          {discoverArticles.map((article) => (
                            <button
                              key={article.slug}
                              onClick={() => setSelectedEntity({ type: 'discover_article', data: article })}
                              className={`flex flex-col items-start px-3 py-2 rounded-lg text-xs transition-all text-left ${
                                selectedEntity?.type === 'discover_article' && selectedEntity.data.slug === article.slug
                                  ? 'bg-indigo-600 text-white font-medium shadow-sm'
                                  : 'hover:bg-white text-slate-700 border border-transparent hover:border-slate-200'
                              }`}
                            >
                              <span className="font-semibold truncate w-full">{article.title || article.slug}</span>
                              <span className="text-[10px] opacity-70 mt-0.5">{article.status || 'Draft'}</span>
                            </button>
                          ))}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="mt-2 w-full justify-center text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-medium"
                            onClick={() => handleCreateNewDiscoverArticle()}
                          >
                            <Plus className="w-3.5 h-3.5 mr-1" /> New Article
                          </Button>
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    {/* Settings & Configuration */}
                    <AccordionItem value="settings" className="border-0 bg-slate-50/50 rounded-xl p-1">
                      <AccordionTrigger className="hover:no-underline px-3 py-2 rounded-lg hover:bg-white text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <Settings className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Settings</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 px-1 pb-2">
                        <div className="flex flex-col gap-1">
                          <button
                            onClick={() => setSelectedEntity({ type: 'settings', data: { type: 'homepage' } })}
                            className={`px-3 py-2 rounded-lg text-xs text-left transition-all ${
                              selectedEntity?.type === 'settings' && selectedEntity?.data?.type === 'homepage'
                                ? 'bg-indigo-600 text-white font-medium'
                                : 'hover:bg-white text-slate-700'
                            }`}
                          >
                            Homepage Banner & Config
                          </button>
                          <button
                            onClick={() => setSelectedEntity({ type: 'settings', data: { type: 'general' } })}
                            className={`px-3 py-2 rounded-lg text-xs text-left transition-all ${
                              selectedEntity?.type === 'settings' && selectedEntity?.data?.type === 'general'
                                ? 'bg-indigo-600 text-white font-medium'
                                : 'hover:bg-white text-slate-700'
                            }`}
                          >
                            General Site Settings
                          </button>
                          <button
                            onClick={() => setSelectedEntity({ type: 'policies', data: null })}
                            className={`px-3 py-2 rounded-lg text-xs text-left transition-all ${
                              selectedEntity?.type === 'policies'
                                ? 'bg-indigo-600 text-white font-medium'
                                : 'hover:bg-white text-slate-700'
                            }`}
                          >
                            Terms & Policies
                          </button>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              )}
            </div>
          </ScrollArea>
        </aside>

        {/* 2026 Modern Workspace Content Area */}
        <main className="flex-1 overflow-y-auto p-8 bg-[#F8FAFC]">
          <div className="max-w-5xl mx-auto">
            {!selectedEntity ? (
              <Overview artists={artists} labels={labels} />
            ) : selectedEntity.type === 'keyword_queue' ? (
              <KeywordQueue onSelectKeyword={(slug) => handleCreateNewDiscoverArticle(slug)} />
            ) : selectedEntity.type === 'artist' ? (
              <ArtistEditor
                key={`artist-${selectedEntity.data.slug || 'new'}`}
                artist={selectedEntity.data}
                labels={labels}
                styles={Array.from(new Set(artists.map((a) => a.style).filter(Boolean))).sort()}
                onSaved={() => {
                  fetchData();
                  setAlertInfo({ title: 'Success!', desc: 'Artist profile saved and synchronized.' });
                }}
                onCancel={() => setSelectedEntity(null)}
              />
            ) : selectedEntity.type === 'label' ? (
              <LabelEditor
                key={`label-${selectedEntity.data.slug || 'new'}`}
                label={selectedEntity.data}
                onSaved={() => {
                  fetchData();
                  setAlertInfo({ title: 'Success!', desc: 'Label division saved and synchronized.' });
                }}
                onCancel={() => setSelectedEntity(null)}
              />
            ) : selectedEntity.type === 'discover_article' ? (
              <DiscoverArticleEditor
                article={selectedEntity.data}
                onClose={() => setSelectedEntity(null)}
                onSave={handleEntitySaved}
              />
            ) : selectedEntity.type === 'distribution_submission' ? (
              <DistributionViewer
                submission={selectedEntity.data}
                onUpdate={fetchData}
              />
            ) : selectedEntity.type === 'settings' || selectedEntity.type === 'policies' ? (
              <>
                {selectedEntity.type === 'settings' && (
                  <SettingsEditor
                    type={selectedEntity.data.type}
                    onSaved={() => setAlertInfo({ title: 'Success', desc: 'Settings saved successfully!' })}
                  />
                )}
                {selectedEntity.type === 'policies' && (
                  <SettingsEditor
                    type="policies"
                    onSaved={() => setAlertInfo({ title: 'Success', desc: 'Policies saved successfully!' })}
                  />
                )}
              </>
            ) : selectedEntity.type === 'artist_reorder' ? (
              <ArtistReorder
                artists={artists}
                onSaved={() => {
                  fetchData();
                  setAlertInfo({ title: 'Success!', desc: 'Artist order saved successfully.' });
                }}
              />
            ) : null}
          </div>
        </main>
      </div>

      <Dialog open={!!alertInfo} onOpenChange={(open) => !open && setAlertInfo(null)}>
        <DialogContent className="sm:max-w-md bg-white text-slate-900 border border-slate-200 shadow-xl rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900 font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" /> {alertInfo?.title}
            </DialogTitle>
            <DialogDescription className="text-slate-600 text-sm">{alertInfo?.desc}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setAlertInfo(null)} className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
