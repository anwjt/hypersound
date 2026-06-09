import { notFound } from 'next/navigation'
import { doc, getDoc, collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { getCachedArtist, getCachedReleases } from '@/lib/fetchers'
import type { Metadata } from 'next'

import MochixPage from '@/components/artists/MochixPage/MochixPage'
import NevermorePage from '@/components/artists/NevermorePage/NevermorePage'
import RezzoMcWizzartPage from '@/components/artists/RezzoMcWizzartPage/RezzoMcWizzartPage'
import MeanPage from '@/components/artists/MeanPage/MeanPage'
import UnseenPage from '@/components/artists/UnseenPage/UnseenPage'
import KagiPage from '@/components/artists/KagiPage/KagiPage'
import YeqinghePage from '@/components/artists/YeqinghePage/YeqinghePage'
import HannaPage from '@/components/artists/HannaPage/HannaPage'
import DefaultArtistPage from '@/components/artists/DefaultArtistPage/DefaultArtistPage'
import { LABEL_ROSTER } from '@/lib/artists'
import { generateAvatar } from '@/lib/utils'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import { getDictionary } from '@/dictionaries/getDictionary'
import type { Locale } from '@/i18n'
import { MusicGroup, FAQPage, WithContext } from 'schema-dts'

export const revalidate = 0 // Disable cache for artist pages to ensure fresh data

type PageProps = { params: Promise<{ slug: string, lang: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, lang } = await params
  const rosterData = LABEL_ROSTER.find(a => a.slug === slug)
  let name = rosterData?.name ?? slug
  let label = rosterData?.label ?? 'HYPE MUSIC'

  let bioSnippet = '';

  try {
    const data = await getCachedArtist(slug);
    if (data) {
      name = data.name || name
      label = data.label || label
      const translatedBio = data.translations?.[lang]?.bio || data.translations?.['en']?.bio || data.bio;
      if (translatedBio) {
        // Strip HTML tags and limit length for SEO description
        bioSnippet = translatedBio.replace(/<[^>]*>?/gm, '').substring(0, 155).trim() + '...';
      }
    }
  } catch { /* ignore */ }

  const seoDescription = bioSnippet || `Discover ${name} from ${label} on HypeSound. Listen to their latest releases.`;

  return {
    title: `${name} — ${label}`,
    description: seoDescription,
    openGraph: {
      title: `${name} — ${label}`,
      description: `Listen to ${name} on HypeSound.`,
      images: [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} — ${label}`,
      description: `Listen to ${name} on HypeSound.`,
    },
    alternates: {
      languages: {
        'en': `/en/artists/${slug}`,
        'th': `/th/artists/${slug}`,
        'zh': `/zh/artists/${slug}`,
        'ko': `/ko/artists/${slug}`
      }
    }
  }
}

export async function generateStaticParams() {
  try {
    const snapshot = await getDocs(collection(db, 'artists'))
    const slugs = snapshot.docs.map(doc => ({ slug: doc.id }))
    LABEL_ROSTER.forEach(a => {
      if (!slugs.find(s => s.slug === a.slug)) slugs.push({ slug: a.slug })
    })
    return slugs
  } catch {
    return LABEL_ROSTER.map(a => ({ slug: a.slug }))
  }
}

export default async function ArtistPage({ params }: PageProps) {
  const { slug, lang } = await params
  const dict = await getDictionary(lang as Locale)

  let artistData: any = null
  let releases: any[] = []

  // Try DB first
  try {
    const data = await getCachedArtist(slug)
    if (data) {
      artistData = { slug, ...data }
    }
  } catch { /* DB not ready, use roster */ }

  // Use roster data
  if (!artistData) {
    const rosterData = LABEL_ROSTER.find(a => a.slug === slug)
    if (!rosterData) notFound()
    artistData = rosterData
  }

  // Fetch YT Music profile & tracks
  const { fetchYTMusicArtist, isYTImageValid } = await import('@/lib/ytmusic')
  
  // Use ytChannelId if available, otherwise fallback to name
  const query = artistData.ytChannelId || artistData.name;
  
  // Special handling for the second parameter: if we pass ytChannelId as query, 
  // we pass '_custom' as slug so `ytmusic.ts` uses the query directly
  const ytArtist = artistData.ytChannelId 
    ? await fetchYTMusicArtist('_custom', query)
    : await fetchYTMusicArtist(slug, query);
    
  const ytImage = ytArtist?.thumbnails?.length 
    ? ytArtist.thumbnails[ytArtist.thumbnails.length - 1].url 
    : null

  const artist = {
    id: artistData.id || slug,
    slug: artistData.slug || slug,
    name: artistData.name,
    fullName: artistData.fullName,
    label: artistData.label,
    description: artistData.description,
    // Prefer DB bio, then YT bio
    bio: artistData.bio || ytArtist?.description || null, 
    bioDict: artistData.bioDict,
    // Prefer DB image, then YT image, then auto-generated avatar
    image: artistData.image?.startsWith('https://') 
      ? artistData.image 
      : (isYTImageValid(ytImage) ? ytImage! : generateAvatar(artistData.name)),
    style: artistData.style,
    platformLinks: artistData.platformLinks || [],
    translations: artistData.translations
  }

  // If no releases from DB/roster, fetch from YT Music
  if (releases.length === 0 && ytArtist) {
    const songs = ytArtist.songs?.results || []
    const singles = (ytArtist as any).singles?.results || []
    const albums = ytArtist.albums?.results || []
    const { fetchYTMusicRelease } = await import('@/lib/ytmusic')

    // Enrich albums with track count
    const enrichedAlbums = await Promise.all(
      albums.map(async (album: any) => {
        if (!album.browseId) return { ...album, _category: 'Album' };
        try {
          const releaseInfo = await fetchYTMusicRelease(album.browseId, 'album');
          const count = releaseInfo?.tracks?.length || 0;
          let enrichedCategory = 'Album';
          if (count === 1) enrichedCategory = 'Single';
          else if (count > 1 && count <= 6) enrichedCategory = 'EP';
          return { ...album, _category: enrichedCategory, type: enrichedCategory };
        } catch (e) {
          return { ...album, _category: 'Album' };
        }
      })
    );

    const combined = [
      ...songs.map((s: any) => ({ ...s, _category: 'Song' })),
      ...singles.map((s: any) => ({ ...s, _category: 'Single' })),
      ...enrichedAlbums
    ]
    
    releases = combined.map((track: any) => ({
      id: track.videoId || track.browseId || track.title,
      title: track.title,
      type: track._category === 'Song' ? (track.album?.name || 'Single') : track.type || track._category,
      category: track._category, // 'Song', 'Single', 'Album'
      releaseDate: track.year ? new Date(`${track.year}-01-01`) : null,
      coverArt: track.thumbnails?.length ? track.thumbnails[track.thumbnails.length - 1].url : null,
      videoId: track.videoId || null,
      playlistId: track.playlistId || null,
      browseId: track.browseId || null,
    }))

    // Deduplicate by title (prefer Albums/Singles over Songs)
    const priorityCategories = ['Album', 'Single', 'EP'];
    releases.sort((a, b) => {
      const aPriority = priorityCategories.includes(a.category) ? 1 : 0;
      const bPriority = priorityCategories.includes(b.category) ? 1 : 0;
      return bPriority - aPriority;
    });
    const seenTitles = new Set();
    const deduped = [];
    for (const r of releases) {
      const normalizedTitle = r.title.toLowerCase().trim();
      if (!seenTitles.has(normalizedTitle)) {
        seenTitles.add(normalizedTitle);
        deduped.push(r);
      }
    }
    releases = deduped;

    // Filter out hidden releases
    if (artistData.hiddenReleases && Array.isArray(artistData.hiddenReleases)) {
      releases = releases.filter(r => !artistData.hiddenReleases.includes(r.id))
    }
  }

  // Merge manual releases (if any) at the top and deduplicate
  if (artistData.manualReleases && Array.isArray(artistData.manualReleases)) {
    const manualFormatted = artistData.manualReleases.map((mr: any) => ({
      id: mr.id || Math.random().toString(36),
      title: mr.title,
      type: mr.category,
      category: mr.category,
      releaseDate: mr.releaseDate ? new Date(mr.releaseDate) : null,
      coverArt: mr.coverUrl || null,
      url: mr.url || null, // Will need to handle `url` in ReleaseCard
    }))
    
    const manualIds = new Set(manualFormatted.map((m: any) => m.id));
    releases = [...manualFormatted, ...releases.filter(r => !manualIds.has(r.id))];
  }

  const sameAsLinks = artist.platformLinks?.map((l: any) => l.url).filter(Boolean) || [];
  const genreArray = artist.style ? artist.style.split(',').map((s: string) => s.trim()) : [];

  // Generate JSON-LD for Artist
  const jsonLd: WithContext<MusicGroup> = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: artist.name,
    description: artist.bio || artist.description,
    image: artist.image,
    url: `https://hypersound.space/artists/${artist.slug}`,
    genre: genreArray,
    sameAs: sameAsLinks,
    dateModified: artistData.updatedAt || new Date().toISOString(),
    memberOf: {
      '@type': 'Organization',
      name: artist.label
    },
    album: releases.filter(r => r.category === 'Album').map(a => ({
      '@type': 'MusicAlbum',
      name: a.title,
      image: a.coverArt,
      datePublished: a.releaseDate ? a.releaseDate.toISOString().split('T')[0] : undefined
    }))
  }

  // Generate FAQ JSON-LD
  const cleanBio = artist.bio ? artist.bio.replace(/<[^>]*>?/gm, '').substring(0, 200) + '...' : `A talented artist under ${artist.label}.`;
  const faqJsonLd: WithContext<FAQPage> = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Who is ${artist.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: cleanBio
        }
      },
      {
        '@type': 'Question',
        name: `What genre of music does ${artist.name} make?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: artist.style ? `${artist.name} produces ${artist.style} music.` : `${artist.name} produces various styles of modern music.`
        }
      },
      {
        '@type': 'Question',
        name: `What label is ${artist.name} signed to?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${artist.name} is part of ${artist.label || 'Hypersound Music'}.`
        }
      }
    ]
  };

  // Route to the correct page component
  let ContentComponent;
  switch (slug) {
    case 'mochix':
      ContentComponent = <MochixPage artist={artist} releases={releases} dict={dict} />; break;
    case 'nevermore':
      ContentComponent = <NevermorePage artist={artist} releases={releases} dict={dict} />; break;
    case 'rezzomcwizzart':
      ContentComponent = <RezzoMcWizzartPage artist={artist} releases={releases} dict={dict} />; break;
    case 'mean':
      ContentComponent = <MeanPage artist={artist} releases={releases} dict={dict} />; break;
    case 'unseen':
      ContentComponent = <UnseenPage artist={artist} releases={releases} dict={dict} />; break;
    case 'kagi':
      ContentComponent = <KagiPage artist={artist} releases={releases} dict={dict} />; break;
    case 'yeqinghe':
      ContentComponent = <YeqinghePage artist={artist} releases={releases} dict={dict} />; break;
    case 'hanna':
      ContentComponent = <HannaPage artist={artist} releases={releases} dict={dict} />; break;
    default:
      ContentComponent = <DefaultArtistPage artist={artist} releases={releases} dict={dict} />; break;
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {ContentComponent}
    </>
  )
}
