import { NextRequest, NextResponse } from 'next/server';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { revalidateTag, revalidatePath } from 'next/cache';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { i18n } from '@/i18n';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  return handleSeed(req);
}

async function handleSeed(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const queryKey = searchParams.get('key');
  const expectedSecret = process.env.ADMIN_SEED_SECRET;

  const { authorized } = await verifyAdminRequest(req, expectedSecret);
  const isDevBypass =
    process.env.NODE_ENV === 'development' && queryKey === 'dev-seed-admin';

  if (!authorized && !isDevBypass) {
    return NextResponse.json(
      {
        success: false,
        error: 'Unauthorized. Admin token or ADMIN_SEED_SECRET required.',
      },
      { status: 401 }
    );
  }

  try {
    const timestamp = new Date().toISOString();

    // 1. Homepage Banner & Config
    const homepageData = {
      heroTitle: 'Redefining the Sound of Tomorrow.',
      heroSubtitle: 'Hypersound Music is a global collective of independent labels shaping the future of pop, electronic, and underground music. From K-Pop to Phonk, from human emotion to artificial precision.',
      marqueeItems: 'mochix, ASAP MUSIC LABEL, Nevermore., DRXAMCORE LAB, RezzoMcWizzart, M3AN, M3AN division, UN:SEEN, UN:SEEN RECORDS, Kagi, Robots & Humans, 叶轻荷 Yè Qīnghé, HypeSound CN Labels, H4N:N/A',
      translations: {
        en: {
          heroTitle: 'Redefining the Sound of Tomorrow.',
          heroSubtitle: 'Hypersound Music is a global collective of independent labels shaping the future of pop, electronic, and underground music. From K-Pop to Phonk, from human emotion to artificial precision.'
        },
        th: {
          heroTitle: 'นิยามใหม่แห่งเสียงดนตรีแห่งอนาคต',
          heroSubtitle: 'Hypersound Music คือกลุ่มค่ายเพลงอิสระระดับโลกที่ร่วมกันสร้างสรรค์อนาคตของดนตรีป็อป อิเล็กทรอนิกส์ และอันเดอร์กราวด์ ตั้งแต่ K-Pop ไปจนถึง Phonk เชื่อมโยงอารมณ์ความรู้สึกของมนุษย์เข้ากับความแม่นยำของเทคโนโลยี'
        },
        zh: {
          heroTitle: '重塑明日之音',
          heroSubtitle: 'Hypersound Music 是一个全球性的独立厂牌联盟，致力于塑造流行、电子与地下音乐的未来。从 K-Pop 到 Phonk，从人类情感的共鸣到人工智能的精准。'
        },
        ko: {
          heroTitle: '내일의 사운드를 재정의하다',
          heroSubtitle: 'Hypersound Music은 팝, 일렉트로닉, 언더그라운드 음악의 미래를 만들어가는 글로벌 독립 음반사 연합입니다. K-Pop부터 Phonk까지, 인간의 감성에서 인공적인 정교함까지.'
        }
      },
      updatedAt: timestamp
    };

    // 2. General Site Settings
    const generalData = {
      siteName: 'Hypersound Music',
      estYear: 'EST. 2025',
      domain: 'hypersound.space',
      copyright: 'Hypersound Music · All rights reserved',
      footerLinks: [
        { label: 'ASAP MUSIC LABEL', url: '/labels/asap-label' },
        { label: 'DRXAMCORE LAB', url: '/labels/drxamcore-lab' },
        { label: 'UN:SEEN RECORDS', url: '/labels/unseen-records' },
        { label: 'HypeSound CN Labels', url: '/labels/hypersound-cn-labels' },
        { label: 'M3AN Division', url: '/labels/m3an-division' },
        { label: 'Kagi Division', url: '/labels/kagi-division' }
      ],
      updatedAt: timestamp
    };

    // 3. Terms & Policies
    const policiesData = {
      terms: `<h2>1. Acceptance of Terms</h2>
<p>By accessing or using Hypersound Music (hypersound.space), its digital content, services, distribution networks, and record label representations, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our platform.</p>

<h2>2. Intellectual Property & Copyright</h2>
<p>All audio masters, visual artwork, artist logos, trademarks, and multimedia assets distributed or showcased on Hypersound Music are protected under international copyright treaties and intellectual property laws. Reproduction, broadcasting, sampling, or commercial exploitation without prior express written licensing from Hypersound Music or respective affiliated artists is strictly prohibited.</p>

<h2>3. Artist Submissions & Demos</h2>
<p>Unsolicited demo submissions submitted through our distribution portal must be 100% original works or properly licensed. The submitting party represents and warrants that their material does not infringe upon any third-party copyright, neighboring rights, or contractual obligations.</p>

<h2>4. Platform Use & Community Conduct</h2>
<p>Users are prohibited from reverse engineering our services, scraping proprietary artist metadata, attempting unauthorized access to internal administrative consoles, or transmitting malicious code.</p>

<h2>5. Limitation of Liability & Amendments</h2>
<p>Hypersound Music reserves the right to modify these terms, update roster information, or terminate digital streams at its sole discretion. Continued use of the platform after modifications constitutes acceptance of the revised terms.</p>`,
      privacy: `<h2>1. Information We Collect</h2>
<p>Hypersound Music values your privacy. We collect minimal personal information necessary to deliver our music streaming, artist management, and demo submission services. This may include your name, email address, artist stage name, social/streaming profile links, and technical usage telemetry (such as IP addresses and browser types).</p>

<h2>2. How We Use Your Information</h2>
<p>Information gathered is utilized solely to review artist demo submissions, communicate distribution contract updates, optimize high-speed streaming infrastructure, and analyze regional catalog demand. We do not sell or monetize personal user data to third-party data brokers.</p>

<h2>3. Third-Party Integrations & Cookies</h2>
<p>Our platform interfaces with trusted third-party services including YouTube Music API, Spotify API, Firebase Cloud Services, and Cloudflare. These third parties may utilize standard functional cookies or tokens in accordance with their respective privacy policies.</p>

<h2>4. Data Retention & Security</h2>
<p>We implement enterprise-grade encryption and access controls to protect your data. Artist demo submissions and communication records are retained only as long as necessary for administrative and copyright licensing verification.</p>

<h2>5. Contact & Privacy Inquiries</h2>
<p>For inquiries regarding data protection, copyright claims, or privacy rights, please reach out to our legal department at <a href="mailto:contact@hypersound.space">contact@hypersound.space</a>.</p>`,
      updatedAt: timestamp
    };

    // Store in app_settings (and attempt settings with fallback catch)
    await Promise.allSettled([
      setDoc(doc(db, 'app_settings', 'homepage'), homepageData, { merge: true }),
      setDoc(doc(db, 'app_settings', 'general'), generalData, { merge: true }),
      setDoc(doc(db, 'app_settings', 'policies'), policiesData, { merge: true }),
      setDoc(doc(db, 'settings', 'homepage'), homepageData, { merge: true }),
      setDoc(doc(db, 'settings', 'general'), generalData, { merge: true }),
      setDoc(doc(db, 'settings', 'policies'), policiesData, { merge: true }),
    ]);

    // Bust cache immediately
    try {
      (revalidateTag as any)('settings', 'max');
      for (const loc of i18n.locales) {
        (revalidatePath as any)(`/${loc}`);
        (revalidatePath as any)(`/${loc}/terms`);
        (revalidatePath as any)(`/${loc}/privacy`);
      }
    } catch {
      // ignore
    }

    return NextResponse.json({
      success: true,
      message: 'Settings seeded successfully into Firestore!',
      seeded: ['app_settings/homepage', 'app_settings/general', 'app_settings/policies'],
      timestamp
    });
  } catch (error: any) {
    console.error('Failed to seed settings:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to seed settings' },
      { status: 500 }
    );
  }
}
