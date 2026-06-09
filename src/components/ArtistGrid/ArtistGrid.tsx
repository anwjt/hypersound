import { collection, getDocs, doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import ArtistCard from '@/components/ArtistCard/ArtistCard'
import { fetchYTMusicArtist, isYTImageValid } from '@/lib/ytmusic'
import { LABEL_ROSTER } from '@/lib/artists'
import { generateAvatar } from '@/lib/utils'

export default async function ArtistGrid() {
  let artists = LABEL_ROSTER.map(a => ({
    slug: a.slug,
    name: a.name,
    label: a.label,
    style: a.style,
    image: a.image as string | null,
    ytChannelId: undefined as string | undefined
  }))

  try {
    const querySnapshot = await getDocs(collection(db, 'artists'))
    const dbArtists: any[] = []
    querySnapshot.forEach((doc) => {
      dbArtists.push({ slug: doc.id, ...doc.data() })
    })
    
    // Merge DB artists with ROSTER if found
    const mergedArtists = artists.map(rosterArtist => {
      const dbMatch = dbArtists.find(dbA => dbA.slug === rosterArtist.slug)
      return dbMatch || rosterArtist
    })

    // Append new artists that are in DB but not in ROSTER
    dbArtists.forEach(dbA => {
      if (!mergedArtists.find(a => a.slug === dbA.slug)) {
        mergedArtists.push(dbA)
      }
    })

    // Fetch custom order
    let orderDoc = null
    try {
      const docRef = doc(db, 'app_settings', 'artist_order')
      orderDoc = await getDoc(docRef)
    } catch (e) {
      console.error('Failed to fetch artist_order:', e)
    }
    const customOrder = orderDoc?.exists() ? orderDoc.data().order || [] : []

    if (customOrder.length > 0) {
      mergedArtists.sort((a, b) => {
        const indexA = customOrder.indexOf(a.slug)
        const indexB = customOrder.indexOf(b.slug)
        if (indexA === -1 && indexB === -1) return 0
        if (indexA === -1) return 1
        if (indexB === -1) return -1
        return indexA - indexB
      })
    }

    artists = mergedArtists;
  } catch (err) {
    console.error('Failed to fetch from Firebase:', err)
    // Keep roster
  }

  // Fetch YT Music images sequentially/parallelly
  const artistsWithImages = await Promise.all(
    artists.map(async (artist) => {
      // Skip if image is already an external URL
      const hasExternalImage = artist.image?.startsWith('https://')
      if (!hasExternalImage) {
        const query = artist.ytChannelId || artist.name;
        const ytArtist = artist.ytChannelId 
          ? await fetchYTMusicArtist('_custom', query)
          : await fetchYTMusicArtist(artist.slug, query);
          
        // Highest res thumbnail is usually the last one in the array
        const bestImage = ytArtist?.thumbnails?.length 
            ? ytArtist.thumbnails[ytArtist.thumbnails.length - 1].url 
            : null
        if (isYTImageValid(bestImage)) {
          return { ...artist, image: bestImage! }
        } else {
          return { ...artist, image: generateAvatar(artist.name) }
        }
      }
      return artist
    })
  )

  return (
    <>
      {artistsWithImages.map((artist) => (
        <ArtistCard
          key={artist.slug}
          slug={artist.slug}
          name={artist.name}
          label={artist.label}
          style={artist.style}
          image={artist.image}
          refParam="home_grid"
        />
      ))}
    </>
  )
}
