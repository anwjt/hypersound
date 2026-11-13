import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Disc3 } from 'lucide-react'
import { LABEL_ROSTER } from '@/lib/artists'
import { collection, getDocs, doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { getCachedLabel } from '@/lib/fetchers'
import ArtistCard from '@/components/ArtistCard/ArtistCard'
import { Monsieur_La_Doulaise } from 'next/font/google'
import styles from './label.module.css'
import { generateAvatar } from '@/lib/utils'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import { getDictionary } from '@/dictionaries/getDictionary'
import type { Locale } from '@/i18n'
import { SITE_URL, SITE_NAME, OG_LOCALE_MAP, buildLanguageAlternates, isPublicImageUrl } from '@/lib/seo'

const mrDoulaise = Monsieur_La_Doulaise({ weight: '400', subsets: ['latin'] })

export const revalidate = 300 // ISR: Cache label page for 5 minutes

const LABEL_MAP: Record<string, { name: string; mood: string; color: string; desc: string }> = {
  'asap-label': {
    name: 'ASAP LABEL',
    mood: 'neon',
    color: '#FF4D9E',
    desc: 'The frontier of hyper-pop, modern K-Pop, and vibrant future sounds.'
  },
  'drxamcore-lab': {
    name: 'DRXAMCORE LAB',
    mood: 'dark',
    color: '#C800FF',
    desc: 'Underground phonk, raw jersey club, and unfiltered energy.'
  },
  'unseen-records': {
    name: 'UN:SEEN RECORDS',
    mood: 'classified',
    color: '#00E5FF',
    desc: 'Anonymous, cryptic, and experimental electronic soundscapes.'
  },
  'hypersound-cn-labels': {
    name: 'HypeSound CN Labels',
    mood: 'cinematic',
    color: '#FF3D00',
    desc: 'Bridging traditional compositions with grand cinematic OST productions.'
  },
  'm3an-division': {
    name: 'M3AN division · ASAP LABEL',
    mood: 'elegant',
    color: '#C8A84B',
    desc: 'Elegant modern pop blending traditional strings with contemporary production.'
  },
  'kagi-division': {
    name: 'Kagi Division · ASAP LABEL',
    mood: 'cyber',
    color: '#00FF6E',
    desc: 'Electronic perfection bridging human emotion and machine precision.'
  }
}

type PageProps = { params: Promise<{ slug: string, lang: string }> }

export async function generateMetadata({ params }: PageProps) {
  const { slug, lang } = await params
  
  let name = 'Label Not Found';
  let desc = '';

  const dbLabel = await getCachedLabel(slug);
  const staticLabel = LABEL_MAP[slug];

  if (dbLabel) {
    name = dbLabel.name;
    desc = dbLabel.translations?.[lang]?.description || dbLabel.description || staticLabel?.desc || '';
  } else if (staticLabel) {
    name = staticLabel.name;
    desc = staticLabel.desc;
  } else {
    return { title: 'Label Not Found' };
  }

  // Strip HTML for meta description
  const cleanDesc = desc.replace(/<[^>]*>?/gm, '').substring(0, 155).trim();

  return {
    title: `${name} | ${SITE_NAME}`,
    description: cleanDesc,
    openGraph: {
      title: `${name} | ${SITE_NAME}`,
      description: cleanDesc,
      url: `${SITE_URL}/${lang}/labels/${slug}`,
      siteName: SITE_NAME,
      locale: OG_LOCALE_MAP[lang] || 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} | ${SITE_NAME}`,
      description: cleanDesc,
    },
    alternates: buildLanguageAlternates(`/labels/${slug}`, lang),
  }
}

export default async function LabelPage({ params }: PageProps) {
  const { slug, lang } = await params
  const dict = await getDictionary(lang as Locale)
  
  const staticLabel = LABEL_MAP[slug]
  const dbLabel = await getCachedLabel(slug);

  let labelData = staticLabel;

  // Merge DB data over static data
  if (dbLabel) {
    labelData = {
      name: dbLabel.name,
      desc: dbLabel.translations?.[lang]?.description || dbLabel.description || staticLabel?.desc || '',
      mood: staticLabel?.mood || 'blank',
      color: staticLabel?.color || '#333333'
    };
  } else if (!labelData) {
    notFound();
  }

  if (!labelData) {
    notFound()
  }

  // Find roster artists for this label
  let rosterArtistsForLabel = LABEL_ROSTER.filter(a => a.label === labelData.name || a.label.includes(labelData.name.split(' ')[0])).map(a => ({
    slug: a.slug,
    name: a.name,
    label: a.label,
    style: a.style,
    image: a.image as string | null,
    ytChannelId: undefined as string | undefined
  }))

  try {
    const querySnapshot = await getDocs(collection(db, 'artists'))
    const dbArtists: any[] = []
    querySnapshot.forEach((doc) => {
      dbArtists.push({ slug: doc.id, ...doc.data() })
    })
    
    // Merge DB artists with ROSTER if found
    const mergedArtists = rosterArtistsForLabel.map(rosterArtist => {
      const dbMatch = dbArtists.find(dbA => dbA.slug === rosterArtist.slug)
      return dbMatch || rosterArtist
    })

    // Append new artists that are in DB but not in ROSTER (if they belong to this label)
    dbArtists.forEach(dbA => {
      if (!mergedArtists.find(a => a.slug === dbA.slug)) {
        if (dbA.label === labelData.name || (dbA.label && dbA.label.includes(labelData.name.split(' ')[0]))) {
          mergedArtists.push(dbA)
        }
      }
    })

    // Fetch custom order
    let orderDoc = null
    try {
      const docRef = doc(db, 'app_settings', 'artist_order')
      orderDoc = await getDoc(docRef)
    } catch (e) {
      console.error('Failed to fetch artist_order:', e)
    }
    const customOrder = orderDoc?.exists() ? orderDoc.data().order || [] : []

    if (customOrder.length > 0) {
      mergedArtists.sort((a, b) => {
        const indexA = customOrder.indexOf(a.slug)
        const indexB = customOrder.indexOf(b.slug)
        if (indexA === -1 && indexB === -1) return 0
        if (indexA === -1) return 1
        if (indexB === -1) return -1
        return indexA - indexB
      })
    }

    rosterArtistsForLabel = mergedArtists;
  } catch (err) {
    console.error('Failed to fetch from Firebase:', err)
  }

  // Fallback to fetch YT Music images sequentially/parallelly just like ArtistGrid
  const { fetchYTMusicArtist, isYTImageValid } = await import('@/lib/ytmusic')
  const artistsWithImages = await Promise.all(
    rosterArtistsForLabel.map(async (artist) => {
      const hasExternalImage = artist.image?.startsWith('https://')
      if (!hasExternalImage) {
        const query = artist.ytChannelId || artist.name;
        const ytArtist = artist.ytChannelId 
          ? await fetchYTMusicArtist('_custom', query)
          : await fetchYTMusicArtist(artist.slug, query);
          
        const bestImage = ytArtist?.thumbnails?.length 
            ? ytArtist.thumbnails[ytArtist.thumbnails.length - 1].url 
            : null
        if (isYTImageValid(bestImage)) {
          return { ...artist, image: bestImage! }
        } else {
          return { ...artist, image: generateAvatar(artist.name) }
        }
      }
      return artist
    })
  )

  // Generate JSON-LD for Label/Organization & Roster ItemList
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/${lang}/labels/${slug}#label`,
        name: labelData.name,
        description: labelData.desc,
        url: `${SITE_URL}/${lang}/labels/${slug}`,
        parentOrganization: {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: SITE_NAME,
        },
        member: artistsWithImages.map((artist) => ({
          '@type': 'MusicGroup',
          '@id': `${SITE_URL}/${lang}/artists/${artist.slug}#artist`,
          name: artist.name,
          url: `${SITE_URL}/${lang}/artists/${artist.slug}`,
          genre: artist.style,
          ...(isPublicImageUrl(artist.image as string) ? { image: artist.image } : {}),
        })),
      },
      {
        '@type': 'ItemList',
        name: `${labelData.name} Roster`,
        numberOfItems: artistsWithImages.length,
        itemListElement: artistsWithImages.map((artist, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${SITE_URL}/${lang}/artists/${artist.slug}`,
          name: artist.name,
        })),
      },
    ],
  }

  // GAP 6: BreadcrumbList JSON-LD
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `https://hypersound.space/${lang}`
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Divisions',
        item: `https://hypersound.space/${lang}#labels`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: labelData.name,
        item: `https://hypersound.space/${lang}/labels/${slug}`
      }
    ]
  }

  return (
    <div className={styles.page} data-mood={labelData.mood} style={{ '--theme-color': labelData.color } as any}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <header className={styles.header}>
        <Link href={`/${lang}`} className={styles.backLink}>
          <ChevronLeft size={20} />
          <span>{dict.nav.backToHome}</span>
        </Link>
        <div className={styles.brand} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img src="/hypersound-wh-logo.png" alt="Hypersound Logo" style={{ height: '28px', width: 'auto' }} />
          <div style={{ marginLeft: '12px' }}><LanguageSwitcher /></div>
        </div>
      </header>

      <main className={styles.main}>
        {slug === 'drxamcore-lab' && (
          <>
            <div className={styles.scanlines} />
            <div className={styles.noise} />
            <div className={styles.vhsStripe} />
          </>
        )}
        {slug === 'hypersound-cn-labels' && (
          <>
            <div className={styles.inkBg} />
            <div className={styles.decoChar}>音</div>
            <div className={styles.inkReveal} />
          </>
        )}
        <div className={styles.hero}>
          <div className={styles.heroEyebrow}>RECORD LABEL</div>
          {slug === 'hypersound-cn-labels' ? (
            <div className={styles.cnTitleWrap}>
              <h1 className={styles.cnTitleChinese}>幻音</h1>
              <h2 className={styles.cnTitleRoman}>HypeSound CN Labels</h2>
            </div>
          ) : slug === 'drxamcore-lab' ? (
            <h1 className={styles.glitchTitle} data-text={labelData.name}>
              {labelData.name}
            </h1>
          ) : slug === 'unseen-records' ? (
            <h1 className={styles.unseenTitleWrap}>
              <span className={`${styles.unseenTitle} ${mrDoulaise.className}`}>
                un:seen
              </span>
              <span className={styles.unseenRecords}>RECORDS</span>
            </h1>
          ) : (
            <h1 className={styles.title}>{labelData.name}</h1>
          )}
          <p className={styles.description}>{labelData.desc}</p>
        </div>

        <section className={styles.rosterSection}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>Roster</span>
            <span className={styles.sectionCount}>{artistsWithImages.length} Artists</span>
          </div>
          
          <div className={styles.grid}>
            {artistsWithImages.map((artist) => (
              <ArtistCard
                key={artist.slug}
                slug={artist.slug}
                name={artist.name}
                label={artist.label}
                style={artist.style}
                image={artist.image as string | null}
                lang={lang}
                refParam="label_roster"
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
