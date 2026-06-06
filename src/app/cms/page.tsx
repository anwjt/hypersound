'use client';

import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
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
import { Plus, LogOut, CheckCircle2, Home, Settings, Loader2 } from 'lucide-react';
import Overview from '@/components/cms/Overview';
import SettingsEditor from '@/components/cms/SettingsEditor';

export default function CMSDashboard() {
  const [artists, setArtists] = useState<any[]>([]);
  const [labels, setLabels] = useState<any[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<{type: 'artist' | 'label' | 'settings', data: any} | null>(null);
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
      
      const mergedLabels = DEFAULT_LABELS.map(defL => {
        const dbL = dbLabels.find(l => l.slug === defL.slug);
        return dbL || defL;
      });
      dbLabels.forEach(dbL => {
        if (!mergedLabels.find(l => l.slug === dbL.slug)) mergedLabels.push(dbL);
      });

      setLabels(mergedLabels);
      
      if (selectedEntity) {
        if (selectedEntity.type === 'artist') {
          const updated = mergedArtists.find(a => a.slug === selectedEntity.data.slug);
          setSelectedEntity(updated ? { type: 'artist', data: updated } : null);
        } else {
          const updated = dbLabels.find(l => l.slug === selectedEntity.data.slug);
          setSelectedEntity(updated ? { type: 'label', data: updated } : null);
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
    setSelectedEntity({ type: 'label', data: { slug: '', name: '', description: '' } });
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
                    variant={!selectedEntity ? "secondary" : "ghost"} 
                    className="w-full justify-start"
                    onClick={() => setSelectedEntity(null)}
                  >
                    <Home className="w-4 h-4 mr-2" /> Overview
                  </Button>

                  <Accordion type="multiple" defaultValue={["artists", "labels"]} className="w-full">
                  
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
                      <div className="flex flex-col gap-1">
                        <button 
                          onClick={() => setSelectedEntity({ type: 'settings', data: 'homepage' })}
                          className={`flex items-center px-3 py-2 rounded-md text-sm transition-colors ${
                            selectedEntity?.type === 'settings' && selectedEntity.data === 'homepage' 
                              ? 'bg-primary text-primary-foreground' 
                              : 'hover:bg-accent hover:text-accent-foreground'
                          }`}
                        >
                          Homepage Banner
                        </button>
                        <button 
                          onClick={() => setSelectedEntity({ type: 'settings', data: 'general' })}
                          className={`flex items-center px-3 py-2 rounded-md text-sm transition-colors ${
                            selectedEntity?.type === 'settings' && selectedEntity.data === 'general' 
                              ? 'bg-primary text-primary-foreground' 
                              : 'hover:bg-accent hover:text-accent-foreground'
                          }`}
                        >
                          General Settings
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

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-8 bg-background">
          <div className="max-w-4xl mx-auto">
            {!selectedEntity ? (
              <Overview artists={artists} labels={labels} />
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
            ) : selectedEntity.type === 'settings' ? (
              <SettingsEditor 
                key={`settings-${selectedEntity.data}`} 
                type={selectedEntity.data} 
                onSaved={() => {
                  setAlertInfo({ title: 'Success!', desc: 'Settings saved successfully.' });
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
