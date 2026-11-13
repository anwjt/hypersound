'use client';

import React, { useState, useEffect } from 'react';
import { Users, Disc3, Music, Activity, BarChart2, Plus, ArrowUpDown, Search, ArrowUpRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import AnalyticsChart from './AnalyticsChart';

interface OverviewProps {
  artists: any[];
  labels: any[];
  onSelectArtist?: (artist: any) => void;
  onCreateArtist?: () => void;
  onReorderArtists?: () => void;
  onOpenKeywords?: () => void;
}

export default function Overview({
  artists,
  labels,
  onSelectArtist,
  onCreateArtist,
  onReorderArtists,
  onOpenKeywords,
}: OverviewProps) {
  // Sort artists by updatedAt (descending)
  const recentArtists = [...artists]
    .filter(a => a.updatedAt)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const [pageViews, setPageViews] = useState<any[]>([]);
  const [chartData, setChartData] = useState<{ date: string; views: number }[]>([]);
  const [topPages, setTopPages] = useState<{ path: string; count: number; views: any[] }[]>([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [selectedPageDetails, setSelectedPageDetails] = useState<{ path: string; count: number; views: any[] } | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const q = query(collection(db, 'page_views'), orderBy('createdAt', 'desc'), limit(1000));
        const snapshot = await getDocs(q);
        const views = snapshot.docs.map(doc => doc.data());
        setPageViews(views);

        // Group by Date for Chart (Last 7 days logic approximation or all-time grouped by day)
        const grouped: Record<string, number> = {};
        const pageCounts: Record<string, any[]> = {};

        views.forEach(v => {
          if (v.createdAt) {
            const dateStr = v.createdAt.split('T')[0]; // YYYY-MM-DD
            grouped[dateStr] = (grouped[dateStr] || 0) + 1;
          }
          if (v.path) {
            if (!pageCounts[v.path]) pageCounts[v.path] = [];
            pageCounts[v.path].push(v);
          }
        });

        // Convert grouped object to array and sort by date ascending
        const sortedChartData = Object.keys(grouped)
          .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
          .map(date => ({ date, views: grouped[date] }));
        
        // Ensure at least empty chart if no data
        setChartData(sortedChartData);

        // Sort Top Pages
        const sortedTopPages = Object.keys(pageCounts)
          .map(path => ({ path, views: pageCounts[path], count: pageCounts[path].length }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5); // top 5
        setTopPages(sortedTopPages);

      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      } finally {
        setLoadingAnalytics(false);
      }
    };

    fetchAnalytics();
  }, []);

  // Count visitor types mutually exclusively
  const aiBotViews = pageViews.filter(
    (v) =>
      v.visitorType === 'ai_crawler' ||
      v.clientName?.includes('OpenAI') ||
      v.clientName?.includes('Claude') ||
      v.clientName?.includes('Perplexity')
  );
  const searchBotViews = pageViews.filter(
    (v) =>
      v.visitorType === 'search_crawler' ||
      (!aiBotViews.includes(v) && (v.clientName?.includes('Google') || v.clientName?.includes('Bing')))
  );
  const humanViews = pageViews.filter(
    (v) => !aiBotViews.includes(v) && !searchBotViews.includes(v)
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Studio Intelligence Overview</h2>
          <p className="text-sm text-slate-500 mt-1">Manage your label roster, traffic analytics, and SEO operations from one console.</p>
        </div>

        {(onCreateArtist || onReorderArtists || onOpenKeywords) && (
          <div className="flex flex-wrap items-center gap-2">
            {onCreateArtist && (
              <Button size="sm" onClick={onCreateArtist} className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm">
                <Plus className="w-4 h-4 mr-1.5" /> Add Artist
              </Button>
            )}
            {onReorderArtists && (
              <Button variant="outline" size="sm" onClick={onReorderArtists} className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl">
                <ArrowUpDown className="w-3.5 h-3.5 mr-1.5" /> Reorder Roster
              </Button>
            )}
            {onOpenKeywords && (
              <Button variant="outline" size="sm" onClick={onOpenKeywords} className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl">
                <Search className="w-3.5 h-3.5 mr-1.5" /> SEO Queue
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white border-slate-200 shadow-sm rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Artists</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">{artists.length}</div>
            <p className="text-xs text-slate-400 mt-1">Active in roster</p>
          </CardContent>
        </Card>
        
        <Card className="bg-white border-slate-200 shadow-sm rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">Record Labels</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center text-pink-600">
              <Disc3 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">{labels.length}</div>
            <p className="text-xs text-slate-400 mt-1">6 active divisions</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 shadow-sm rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">Human Audience</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Activity className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-emerald-600 tracking-tight">{humanViews.length}</div>
            <p className="text-xs text-slate-400 mt-1">Real visitor views</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 shadow-sm rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">AI & Search Bots</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
              <BarChart2 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-purple-600 tracking-tight">{aiBotViews.length + searchBotViews.length}</div>
            <p className="text-xs text-slate-400 mt-1">{aiBotViews.length} AI LLM / {searchBotViews.length} Search</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-white border-slate-200 shadow-sm rounded-2xl md:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart2 className="h-4 w-4" /> Traffic Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              {loadingAnalytics ? (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground animate-pulse">Loading analytics...</div>
              ) : (
                <AnalyticsChart data={chartData} />
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 shadow-sm rounded-2xl md:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Activity className="h-4 w-4 text-indigo-600" /> Top Pages
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingAnalytics ? (
              <div className="text-sm text-slate-400 animate-pulse">Loading top pages...</div>
            ) : topPages.length > 0 ? (
              <div className="space-y-3">
                {topPages.map((page, i) => (
                  <div key={i} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                    <p className="text-sm font-medium text-slate-700 leading-none truncate max-w-[200px]" title={page.path}>{page.path}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-slate-500 font-mono">{page.count} views</span>
                      <Button variant="outline" size="sm" onClick={() => setSelectedPageDetails(page)} className="h-7 text-xs px-2.5 rounded-lg border-slate-200">Inspect</Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-6">No traffic recorded yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white border-slate-200 shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Music className="h-4 w-4 text-indigo-600" /> Recent Roster Updates
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentArtists.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {recentArtists.map(artist => (
                <button
                  key={artist.slug}
                  type="button"
                  onClick={() => onSelectArtist?.(artist)}
                  className="w-full flex items-center justify-between py-3 px-2 -mx-2 rounded-xl hover:bg-slate-50 transition-colors text-left group"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 leading-none group-hover:text-indigo-600 transition-colors">{artist.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{artist.label}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">
                      {new Date(artist.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {onSelectArtist && (
                      <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition-colors" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-4">No recent activity found. Save an artist to see updates here.</p>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedPageDetails} onOpenChange={(open) => !open && setSelectedPageDetails(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col bg-background text-foreground">
          <DialogHeader>
            <DialogTitle>Visitor Details: {selectedPageDetails?.path}</DialogTitle>
            <DialogDescription>
              Detailed breakdown of the {selectedPageDetails?.count} visitors to this page.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto border rounded-md">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground sticky top-0">
                <tr>
                  <th className="px-4 py-2 font-medium border-b">Time</th>
                  <th className="px-4 py-2 font-medium border-b">Type</th>
                  <th className="px-4 py-2 font-medium border-b">Client / Bot</th>
                  <th className="px-4 py-2 font-medium border-b">IP (Masked)</th>
                  <th className="px-4 py-2 font-medium border-b">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {selectedPageDetails?.views.map((v, i) => (
                  <tr key={i} className="hover:bg-accent/50">
                    <td className="px-4 py-2 whitespace-nowrap">
                      {v.createdAt ? new Date(v.createdAt).toLocaleString() : 'Unknown'}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      {v.visitorType === 'ai_crawler' ? (
                        <span className="px-2 py-0.5 rounded text-xs bg-purple-100 text-purple-700 font-mono">AI Bot</span>
                      ) : v.visitorType === 'search_crawler' ? (
                        <span className="px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-700 font-mono">Search</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-xs bg-emerald-100 text-emerald-700 font-mono">Human</span>
                      )}
                    </td>
                    <td className="px-4 py-2 truncate max-w-[200px]" title={v.clientName || v.userAgent}>
                      {v.clientName || (v.deviceType === 'mobile' ? 'Mobile Browser' : 'Desktop Browser')}
                    </td>
                    <td className="px-4 py-2 font-mono text-xs text-slate-500">{v.ip || 'Unknown'}</td>
                    <td className="px-4 py-2">
                      {v.geoData?.cityName || v.geoData?.city
                        ? `${v.geoData.cityName || v.geoData.city}, `
                        : ''}
                      {v.geoData?.countryName || v.geoData?.country || v.geoData?.countryCode || 'Unknown'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <DialogFooter>
            <Button onClick={() => setSelectedPageDetails(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
