'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Play, Disc3, X, ExternalLink, Share2 } from 'lucide-react'
import { useDarkestColor } from './useDarkestColor'
import styles from './ReleaseCard.module.css'

export interface ReleaseItem {
  id: string
  title: string
  type: string
  category?: string
  releaseDate?: Date | string | null
  coverArt?: string | null
  videoId?: string | null
  playlistId?: string | null
  browseId?: string | null
  description?: string | null
  url?: string | null
  releaseSlug?: string
  isrcCode?: string | null
  duration?: string | null
}

function formatReleaseYear(releaseDate?: Date | string | null): number | null {
  if (!releaseDate) return null
  const parsed = releaseDate instanceof Date ? releaseDate : new Date(releaseDate)
  return Number.isNaN(parsed.getTime()) ? null : parsed.getFullYear()
}

export default function ReleaseCard({
  release,
  useImageColorForTitle = false,
}: {
  release: ReleaseItem
  useImageColorForTitle?: boolean
}) {
  const params = useParams()
  const lang = (params?.lang as string) || 'en'
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [desc, setDesc] = useState<string | null>(release.description || null)
  const [tracks, setTracks] = useState<{ title: string; length: string }[] | null>(null)
  const [isLoadingDesc, setIsLoadingDesc] = useState(false)

  const darkestColor = useDarkestColor(useImageColorForTitle ? release.coverArt : null)
  const releaseYear = formatReleaseYear(release.releaseDate)
  const displayCategory = (release.category === 'Song' ? 'Single' : release.category) || release.type

  useEffect(() => {
    setMounted(true)
  }, [])

  let href = '#'
  if (release.url) {
    href = release.url
  } else if (release.videoId) {
    href = `https://music.youtube.com/watch?v=${release.videoId}`
  } else if (release.playlistId) {
    href = `https://music.youtube.com/playlist?list=${release.playlistId}`
  } else if ((release.browseId || release.id)?.startsWith('MPREb_')) {
    href = `https://music.youtube.com/browse/${release.browseId || release.id}`
  }

  useEffect(() => {
    if (isOpen && !desc && !isLoadingDesc) {
      const fetchDescription = async () => {
        setIsLoadingDesc(true)
        try {
          let idToFetch: string | null = null
          let typeToFetch: 'song' | 'album' | null = null

          const actualVideoId =
            release.videoId || (release.id && !release.id.startsWith('MPREb_') ? release.id : null)
          const actualBrowseId =
            release.browseId || (release.id && release.id.startsWith('MPREb_') ? release.id : null)

          if (actualVideoId && actualVideoId.length === 11) {
            idToFetch = actualVideoId
            typeToFetch = 'song'
          } else if (actualBrowseId) {
            idToFetch = actualBrowseId
            typeToFetch = 'album'
          }

          if (idToFetch && typeToFetch) {
            const res = await fetch(`/api/ytmusic/release?id=${encodeURIComponent(idToFetch)}&type=${typeToFetch}`)
            if (res.ok) {
              const data = await res.json()
              setDesc(data?.description || 'No description available for this release.')
              if (data?.tracks) setTracks(data.tracks)
            } else {
              setDesc('No description available for this release.')
            }
          } else {
            setDesc('No description available for this release.')
          }
        } catch {
          setDesc('No description available for this release.')
        }
        setIsLoadingDesc(false)
      }
      fetchDescription()
    }
  }, [isOpen, desc, isLoadingDesc, release.videoId, release.browseId, release.id])

  useEffect(() => {
    if (!isOpen) return
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  const modalContent = (
    <div className={styles.modalOverlay} onClick={() => setIsOpen(false)} role="dialog" aria-modal="true" aria-label={release.title}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeButton} onClick={() => setIsOpen(false)} aria-label="Close release details">
          <X size={24} />
        </button>
        <div className={styles.modalBody}>
          <div className={styles.modalImageWrapper} style={{ position: 'relative' }}>
            {release.coverArt ? (
              <Image
                src={release.coverArt}
                alt={release.title}
                fill
                className={styles.modalImage}
              />
            ) : (
              <div className={styles.modalImagePlaceholder}><Disc3 size={64} /></div>
            )}
          </div>
          <div className={styles.modalDetails}>
            <p className={styles.modalType}>{displayCategory}</p>
            <h2 className={styles.modalTitle}>{release.title}</h2>
            {(releaseYear || release.isrcCode || release.duration) && (
              <p className={styles.modalYear}>
                {releaseYear ? `Released: ${releaseYear}` : ''}
                {release.isrcCode ? `${releaseYear ? ' · ' : ''}ISRC: ${release.isrcCode}` : ''}
                {release.duration ? ` · ${release.duration}` : ''}
              </p>
            )}
            <div className={styles.modalDesc}>
              {isLoadingDesc ? (
                <div style={{ opacity: 0.5, fontStyle: 'italic' }}>Loading details...</div>
              ) : tracks && tracks.length > 0 ? (
                <div className={styles.tracklist}>
                  <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Tracklist</div>
                  <ol style={{ paddingLeft: '1.2rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {tracks.map((t, i) => (
                      <li key={i}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(128,128,128,0.2)', paddingBottom: '0.2rem' }}>
                          <span>{t.title}</span>
                          {t.length && <span style={{ opacity: 0.6, fontSize: '0.9em' }}>{t.length}</span>}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                desc
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              {href !== '#' && (
                <a href={href} target="_blank" rel="noopener noreferrer" className={styles.modalPlayButton}>
                  <Play fill="currentColor" size={18} />
                  <span>Listen / Play</span>
                  <ExternalLink size={14} />
                </a>
              )}
              {release.releaseSlug && (
                <Link
                  href={`/${lang}/releases/${release.releaseSlug}`}
                  onClick={() => setIsOpen(false)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '0.75rem 1.25rem',
                    borderRadius: '999px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'inherit',
                  }}
                >
                  <Share2 size={14} />
                  <span>Smart Link Page</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <div
        onClick={() => setIsOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setIsOpen(true)
          }
        }}
        className={styles.releaseCard}
        role="button"
        tabIndex={0}
        aria-label={`Open ${release.title} (${displayCategory})`}
      >
        <div className={styles.imageWrapper}>
          {release.coverArt ? (
            <Image
              src={release.coverArt}
              alt={release.title}
              fill
              className={styles.releaseCover}
            />
          ) : (
            <div className={styles.releaseCoverPlaceholder}>
              <Disc3 size={32} />
            </div>
          )}
          <div className={styles.overlay}>
            <div className={styles.playButton}>
              <Play fill="currentColor" size={24} />
            </div>
          </div>
        </div>
        <div className={styles.releaseInfo}>
          <p className={styles.releaseType}>{displayCategory}</p>
          <p
            className={styles.releaseTitle}
            style={useImageColorForTitle && darkestColor ? { color: darkestColor } : undefined}
          >
            {release.title}
          </p>
          {releaseYear && <p className={styles.releaseYear}>{releaseYear}</p>}
        </div>
      </div>

      {mounted && isOpen && createPortal(modalContent, document.body)}
    </>
  )
}
