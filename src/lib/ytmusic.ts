import { execFile } from 'child_process'
import path from 'path'
import { promisify } from 'util'

const execFileAsync = promisify(execFile)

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

// YT Music channel IDs mapping to ensure we get the right artist
const YTMUSIC_MAPPING: Record<string, string> = {
  'mochix': 'UC-82Jwif9buCcOndomd0FxA',
  'nevermore': 'OLAK5uy_nPgClQe-rOySQt2lEbR6B-uhTAeOediGE', // Playlist
  'rezzomcwizzard': 'UCfvYwI_kPeq3pUN6voPx8ZA', // Channel
  'kagi': 'OLAK5uy_mxU6U6Ppfm8qrkfCYSjAEsqWGwAUjZAO8', // Playlist
  'hanna': 'UCODdNGHCIvHpLB8M8VNJiDA', // H4N:N/A
}

/**
 * Check if a URL is a valid external image.
 */
export function isYTImageValid(url: string | undefined | null): boolean {
  if (!url) return false
  return url.startsWith('https://')
}

/**
 * Fetch artist data using the python ytmusicapi script.
 */
export async function fetchYTMusicArtist(slug: string, name: string): Promise<YTArtist | null> {
  try {
    const query = YTMUSIC_MAPPING[slug] || name
    
    // Absolute path to the python script
    const scriptPath = path.join(process.cwd(), 'src', 'lib', 'ytmusic.py')
    
    const { stdout } = await execFileAsync('python', [scriptPath, query])
    const parsed = JSON.parse(stdout.trim())
    
    if (parsed.error) {
      console.error('YTMusic Python Error:', parsed.error)
      return null
    }
    
    return parsed.data as YTArtist
  } catch (error) {
    console.error('Failed to fetch from YTMusic:', error)
    return null
  }
}

/**
 * Fetch detailed release data (song or album)
 */
export async function fetchYTMusicRelease(id: string, type: 'song' | 'album'): Promise<any> {
  try {
    const scriptPath = path.join(process.cwd(), 'src', 'lib', 'ytmusic.py')
    const flag = type === 'song' ? '--song' : '--album'
    
    const { stdout } = await execFileAsync('python', [scriptPath, flag, id])
    const parsed = JSON.parse(stdout.trim())
    
    if (parsed.error) {
      console.error('YTMusic Python Error (Release):', parsed.error)
      return null
    }
    
    return parsed.data
  } catch (error) {
    console.error('Failed to fetch release from YTMusic:', error)
    return null
  }
}
