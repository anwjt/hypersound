import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ChevronLeft, Disc3, Play, ExternalLink, Calendar, Hash, Clock, Music2 } from 'lucide-react';
import { LABEL_ROSTER, getLabelSlug } from '@/lib/artists';
import { getCachedArtist, getCachedReleases } from '@/lib/fetchers';
import { fetchYTMusicArtist, fetchYTMusicRelease, isYTImageValid } from '@/lib/ytmusic';
import { generateAvatar } from '@/lib/utils';
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import ShareButtons from '@/components/ShareButtons/ShareButtons';
import {
  SITE_URL,
  SITE_NAME,
  OG_LOCALE_MAP,
  buildLanguageAlternates,
  getLocalizedNavSeo,
  isPublicImageUrl,
  safeJsonLdStringify,
  slugifyRelease,
} from '@/lib/seo';

export const revalidate = 300;

type PageProps = { params: Promise<{ lang: string; slug: string }> };

type CandidateRelease = {
  id: string;
  title: string;
  category: string;
  releaseDate: string | null;
  coverArt: string | null;
  url?: string | null;
  videoId?: string | null;
  browseId?: string | null;
  isrcCode?: string | null;
  duration?: string | null;
  description?: string | null;
};

type ManualReleaseRecord = {
  id?: string;
  title: string;
  category?: string;
  releaseDate?: string;
  coverUrl?: string;
  url?: string;
  isrcCode?: string;
  duration?: string;
};

type DbReleaseRecord = {
  id: string;
  title: string;
  category?: string;
  type?: string;
  releaseDate?: string;
  coverArt?: string;
  coverUrl?: string;
  videoId?: string;
  browseId?: string;
  isrcCode?: string;
  duration?: string;
  description?: string;
};

type YtTrackItem = {
  videoId?: string;
  browseId?: string;
  title: string;
  type?: string;
  year?: string | number;
  thumbnails?: Array<{ url: string }>;
};

