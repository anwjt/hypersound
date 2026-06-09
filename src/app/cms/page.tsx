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
import { Plus, LogOut, CheckCircle2, Home, Settings, Loader2, Search } from 'lucide-react';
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
  const [selectedEntity, setSelectedEntity] = useState<{type: 'artist' | 'label' | 'settings' | 'policies' | 'discover_article' | 'distribution_submission' | 'artist_reorder' | 'keyword_queue', data: any} | null>(null);
  const [loading, setLoading] = useState(true);
  const [alertInfo, setAlertInfo] = useState<{title: string, desc: string} | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Artists
      const artistSnap = await getDocs(collection(db, 'artists'));
      const dbArtists: any[] = [];
      artistSnap.forEach((doc) => dbArtists.push({ slug: doc.id, ...doc.data() }));

      const mergedArtists = LABEL_ROSTER.map(rosterA => {
        const dbA = dbArtists.find(a => a.slug === rosterA.slug);
        return dbA || rosterA;
      });
      // Add any DB artists that aren't in LABEL_ROSTER
      dbArtists.forEach(dbA => {
        if (!mergedArtists.find(a => a.slug === dbA.slug)) mergedArtists.push(dbA);
      });

      // Fetch artist_order and sort
      let orderDoc = null;
      try {
        const docRef = doc(db, 'app_settings', 'artist_order');
        orderDoc = await getDoc(docRef);
      } catch (e) {
        console.error('Failed to fetch artist_order:', e);
      }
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

      setArtists(mergedArtists);

      // Default Labels based on existing labels in the roster
      const DEFAULT_LABELS = [
        { slug: 'asap-label', name: 'ASAP LABEL', description: '' },
        { slug: 'drxamcore-lab', name: 'DRXAMCORE LAB', description: '' },
        { slug: 'm3an-division', name: 'M3AN division · ASAP LABEL', description: '' },
        { slug: 'unseen-records', name: 'UN:SEEN RECORDS', description: '' },
        { slug: 'kagi-division', name: 'Kagi Division · ASAP LABEL', description: '' },
        { slug: 'hypersound-cn-labels', name: 'HypeSound CN Labels', description: '' },
      ];

      // Fetch Labels
      const labelSnap = await getDocs(collection(db, 'labels'));
      const dbLabels: any[] = [];
      labelSnap.forEach((doc) => dbLabels.push({ slug: doc.id, ...doc.data() }));
      
      const mergedLabels = DEFAULT_LABELS.map(defaultL => {
        const dbL = dbLabels.find(l => l.slug === defaultL.slug);
        return dbL || defaultL;
      });
      dbLabels.forEach(dbL => {
        if (!mergedLabels.find(l => l.slug === dbL.slug)) mergedLabels.push(dbL);
      });
      setLabels(mergedLabels);

      // Fetch Discover Articles
      const discoverSnap = await getDocs(collection(db, 'discovery_articles'));
      const dbDiscover: any[] = [];
      discoverSnap.forEach((doc) => dbDiscover.push({ slug: doc.id, ...doc.data() }));
      setDiscoverArticles(dbDiscover);

      // Fetch Distribution Submissions
      const distributionSnap = await getDocs(collection(db, 'distribution_submissions'));
      const dbSubmissions: any[] = [];
      distributionSnap.forEach((doc) => dbSubmissions.push({ slug: doc.id, ...doc.data() }));
      setDistributionSubmissions(dbSubmissions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      
      if (selectedEntity) {
        if (selectedEntity.type === 'artist') {
          const updated = mergedArtists.find(a => a.slug === selectedEntity.data.slug);
          setSelectedEntity(updated ? { type: 'artist', data: updated } : null);
        } else if (selectedEntity.type === 'label') {
          const updated = dbLabels.find(l => l.slug === selectedEntity.data.slug);
          setSelectedEntity(updated ? { type: 'label', data: updated } : null);
        } else if (selectedEntity.type === 'discover_article') {
          const updated = dbDiscover.find(a => a.slug === selectedEntity.data.slug);
          setSelectedEntity(updated ? { type: 'discover_article', data: updated } : null);
        } else if (selectedEntity.type === 'distribution_submission') {
          const updated = dbSubmissions.find(s => s.slug === selectedEntity.data.slug);
          setSelectedEntity(updated ? { type: 'distribution_submission', data: updated } : null);
        }
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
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
      <div className="h-screen w-full flex items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p>Verifying Access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col bg-background text-foreground overflow-hidden font-sans">
      <header className="flex h-16 shrink-0 items-center justify-between border-b px-6 bg-card text-card-foreground">
        <div>
          <h1 className="text-xl font-bold tracking-tight">CMS Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-1 font-mono">{auth.currentUser?.email}</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout} className="font-mono text-xs">
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-72 border-r bg-card flex flex-col">
          <ScrollArea className="flex-1">
            <div className="p-4">
              {loading ? (
                <p className="text-sm text-muted-foreground font-mono">Loading data...</p>
              ) : (
                <div className="space-y-4">
                  {/* Overview Nav */}
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start font-semibold text-sm mb-2"
                    onClick={() => setSelectedEntity(null)}
                  >
                    <Home className="w-4 h-4 mr-2" /> Overview
                  </Button>

                  <Button 
                    variant={selectedEntity?.type === 'keyword_queue' ? 'secondary' : 'ghost'} 
                    className="w-full justify-start font-semibold text-sm mb-2"
                    onClick={() => setSelectedEntity({ type: 'keyword_queue', data: null })}
                  >
                    <Search className="w-4 h-4 mr-2" /> Keyword Trends
                  </Button>

                  <Accordion type="multiple" defaultValue={["submissions", "artists", "labels", "discover"]} className="w-full">
                  
                  {/* Distribution Submissions Accordion */}
                  <AccordionItem value="submissions" className="border-b-0">
                    <AccordionTrigger className="hover:no-underline hover:bg-accent hover:text-accent-foreground px-3 rounded-md transition-all">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm tracking-wide">Submissions</span>
                        {distributionSubmissions.filter(s => s.status === 'Pending').length > 0 && (
                          <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                            {distributionSubmissions.filter(s => s.status === 'Pending').length}
                          </span>
                        )}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-4">
                      <div className="flex flex-col gap-1">
                        {distributionSubmissions.map(sub => (
                          <button 
                            key={sub.slug} 
                            onClick={() => setSelectedEntity({ type: 'distribution_submission', data: sub })}
                            className={`flex flex-col items-start px-3 py-2 rounded-md text-sm transition-colors ${
                              selectedEntity?.type === 'distribution_submission' && selectedEntity.data.slug === sub.slug 
                                ? 'bg-primary text-primary-foreground' 
                                : 'hover:bg-accent hover:text-accent-foreground'
                            }`}
                          >
                            <span className="font-medium truncate w-full text-left">{sub.trackName}</span>
                            <span className="text-[10px] opacity-70 tracking-wider mt-0.5">{sub.artistName} • {sub.status || 'Pending'}</span>
                          </button>
                        ))}
                        {distributionSubmissions.length === 0 && (
                          <div className="px-3 py-2 text-xs text-muted-foreground">No submissions yet</div>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* Discover Articles Accordion */}
                  <AccordionItem value="discover" className="border-b-0">
                    <AccordionTrigger className="hover:no-underline hover:bg-accent hover:text-accent-foreground px-3 rounded-md transition-all">
                      <span className="font-semibold text-sm tracking-wide">Discover Articles</span>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-4">
                      <div className="flex flex-col gap-1">
                        {discoverArticles.map(article => (
                          <button 
                            key={article.slug} 
                            onClick={() => setSelectedEntity({ type: 'discover_article', data: article })}
                            className={`flex flex-col items-start px-3 py-2 rounded-md text-sm transition-colors ${
                              selectedEntity?.type === 'discover_article' && selectedEntity.data.slug === article.slug 
                                ? 'bg-primary text-primary-foreground' 
                                : 'hover:bg-accent hover:text-accent-foreground'
                            }`}
                          >
                            <span className="font-medium">{article.title || article.slug}</span>
                            <span className="text-[10px] opacity-70 tracking-wider mt-0.5">{article.status || 'Draft'}</span>
                          </button>
                        ))}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="mt-2 justify-start text-muted-foreground hover:text-primary"
                          onClick={() => handleCreateNewDiscoverArticle()}
                        >
                          <Plus className="w-4 h-4 mr-2" /> Create New Post
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* Artists Accordion */}
                  <AccordionItem value="artists" className="border-b-0">
                    <AccordionTrigger className="hover:no-underline hover:bg-accent hover:text-accent-foreground px-3 rounded-md transition-all">
                      <span className="font-semibold text-sm tracking-wide">Artists</span>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-4">
                      <div className="flex flex-col gap-1">
                        {artists.map(a => (
                          <button 
                            key={a.slug} 
                            onClick={() => setSelectedEntity({ type: 'artist', data: a })}
                            className={`flex flex-col items-start px-3 py-2 rounded-md text-sm transition-colors ${
                              selectedEntity?.type === 'artist' && selectedEntity.data.slug === a.slug 
                                ? 'bg-primary text-primary-foreground' 
                                : 'hover:bg-accent hover:text-accent-foreground'
                            }`}
                          >
                            <span className="font-medium">{a.name}</span>
                            <span className="text-[10px] opacity-70 uppercase tracking-wider mt-0.5">{a.label}</span>
                          </button>
                        ))}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="mt-2 justify-start text-muted-foreground hover:text-primary"
                          onClick={handleCreateNewArtist}
                        >
                          <Plus className="w-4 h-4 mr-2" /> Add New Artist
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="mt-1 justify-start text-muted-foreground hover:text-primary"
                          onClick={handleReorderArtists}
                        >
                          <Settings className="w-4 h-4 mr-2" /> Reorder Artists
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* Labels Accordion */}
                  <AccordionItem value="labels" className="border-b-0">
                    <AccordionTrigger className="hover:no-underline hover:bg-accent hover:text-accent-foreground px-3 rounded-md transition-all">
                      <span className="font-semibold text-sm tracking-wide">Labels</span>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-4">
                      <div className="flex flex-col gap-1">
                        {labels.map(l => (
                          <button 
                            key={l.slug} 
                            onClick={() => setSelectedEntity({ type: 'label', data: l })}
                            className={`flex flex-col items-start px-3 py-2 rounded-md text-sm transition-colors ${
                              selectedEntity?.type === 'label' && selectedEntity.data.slug === l.slug 
                                ? 'bg-primary text-primary-foreground' 
                                : 'hover:bg-accent hover:text-accent-foreground'
                            }`}
                          >
                            <span className="font-medium">{l.name}</span>
                          </button>
                        ))}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="mt-2 justify-start text-muted-foreground hover:text-primary"
                          onClick={handleCreateNewLabel}
                        >
                          <Plus className="w-4 h-4 mr-2" /> Add New Label
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* Settings Accordion */}
                  <AccordionItem value="settings" className="border-b-0">
                    <AccordionTrigger className="hover:no-underline hover:bg-accent hover:text-accent-foreground px-3 rounded-md transition-all">
                      <span className="font-semibold text-sm tracking-wide flex items-center"><Settings className="w-4 h-4 mr-2" /> Settings</span>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-4">
                      <div className="space-y-1">
                        <h2 className="px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70 mb-2">Configuration</h2>
                        <Button variant={selectedEntity?.type === 'settings' && selectedEntity?.data?.type === 'homepage' ? 'secondary' : 'ghost'} className="w-full justify-start font-medium" onClick={() => setSelectedEntity({ type: 'settings', data: { type: 'homepage' } })}>
                          <Settings className="w-4 h-4 mr-3 text-muted-foreground" /> Homepage Banner
                        </Button>
                        <Button variant={selectedEntity?.type === 'settings' && selectedEntity?.data?.type === 'general' ? 'secondary' : 'ghost'} className="w-full justify-start font-medium" onClick={() => setSelectedEntity({ type: 'settings', data: { type: 'general' } })}>
                          <Settings className="w-4 h-4 mr-3 text-muted-foreground" /> General Settings
                        </Button>
                        <Button variant={selectedEntity?.type === 'policies' ? 'secondary' : 'ghost'} className="w-full justify-start font-medium" onClick={() => setSelectedEntity({ type: 'policies', data: null })}>
                          <Settings className="w-4 h-4 mr-3 text-muted-foreground" /> Terms & Policies
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                </Accordion>
                </div>
              )}
            </div>
          </ScrollArea>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-8 bg-background">
          <div className="max-w-4xl mx-auto">
            {!selectedEntity ? (
              <Overview artists={artists} labels={labels} />
            ) : selectedEntity.type === 'keyword_queue' ? (
              <KeywordQueue onSelectKeyword={(slug) => handleCreateNewDiscoverArticle(slug)} />
            ) : selectedEntity.type === 'artist' ? (
              <ArtistEditor 
                key={`artist-${selectedEntity.data.slug || 'new'}`} 
                artist={selectedEntity.data} 
                labels={labels}
                styles={Array.from(new Set(artists.map(a => a.style).filter(Boolean))).sort()}
                onSaved={() => {
                  fetchData();
                  setAlertInfo({ title: 'Success!', desc: 'Artist saved successfully.' });
                }}
                onCancel={() => setSelectedEntity(null)}
              />
            ) : selectedEntity.type === 'label' ? (
              <LabelEditor 
                key={`label-${selectedEntity.data.slug || 'new'}`} 
                label={selectedEntity.data} 
                onSaved={() => {
                  fetchData();
                  setAlertInfo({ title: 'Success!', desc: 'Label saved successfully.' });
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
                  <SettingsEditor type={selectedEntity.data.type} onSaved={() => setAlertInfo({title: 'Success', desc: 'Settings saved successfully!'})} />
                )}
                {selectedEntity.type === 'policies' && (
                  <SettingsEditor type="policies" onSaved={() => setAlertInfo({title: 'Success', desc: 'Policies saved successfully!'})} />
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
    </div>
  );
}
