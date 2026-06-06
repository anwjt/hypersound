import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'prisma', 'dev.db')
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` })
const prisma = new PrismaClient({ adapter } as any)

async function main() {
  // Clear existing data
  await prisma.release.deleteMany()
  await prisma.artist.deleteMany()

  // Create artists
  const mochix = await prisma.artist.create({
    data: {
      slug: 'mochix',
      name: 'mochix',
      fullName: 'mochix',
      label: 'ASAP LABEL',
      description: 'Korean singer delivering dreamy K-pop melodies with neon-soaked aesthetics.',
      bio: 'mochix is a Korean vocalist under ASAP LABEL, known for blending ethereal vocal textures with modern K-pop production. Her music explores themes of longing, identity, and the electric pulse of city nights.',
      style: 'K-Pop',
      image: '/images/artists/mochix.jpg',
      releases: {
        create: [
          {
            title: 'neon kisses',
            type: 'Single',
            description: 'A dreamy single soaked in synth-pop and yearning.',
            releaseDate: new Date('2024-03-15'),
          },
          {
            title: 'afterglow ep',
            type: 'EP',
            description: 'Five tracks exploring love and loss under city lights.',
            releaseDate: new Date('2024-08-01'),
          },
        ],
      },
    },
  })

  const nevermore = await prisma.artist.create({
    data: {
      slug: 'nevermore',
      name: 'Nevermore. & RezzoMcWizzart',
      fullName: 'Nevermore. & RezzoMcWizzart',
      label: 'DRXAMCORE LAB',
      description: 'Funk, Phonk and Jersey Club pioneers under DRXAMCORE LAB.',
      bio: 'Nevermore. and RezzoMcWizzart are the driving force behind DRXAMCORE LAB\'s underground sound. Fusing the grit of Phonk, the bounce of Jersey Club, and the groove of Funk, they create music that hits different.',
      style: 'Phonk / Funk / Jersey Club',
      image: '/images/artists/nevermore.jpg',
      releases: {
        create: [
          {
            title: 'DRXAM STATE',
            type: 'Album',
            description: 'Full-length descent into the phonk underworld.',
            releaseDate: new Date('2024-01-20'),
          },
          {
            title: 'FUNK THE SYSTEM',
            type: 'Single',
            description: 'Jersey club meets funk in this floor-shaking single.',
            releaseDate: new Date('2024-06-10'),
          },
        ],
      },
    },
  })

  const mean = await prisma.artist.create({
    data: {
      slug: 'mean',
      name: 'M3AN',
      fullName: 'M3AN',
      label: 'M3AN division · ASAP LABEL',
      description: 'Thai string pop artist crafting elegant modern soundscapes.',
      bio: 'M3AN represents the M3AN division under ASAP LABEL, bridging the beauty of Thai string music with contemporary pop sensibilities. Every track is a journey through emotion, culture, and modernity.',
      style: 'Thai Pop',
      image: '/images/artists/mean.jpg',
      releases: {
        create: [
          {
            title: 'สายสัมพันธ์',
            type: 'Single',
            description: 'A heartfelt ballad weaving traditional strings with modern production.',
            releaseDate: new Date('2024-02-14'),
          },
          {
            title: 'Gold Standard',
            type: 'EP',
            description: 'Three tracks of refined Thai pop excellence.',
            releaseDate: new Date('2024-09-01'),
          },
        ],
      },
    },
  })

  const unseen = await prisma.artist.create({
    data: {
      slug: 'unseen',
      name: 'UN:SEEN',
      fullName: 'UN:SEEN',
      label: 'UN:SEEN RECORDS',
      description: 'International electronic artist operating in anonymity.',
      bio: 'UN:SEEN exists at the intersection of identity and erasure. An anonymous international artist releasing cryptic electronic compositions through UN:SEEN RECORDS. Origin: unknown. Intent: classified.',
      style: 'International',
      image: '/images/artists/unseen.jpg',
      releases: {
        create: [
          {
            title: 'VOID.001',
            type: 'Single',
            description: '[CLASSIFIED]',
            releaseDate: new Date('2024-04-01'),
          },
          {
            title: 'BLACKOUT SESSIONS',
            type: 'EP',
            description: '[RESTRICTED ACCESS]',
            releaseDate: new Date('2024-11-11'),
          },
        ],
      },
    },
  })

  const kagi = await prisma.artist.create({
    data: {
      slug: 'kagi',
      name: 'Kagi',
      fullName: 'Kagi',
      label: 'Kagi Division · ASAP LABEL',
      description: 'Futuristic international artist bridging human emotion and machine precision.',
      bio: 'Kagi operates at the frontier of electronic music, channeling the aesthetic of artificial intelligence and robotic systems into sound. Under both Kagi Division (ASAP LABEL) and Robots & Humans Music Label, Kagi creates music that questions the boundary between creator and creation.',
      style: 'Electronic / Futuristic',
      image: '/images/artists/kagi.jpg',
      releases: {
        create: [
          {
            title: 'NEURAL LINK',
            type: 'Album',
            description: 'A 10-track exploration of machine consciousness.',
            releaseDate: new Date('2024-05-20'),
          },
          {
            title: 'PROTOCOL 7',
            type: 'Single',
            description: 'System override in 4/4 time.',
            releaseDate: new Date('2024-10-01'),
          },
        ],
      },
    },
  })

  const yeqinghe = await prisma.artist.create({
    data: {
      slug: 'yeqinghe',
      name: '叶轻荷 Yè Qīnghé',
      fullName: '叶轻荷 Yè Qīnghé',
      label: 'HypeSound CN Labels',
      description: 'Chinese vocalist composing cinematic OST music that bridges tradition and modernity.',
      bio: '叶轻荷 (Yè Qīnghé) is a Chinese vocalist and composer under HypeSound CN Labels, specializing in cinematic OST music. Her compositions blend classical Chinese instrumentation with modern orchestral arrangements, creating emotional soundscapes for film, animation, and games.',
      style: 'Cinematic OST',
      image: '/images/artists/yeqinghe.jpg',
      releases: {
        create: [
          {
            title: '山水之间',
            type: 'OST',
            description: 'Main theme for an animated feature film.',
            releaseDate: new Date('2024-07-07'),
          },
          {
            title: '轻荷集',
            type: 'Album',
            description: 'A collection of cinematic compositions exploring nature and longing.',
            releaseDate: new Date('2024-12-01'),
          },
        ],
      },
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log(`Created artists: ${mochix.name}, ${nevermore.name}, ${mean.name}, ${unseen.name}, ${kagi.name}, ${yeqinghe.name}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
