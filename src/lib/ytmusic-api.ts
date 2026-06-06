/**
 * ytmusic-api.ts
 * Pure TypeScript replacement for the Python ytmusicapi script.
 * Uses YouTube Music's internal API (no Python required - works on Vercel).
 */

const YTMUSIC_API_KEY = 'AIzaSyC9XL3ZjWddXya6X74dJoCTL-KLET5YdCE'
const YTMUSIC_BASE = 'https://music.youtube.com/youtubei/v1'

const YTMUSIC_CONTEXT = {
  client: {
    clientName: 'WEB_REMIX',
    clientVersion: '1.20240101.01.00',
    hl: 'en',
    gl: 'US',
  },
}

const YTMUSIC_HEADERS = {
  'Content-Type': 'application/json',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
  'Origin': 'https://music.youtube.com',
  'Referer': 'https://music.youtube.com/',
  'X-Youtube-Client-Name': '67',
  'X-Youtube-Client-Version': '1.20240101.01.00',
}

// Same mapping as ytmusic.ts
const YTMUSIC_MAPPING: Record<string, string> = {
  'mochix': 'UC-82Jwif9buCcOndomd0FxA',
  'nevermore': 'OLAK5uy_nPgClQe-rOySQt2lEbR6B-uhTAeOediGE',
  'rezzomcwizzard': 'UCfvYwI_kPeq3pUN6voPx8ZA',
  'kagi': 'OLAK5uy_mxU6U6Ppfm8qrkfCYSjAEsqWGwAUjZAO8',
  'hanna': 'UCODdNGHCIvHpLB8M8VNJiDA',
}

export interface YTArtist {
  name: string
  description?: string
  views?: string
  subscribers?: string
  thumbnails: { url: string; width: number; height: number }[]
  songs: {
    browseId: string | null
    results: {
      videoId: string
      title: string
      thumbnails: { url: string; width: number; height: number }[]
      album?: { name: string; id: string }
    }[]
  }
  albums?: {
    browseId: string | null
    results: {
      title: string
      thumbnails: { url: string; width: number; height: number }[]
      year: string
      browseId: string
    }[]
  }
}

async function ytPost(endpoint: string, body: object): Promise<any> {
  const url = `${YTMUSIC_BASE}/${endpoint}?key=${YTMUSIC_API_KEY}&prettyPrint=false`
  const res = await fetch(url, {
    method: 'POST',
    headers: YTMUSIC_HEADERS,
    body: JSON.stringify({ ...body, context: YTMUSIC_CONTEXT }),
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`YTMusic API error: ${res.status}`)
  return res.json()
}

function parseThumbnails(thumb: any): { url: string; width: number; height: number }[] {
  const thumbs = thumb?.musicThumbnailRenderer?.thumbnail?.thumbnails
    || thumb?.thumbnail?.thumbnails
    || thumb?.thumbnails
    || []
  return thumbs.map((t: any) => ({ url: t.url || '', width: t.width || 0, height: t.height || 0 }))
}

function findSectionByTitle(sections: any[], title: string): any {
  for (const section of sections) {
    const shelf = section?.musicShelfRenderer || section?.musicCarouselShelfRenderer
    if (!shelf) continue
    const sectionTitle = shelf?.header?.musicShelfHeaderRenderer?.title?.runs?.[0]?.text
      || shelf?.header?.musicCarouselShelfBasicHeaderRenderer?.title?.runs?.[0]?.text
    if (sectionTitle && sectionTitle.toLowerCase().includes(title.toLowerCase())) {
      return shelf
    }
  }
  return null
}

function parseArtistFromBrowse(data: any): YTArtist | null {
  try {
    // Get header - supports multiple renderer types
    const header = data?.header?.musicImmersiveHeaderRenderer
      || data?.header?.musicVisualHeaderRenderer
      || data?.header?.musicArtistHeaderRenderer
    
    if (!header) return null

    const name = header?.title?.runs?.[0]?.text || ''
    const description = header?.description?.runs?.[0]?.text || header?.description?.runs?.map((r: any) => r.text).join('') || ''
    const thumbnails = parseThumbnails(header?.thumbnail || header?.foregroundThumbnail)

    // Get contents sections
    const tabs = data?.contents?.singleColumnBrowseResultsRenderer?.tabs
    const tab = tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents || []

    // Parse songs
    const songsShelf = findSectionByTitle(tab, 'Song') || findSectionByTitle(tab, 'Songs')
    const songItems = songsShelf?.contents || []
    const songs = songItems.map((item: any) => {
      const r = item?.musicResponsiveListItemRenderer
      if (!r) return null
      const videoId = r?.playlistItemData?.videoId || r?.overlay?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer?.playNavigationEndpoint?.watchEndpoint?.videoId || ''
      const title = r?.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]?.text || ''
      const thumbs = parseThumbnails(r?.thumbnail)
      const albumRuns = r?.flexColumns?.[1]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs
      const album = albumRuns?.find((run: any) => run?.navigationEndpoint?.browseEndpoint?.browseId)
      return {
        videoId,
        title,
        thumbnails: thumbs,
        album: album ? { name: album.text, id: album.navigationEndpoint.browseEndpoint.browseId } : undefined,
      }
    }).filter(Boolean)

    // Parse albums
    const albumsShelf = findSectionByTitle(tab, 'Album') || findSectionByTitle(tab, 'Albums')
    const singlesShelf = findSectionByTitle(tab, 'Single') || findSectionByTitle(tab, 'Singles')
    const albumItems = [...(albumsShelf?.contents || []), ...(singlesShelf?.contents || [])]
    const albums = albumItems.map((item: any) => {
      const r = item?.musicTwoRowItemRenderer
      if (!r) return null
      const title = r?.title?.runs?.[0]?.text || ''
      const browseId = r?.navigationEndpoint?.browseEndpoint?.browseId || ''
      const year = r?.subtitle?.runs?.find((run: any) => /^\d{4}$/.test(run.text))?.text || ''
      const thumbs = parseThumbnails(r?.thumbnailRenderer)
      return { title, browseId, year, thumbnails: thumbs }
    }).filter(Boolean)

    return {
      name,
      description,
      thumbnails,
      songs: { browseId: null, results: songs },
      albums: { browseId: null, results: albums.filter((a): a is NonNullable<typeof a> => a !== null) },
    }
  } catch (e) {
    console.error('parseArtistFromBrowse error:', e)
    return null
  }
}

