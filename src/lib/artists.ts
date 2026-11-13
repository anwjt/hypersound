export const LABEL_ROSTER = [
  {
    id: '1', slug: 'mochix', name: 'mochix', fullName: 'mochix',
    label: 'ASAP MUSIC LABEL',
    description: 'Korean singer delivering dreamy K-pop melodies with neon-soaked aesthetics.',
    bio: 'mochix is a Korean vocalist under ASAP MUSIC LABEL, known for blending ethereal vocal textures with modern K-pop production.',
    image: null, style: 'K-Pop', releases: [] as any[],
    platformLinks: [
      { platform: 'YouTube', url: '' },
      { platform: 'Spotify', url: '' },
      { platform: 'Apple Music', url: '' },
    ]
  },
  {
    id: '2', slug: 'nevermore', name: 'Nevermore.', fullName: 'Nevermore.',
    label: 'DRXAMCORE LAB',
    description: 'Phonk and atmospheric sounds under DRXAMCORE LAB.',
    bio: 'Nevermore. is a key figure in DRXAMCORE LAB\'s underground phonk movement.',
    image: null, style: 'Phonk', releases: [] as any[],
    platformLinks: [
      { platform: 'YouTube', url: '' },
      { platform: 'Spotify', url: '' },
      { platform: 'Apple Music', url: '' },
    ]
  },
  {
    id: '2b', slug: 'rezzomcwizzart', name: 'RezzoMcWizzart', fullName: 'RezzoMcWizzart',
    label: 'DRXAMCORE LAB',
    description: 'Funk and Jersey Club pioneer under DRXAMCORE LAB.',
    bio: 'RezzoMcWizzart brings high-energy Jersey Club and funk to the DRXAMCORE LAB roster.',
    image: null, style: 'Funk / Jersey Club', releases: [] as any[],
    platformLinks: [
      { platform: 'YouTube', url: '' },
      { platform: 'Spotify', url: '' },
      { platform: 'Apple Music', url: '' },
    ]
  },
  {
    id: '3', slug: 'mean', name: 'M3AN', fullName: 'M3AN',
    label: 'M3AN division · ASAP MUSIC LABEL',
    description: 'Thai string pop artist crafting elegant modern soundscapes.',
    bio: 'M3AN represents the M3AN division under ASAP MUSIC LABEL, bridging Thai string music with contemporary pop.',
    image: null, style: 'Thai Pop', releases: [] as any[],
    platformLinks: [
      { platform: 'YouTube', url: '' },
      { platform: 'Spotify', url: '' },
      { platform: 'Apple Music', url: '' },
    ]
  },
  {
    id: '4', slug: 'unseen', name: 'UN:SEEN', fullName: 'UN:SEEN',
    label: 'UN:SEEN RECORDS',
    description: 'International electronic artist operating in anonymity.',
    bio: 'UN:SEEN exists at the intersection of identity and erasure. Origin: unknown. Intent: classified.',
    image: null, style: 'International', releases: [] as any[],
    platformLinks: [
      { platform: 'YouTube', url: '' },
      { platform: 'Spotify', url: '' },
      { platform: 'Apple Music', url: '' },
    ]
  },
  {
    id: '5', slug: 'kagi', name: 'Kagi', fullName: 'Kagi',
    label: 'Kagi Division · ASAP MUSIC LABEL',
    description: 'Futuristic international artist bridging human emotion and machine precision.',
    bio: 'Kagi operates at the frontier of electronic music, channeling the aesthetic of artificial intelligence into sound.',
    image: null, style: 'Electronic / Futuristic', releases: [] as any[],
    platformLinks: [
      { platform: 'YouTube', url: '' },
      { platform: 'Spotify', url: '' },
      { platform: 'Apple Music', url: '' },
    ]
  },
  {
    id: '6', slug: 'yeqinghe', name: '叶轻荷 Yè Qīnghé', fullName: '叶轻荷 Yè Qīnghé',
    label: 'HypeSound CN Labels',
    description: 'Chinese vocalist composing cinematic OST music that bridges tradition and modernity.',
    bio: '叶轻荷 (Yè Qīnghé) is a Chinese vocalist and composer specializing in cinematic OST music.',
    image: null, style: 'Cinematic OST', releases: [] as any[],
    platformLinks: [
      { platform: 'YouTube', url: '' },
      { platform: 'Spotify', url: '' },
      { platform: 'Apple Music', url: '' },
    ]
  },
  {
    id: '7', slug: 'hanna', name: 'H4N:N/A', fullName: 'H4N:N/A',
    label: 'ASAP MUSIC LABEL',
    description: 'A vibrant blend of cutie hyper pop and digital aesthetics.',
    bio: 'H4N:N/A brings a fresh cutie hyper pop energy under ASAP MUSIC LABEL.',
    image: null, style: 'cutie hyper pop', releases: [] as any[],
    platformLinks: [
      { platform: 'YouTube', url: '' },
      { platform: 'Spotify', url: '' },
      { platform: 'Apple Music', url: '' },
    ]
  },
]

export function getLabelSlug(label: string): string {
  // Match divisions first before parent ASAP MUSIC LABEL
  if (label.includes('M3AN division')) return 'm3an-division'
  if (label.includes('Kagi Division')) return 'kagi-division'
  if ((label.includes('ASAP MUSIC LABEL') || label.includes('ASAP LABEL')) && !label.includes('division') && !label.includes('Division')) {
    return 'asap-label'
  }
  if (label.includes('DRXAMCORE LAB')) return 'drxamcore-lab'
  if (label.includes('UN:SEEN RECORDS')) return 'unseen-records'
  if (label.includes('HypeSound CN Labels')) return 'hypersound-cn-labels'

  // Fallback to a URL-friendly slug
  return label.toLowerCase().replace(/ /g, '-').replace(/[^\w-]/g, '')
}
