import { unstable_cache } from 'next/cache';
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';

// High-speed Vercel Data Cache wrappers for Firebase
// These simulate Redis by caching the DB results at the Edge

export const getCachedArtist = unstable_cache(
  async (slug: string) => {
    try {
      const docRef = doc(db, 'artists', slug);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() : null;
    } catch {
      return null;
    }
  },
  ['artist-data'],
  { revalidate: 3600, tags: ['artists'] } // Cache for 1 hour
);

export const getCachedReleases = unstable_cache(
  async (artistName: string) => {
    try {
      const releasesRef = collection(db, 'releases');
      const q = query(releasesRef, where('artistName', '==', artistName));
      const querySnapshot = await getDocs(q);
      
      const releases: any[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        releases.push({
          id: doc.id,
          ...data,
          // Firestore Timestamps can't be cached easily, so we convert them to ISO strings
          releaseDate: data.releaseDate?.toDate ? data.releaseDate.toDate().toISOString() : null,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : null,
        });
      });
      return releases;
    } catch {
      return [];
    }
  },
  ['artist-releases'],
  { revalidate: 3600, tags: ['releases'] }
);

export const getCachedLabel = unstable_cache(
  async (slug: string) => {
    try {
      const docRef = doc(db, 'labels', slug);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() : null;
    } catch {
      return null;
    }
  },
  ['label-data'],
  { revalidate: 3600, tags: ['labels'] }
);
