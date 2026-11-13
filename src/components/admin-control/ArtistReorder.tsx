'use client';

import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { GripVertical, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { adminFetch } from '@/lib/admin-client';

interface ArtistReorderProps {
  artists: any[];
  onSaved: () => void;
}

export default function ArtistReorder({ artists, onSaved }: ArtistReorderProps) {
  const [orderedArtists, setOrderedArtists] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // The artists prop is already sorted according to the current DB order in page.tsx
    setOrderedArtists(artists);
  }, [artists]);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(orderedArtists);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setOrderedArtists(items);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const orderSlugs = orderedArtists.map(a => a.slug);
      await setDoc(doc(db, 'app_settings', 'artist_order'), { order: orderSlugs }, { merge: true });
      await adminFetch('/api/revalidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tags: ['artists'],
          paths: ['/en', '/th', '/zh', '/ko', '/en/artists', '/th/artists', '/zh/artists', '/ko/artists'],
        }),
      }).catch(console.error);
      onSaved();
    } catch (err: any) {
      console.error('Failed to save order:', err);
      setError(err.message || 'Failed to save new order. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-card text-card-foreground border rounded-xl shadow-sm p-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between border-b pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Reorder Artists</h2>
          <p className="text-sm text-muted-foreground mt-1">Drag and drop to change the display order of artists on the homepage.</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Order
        </Button>
      </div>

      {error && <div className="p-3 mb-6 bg-destructive/10 text-destructive text-sm rounded-md border border-destructive/20">{error}</div>}

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="artists-list">
          {(provided) => (
            <div 
              {...provided.droppableProps} 
              ref={provided.innerRef}
              className="space-y-2"
            >
              {orderedArtists.map((artist, index) => (
                <Draggable key={artist.slug} draggableId={artist.slug} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      style={provided.draggableProps.style as React.CSSProperties}
                      className={`flex items-center gap-3 p-3 border rounded-md transition-colors ${
                        snapshot.isDragging ? 'bg-accent border-primary/50 shadow-md' : 'bg-background hover:bg-accent/50'
                      }`}
                    >
                      <div {...provided.dragHandleProps} className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing p-1">
                        <GripVertical className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{artist.name}</p>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">{artist.label}</p>
                      </div>
                      <div className="text-xs font-mono text-muted-foreground opacity-50">
                        #{index + 1}
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}
