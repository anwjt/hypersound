import { notFound } from 'next/navigation'
import { getCachedArtist, getCachedAllArtists, getCachedReleases } from '@/lib/fetchers'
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
import { LABEL_ROSTER, getLabelSlug } from '@/lib/artists'
import { generateAvatar } from '@/lib/utils'
import { getDictionary } from '@/dictionaries/getDictionary'
import type { Locale } from '@/i18n'
import {
  SITE_URL,
  SITE_NAME,
  OG_LOCALE_MAP,
  buildLanguageAlternates,
  getLocalizedNavSeo,
  isPublicImageUrl,
  safeJsonLdStringify,
  slugifyRelease,
} from '@/lib/seo'
import { MusicGroup, FAQPage, WithContext } from 'schema-dts'

export const revalidate = 300 // ISR: Cache artist pages for 5 minutes, auto-revalidate in background

type PageProps = { params: Promise<{ slug: string, lang: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, lang } = await params
  const rosterData = LABEL_ROSTER.find(a => a.slug === slug)
  let name = rosterData?.name ?? slug
  let label = rosterData?.label ?? SITE_NAME
  let style = rosterData?.style ?? 'Independent Music'
  let image: string | null = rosterData?.image ?? null

  let bioSnippet = '';

  try {
    const data = await getCachedArtist(slug);
    if (data) {
      name = data.name || name
      label = data.label || label
      style = data.style || style
      image = data.image || image
      const translatedBio = data.translations?.[lang]?.bio || data.translations?.['en']?.bio || data.bio;
      if (translatedBio) {
        // Strip HTML tags and limit length for SEO description
        bioSnippet = translatedBio.replace(/<[^>]*>?/gm, '').substring(0, 155).trim() + '...';
      }
    }
  } catch { /* ignore */ }

  const fallbackDescriptions: Record<string, string> = {
    en: `Explore ${name} (${style}) under ${label} on ${SITE_NAME}. Stream official discography, singles, albums, and platform links.`,
    th: `สำรวจผลงานเพลงของ ${name} (${style}) ภายใต้ค่าย ${label} ในเครือ ${SITE_NAME} ฟังซิงเกิล อัลบั้ม และลิงก์สตรีมมิงอย่างเป็นทางการ`,
    zh: `探索 ${SITE_NAME} 旗下厂牌 ${label} 艺人 ${name}（${style}）的官方音乐作品、专辑与流媒体链接。`,
    ko: `${SITE_NAME} 산하 ${label} 소속 아티스트 ${name}(${style})의 공식 디스코그래피, 싱글 및 스트리밍 링크를 만나보세요.`,
  };

  const seoDescription = bioSnippet || fallbackDescriptions[lang] || fallbackDescriptions.en;
  const ogImages = isPublicImageUrl(image)
    ? [{ url: image, alt: `${name} — ${label}` }]
    : undefined;

  return {
    title: `${name} — ${label}`,
    description: seoDescription,
    openGraph: {
      title: `${name} — ${label} | ${SITE_NAME}`,
      description: seoDescription,
      url: `${SITE_URL}/${lang}/artists/${slug}`,
      siteName: SITE_NAME,
      locale: OG_LOCALE_MAP[lang] || 'en_US',
      type: 'profile',
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} — ${label}`,
      description: seoDescription,
      ...(isPublicImageUrl(image) ? { images: [image] } : {}),
    },
    alternates: buildLanguageAlternates(`/artists/${slug}`, lang),
  }
}

export async function generateStaticParams() {
  try {
    const dbArtists = await getCachedAllArtists()
    const slugs = dbArtists.map((a: any) => ({ slug: a.slug }))
    LABEL_ROSTER.forEach(a => {
      if (!slugs.find((s: any) => s.slug === a.slug)) slugs.push({ slug: a.slug })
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
      artistData = { ...data, slug }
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
    : null;

  const translatedBio = artistData.translations?.[lang]?.bio
    || (lang === 'en' ? (artistData.bio || artistData.translations?.['en']?.bio) : null)
    || artistData.translations?.['en']?.bio
    || artistData.bio
    || ytArtist?.description
    || null;

  const artist = {
    id: artistData.id || slug,
    slug: artistData.slug || slug,
    name: artistData.name,
    fullName: artistData.fullName,
    label: artistData.label,
    description: artistData.description,
    // Prefer DB bio, then YT bio
    bio: translatedBio, 
    bioDict: artistData.bioDict,
    // Prefer DB image, then YT image, then auto-generated avatar
    image: artistData.image?.startsWith('https://') 
      ? artistData.image 
      : (isYTImageValid(ytImage) ? ytImage! : generateAvatar(artistData.name)),
    style: artistData.style,
    platformLinks: artistData.platformLinks || [],
    translations: artistData.translations,
    spotifyUrl: artistData.spotifyUrl || null,
    appleMusicUrl: artistData.appleMusicUrl || null,
    wikidataUrl: artistData.wikidataUrl || null,
    musicBrainzId: artistData.musicBrainzId || null,
    bookingEmail: artistData.bookingEmail || null,
    epkBioShort: artistData.epkBioShort || null,
    pressPhotos: Array.isArray(artistData.pressPhotos) ? artistData.pressPhotos : [],
  }

  // Merge DB releases collection if populated
  try {
    const dbReleases = await getCachedReleases(artistData.name)
    if (Array.isArray(dbReleases) && dbReleases.length > 0) {
      releases = dbReleases.map((dr: any) => ({
        id: dr.id,
        title: dr.title,
        type: dr.type || dr.category || 'Single',
        category: dr.category || dr.type || 'Single',
        description: dr.description || null,
        releaseDate: dr.releaseDate ? new Date(dr.releaseDate) : null,
        coverArt: dr.coverArt || dr.coverUrl || null,
        videoId: dr.videoId || null,
        playlistId: dr.playlistId || null,
        browseId: dr.browseId || null,
        isrcCode: dr.isrcCode || null,
        duration: dr.duration || null,
      }))
    }
  } catch { /* ignore */ }

  // Enrich with YT Music releases when DB releases are absent
  if (releases.length === 0 && ytArtist) {
    const songs = ytArtist.songs?.results || []
    const singles = (ytArtist as any).singles?.results || []
    const albums = ytArtist.albums?.results || []
    const { fetchYTMusicRelease } = await import('@/lib/ytmusic')

    // Enrich first 8 albums with track count (protect Workers subrequest limits) while preserving the rest
    const enrichedHeadAlbums = await Promise.all(
      albums.slice(0, 8).map(async (album: any) => {
        if (!album.browseId) return { ...album, _category: 'Album' };
        try {
          const releaseInfo = await fetchYTMusicRelease(album.browseId, 'album');
          const count = releaseInfo?.tracks?.length || 0;
          let enrichedCategory = 'Album';
          if (count === 1) enrichedCategory = 'Single';
          else if (count >= 2 && count <= 6) enrichedCategory = 'EP';
          return { ...album, trackCount: count, enrichedCategory };
        } catch {
          return { ...album, _category: 'Album' };
        }
      })
    );
    const enrichedAlbums = [
      ...enrichedHeadAlbums,
      ...albums.slice(8).map((album: any) => ({ ...album, _category: 'Album' })),
    ];

    const combined = [
      ...songs.slice(0, 12).map((s: any) => ({ ...s, _category: 'Song' })),
      ...singles.slice(0, 12).map((s: any) => ({ ...s, _category: 'Single' })),
      ...enrichedAlbums
    ]

    let formattedReleases = combined.map((track: any) => ({
      id: track.videoId || track.browseId || track.title,
      title: track.title,
      type: track.enrichedCategory || track.type || track._category,
      category: track.enrichedCategory || track._category,
      description: null,
      releaseDate: track.year && !Number.isNaN(Number(track.year)) ? new Date(Number(track.year), 0, 1) : null,
      coverArt: track.thumbnails?.length ? track.thumbnails[track.thumbnails.length - 1].url : null,
      videoId: track.videoId || null,
      playlistId: null,
      browseId: track.browseId || null,
    }))

    // Deduplicate by title (prefer Albums/Singles over Songs)
    const priorityCategories = ['Album', 'Single', 'EP'];
    formattedReleases.sort((a, b) => {
      const aPriority = priorityCategories.includes(a.category) ? 1 : 0;
      const bPriority = priorityCategories.includes(b.category) ? 1 : 0;
      return bPriority - aPriority;
    });
    const seenTitles = new Set();
    const deduped = [];
    for (const r of formattedReleases) {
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

  const toValidDate = (val: unknown): Date | null => {
    if (!val) return null;
    if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val;
    if (typeof (val as any)?.toDate === 'function') {
      const d = (val as any).toDate();
      return d instanceof Date && !Number.isNaN(d.getTime()) ? d : null;
    }
    const d = new Date(String(val));
    return Number.isNaN(d.getTime()) ? null : d;
  };

  // Merge manual releases (if any) at the top and deduplicate
  if (artistData.manualReleases && Array.isArray(artistData.manualReleases)) {
    const manualFormatted = artistData.manualReleases.map((mr: any) => ({
      id: mr.id || mr.title || 'manual-release',
      title: mr.title,
      type: mr.category,
      category: mr.category,
      releaseDate: toValidDate(mr.releaseDate),
      coverArt: mr.coverUrl || null,
      url: mr.url || null,
      isrcCode: mr.isrcCode || null,
      duration: mr.duration || null,
    }))
    
    const manualIds = new Set(manualFormatted.map((m: any) => m.id));
    releases = [...manualFormatted, ...releases.filter(r => !manualIds.has(r.id))];
  }

  // Attach artistSlug + releaseSlug for Smart Link routing (/releases/[slug])
  releases = releases.map((r) => ({
    ...r,
    artistSlug: artist.slug,
    releaseSlug: slugifyRelease(artist.slug, r.title, r.id),
  }));

  const rawSameAs = [
    ...(artist.platformLinks?.map((l: any) => l.url) || []),
    artist.spotifyUrl,
    artist.appleMusicUrl,
    artist.wikidataUrl,
    artist.musicBrainzId
      ? artist.musicBrainzId.startsWith('http')
        ? artist.musicBrainzId
        : `https://musicbrainz.org/artist/${artist.musicBrainzId}`
      : null,
  ];
  const sameAsLinks = Array.from(new Set(rawSameAs.filter((u: any) => isPublicImageUrl(u))));
  const genreArray = artist.style ? artist.style.split(',').map((s: string) => s.trim()).filter(Boolean) : [];
  const labelSlug = getLabelSlug(artist.label);
  const canonicalUrl = `${SITE_URL}/${lang}/artists/${artist.slug}`;
  const publicArtistImage = isPublicImageUrl(artist.image) ? artist.image : undefined;
  const navSeo = getLocalizedNavSeo(lang);

  const toIsoDate = (val: unknown): string | undefined => {
    const d = toValidDate(val);
    return d ? d.toISOString().split('T')[0] : undefined;
  };

  // Generate Authoritative MusicGroup JSON-LD
  const jsonLd: WithContext<MusicGroup> = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    '@id': `${canonicalUrl}#artist`,
    name: artist.name,
    description: (artist.bio || artist.description || '').replace(/<[^>]*>?/gm, '').trim(),
    ...(publicArtistImage ? { image: publicArtistImage } : {}),
    url: canonicalUrl,
    genre: genreArray,
    ...(sameAsLinks.length > 0 ? { sameAs: sameAsLinks } : {}),
    memberOf: {
      '@type': 'Organization',
      name: artist.label,
      url: `${SITE_URL}/${lang}/labels/${labelSlug}`,
      parentOrganization: {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
      },
    },
    album: releases
      .filter(r => r.category === 'Album' || r.category === 'EP')
      .slice(0, 12)
      .map(a => ({
        '@type': 'MusicAlbum',
        name: a.title,
        ...(isPublicImageUrl(a.coverArt) ? { image: a.coverArt } : {}),
        ...(toIsoDate(a.releaseDate) ? { datePublished: toIsoDate(a.releaseDate) } : {}),
      })),
    track: releases
      .filter(r => r.category === 'Single' || r.category === 'Song')
      .slice(0, 12)
      .map(t => ({
        '@type': 'MusicRecording',
        name: t.title,
        byArtist: {
          '@type': 'MusicGroup',
          name: artist.name,
        },
        ...(t.url ? { url: t.url } : t.videoId ? { url: `https://music.youtube.com/watch?v=${t.videoId}` } : {}),
        ...(t.isrcCode ? { isrcCode: t.isrcCode } : {}),
        ...(t.duration ? { duration: t.duration } : {}),
        ...(toIsoDate(t.releaseDate) ? { datePublished: toIsoDate(t.releaseDate) } : {}),
      })),
  }

  // BreadcrumbList JSON-LD
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: navSeo.home,
        item: `${SITE_URL}/${lang}`
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: navSeo.artists,
        item: `${SITE_URL}/${lang}/artists`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: artist.name,
        item: canonicalUrl
      }
    ]
  };

  // Generate localized FAQ JSON-LD
  const cleanBio = (artist.bio || artist.description || '')
    .replace(/<[^>]*>?/gm, '')
    .substring(0, 240)
    .trim() || `${artist.name} is an official recording artist under ${artist.label} (${SITE_NAME}).`;
  const faqTemplates: Record<string, { q1: string; q2: string; a2: string; q3: string; a3: string }> = {
    th: {
      q1: `${artist.name} คือใคร?`,
      q2: `${artist.name} ทำเพลงแนวไหน?`,
      a2: artist.style ? `${artist.name} สร้างสรรค์ผลงานเพลงแนว ${artist.style}` : `${artist.name} สร้างสรรค์ผลงานเพลงร่วมสมัยอิสระ`,
      q3: `${artist.name} อยู่ภายใต้สังกัดค่ายเพลงใด?`,
      a3: `${artist.name} เป็นศิลปินอย่างเป็นทางการภายใต้ค่าย ${artist.label || SITE_NAME} ในเครือ ${SITE_NAME}`,
    },
    zh: {
      q1: `${artist.name} 是谁？`,
      q2: `${artist.name} 创作什么风格的音乐？`,
      a2: artist.style ? `${artist.name} 主要创作 ${artist.style} 风格的音乐作品。` : `${artist.name} 创作当代独立音乐。`,
      q3: `${artist.name} 隶属于哪个唱片厂牌？`,
      a3: `${artist.name} 是 ${SITE_NAME} 旗下厂牌 ${artist.label || SITE_NAME} 的官方签约艺人。`,
    },
    ko: {
      q1: `${artist.name}는 어떤 아티스트인가요?`,
      q2: `${artist.name}의 음악 장르는 무엇인가요?`,
      a2: artist.style ? `${artist.name}는 ${artist.style} 장르의 음악을 선보이고 있습니다.` : `${artist.name}는 컨템포러리 인디펜던트 음악을 제작합니다.`,
      q3: `${artist.name}의 소속 레이블은 어디인가요?`,
      a3: `${artist.name}는 ${SITE_NAME} 산하 레이블 ${artist.label || SITE_NAME} 소속 공식 아티스트입니다.`,
    },
    en: {
      q1: `Who is ${artist.name}?`,
      q2: `What genre of music does ${artist.name} make?`,
      a2: artist.style ? `${artist.name} produces ${artist.style} music.` : `${artist.name} produces contemporary independent music.`,
      q3: `What record label is ${artist.name} signed to?`,
      a3: `${artist.name} is an official artist under ${artist.label || SITE_NAME}, part of the Hypersound Music collective.`,
    },
  };
  const faqT = faqTemplates[lang] || faqTemplates.en;

  const faqJsonLd: WithContext<FAQPage> = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: faqT.q1,
        acceptedAnswer: {
          '@type': 'Answer',
          text: cleanBio
        }
      },
      {
        '@type': 'Question',
        name: faqT.q2,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faqT.a2
        }
      },
      {
        '@type': 'Question',
        name: faqT.q3,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faqT.a3
        }
      }
    ]
  };

  // Route to the correct page component with lang prop
  let ContentComponent;
  switch (slug) {
    case 'mochix':
      ContentComponent = <MochixPage artist={artist} releases={releases} dict={dict} lang={lang} />; break;
    case 'nevermore':
      ContentComponent = <NevermorePage artist={artist} releases={releases} dict={dict} lang={lang} />; break;
    case 'rezzomcwizzart':
      ContentComponent = <RezzoMcWizzartPage artist={artist} releases={releases} dict={dict} lang={lang} />; break;
    case 'mean':
      ContentComponent = <MeanPage artist={artist} releases={releases} dict={dict} lang={lang} />; break;
    case 'unseen':
      ContentComponent = <UnseenPage artist={artist} releases={releases} dict={dict} lang={lang} />; break;
    case 'kagi':
      ContentComponent = <KagiPage artist={artist} releases={releases} dict={dict} lang={lang} />; break;
    case 'yeqinghe':
      ContentComponent = <YeqinghePage artist={artist} releases={releases} dict={dict} lang={lang} />; break;
    case 'hanna':
      ContentComponent = <HannaPage artist={artist} releases={releases} dict={dict} lang={lang} />; break;
    default:
      ContentComponent = <DefaultArtistPage artist={artist} releases={releases} dict={dict} lang={lang} />; break;
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(faqJsonLd) }}
      />
      {ContentComponent}
    </>
  )
}
