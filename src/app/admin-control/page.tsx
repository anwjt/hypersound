'use client';

import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { LABEL_ROSTER } from '@/lib/artists';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import ArtistEditor from '@/components/admin-control/ArtistEditor';
import LabelEditor from '@/components/admin-control/LabelEditor';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Plus, LogOut, CheckCircle2, Home, Settings, Loader2, Search,
  RefreshCw, AlertTriangle, Disc3, Music, FileText, ExternalLink, Globe,
  Menu, X, ChevronLeft, ArrowUpDown
} from 'lucide-react';
import Overview from '@/components/admin-control/Overview';
import SettingsEditor from '@/components/admin-control/SettingsEditor';
import DiscoverArticleEditor from '@/components/admin-control/DiscoverArticleEditor';
import ArtistReorder from '@/components/admin-control/ArtistReorder';
import KeywordQueue from '@/components/admin-control/KeywordQueue';
import { adminFetch } from '@/lib/admin-client';

export default function AdminControlDashboard() {
  const [artists, setArtists] = useState<any[]>([]);
  const [labels, setLabels] = useState<any[]>([]);
  const [discoverArticles, setDiscoverArticles] = useState<any[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<{
    type: 'artist' | 'label' | 'settings' | 'policies' | 'discover_article' | 'artist_reorder' | 'keyword_queue';
    data: any;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pingingSeo, setPingingSeo] = useState(false);
  const [alertInfo, setAlertInfo] = useState<{ title: string; desc: string } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; issues: string[] }>({ connected: true, issues: [] });
  const router = useRouter();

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
      console.warn('AdminControl: Failed to query artists collection from Firestore:', e);
      issues.push('artists');
    }

    const mergedArtists = LABEL_ROSTER.map((rosterA) => {
      const dbA = dbArtists.find((a) => a.slug === rosterA.slug || a.id === rosterA.slug);
      return dbA ? { ...rosterA, ...dbA } : rosterA;
    });
    dbArtists.forEach((dbA) => {
      if (!mergedArtists.find((a) => a.slug === dbA.slug)) mergedArtists.push(dbA);
    });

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
      console.warn('AdminControl: Failed to fetch artist_order:', e);
    }
    setArtists(mergedArtists);

    // 2. Fetch Labels
    const DEFAULT_LABELS = [
      { slug: 'asap-label', name: 'ASAP MUSIC LABEL', description: '' },
      { slug: 'drxamcore-lab', name: 'DRXAMCORE LAB', description: '' },
      { slug: 'm3an-division', name: 'M3AN division · ASAP MUSIC LABEL', description: '' },
      { slug: 'unseen-records', name: 'UN:SEEN RECORDS', description: '' },
      { slug: 'kagi-division', name: 'Kagi Division · ASAP MUSIC LABEL', description: '' },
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
      console.warn('AdminControl: Failed to query labels collection from Firestore:', e);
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
      console.warn('AdminControl: Failed to query discovery_articles collection:', e);
      issues.push('discovery_articles');
    }
    setDiscoverArticles(dbDiscover);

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

  const handleIndexNowPing = async () => {
    setPingingSeo(true);
    try {
      const res = await adminFetch('/api/indexnow', { method: 'POST', body: JSON.stringify({}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to ping IndexNow');
      setAlertInfo({
        title: 'IndexNow Synced!',
        desc: `Submitted ${data.submittedUrls} canonical label & artist URLs to IndexNow search engines.`,
      });
    } catch (err: any) {
      setAlertInfo({
        title: 'IndexNow Notice',
        desc: err.message || 'Could not reach IndexNow.',
      });
    } finally {
      setPingingSeo(false);
    }
  };

  const getLoginPath = () =>
    typeof window !== 'undefined' && window.location.hostname.startsWith('admin-control.')
      ? '/login'
      : '/admin-control/login';

  const getMainSiteUrl = () => {
    if (typeof window === 'undefined') return 'https://hypersound.space';
    const { protocol, host } = window.location;
    if (host.startsWith('admin-control.')) {
      return `${protocol}//${host.slice('admin-control.'.length)}`;
    }
    return '/';
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push(getLoginPath());
      } else {
        setAuthChecked(true);
        fetchData();
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push(getLoginPath());
  };

  const selectEntity = (entity: typeof selectedEntity) => {
    setSelectedEntity(entity);
    setMobileMenuOpen(false);
  };

  const handleCreateNewArtist = () => {
    selectEntity({ type: 'artist', data: { slug: '', name: '', style: '', label: '', description: '' } });
  };

  const handleCreateNewLabel = () => {
    selectEntity({ type: 'label', data: { name: 'New Label', slug: 'new-label' } });
  };

  const handleCreateNewDiscoverArticle = (prefilledSlug?: string) => {
    selectEntity({ type: 'discover_article', data: { title: '', slug: prefilledSlug || '' } });
  };

  const handleEntitySaved = () => {
    fetchData();
    setAlertInfo({ title: 'Success!', desc: 'Changes saved successfully.' });
  };

  const handleReorderArtists = () => {
    selectEntity({ type: 'artist_reorder', data: artists });
  };

  const q = sidebarQuery.trim().toLowerCase();
  const filteredArtists = q
    ? artists.filter(
        (a) =>
          (a.name || '').toLowerCase().includes(q) ||
          (a.label || '').toLowerCase().includes(q) ||
          (a.style || '').toLowerCase().includes(q)
      )
    : artists;
  const filteredLabels = q
    ? labels.filter((l) => (l.name || '').toLowerCase().includes(q) || (l.slug || '').toLowerCase().includes(q))
    : labels;
  const filteredArticles = q
    ? discoverArticles.filter(
        (article) =>
          (article.title || '').toLowerCase().includes(q) ||
          (article.slug || '').toLowerCase().includes(q)
      )
    : discoverArticles;

  const getEntityContextLabel = (): { group: string; item: string; publicPath?: string } | null => {
    if (!selectedEntity) return null;
    switch (selectedEntity.type) {
      case 'artist':
        return {
          group: 'Artist Roster',
          item: selectedEntity.data?.name || 'New Artist',
          publicPath: selectedEntity.data?.slug ? `/en/artists/${selectedEntity.data.slug}` : undefined,
        };
      case 'label':
        return {
          group: 'Record Labels',
          item: selectedEntity.data?.name || 'New Label',
          publicPath: selectedEntity.data?.slug ? `/en/labels/${selectedEntity.data.slug}` : undefined,
        };
      case 'discover_article':
        return {
          group: 'Discover Articles',
          item: selectedEntity.data?.title || selectedEntity.data?.slug || 'New Article',
          publicPath: selectedEntity.data?.slug ? `/en/discover/${selectedEntity.data.slug}` : undefined,
        };
      case 'keyword_queue':
        return { group: 'SEO Operations', item: 'Trends & pSEO Queue' };
      case 'artist_reorder':
        return { group: 'Artist Roster', item: 'Homepage Display Order' };
      case 'settings':
        return {
          group: 'Settings',
          item: selectedEntity.data?.type === 'homepage' ? 'Homepage Banner & Config' : 'General Site Settings',
        };
      case 'policies':
        return { group: 'Settings', item: 'Terms & Policies' };
    }
  };

  const entityContext = getEntityContextLabel();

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

  return (
    <div className="h-screen w-full flex flex-col bg-[#F8FAFC] text-slate-900 overflow-hidden font-sans">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 px-4 sm:px-6 bg-white/95 backdrop-blur-md shadow-[0_1px_2px_rgba(0,0,0,0.02)] z-20">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => selectEntity(null)}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-200 shrink-0">
              <Disc3 className="w-5 h-5 animate-[spin_10s_linear_infinite]" />
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-sm sm:text-base tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
                HYPERSOUND
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-full font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                ADMIN
              </span>
            </div>
          </button>

          <div className="hidden md:flex items-center gap-2 ml-2 pl-4 border-l border-slate-200">
            {dbStatus.connected ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Firestore Live Sync
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200" title={`Issues with: ${dbStatus.issues.join(', ')}`}>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                Rules Restrict: {dbStatus.issues.length} collections
              </span>
            )}

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={refreshing}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Refresh Data from Firestore"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-indigo-600' : ''}`} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleIndexNowPing}
            disabled={pingingSeo}
            className="hidden md:inline-flex items-center gap-1.5 border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 text-xs font-medium relative rounded-lg"
            title="Submit updated URLs to IndexNow (Bing / Yandex / Search)"
          >
            {pingingSeo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
            Ping IndexNow
          </Button>
          <a
            href={getMainSiteUrl()}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Live Site <ExternalLink className="w-3 h-3 ml-0.5" />
          </a>
          <span className="hidden xl:inline-block px-3 py-1 bg-slate-100/80 rounded-full text-xs text-slate-600 font-mono">
            {auth.currentUser?.email}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="border-slate-200 text-slate-700 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 text-xs font-medium transition-colors rounded-lg"
          >
            <LogOut className="w-3.5 h-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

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

      <div className="flex flex-1 overflow-hidden relative">
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 top-16 bg-slate-900/35 backdrop-blur-[1px] z-30 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside
          className={`fixed lg:static inset-y-0 left-0 top-16 lg:top-0 z-40 w-72 shrink-0 border-r border-slate-200/80 bg-white flex flex-col shadow-lg lg:shadow-[1px_0_2px_rgba(0,0,0,0.01)] transform transition-transform duration-200 ease-out ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-3 border-b border-slate-100 bg-slate-50/50">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={sidebarQuery}
                onChange={(e) => setSidebarQuery(e.target.value)}
                placeholder="Quick find artist, label..."
                className="w-full h-9 pl-8 pr-7 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
              {sidebarQuery && (
                <button
                  type="button"
                  onClick={() => setSidebarQuery('')}
                  className="absolute right-2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-5">
              {loading ? (
                <div className="py-8 text-center space-y-3">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
                  <p className="text-xs text-slate-400 font-medium">Syncing Studio Data...</p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-1">
                    <button
                      onClick={() => selectEntity(null)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        selectedEntity === null
                          ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm border border-indigo-100'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Home className="w-4 h-4 text-indigo-600" />
                        <span>Overview Dashboard</span>
                      </span>
                      <span className="w-2 h-2 rounded-full bg-amber-400" title="Updated Console" />
                    </button>

                    <button
                      onClick={() => selectEntity({ type: 'keyword_queue', data: null })}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        selectedEntity?.type === 'keyword_queue'
                          ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm border border-indigo-100'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Search className="w-4 h-4 text-indigo-600" />
                        <span>SEO Trends & Queue</span>
                      </span>
                    </button>
                  </div>

                  <Accordion type="multiple" defaultValue={['artists', 'labels', 'discover']} className="w-full space-y-3">
                    {/* Artist Roster */}
                    <AccordionItem value="artists" className="border-0 bg-slate-50/70 rounded-xl p-1">
                      <AccordionTrigger className="hover:no-underline px-3 py-2 rounded-lg hover:bg-white text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center justify-between w-full pr-2">
                          <div className="flex items-center gap-2">
                            <Music className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Artist Roster</span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 font-normal">{filteredArtists.length}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 px-1 pb-2">
                        <div className="flex flex-col gap-1">
                          {filteredArtists.map((a) => {
                            const isSelected = selectedEntity?.type === 'artist' && selectedEntity.data.slug === a.slug;
                            return (
                              <button
                                key={a.slug}
                                onClick={() => selectEntity({ type: 'artist', data: a })}
                                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-all text-left ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white font-medium shadow-sm'
                                    : 'hover:bg-white text-slate-700 border border-transparent hover:border-slate-200'
                                }`}
                              >
                                <span
                                  className={`w-7 h-7 rounded-md flex items-center justify-center text-[11px] font-bold shrink-0 overflow-hidden ${
                                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
                                  }`}
                                >
                                  {a.image?.startsWith('https://') ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={a.image} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    (a.name || '?').slice(0, 2).toUpperCase()
                                  )}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <div className="font-semibold truncate">{a.name}</div>
                                  <div className={`text-[10px] uppercase truncate ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                                    {a.label || 'Hypersound'}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                          {filteredArtists.length === 0 && (
                            <p className="text-[11px] text-slate-400 text-center py-2">No matching artists</p>
                          )}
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
                              <ArrowUpDown className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    {/* Record Labels */}
                    <AccordionItem value="labels" className="border-0 bg-slate-50/70 rounded-xl p-1">
                      <AccordionTrigger className="hover:no-underline px-3 py-2 rounded-lg hover:bg-white text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center justify-between w-full pr-2">
                          <div className="flex items-center gap-2">
                            <Disc3 className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Record Labels</span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 font-normal">{filteredLabels.length}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 px-1 pb-2">
                        <div className="flex flex-col gap-1">
                          {filteredLabels.map((l) => (
                            <button
                              key={l.slug}
                              onClick={() => selectEntity({ type: 'label', data: l })}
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
                    <AccordionItem value="discover" className="border-0 bg-slate-50/70 rounded-xl p-1">
                      <AccordionTrigger className="hover:no-underline px-3 py-2 rounded-lg hover:bg-white text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center justify-between w-full pr-2">
                          <div className="flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Discover Articles</span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 font-normal">{filteredArticles.length}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 px-1 pb-2">
                        <div className="flex flex-col gap-1">
                          {filteredArticles.map((article) => (
                            <button
                              key={article.slug}
                              onClick={() => selectEntity({ type: 'discover_article', data: article })}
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
                    <AccordionItem value="settings" className="border-0 bg-slate-50/70 rounded-xl p-1">
                      <AccordionTrigger className="hover:no-underline px-3 py-2 rounded-lg hover:bg-white text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <Settings className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Settings</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 px-1 pb-2">
                        <div className="flex flex-col gap-1">
                          <button
                            onClick={() => selectEntity({ type: 'settings', data: { type: 'homepage' } })}
                            className={`px-3 py-2 rounded-lg text-xs text-left transition-all ${
                              selectedEntity?.type === 'settings' && selectedEntity?.data?.type === 'homepage'
                                ? 'bg-indigo-600 text-white font-medium'
                                : 'hover:bg-white text-slate-700'
                            }`}
                          >
                            Homepage Banner & Config
                          </button>
                          <button
                            onClick={() => selectEntity({ type: 'settings', data: { type: 'general' } })}
                            className={`px-3 py-2 rounded-lg text-xs text-left transition-all ${
                              selectedEntity?.type === 'settings' && selectedEntity?.data?.type === 'general'
                                ? 'bg-indigo-600 text-white font-medium'
                                : 'hover:bg-white text-slate-700'
                            }`}
                          >
                            General Site Settings
                          </button>
                          <button
                            onClick={() => selectEntity({ type: 'policies', data: null })}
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

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#F8FAFC]">
          <div className="max-w-5xl mx-auto">
            {entityContext && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs shadow-sm">
                <div className="flex items-center gap-2 text-slate-500 min-w-0">
                  <button
                    type="button"
                    onClick={() => selectEntity(null)}
                    className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Overview</span>
                  </button>
                  <span className="text-slate-300">/</span>
                  <span>{entityContext.group}</span>
                  <span className="text-slate-300">/</span>
                  <span className="font-semibold text-slate-800 truncate">{entityContext.item}</span>
                </div>

                {entityContext.publicPath && (
                  <a
                    href={`${getMainSiteUrl().replace(/\/$/, '')}${entityContext.publicPath}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-indigo-600 transition-colors"
                  >
                    <span>Preview Page</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            {!selectedEntity ? (
              <Overview
                artists={artists}
                labels={labels}
                onSelectArtist={(artist) => selectEntity({ type: 'artist', data: artist })}
                onCreateArtist={handleCreateNewArtist}
                onReorderArtists={handleReorderArtists}
                onOpenKeywords={() => selectEntity({ type: 'keyword_queue', data: null })}
              />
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
                onCancel={() => selectEntity(null)}
              />
            ) : selectedEntity.type === 'label' ? (
              <LabelEditor
                key={`label-${selectedEntity.data.slug || 'new'}`}
                label={selectedEntity.data}
                onSaved={() => {
                  fetchData();
                  setAlertInfo({ title: 'Success!', desc: 'Label division saved and synchronized.' });
                }}
                onCancel={() => selectEntity(null)}
              />
            ) : selectedEntity.type === 'discover_article' ? (
              <DiscoverArticleEditor
                key={selectedEntity.data?.slug || selectedEntity.data?.id || 'new-article'}
                article={selectedEntity.data}
                onClose={() => selectEntity(null)}
                onSave={handleEntitySaved}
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