function parsePlaylistFromBrowse(data: any): YTArtist | null {
  try {
    const header = data?.header?.musicDetailHeaderRenderer
      || data?.header?.musicImmersiveHeaderRenderer

    const name = header?.title?.runs?.[0]?.text || ''
    const thumbnails = parseThumbnails(header?.thumbnail)
    const description = header?.description?.runs?.map((r: any) => r.text).join('') || ''

    // Find tracks from musicShelfRenderer or musicPlaylistShelfRenderer
    const tabs = data?.contents?.singleColumnBrowseResultsRenderer?.tabs
    const tab = tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents || []

    const tracks: any[] = []
    for (const section of tab) {
      const shelf = section?.musicShelfRenderer || section?.musicPlaylistShelfRenderer
      if (!shelf) continue
      for (const item of (shelf.contents || [])) {
        const r = item?.musicResponsiveListItemRenderer
        if (!r) continue
        const videoId = r?.playlistItemData?.videoId || ''
        const title = r?.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]?.text || ''
        const thumbs = parseThumbnails(r?.thumbnail)
        if (title) tracks.push({ videoId, title, thumbnails: thumbs })
      }
    }

    return {
      name,
      description,
      thumbnails,
      songs: { browseId: null, results: tracks },
    }
  } catch (e) {
    console.error('parsePlaylistFromBrowse error:', e)
    return null
  }
}

async function searchArtist(query: string): Promise<YTArtist | null> {
  try {
    // params = filter for artists
    const searchData = await ytPost('search', {
      query,
      params: 'EgWKAQIIAWoKEAMQBBAJEAoQBQ%3D%3D',
    })

    const sections = searchData?.contents?.tabbedSearchResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents
      || searchData?.contents?.sectionListRenderer?.contents
      || []

    let browseId: string | null = null

    for (const section of sections) {
      const items = section?.musicShelfRenderer?.contents || []
      for (const item of items) {
        const r = item?.musicResponsiveListItemRenderer
        if (!r) continue
        const id = r?.navigationEndpoint?.browseEndpoint?.browseId
        if (id && id.startsWith('UC')) {
          browseId = id
          break
        }
      }
      if (browseId) break
    }

    if (!browseId) return null

    const artistData = await ytPost('browse', { browseId })
    return parseArtistFromBrowse(artistData)
  } catch (e) {
    console.error('searchArtist error:', e)
    return null
  }
}

export async function fetchYTMusicArtist(slug: string, name: string): Promise<YTArtist | null> {
  try {
    const id = YTMUSIC_MAPPING[slug] || name

    const isChannel = id.startsWith('UC')
    const isPlaylist = id.startsWith('OL') || id.startsWith('PL') || id.startsWith('VL')

    if (isChannel) {
      const data = await ytPost('browse', { browseId: id })
      return parseArtistFromBrowse(data)
    }

    if (isPlaylist) {
      // YT Music uses VL prefix for playlist browsing
      const browseId = id.startsWith('VL') ? id : `VL${id}`
      const data = await ytPost('browse', { browseId })
      return parsePlaylistFromBrowse(data)
    }

    // It's a search query
    return await searchArtist(id)
  } catch (error) {
    console.error('fetchYTMusicArtist error:', error)
    return null
  }
}

export async function fetchYTMusicRelease(id: string, type: 'song' | 'album'): Promise<any> {
  try {
    if (type === 'song') {
      // Use player endpoint to get song + microformat description
      const data = await ytPost('player', { videoId: id })
      const description = data?.microformat?.microformatDataRenderer?.description || ''
      return { description, raw: data }
    }

    // Album: use browse
    const data = await ytPost('browse', { browseId: id })
    const description = data?.header?.musicDetailHeaderRenderer?.description?.runs?.map((r: any) => r.text).join('') || ''
    return { description, raw: data }
  } catch (error) {
    console.error('fetchYTMusicRelease error:', error)
    return null
  }
}

export function isYTImageValid(url: string | undefined | null): boolean {
  if (!url) return false
  return url.startsWith('https://')
}
