import type { Locale } from '@/i18n';

export const SITE_URL = 'https://hypersound.space';
export const SITE_NAME = 'Hypersound Music';

export const OG_LOCALE_MAP: Record<string, string> = {
  en: 'en_US',
  th: 'th_TH',
  zh: 'zh_CN',
  ko: 'ko_KR',
};

export interface LabelDivisionMeta {
  slug: string;
  code: string;
  name: string;
  shortName: string;
  mood: string;
  color: string;
  tagline: string;
  desc: string;
  genres: string[];
}

export const LABEL_DIVISIONS: LabelDivisionMeta[] = [
  {
    slug: 'asap-label',
    code: 'DIV-01',
    name: 'ASAP LABEL',
    shortName: 'ASAP LABEL',
    mood: 'neon',
    color: '#FF4D9E',
    tagline: 'K-Pop · Vocal Textures · Modern Beats',
    desc: 'The frontier of hyper-pop, modern K-Pop, and vibrant future sounds.',
    genres: ['K-Pop', 'Hyper-Pop', 'Modern Pop'],
  },
  {
    slug: 'drxamcore-lab',
    code: 'DIV-02',
    name: 'DRXAMCORE LAB',
    shortName: 'DRXAMCORE LAB',
    mood: 'dark',
    color: '#C800FF',
    tagline: 'Underground Phonk · Drift · Jersey Club',
    desc: 'Underground phonk, raw jersey club, and unfiltered energy.',
    genres: ['Phonk', 'Jersey Club', 'Funk'],
  },
  {
    slug: 'unseen-records',
    code: 'DIV-03',
    name: 'UN:SEEN RECORDS',
    shortName: 'UN:SEEN RECORDS',
    mood: 'classified',
    color: '#00E5FF',
    tagline: 'Anonymity · Experimental Electronic',
    desc: 'Anonymous, cryptic, and experimental electronic soundscapes.',
    genres: ['Experimental Electronic', 'Ambient', 'Bass'],
  },
  {
    slug: 'hypersound-cn-labels',
    code: 'DIV-04',
    name: 'HypeSound CN Labels',
    shortName: 'HypeSound CN',
    mood: 'cinematic',
    color: '#FF3D00',
    tagline: 'Eastern Acoustics · Strings · Fusion',
    desc: 'Bridging traditional compositions with grand cinematic OST productions.',
    genres: ['Cinematic OST', 'Chinese Vocal', 'Orchestral Fusion'],
  },
  {
    slug: 'm3an-division',
    code: 'DIV-05',
    name: 'M3AN division · ASAP LABEL',
    shortName: 'M3AN Division',
    mood: 'elegant',
    color: '#C8A84B',
    tagline: 'Contemporary Thai Pop · Melodic Strings',
    desc: 'Elegant modern pop blending traditional strings with contemporary production.',
    genres: ['Thai Pop', 'String Pop', 'Contemporary Pop'],
  },
  {
    slug: 'kagi-division',
    code: 'DIV-06',
    name: 'Kagi Division · ASAP LABEL',
    shortName: 'Kagi Division',
    mood: 'cyber',
    color: '#00FF6E',
    tagline: 'Futuristic Electronica · Cybernetic Sound',
    desc: 'Electronic perfection bridging human emotion and machine precision.',
    genres: ['Cybernetic Electronic', 'Future Bass', 'Synthwave'],
  },
];

export function buildLanguageAlternates(path: string, currentLang: string) {
  const normalizedPath = path.startsWith('/') || path === '' ? path : `/${path}`;
  return {
    canonical: `/${currentLang}${normalizedPath}`,
    languages: {
      en: `/en${normalizedPath}`,
      th: `/th${normalizedPath}`,
      zh: `/zh${normalizedPath}`,
      ko: `/ko${normalizedPath}`,
      'x-default': `/en${normalizedPath}`,
    },
  };
}

export function isPublicImageUrl(url?: string | null): url is string {
  return typeof url === 'string' && url.startsWith('https://');
}

