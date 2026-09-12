import { unstable_cache } from 'next/cache';
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';

// High-speed Vercel Data Cache wrappers for Firebase
// Simulates Edge Cache / Redis by caching Firestore results

export const getCachedArtist = unstable_cache(
  async (slug: string): Promise<any> => {
    try {
      const docRef = doc(db, 'artists', slug);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) return null;
      const data = docSnap.data();
      return {
        slug: docSnap.id,
        ...data,
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || null,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || null,
      };
    } catch {
      return null;
    }
  },
  ['artist-data'],
  { revalidate: 300, tags: ['artists'] }
);

export const getCachedAllArtists = unstable_cache(
  async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'artists'));
      const list: any[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        list.push({
          slug: docSnap.id,
          ...data,
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || null,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || null,
        });
      });
      return list;
    } catch (err) {
      console.error('getCachedAllArtists fetch error:', err);
      return [];
    }
  },
  ['all-artists-data'],
  { revalidate: 300, tags: ['artists'] }
);

export const getCachedArtistOrder = unstable_cache(
  async () => {
    try {
      const docRef = doc(db, 'app_settings', 'artist_order');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return (docSnap.data().order as string[]) || [];
      }
    } catch {
      // ignore
    }
    return [];
  },
  ['artist-order-data'],
  { revalidate: 300, tags: ['artists'] }
);

export const getCachedSettings = unstable_cache(
  async (type: 'homepage' | 'general' | 'policies') => {
    try {
      // Check app_settings first
      const appRef = doc(db, 'app_settings', type);
      const appSnap = await getDoc(appRef);
      if (appSnap.exists()) {
        return appSnap.data();
      }
    } catch {
      // Fallback
    }

    try {
      // Check settings fallback
      const setRef = doc(db, 'settings', type);
      const setSnap = await getDoc(setRef);
      if (setSnap.exists()) {
        return setSnap.data();
      }
    } catch {
      // Fallback
    }

    return null;
  },
  ['site-settings-data'],
  { revalidate: 300, tags: ['settings'] }
);

export const getCachedReleases = unstable_cache(
  async (artistName: string) => {
    try {
      const releasesRef = collection(db, 'releases');
      const q = query(releasesRef, where('artistName', '==', artistName));
      const querySnapshot = await getDocs(q);
      
      const releases: any[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        releases.push({
          id: docSnap.id,
          ...data,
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
  { revalidate: 300, tags: ['releases'] }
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
  { revalidate: 300, tags: ['labels'] }
);
