import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export async function queueDiscoverySlug(slug: string) {
  try {
    const docRef = doc(db, 'discovery_sitemap_queue', slug);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      await setDoc(docRef, {
        slug: slug,
        lastModified: new Date().toISOString()
      });
      console.log(`[pSEO] Queued new discovery slug: ${slug}`);
    }
  } catch (error) {
    console.error(`[pSEO] Failed to queue slug: ${slug}`, error);
  }
}