export function getLocalizedHomeSeo(lang: Locale | string) {
  const map: Record<string, { title: string; description: string }> = {
    en: {
      title: 'Hypersound Music — Independent Record Label Collective',
      description:
        'Hypersound Music is a global independent record label collective housing mochix, Nevermore., RezzoMcWizzart, M3AN, UN:SEEN, Kagi, 叶轻荷 Yè Qīnghé, and H4N:N/A across six specialized divisions.',
    },
    th: {
      title: 'Hypersound Music — กลุ่มค่ายเพลงอิสระระดับโลกและศิลปินคุณภาพ',
      description:
        'Hypersound Music ค่ายเพลงอิสระระดับโลก ศูนย์รวมศิลปินคุณภาพอย่าง mochix, Nevermore., RezzoMcWizzart, M3AN, UN:SEEN, Kagi, 叶轻荷 Yè Qīnghé และ H4N:N/A ภายใต้ 6 ค่ายย่อยเฉพาะทาง',
    },
    zh: {
      title: 'Hypersound Music — 全球独立唱片厂牌联盟',
      description:
        'Hypersound Music 是一个全球性的独立唱片厂牌联盟，旗下拥有 mochix、Nevermore.、RezzoMcWizzart、M3AN、UN:SEEN、Kagi、叶轻荷与 H4N:N/A 等多元音乐人。',
    },
    ko: {
      title: 'Hypersound Music — 글로벌 독립 음반 레이블 컬렉티브',
      description:
        'Hypersound Music은 mochix, Nevermore., RezzoMcWizzart, M3AN, UN:SEEN, Kagi, 예칭허, H4N:N/A 등 아티스트들이 소속된 글로벌 독립 레이블 컬렉티브입니다.',
    },
  };
  return map[lang] || map.en;
}

export function getLocalizedRosterSeo(lang: Locale | string) {
  const map: Record<string, { title: string; description: string; heading: string; subheading: string }> = {
    en: {
      title: 'Artists Roster — Official Label Catalog',
      description:
        'Explore the official Hypersound Music artist roster across K-Pop, Phonk, Jersey Club, Thai Pop, Electronic, and Cinematic OST.',
      heading: 'Official Artist Roster',
      subheading:
        'Discover vocalists, producers, and composers shaping the sound across all six Hypersound Music divisions.',
    },
    th: {
      title: 'รายชื่อศิลปินทั้งหมด — ค่ายเพลง Hypersound Music',
      description:
        'สำรวจรายชื่อศิลปินอย่างเป็นทางการในสังกัด Hypersound Music ทั้งแนว K-Pop, Phonk, Jersey Club, Thai Pop, Electronic และ Cinematic OST',
    heading: 'ทำเนียบศิลปินในสังกัด',
      subheading:
        'ค้นพบศิลปิน นักร้อง และโปรดิวเซอร์จากทั้ง 6 ค่ายย่อยของ Hypersound Music',
    },
    zh: {
      title: '艺人阵容 — Hypersound Music 官方厂牌目录',
      description:
        '探索 Hypersound Music 旗下跨越 K-Pop、Phonk、Jersey Club、泰语流行、电子与影视配乐的官方艺人阵容。',
      heading: '官方艺人阵容',
      subheading: '探索 Hypersound Music 六大独立音乐部门的签约歌手、制作人与作曲家。',
    },
    ko: {
      title: '아티스트 명단 — Hypersound Music 공식 레이블 로스터',
      description:
        'K-Pop, Phonk, 저지 클럽, 타이 팝, 일렉트로닉, 시네마틱 OST를 아우르는 Hypersound Music 공식 아티스트 로스터를 만나보세요.',
      heading: '공식 아티스트 로스터',
      subheading: 'Hypersound Music의 6개 레이블 디비전에 소속된 아티스트와 프로듀서를 탐색하세요.',
    },
  };
  return map[lang] || map.en;
}
