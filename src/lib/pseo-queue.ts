import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const VALID_DISCOVERY_SLUG = /^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/;

export async function queueDiscoverySlug(slug: string) {
  if (!slug || !VALID_DISCOVERY_SLUG.test(slug)) {
    return;
  }

  try {
    const docRef = doc(db, 'discovery_sitemap_queue', slug);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      await setDoc(docRef, {
        slug,
        lastModified: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error(`[pSEO] Failed to queue slug: ${slug}`, error);
  }
}
