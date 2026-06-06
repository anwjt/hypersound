'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { Play, Disc3, X } from 'lucide-react'
import { useDarkestColor } from './useDarkestColor'
import styles from './ReleaseCard.module.css'

interface Release {
  id: string
  title: string
  type: string
  category?: string
  releaseDate?: Date | null
  coverArt?: string | null
  videoId?: string | null
  playlistId?: string | null
  browseId?: string | null
  description?: string | null
  url?: string | null
}

export default function ReleaseCard({ release, useImageColorForTitle = false }: { release: Release, useImageColorForTitle?: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [desc, setDesc] = useState<string | null>(release.description || null)
  const [tracks, setTracks] = useState<{title: string, length: string}[] | null>(null)
  const [isLoadingDesc, setIsLoadingDesc] = useState(false)
  
  const darkestColor = useDarkestColor(useImageColorForTitle ? release.coverArt : null)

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

  // Fetch description when modal opens if not already fetched
  useEffect(() => {
    if (isOpen && !desc && !isLoadingDesc) {
      const fetchDescription = async () => {
        setIsLoadingDesc(true)
        try {
          let idToFetch = null
          let typeToFetch = null
          
          const actualVideoId = release.videoId || (release.id && !release.id.startsWith('MPREb_') ? release.id : null)
          const actualBrowseId = release.browseId || (release.id && release.id.startsWith('MPREb_') ? release.id : null)

          if (actualVideoId && actualVideoId.length === 11) {
            idToFetch = actualVideoId
            typeToFetch = 'song'
          } else if (actualBrowseId) {
            idToFetch = actualBrowseId
            typeToFetch = 'album'
          }

          if (idToFetch) {
            const res = await fetch(`/api/ytmusic/release?id=${idToFetch}&type=${typeToFetch}`)
            const data = await res.json()
            if (data && data.description) {
              setDesc(data.description)
            } else {
              setDesc("No description available for this release.")
            }
            if (data && data.tracks) {
              setTracks(data.tracks)
            }
          } else {
             setDesc("No description available for this release.")
          }
        } catch (e) {
          console.error(e)
          setDesc("No description available for this release.")
        }
        setIsLoadingDesc(false)
      }
      fetchDescription()
    }
  }, [isOpen, desc, release.videoId, release.browseId, release.id])

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const modalContent = (
    <div className={styles.modalOverlay} onClick={() => setIsOpen(false)}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <button className={styles.closeButton} onClick={() => setIsOpen(false)}>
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
            <p className={styles.modalType}>
              {(release.category === 'Song' ? 'Single' : release.category) || release.type}
            </p>
            <h2 className={styles.modalTitle}>{release.title}</h2>
            {release.releaseDate && (
              <p className={styles.modalYear}>Released: {new Date(release.releaseDate).getFullYear()}</p>
            )}
            <div className={styles.modalDesc}>
              {isLoadingDesc ? (
                <div style={{ opacity: 0.5, fontStyle: 'italic' }}>Loading details...</div>
              ) : tracks && tracks.length > 0 ? (
                <div className={styles.tracklist}>
                  <div style={{fontWeight: 'bold', marginBottom: '0.5rem'}}>Tracklist</div>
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
            {href !== '#' && (
              <a href={href} target="_blank" rel="noopener noreferrer" className={styles.modalPlayButton}>
                <Play fill="currentColor" size={20} />
                Listen / Play
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <div onClick={() => setIsOpen(true)} className={styles.releaseCard} role="button" tabIndex={0}>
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
          <p className={styles.releaseType}>
            {(release.category === 'Song' ? 'Single' : release.category) || release.type}
          </p>
          <p className={styles.releaseTitle} style={useImageColorForTitle && darkestColor ? { color: darkestColor } : undefined}>{release.title}</p>
          {release.releaseDate && (
            <p className={styles.releaseYear}>
              {new Date(release.releaseDate).getFullYear()}
            </p>
          )}
        </div>
      </div>

      {mounted && isOpen && createPortal(modalContent, document.body)}
    </>
  )
}
