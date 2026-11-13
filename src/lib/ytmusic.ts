import { unstable_cache } from 'next/cache'
import {
  fetchYTMusicArtist as fetchYTMusicArtistRaw,
  fetchYTMusicRelease as fetchYTMusicReleaseRaw,
  isYTImageValid,
} from './ytmusic-api'
import type { YTArtist } from './ytmusic-api'

export { isYTImageValid }
export type { YTArtist }

// Cached public YouTube Music lookups to protect Cloudflare Workers subrequest limits and TTFB
export const fetchYTMusicArtist = unstable_cache(
  async (slug: string, name: string): Promise<YTArtist | null> => {
    return fetchYTMusicArtistRaw(slug, name)
  },
  ['ytmusic-artist-v1'],
  { revalidate: 1800, tags: ['artists', 'ytmusic'] }
)

export const fetchYTMusicRelease = unstable_cache(
  async (id: string, type: 'song' | 'album'): Promise<any> => {
    return fetchYTMusicReleaseRaw(id, type)
  },
  ['ytmusic-release-v1'],
  { revalidate: 3600, tags: ['releases', 'ytmusic'] }
)

export const fetchYTMusicArtistLive = fetchYTMusicArtistRaw
export const fetchYTMusicReleaseLive = fetchYTMusicReleaseRaw
