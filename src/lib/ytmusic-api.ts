/**
 * ytmusic-api.ts
 * Pure TypeScript replacement for the Python ytmusicapi script.
 * Uses YouTube Music's internal API (no Python required - works on Vercel).
 */

const YTMUSIC_BASE = 'https://music.youtube.com/youtubei/v1'

const YTMUSIC_CONTEXT = {
  client: {
    clientName: 'WEB_REMIX',
    clientVersion: '1.20240101.01.00',
    hl: 'en',
    gl: 'US',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  },
}

const YTMUSIC_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': '*/*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Origin': 'https://music.youtube.com',
  'Referer': 'https://music.youtube.com/',
  'X-Goog-Visitor-Id': 'CgtEZXZlbG9wZXIyMyiI9LSbBjIKCgJVUxIEGgAgKA%3D%3D',
  'X-Youtube-Client-Name': '67',
  'X-Youtube-Client-Version': '1.20240101.01.00',
}

// Same mapping as original ytmusic.ts
const YTMUSIC_MAPPING: Record<string, string> = {
  'mochix': 'UC-82Jwif9buCcOndomd0FxA',
  'nevermore': 'OLAK5uy_nPgClQe-rOySQt2lEbR6B-uhTAeOediGE',
  'rezzomcwizzart': 'UCfvYwI_kPeq3pUN6voPx8ZA',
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
  const url = `${YTMUSIC_BASE}/${endpoint}?prettyPrint=false`
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 8000)

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: YTMUSIC_HEADERS,
      body: JSON.stringify({ ...body, context: YTMUSIC_CONTEXT }),
      cache: 'no-store',
      signal: controller.signal,
    })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`YTMusic API error: ${res.status} - ${text.slice(0, 200)}`)
    }
    return res.json()
  } finally {
    clearTimeout(timeoutId)
  }
}

function parseThumbnails(thumb: any): { url: string; width: number; height: number }[] {
  // Try multiple paths where YouTube Music stores thumbnails
  const thumbs =
    thumb?.musicThumbnailRenderer?.thumbnail?.thumbnails ||
    thumb?.thumbnail?.thumbnails ||
    thumb?.thumbnails ||
    []
  return thumbs.map((t: any) => ({ url: t.url || '', width: t.width || 0, height: t.height || 0 }))
}

// Walk all sections and find a musicShelf or musicCarouselShelf with matching title
function findSectionByTitle(sections: any[], titleKeyword: string): any {
  for (const section of sections) {
    const shelf = section?.musicShelfRenderer || section?.musicCarouselShelfRenderer
    if (!shelf) continue
    const title =
      shelf?.title?.runs?.[0]?.text ||
      shelf?.header?.musicShelfHeaderRenderer?.title?.runs?.[0]?.text ||
      shelf?.header?.musicCarouselShelfBasicHeaderRenderer?.title?.runs?.[0]?.text ||
      ''
    if (title.toLowerCase().includes(titleKeyword.toLowerCase())) {
      return shelf
    }
  }
  return null
}

async function parseArtistFromBrowse(data: any): Promise<YTArtist | null> {
  try {
    // Header supports multiple renderer variants
    const header =
      data?.header?.musicImmersiveHeaderRenderer ||
      data?.header?.musicVisualHeaderRenderer ||
      data?.header?.musicArtistHeaderRenderer

    if (!header) {
      console.warn('parseArtistFromBrowse: no header found, keys:', Object.keys(data?.header || {}))
      return null
    }

    const name: string = header?.title?.runs?.[0]?.text || ''
    const description: string =
      header?.description?.runs?.map((r: any) => r.text).join('') || ''
    const thumbnails = parseThumbnails(header?.thumbnail || header?.foregroundThumbnail)

    // Contents
    const tab: any[] =
      data?.contents?.singleColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content
        ?.sectionListRenderer?.contents || []

    // Helper to fetch "More" items
    const processShelf = async (shelf: any) => {
      if (!shelf) return []
      
      const moreBtn = shelf?.header?.musicCarouselShelfBasicHeaderRenderer?.moreContentButton?.buttonRenderer?.navigationEndpoint?.browseEndpoint || 
                      shelf?.bottomEndpoint?.browseEndpoint ||
                      shelf?.bottomText?.runs?.[0]?.navigationEndpoint?.browseEndpoint
                      
      if (moreBtn && moreBtn.browseId) {
        try {
          const fullData = await ytPost('browse', { browseId: moreBtn.browseId, params: moreBtn.params })
          
          // If it's a playlist (like Top Songs)
          if (moreBtn.browseId.startsWith('VL')) {
            const fullTab = fullData?.contents?.singleColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents || 
                            fullData?.contents?.twoColumnBrowseResultsRenderer?.secondaryContents?.sectionListRenderer?.contents || []
            const items: any[] = []
            for (const section of fullTab) {
              const listShelf = section?.musicShelfRenderer || section?.musicPlaylistShelfRenderer
              if (listShelf) items.push(...(listShelf.contents || []))
            }
            if (items.length > 0) return items
          }

          const fullTab = fullData?.contents?.singleColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents || []
          const items: any[] = []
          for (const section of fullTab) {
            const grid = section?.gridRenderer || section?.musicGridRenderer
            if (grid) items.push(...(grid.items || []))
            const listShelf = section?.musicShelfRenderer || section?.musicPlaylistShelfRenderer
            if (listShelf) items.push(...(listShelf.contents || []))
          }
          if (items.length > 0) return items
        } catch (e) {
          console.error("Failed to fetch full shelf for", moreBtn.browseId, e)
        }
      }
      return shelf.contents || []
    }

    // --- Songs ---
    const songsShelf = findSectionByTitle(tab, 'Song') || findSectionByTitle(tab, 'Songs')
    const songItems: any[] = await processShelf(songsShelf)
    const songs = songItems
      .map((item: any) => {
        const r = item?.musicResponsiveListItemRenderer || item
        if (!r?.flexColumns) return null

        const videoId: string =
          r?.playlistItemData?.videoId ||
          r?.overlay?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer?.playNavigationEndpoint?.watchEndpoint?.videoId ||
          r?.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]?.navigationEndpoint?.watchEndpoint?.videoId ||
          ''

        const title: string =
          r?.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]?.text || ''

        const thumbs = parseThumbnails(r?.thumbnail)

        const col1Runs: any[] = r?.flexColumns?.[1]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs || []
        const albumRun = col1Runs.find((run: any) => run?.navigationEndpoint?.browseEndpoint?.browseId?.startsWith('MPREb_'))

        return {
          videoId,
          title,
          thumbnails: thumbs,
          album: albumRun ? { name: albumRun.text, id: albumRun.navigationEndpoint.browseEndpoint.browseId } : undefined,
        }
      })
      .filter(Boolean) as NonNullable<YTArtist['songs']['results']>

    // --- Albums + Singles ---
    const albumsShelf = findSectionByTitle(tab, 'Album') || findSectionByTitle(tab, 'Albums')
    const singlesShelf = findSectionByTitle(tab, 'Single') || findSectionByTitle(tab, 'Singles')
    const albumItems: any[] = [
      ...(await processShelf(albumsShelf)),
      ...(await processShelf(singlesShelf)),
    ]

    const albums = albumItems
      .map((item: any) => {
        const r = item?.musicTwoRowItemRenderer
        if (!r) return null
        const title: string = r?.title?.runs?.[0]?.text || ''
        const browseId: string = r?.navigationEndpoint?.browseEndpoint?.browseId || ''
        const year: string = r?.subtitle?.runs?.find((run: any) => /^\d{4}$/.test(run.text))?.text || ''
        const thumbs = parseThumbnails(r?.thumbnailRenderer)
        if (!title || !browseId) return null
        return { title, browseId, year, thumbnails: thumbs }
      })
      .filter((a): a is NonNullable<typeof a> => a !== null)

    return {
      name,
      description,
      thumbnails,
      songs: { browseId: null, results: songs },
      albums: { browseId: null, results: albums },
    }
  } catch (e) {
    console.error('parseArtistFromBrowse error:', e)
    return null
  }
}

function parsePlaylistFromBrowse(data: any): YTArtist | null {
  try {
    const header =
      data?.header?.musicDetailHeaderRenderer ||
      data?.header?.musicImmersiveHeaderRenderer ||
      data?.header?.musicEditablePlaylistDetailHeaderRenderer?.header?.musicDetailHeaderRenderer

    const name: string = header?.title?.runs?.[0]?.text || 'Unknown'
    const thumbnails = parseThumbnails(header?.thumbnail)
    const description: string =
      header?.description?.runs?.map((r: any) => r.text).join('') || ''

    const tab: any[] =
      data?.contents?.singleColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content
        ?.sectionListRenderer?.contents || []

    const tracks: YTArtist['songs']['results'] = []

    for (const section of tab) {
      const shelf = section?.musicShelfRenderer || section?.musicPlaylistShelfRenderer
      if (!shelf) continue
      for (const item of shelf.contents || []) {
        const r = item?.musicResponsiveListItemRenderer
        if (!r) continue
        const videoId: string =
          r?.playlistItemData?.videoId ||
          r?.overlay?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer
            ?.playNavigationEndpoint?.watchEndpoint?.videoId ||
          ''
        const title: string =
          r?.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]?.text || ''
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
    console.log('searchArtist: searching for', query)

    // Search with "Artists" filter
    const searchData = await ytPost('search', { 
      query,
      params: 'EgWKAQIgAWoKEAMQBBAJEAoQBQ%3D%3D' // YouTube Music "Artists" filter param
    })

    // Results can be in two different locations depending on the response
    const sections: any[] =
      searchData?.contents?.tabbedSearchResultsRenderer?.tabs?.[0]?.tabRenderer?.content
        ?.sectionListRenderer?.contents ||
      searchData?.contents?.sectionListRenderer?.contents ||
      []

    let browseId: string | null = null

    // Walk all sections, look for an artist browseId (UC...)
    for (const section of sections) {
      const items: any[] =
        section?.musicShelfRenderer?.contents ||
        section?.itemSectionRenderer?.contents ||
        []
      for (const item of items) {
        const r = item?.musicResponsiveListItemRenderer
        if (!r) continue
        const id: string =
          r?.navigationEndpoint?.browseEndpoint?.browseId || ''
        if (id.startsWith('UC')) {
          browseId = id
          break
        }
      }
      if (browseId) break
    }

    if (!browseId) {
      console.warn('searchArtist: no UC browseId found for query:', query)
      return null
    }

    console.log('searchArtist: found browseId', browseId)
    const artistData = await ytPost('browse', { browseId })
    return parseArtistFromBrowse(artistData)
  } catch (e) {
    console.error('searchArtist error:', e)
    return null
  }
}

export async function fetchYTMusicArtist(slug: string, name: string): Promise<YTArtist | null> {
  try {
    let id = YTMUSIC_MAPPING[slug] || name

    // If a full URL is provided, try to extract the ID
    const channelMatch = id.match(/channel\/(UC[\w-]+)/);
    if (channelMatch) {
      id = channelMatch[1];
    } else {
      const playlistMatch = id.match(/list=(PL[\w-]+|OL[\w-]+|VL[\w-]+)/);
      if (playlistMatch) {
        id = playlistMatch[1];
      } else {
        const handleMatch = id.match(/@([\w.-]+)/);
        if (handleMatch) {
          id = `@${handleMatch[1]}`;
        }
      }
    }

    const isChannel = id.startsWith('UC')
    const isPlaylist =
      id.startsWith('OL') || id.startsWith('PL') || id.startsWith('VL')

    if (isChannel) {
      console.log('fetchYTMusicArtist: browse channel', id)
      const data = await ytPost('browse', { browseId: id })
      return parseArtistFromBrowse(data)
    }

    if (isPlaylist) {
      // YouTube Music uses VL prefix for playlist browse
      const browseId = id.startsWith('VL') ? id : `VL${id}`
      console.log('fetchYTMusicArtist: browse playlist', browseId)
      const data = await ytPost('browse', { browseId })
      return parsePlaylistFromBrowse(data)
    }

    // Plain text search
    return await searchArtist(id)
  } catch (error) {
    console.error('fetchYTMusicArtist error:', error)
    return null
  }
}

export async function fetchYTMusicRelease(
  id: string,
  type: 'song' | 'album'
): Promise<any> {
  try {
    if (type === 'song') {
      const data = await ytPost('player', { videoId: id })
      const description: string =
        data?.microformat?.microformatDataRenderer?.description || ''
      return { description, raw: data }
    }

    // Album
    const data = await ytPost('browse', { browseId: id })
    const description: string =
      data?.header?.musicDetailHeaderRenderer?.description?.runs
        ?.map((r: any) => r.text)
        .join('') || ''

    const tab: any[] =
      data?.contents?.singleColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content
        ?.sectionListRenderer?.contents || 
      data?.contents?.twoColumnBrowseResultsRenderer?.secondaryContents?.sectionListRenderer?.contents || 
      []

    const tracks: any[] = []
    for (const section of tab) {
      const shelf = section?.musicShelfRenderer
      if (!shelf) continue
      for (const item of shelf.contents || []) {
        const r = item?.musicResponsiveListItemRenderer
        if (!r) continue
        const title: string =
          r?.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]?.text || ''
        const length: string =
          r?.fixedColumns?.[0]?.musicResponsiveListItemFixedColumnRenderer?.text?.runs?.[0]?.text || ''
        if (title) tracks.push({ title, length })
      }
    }

    return { description, tracks, raw: data }
  } catch (error) {
    console.error('fetchYTMusicRelease error:', error)
    return null
  }
}

export function isYTImageValid(url: string | undefined | null): boolean {
  if (!url) return false
  return url.startsWith('https://')
}