async function resolveReleaseData(slug: string) {
  const parts = slug.split('--');
  const candidateArtistSlug = parts[0] || '';
  const candidateId = parts.length >= 3 ? parts[parts.length - 1] : parts[parts.length - 1];

  const cachedArtist = await getCachedArtist(candidateArtistSlug);
  const artistData = cachedArtist || LABEL_ROSTER.find((a) => a.slug === candidateArtistSlug) || null;
  if (!artistData) return null;

  const artistSlug = artistData.slug || candidateArtistSlug;
  const query = artistData.ytChannelId || artistData.name;
  const [dbReleases, ytArtist] = await Promise.all([
    getCachedReleases(artistData.name).catch(() => []),
    (artistData.ytChannelId
      ? fetchYTMusicArtist('_custom', query)
      : fetchYTMusicArtist(artistSlug, query)
    ).catch(() => null),
  ]);

  const candidates: CandidateRelease[] = [];

  if (Array.isArray(artistData.manualReleases)) {
    (artistData.manualReleases as ManualReleaseRecord[]).forEach((mr) => {
      candidates.push({
        id: mr.id || mr.title || 'manual-release',
        title: mr.title,
        category: mr.category || 'Single',
        releaseDate: mr.releaseDate || null,
        coverArt: mr.coverUrl || null,
        url: mr.url || null,
        isrcCode: mr.isrcCode || null,
        duration: mr.duration || null,
      });
    });
  }

  if (Array.isArray(dbReleases)) {
    (dbReleases as DbReleaseRecord[]).forEach((dr) => {
      candidates.push({
        id: dr.id,
        title: dr.title,
        category: dr.category || dr.type || 'Single',
        releaseDate: dr.releaseDate || null,
        coverArt: dr.coverArt || dr.coverUrl || null,
        videoId: dr.videoId || null,
        browseId: dr.browseId || null,
        isrcCode: dr.isrcCode || null,
        duration: dr.duration || null,
        description: dr.description || null,
      });
    });
  }

  if (ytArtist) {
    const songs = (ytArtist.songs?.results || []) as YtTrackItem[];
    const singles = ((ytArtist as { singles?: { results?: YtTrackItem[] } }).singles?.results || []);
    const albums = (ytArtist.albums?.results || []) as YtTrackItem[];
    [
      ...albums.map((a) => ({ ...a, _cat: 'Album' })),
      ...singles.map((s) => ({ ...s, _cat: 'Single' })),
      ...songs.map((s) => ({ ...s, _cat: 'Single' })),
    ].forEach((t) => {
      const id = t.videoId || t.browseId || t.title;
      candidates.push({
        id,
        title: t.title,
        category: t.type || t._cat,
        releaseDate: t.year && !Number.isNaN(Number(t.year)) ? `${t.year}-01-01` : null,
        coverArt: t.thumbnails?.length ? t.thumbnails[t.thumbnails.length - 1].url : null,
        videoId: t.videoId || null,
        browseId: t.browseId || null,
      });
    });
  }

  const matched =
    candidates.find((c) => slugifyRelease(artistSlug, c.title, c.id) === slug) ||
    candidates.find((c) => String(c.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) === candidateId) ||
    null;

  if (!matched) return null;

  let tracklist: { title: string; length?: string }[] = [];
  let description = matched.description || null;
  if (matched.browseId) {
    const info = await fetchYTMusicRelease(matched.browseId, 'album').catch(() => null);
    if (info?.tracks) tracklist = info.tracks;
    if (!description && info?.description) description = info.description;
  } else if (matched.videoId) {
    const info = await fetchYTMusicRelease(matched.videoId, 'song').catch(() => null);
    if (!description && info?.description) description = info.description;
  }

  const ytImage = ytArtist?.thumbnails?.length
    ? ytArtist.thumbnails[ytArtist.thumbnails.length - 1].url
    : null;
  const artistImage = artistData.image?.startsWith('https://')
    ? artistData.image
    : isYTImageValid(ytImage)
    ? ytImage!
    : generateAvatar(artistData.name);

  return {
    artist: {
      slug: artistSlug,
      name: artistData.name,
      label: artistData.label || SITE_NAME,
      style: artistData.style || 'Contemporary Music',
      image: artistImage,
      platformLinks: artistData.platformLinks || [],
      spotifyUrl: artistData.spotifyUrl || null,
      appleMusicUrl: artistData.appleMusicUrl || null,
    },
    release: matched,
    tracklist,
    description,
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  const resolved = await resolveReleaseData(slug);
  if (!resolved) {
    return { title: 'Release Not Found', robots: { index: false, follow: false } };
  }

  const { artist, release } = resolved;
  const title = `${release.title} — ${artist.name}`;
  const description = `Stream "${release.title}" (${release.category}) by ${artist.name} on ${artist.label} (${SITE_NAME}). Official links, credits, and tracklist.`;
  const ogImg = isPublicImageUrl(release.coverArt) ? release.coverArt : isPublicImageUrl(artist.image) ? artist.image : undefined;

  return {
    title,
    description,
    alternates: buildLanguageAlternates(`/releases/${slug}`, lang),
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: `${SITE_URL}/${lang}/releases/${slug}`,
      siteName: SITE_NAME,
      locale: OG_LOCALE_MAP[lang] || 'en_US',
      type: 'music.song',
      ...(ogImg ? { images: [{ url: ogImg, alt: title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(ogImg ? { images: [ogImg] } : {}),
    },
  };
}

export default async function ReleaseSmartLinkPage({ params }: PageProps) {
  const { lang, slug } = await params;
  const resolved = await resolveReleaseData(slug);
  if (!resolved) notFound();

  const { artist, release, tracklist, description } = resolved;
  const labelSlug = getLabelSlug(artist.label);
  const navSeo = getLocalizedNavSeo(lang);
  const canonicalUrl = `${SITE_URL}/${lang}/releases/${slug}`;

  const primaryStreamUrl =
    release.url ||
    (release.videoId
      ? `https://music.youtube.com/watch?v=${release.videoId}`
      : release.browseId
      ? `https://music.youtube.com/browse/${release.browseId}`
      : null);

  const parsedYear =
    release.releaseDate && !Number.isNaN(new Date(release.releaseDate).getTime())
      ? new Date(release.releaseDate).getFullYear()
      : null;

  const isAlbum = release.category === 'Album' || release.category === 'EP';

  const schemaData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': isAlbum ? 'MusicAlbum' : 'MusicRecording',
        '@id': `${canonicalUrl}#release`,
        name: release.title,
        url: canonicalUrl,
        ...(isPublicImageUrl(release.coverArt) ? { image: release.coverArt } : {}),
        ...(parsedYear ? { datePublished: `${parsedYear}-01-01` } : {}),
        ...(release.isrcCode ? { isrcCode: release.isrcCode } : {}),
        ...(release.duration ? { duration: release.duration } : {}),
        byArtist: {
          '@type': 'MusicGroup',
          '@id': `${SITE_URL}/${lang}/artists/${artist.slug}#artist`,
          name: artist.name,
          url: `${SITE_URL}/${lang}/artists/${artist.slug}`,
        },
        publisher: {
          '@type': 'Organization',
          name: artist.label,
          parentOrganization: { '@id': `${SITE_URL}/#organization` },
        },
        ...(isAlbum && tracklist.length > 0
          ? {
              numTracks: tracklist.length,
              track: tracklist.map((t, idx) => ({
                '@type': 'MusicRecording',
                position: idx + 1,
                name: t.title,
              })),
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: navSeo.home, item: `${SITE_URL}/${lang}` },
          { '@type': 'ListItem', position: 2, name: artist.name, item: `${SITE_URL}/${lang}/artists/${artist.slug}` },
          { '@type': 'ListItem', position: 3, name: release.title, item: canonicalUrl },
        ],
      },
    ],
  };

  const streamingButtons = [
    ...(primaryStreamUrl ? [{ name: 'YouTube Music', url: primaryStreamUrl }] : []),
    ...(artist.spotifyUrl ? [{ name: 'Spotify Profile', url: artist.spotifyUrl }] : []),
    ...(artist.appleMusicUrl ? [{ name: 'Apple Music Profile', url: artist.appleMusicUrl }] : []),
    ...(artist.platformLinks || [])
      .filter((l: { platform: string; url: string }) => l.url && /^https?:\/\//i.test(l.url))
      .slice(0, 4)
      .map((l: { platform: string; url: string }) => ({ name: l.platform, url: l.url })),
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#070707', color: '#f5f5f5', paddingBottom: '6rem' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(schemaData) }}
      />

      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 1.5rem',
          background: 'rgba(7, 7, 7, 0.88)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <Link
          href={`/${lang}/artists/${artist.slug}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontFamily: 'var(--font-space-mono, monospace)',
            fontSize: '0.72rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: '#a1a1aa',
          }}
        >
          <ChevronLeft size={16} />
          <span>{artist.name}</span>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <LanguageSwitcher />
        </div>
      </header>

      <main style={{ maxWidth: '880px', margin: '0 auto', padding: '3rem 1.5rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2.5rem',
            alignItems: 'start',
          }}
        >
          {/* Cover Artwork Card */}
          <div
            style={{
              position: 'relative',
              aspectRatio: '1 / 1',
              borderRadius: '16px',
              overflow: 'hidden',
              background: '#121212',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.65)',
            }}
          >
            {release.coverArt ? (
              <Image
                src={release.coverArt}
                alt={`${release.title} cover art`}
                fill
                priority
                style={{ objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#52525b' }}>
                <Disc3 size={72} />
              </div>
            )}
          </div>

          {/* Smart Link Actions & Metadata */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: 'var(--font-space-mono, monospace)',
                  fontSize: '0.65rem',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  background: 'rgba(0, 229, 255, 0.1)',
                  border: '1px solid rgba(0, 229, 255, 0.3)',
                  color: '#00e5ff',
                }}
              >
                {release.category}
              </span>
              <Link
                href={`/${lang}/labels/${labelSlug}`}
                style={{
                  fontFamily: 'var(--font-space-mono, monospace)',
                  fontSize: '0.65rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: '#a1a1aa',
                }}
              >
                {artist.label}
              </Link>
            </div>

            <div>
              <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                {release.title}
              </h1>
              <Link
                href={`/${lang}/artists/${artist.slug}`}
                style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '1.15rem', color: '#d4d4d8', fontWeight: 500 }}
              >
                {artist.name}
              </Link>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '0.8rem', color: '#a1a1aa', fontFamily: 'var(--font-space-mono, monospace)' }}>
              {parsedYear && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Calendar size={14} /> {parsedYear}
                </span>
              )}
              {release.isrcCode && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Hash size={14} /> ISRC: {release.isrcCode}
                </span>
              )}
              {release.duration && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Clock size={14} /> {release.duration}
                </span>
              )}
            </div>

            {/* Listen / Streaming Platforms */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '0.68rem', fontFamily: 'var(--font-space-mono, monospace)', letterSpacing: '0.16em', color: '#71717a', textTransform: 'uppercase' }}>
                OFFICIAL STREAMING LINKS
              </span>
              {streamingButtons.map((btn, i) => (
                <a
                  key={`${btn.name}-${i}`}
                  href={btn.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem 1.15rem',
                    borderRadius: '10px',
                    background: i === 0 ? '#ffffff' : 'rgba(255, 255, 255, 0.04)',
                    color: i === 0 ? '#080808' : '#f5f5f5',
                    border: i === 0 ? '1px solid #ffffff' : '1px solid rgba(255, 255, 255, 0.1)',
                    fontWeight: 600,
                    fontSize: '0.92rem',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                    {i === 0 ? <Play size={16} fill="currentColor" /> : <Music2 size={16} />}
                    {btn.name}
                  </span>
                  <ExternalLink size={15} />
                </a>
              ))}
            </div>

            <ShareButtons title={`${release.title} — ${artist.name}`} />
          </div>
        </div>

        {/* Description & Tracklist */}
        {(description || tracklist.length > 0) && (
          <section
            style={{
              marginTop: '3rem',
              padding: '2rem',
              borderRadius: '14px',
              background: '#0e0e0e',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            {description && (
              <div style={{ marginBottom: tracklist.length > 0 ? '2rem' : 0 }}>
                <h2 style={{ fontSize: '0.8rem', fontFamily: 'var(--font-space-mono, monospace)', letterSpacing: '0.16em', color: '#71717a', marginBottom: '0.75rem' }}>
                  RELEASE NOTES & CREDITS
                </h2>
                <p style={{ color: '#d4d4d8', lineHeight: 1.75, fontSize: '0.95rem' }}>{description}</p>
              </div>
            )}

            {tracklist.length > 0 && (
              <div>
                <h2 style={{ fontSize: '0.8rem', fontFamily: 'var(--font-space-mono, monospace)', letterSpacing: '0.16em', color: '#71717a', marginBottom: '1rem' }}>
                  TRACKLIST ({tracklist.length})
                </h2>
                <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {tracklist.map((t, idx) => (
                    <li
                      key={`${t.title}-${idx}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '8px',
                        background: 'rgba(255, 255, 255, 0.025)',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontFamily: 'var(--font-space-mono, monospace)', fontSize: '0.75rem', color: '#71717a' }}>
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span style={{ fontWeight: 500 }}>{t.title}</span>
                      </span>
                      {t.length && (
                        <span style={{ fontFamily: 'var(--font-space-mono, monospace)', fontSize: '0.75rem', color: '#a1a1aa' }}>
                          {t.length}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem', fontSize: '0.8rem', color: '#71717a' }}>
              <span>℗ © {parsedYear || 2026} {artist.label} · {SITE_NAME}</span>
              <Link href={`/${lang}/sync`} style={{ color: '#00e5ff' }}>
                License this master for Film / Game / Brand →
              </Link>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
