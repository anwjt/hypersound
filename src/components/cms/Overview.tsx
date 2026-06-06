'use client';

import React, { useState, useEffect } from 'react';
import { Users, Disc3, Music, Activity, BarChart2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { collection, getDocs, query, orderBy, limit, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import AnalyticsChart from './AnalyticsChart';

interface OverviewProps {
  artists: any[];
  labels: any[];
}

export default function Overview({ artists, labels }: OverviewProps) {
  // Sort artists by updatedAt (descending)
  const recentArtists = [...artists]
    .filter(a => a.updatedAt)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const totalReleases = artists.reduce((acc, artist) => {
    return acc + (artist.manualReleases?.length || 0);
  }, 0);

  const [pageViews, setPageViews] = useState<any[]>([]);
  const [chartData, setChartData] = useState<{ date: string; views: number }[]>([]);
  const [topPages, setTopPages] = useState<{ path: string; count: number }[]>([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const q = query(collection(db, 'page_views'), orderBy('createdAt', 'desc'), limit(1000));
        const snapshot = await getDocs(q);
        const views = snapshot.docs.map(doc => doc.data());
        setPageViews(views);

        // Group by Date for Chart (Last 7 days logic approximation or all-time grouped by day)
        const grouped: Record<string, number> = {};
        const pageCounts: Record<string, number> = {};

        views.forEach(v => {
          if (v.createdAt) {
            const dateStr = v.createdAt.split('T')[0]; // YYYY-MM-DD
            grouped[dateStr] = (grouped[dateStr] || 0) + 1;
          }
          if (v.path) {
            pageCounts[v.path] = (pageCounts[v.path] || 0) + 1;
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
          .map(path => ({ path, count: pageCounts[path] }))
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

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>
        <p className="text-muted-foreground mt-2">Welcome to Hypersound CMS. Here is a summary of your database.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Artists</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{artists.length}</div>
            <p className="text-xs text-muted-foreground">Active in roster</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Record Labels</CardTitle>
            <Disc3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{labels.length}</div>
            <p className="text-xs text-muted-foreground">Divisions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Manual Releases</CardTitle>
            <Music className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReleases}</div>
            <p className="text-xs text-muted-foreground">Uploaded tracks</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="md:col-span-1">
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

        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4" /> Top Pages
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingAnalytics ? (
              <div className="text-sm text-muted-foreground animate-pulse">Loading top pages...</div>
            ) : topPages.length > 0 ? (
              <div className="space-y-4">
                {topPages.map((page, i) => (
                  <div key={i} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                    <p className="text-sm font-medium leading-none truncate max-w-[200px]" title={page.path}>{page.path}</p>
                    <div className="text-sm font-bold text-muted-foreground">
                      {page.count} views
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No traffic recorded yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4" /> Recent Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentArtists.length > 0 ? (
            <div className="space-y-4">
              {recentArtists.map(artist => (
                <div key={artist.slug} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium leading-none">{artist.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">Updated in {artist.label}</p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(artist.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No recent activity found. Save an artist to see updates here.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
