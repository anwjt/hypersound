import { MetadataRoute } from 'next'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { LABEL_ROSTER } from '@/lib/artists'

const DEFAULT_LABELS = [
  'asap-label',
  'drxamcore-lab',
  'm3an-division',
  'unseen-records',
  'kagi-division',
  'hypersound-cn-labels'
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://hypersound.space'
  
  const sitemapEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
  ]

  // Add Artists
  try {
    const artistSnap = await getDocs(collection(db, 'artists'))
    const dbArtistSlugs = artistSnap.docs.map(d => d.id)
    
    // Combine CMS artists with local Roster
    const allArtistSlugs = Array.from(new Set([
      ...dbArtistSlugs,
      ...LABEL_ROSTER.map(a => a.slug)
    ]))

    allArtistSlugs.forEach(slug => {
      sitemapEntries.push({
        url: `${baseUrl}/artists/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      })
    })

    // Add Labels
    const labelSnap = await getDocs(collection(db, 'labels'))
    const dbLabelSlugs = labelSnap.docs.map(d => d.id)

    const allLabelSlugs = Array.from(new Set([
      ...dbLabelSlugs,
      ...DEFAULT_LABELS
    ]))

    allLabelSlugs.forEach(slug => {
      sitemapEntries.push({
        url: `${baseUrl}/labels/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.9,
      })
    })

    // Add Discovery pSEO Pages
    const discoverySnap = await getDocs(collection(db, 'discovery_sitemap_queue'))
    discoverySnap.docs.forEach(doc => {
      const data = doc.data()
      sitemapEntries.push({
        url: `${baseUrl}/discover/${doc.id}`,
        lastModified: data.lastModified ? new Date(data.lastModified) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      })
    })
  } catch (error) {
    console.error('Sitemap generation error:', error)
  }

  return sitemapEntries
}
