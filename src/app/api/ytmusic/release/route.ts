import { NextResponse } from 'next/server'
import { fetchYTMusicRelease } from '@/lib/ytmusic'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  const type = searchParams.get('type') // 'song' or 'album'

  if (!id || (type !== 'song' && type !== 'album')) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 })
  }

  const data = await fetchYTMusicRelease(id, type)

  if (!data) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }

  return NextResponse.json(data)
}
