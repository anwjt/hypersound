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
    name: 'ASAP MUSIC LABEL',
    shortName: 'ASAP MUSIC LABEL',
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
    name: 'M3AN division · ASAP MUSIC LABEL',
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
    name: 'Kagi Division · ASAP MUSIC LABEL',
    shortName: 'Kagi Division',
    mood: 'cyber',
    color: '#00FF6E',
    tagline: 'Futuristic Electronica · Cybernetic Sound',
    desc: 'Electronic perfection bridging human emotion and machine precision.',
    genres: ['Cybernetic Electronic', 'Future Bass', 'Synthwave'],
  },
];

/**
 * Safely serializes JSON-LD payloads for <script type="application/ld+json">
 * by escaping `<` to prevent `</script>` breakout / Stored XSS.
 */
export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function slugifyRelease(artistSlug: string, title: string, fallbackId?: string): string {
  const cleanArtist = artistSlug.toLowerCase().replace(/[^a-z0-9-]+/g, '').slice(0, 32);
  const base = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
  const cleanId = fallbackId ? fallbackId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) : '';
  const parts = [cleanArtist, base || 'release', cleanId].filter(Boolean);
  return parts.join('--');
}

export function getLocalizedNavSeo(lang: Locale | string) {
  const map: Record<
    string,
    {
      home: string;
      artists: string;
      divisions: string;
      discover: string;
      sync: string;
      terms: string;
      privacy: string;
    }
  > = {
    en: {
      home: 'Home',
      artists: 'Official Artist Roster',
      divisions: 'Record Divisions',
      discover: 'Discover Hub',
      sync: 'Sync & Licensing',
      terms: 'Terms of Service',
      privacy: 'Privacy Policy',
    },
    th: {
      home: 'หน้าหลัก',
      artists: 'ทำเนียบศิลปินในสังกัด',
      divisions: 'ค่ายเพลงในเครือ',
      discover: 'สำรวจบทความและแนวเพลง',
      sync: 'ลิขสิทธิ์เพลงและซิงค์ (Sync)',
      terms: 'ข้อกำหนดการใช้งาน',
      privacy: 'นโยบายความเป็นส่วนตัว',
    },
    zh: {
      home: '首页',
      artists: '官方艺人阵容',
      divisions: '旗下唱片部门',
      discover: '音乐探索中心',
      sync: '版权与影视授权',
      terms: '服务条款',
      privacy: '隐私政策',
    },
    ko: {
      home: '홈',
      artists: '공식 아티스트 로스터',
      divisions: '레이블 디비전',
      discover: '디스커버 허브',
      sync: '싱크 & 라이선싱',
      terms: '이용약관',
      privacy: '개인정보처리방침',
    },
  };
  return map[lang] || map.en;
}

export function getLocalizedDiscoverSeo(lang: Locale | string) {
  const map: Record<string, { title: string; heading: string; description: string }> = {
    en: {
      title: 'Discover Topics & Editorial Hub',
      heading: 'Explore Music Topics',
      description: 'Explore curated genres, label announcements, artist spotlights, and music scenes on Hypersound Music.',
    },
    th: {
      title: 'สำรวจบทความ แนวเพลง และข่าวสารค่าย',
      heading: 'สำรวจแนวเพลงและบทความ',
      description: 'ติดตามบทความดนตรี แนวเพลงเด่น ข่าวประชาสัมพันธ์ และเรื่องราวเบื้องหลังศิลปินจาก Hypersound Music',
    },
    zh: {
      title: '音乐探索与专题专栏',
      heading: '探索音乐流派与专题',
      description: '探索 Hypersound Music 的音乐流派、幕后故事、厂牌动态与艺人专题报道。',
    },
    ko: {
      title: '음악 토픽 & 에디토리얼 허브',
      heading: '음악 토픽 탐색',
      description: 'Hypersound Music의 장르 큐레이션, 레이블 소식 및 아티스트 스포트라이트를 탐색하세요.',
    },
  };
  return map[lang] || map.en;
}

export function getLocalizedLegalSeo(lang: Locale | string, page: 'terms' | 'privacy') {
  const map: Record<string, { terms: { title: string; description: string }; privacy: { title: string; description: string } }> = {
    en: {
      terms: {
        title: 'Terms of Service',
        description: 'Official Terms of Service, copyright licensing, and platform policies for Hypersound Music.',
      },
      privacy: {
        title: 'Privacy Policy',
        description: 'Privacy Policy and data protection standards for Hypersound Music.',
      },
    },
    th: {
      terms: {
        title: 'ข้อกำหนดการใช้งานและลิขสิทธิ์',
        description: 'ข้อกำหนดการให้บริการ เงื่อนไขลิขสิทธิ์ และมาตรฐานการจัดจำหน่ายของ Hypersound Music',
      },
      privacy: {
        title: 'นโยบายความเป็นส่วนตัว',
        description: 'นโยบายการคุ้มครองข้อมูลส่วนบุคคลและความปลอดภัยของ Hypersound Music',
      },
    },
    zh: {
      terms: {
        title: '服务条款与版权声明',
        description: 'Hypersound Music 官方服务条款、版权授权与平台使用规范。',
      },
      privacy: {
        title: '隐私政策',
        description: 'Hypersound Music 个人数据保护与隐私安全标准。',
      },
    },
    ko: {
      terms: {
        title: '이용약관 및 저작권 정책',
        description: 'Hypersound Music 공식 서비스 이용약관, 저작권 라이선싱 및 플랫폼 정책입니다.',
      },
      privacy: {
        title: '개인정보처리방침',
        description: 'Hypersound Music의 개인정보 보호 및 데이터 보안 기준입니다.',
      },
    },
  };
  const localized = map[lang] || map.en;
  return localized[page];
}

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

export function getLocalizedSyncSeo(lang: Locale | string) {
  const map: Record<string, { title: string; description: string }> = {
    en: {
      title: 'Sync & Licensing Catalog — Film, Games & Commercial',
      description:
        'License 100% one-stop cleared K-Pop, Phonk, Jersey Club, Thai Pop, Electronic, and Cinematic OST masters directly from Hypersound Music and ASAP MUSIC LABEL.',
    },
    th: {
      title: 'Sync & Licensing — ขอสิทธิ์เพลงประกอบภาพยนตร์ เกม และโฆษณา',
      description:
        'ขอสิทธิ์ใช้งานเพลง One-Stop Clearance แนว K-Pop, Phonk, Jersey Club, Thai Pop, Electronic และ OST จาก Hypersound Music และ ASAP MUSIC LABEL',
    },
    zh: {
      title: 'Sync 音乐授权目录 — 影视、游戏与商业广告',
      description:
        '直接向 Hypersound Music 与 ASAP MUSIC LABEL 申请 K-Pop、Phonk、Jersey Club、泰语流行、电子与影视配乐的一站式母带与词曲授权。',
    },
    ko: {
      title: 'Sync 라이선싱 카탈로그 — 영화, 게임 및 광고 음악',
      description:
        'Hypersound Music과 ASAP MUSIC LABEL의 K-Pop, Phonk, 저지 클럽, 타이 팝, 일렉트로닉, 시네마틱 OST 원스톱 음원 라이선스를 확인하세요.',
    },
  };
  return map[lang] || map.en;
}
