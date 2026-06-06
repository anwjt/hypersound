import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const artists = await prisma.artist.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        releases: {
          orderBy: { releaseDate: 'desc' },
          take: 3,
        },
      },
    })
    return NextResponse.json({ artists })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch artists' },
      { status: 500 }
    )
  }
}
