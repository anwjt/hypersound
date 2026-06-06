/**
 * ytmusic.ts
 * Re-exports from ytmusic-api.ts (pure TypeScript, no Python required).
 * All existing imports of '@/lib/ytmusic' continue to work without changes.
 */
export { fetchYTMusicArtist, fetchYTMusicRelease, isYTImageValid } from './ytmusic-api'
export type { YTArtist } from './ytmusic-api'
