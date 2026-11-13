'use client';

import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, Trash2, PenTool } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface KeywordQueueProps {
  onSelectKeyword: (slug: string) => void;
}

export default function KeywordQueue({ onSelectKeyword }: KeywordQueueProps) {
  const [loading, setLoading] = useState(true);
  const [keywords, setKeywords] = useState<any[]>([]);

  const fetchKeywords = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'discovery_sitemap_queue'));
      const data = snap.docs.map(d => ({
        id: d.id,
        ...d.data(),
        lastModified: d.data().lastModified ? new Date(d.data().lastModified) : new Date()
      }));
      
      // Sort by newest
      data.sort((a, b) => b.lastModified.getTime() - a.lastModified.getTime());
      setKeywords(data);
    } catch (error) {
      console.error("Error fetching keywords:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeywords();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this keyword from the queue?')) return;
    try {
      await deleteDoc(doc(db, 'discovery_sitemap_queue', id));
      setKeywords(keywords.filter(k => k.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete.');
    }
  };

  const handleCreateArticle = (slug: string) => {
    onSelectKeyword(slug);
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Keyword Trends (pSEO Queue)</h2>
        <p className="text-muted-foreground mt-2">
          These are keywords that users have searched for or visited, but no article exists yet.
          Write articles for these to capture the SEO traffic!
        </p>
      </div>

      <div className="grid gap-4">
        {keywords.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              No keywords in the queue right now. Great job!
            </CardContent>
          </Card>
        ) : (
          keywords.map(kw => (
            <Card key={kw.id}>
              <div className="flex items-center justify-between p-4">
                <div>
                  <h3 className="font-bold text-lg font-mono">{kw.id}</h3>
                  <p className="text-sm text-muted-foreground">
                    First seen: {kw.lastModified.toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleCreateArticle(kw.id)}>
                    <PenTool className="w-4 h-4 mr-2" />
                    Write Article
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => handleDelete(kw.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
