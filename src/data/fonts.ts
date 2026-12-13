// src/data/fonts.ts

export type FontLang = 'th' | 'en' | 'both';
export type FontSource = 'google' | 'jsdelivr-css' | 'font-face';
export type FontCategory =
  | 'cute'      // น่ารัก / ลายมือ
  | 'minimal'   // มินิมอล / โมเดิร์น
  | 'serif'     // หรู / Serif / นิยาย
  | 'gothic'    // โกธิก / แฟนตาซี / สยองขวัญ
  | 'mono'      // โมโน / พิกเซล / ระบบ
  | 'special';  // ป้าย / ลูกเล่นพิเศษ

export interface FontFaceVariant {
  url: string;
  format: 'woff2' | 'truetype';
  weight?: number | string;
  style?: 'normal' | 'italic';
}

export interface FontOption {
  id: string;
  label: string;
  family: string;
  fallback: 'sans-serif' | 'serif' | 'cursive' | 'monospace';
  lang: FontLang;
  category: FontCategory;
  source: FontSource;
  googleParam?: string;
  cssUrl?: string;
  fontFaces?: FontFaceVariant[];
  sizeBoost?: number; // สำหรับฟอนต์ SIPA / TF ที่ตัวเล็กกว่าปกติ (+2 ถึง +4px)
}

export const FONT_CATEGORIES: { id: FontCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'cute', label: 'น่ารัก / ลายมือ' },
  { id: 'minimal', label: 'มินิมอล / โมเดิร์น' },
  { id: 'serif', label: 'หรู / Serif / นิยาย' },
  { id: 'gothic', label: 'โกธิก / แฟนตาซี / สยอง' },
  { id: 'mono', label: 'โมโน / พิกเซล / ระบบ' },
  { id: 'special', label: 'ป้าย / ลูกเล่นพิเศษ' },
];

const LAZY = 'https://cdn.jsdelivr.net/gh/lazywasabi/thai-web-fonts@7/fonts';
const SIPA = 'https://cdn.jsdelivr.net/gh/epsilonxe/SIPAFonts@master';
const TF = 'https://cdn.jsdelivr.net/gh/anoochit/suriyan@master/extension-pack4ubuntu/fonts/ttf/ttf-ftpi';

export const FONTS: FontOption[] = [
  // =========================================================================
  // 1. ไทย — Google Fonts (33 ฟอนต์)
  // =========================================================================
  // โกธิก / แฟนตาซี / สยองขวัญ
  { id: 'srisakdi', label: 'Srisakdi (อาลักษณ์โบราณ)', family: 'Srisakdi', fallback: 'serif', lang: 'both', category: 'gothic', source: 'google', googleParam: 'Srisakdi:wght@400;700' },
  { id: 'charmonman', label: 'Charmonman (หางยาวเยือกเย็น)', family: 'Charmonman', fallback: 'cursive', lang: 'both', category: 'gothic', source: 'google', googleParam: 'Charmonman:wght@400;700' },
  { id: 'charm', label: 'Charm (หัวตวัดอ่อนช้อย)', family: 'Charm', fallback: 'cursive', lang: 'both', category: 'gothic', source: 'google', googleParam: 'Charm:wght@400;700' },
  { id: 'chonburi', label: 'Chonburi (หนาหรูวินเทจ)', family: 'Chonburi', fallback: 'serif', lang: 'both', category: 'gothic', source: 'google', googleParam: 'Chonburi' },

  // หรู / Serif / นิยาย
  { id: 'noto-serif-thai', label: 'Noto Serif Thai (นิยายขรึม)', family: 'Noto Serif Thai', fallback: 'serif', lang: 'both', category: 'serif', source: 'google', googleParam: 'Noto+Serif+Thai:wght@400;600;700' },
  { id: 'trirong', label: 'Trirong (มีเชิงหรู)', family: 'Trirong', fallback: 'serif', lang: 'both', category: 'serif', source: 'google', googleParam: 'Trirong:wght@400;600' },
  { id: 'taviraj', label: 'Taviraj (วรรณกรรมคลาสสิก)', family: 'Taviraj', fallback: 'serif', lang: 'both', category: 'serif', source: 'google', googleParam: 'Taviraj:wght@400;600;700' },
  { id: 'pridi', label: 'Pridi (หนังสือพิมพ์/ดราม่า)', family: 'Pridi', fallback: 'serif', lang: 'both', category: 'serif', source: 'google', googleParam: 'Pridi:wght@400;600;700' },
  { id: 'maitree', label: 'Maitree (ย้อนยุคอบอุ่น)', family: 'Maitree', fallback: 'serif', lang: 'both', category: 'serif', source: 'google', googleParam: 'Maitree:wght@400;600;700' },
  { id: 'fahkwang', label: 'Fahkwang (เรียวสูงหรู)', family: 'Fahkwang', fallback: 'sans-serif', lang: 'both', category: 'serif', source: 'google', googleParam: 'Fahkwang:wght@400;600;700' },
  { id: 'kodchasan', label: 'Kodchasan (ผอมเพรียวอาร์ต)', family: 'Kodchasan', fallback: 'sans-serif', lang: 'both', category: 'serif', source: 'google', googleParam: 'Kodchasan:wght@400;600;700' },
  { id: 'thasadith', label: 'Thasadith (โปร่งสไตล์ญี่ปุ่น)', family: 'Thasadith', fallback: 'sans-serif', lang: 'both', category: 'serif', source: 'google', googleParam: 'Thasadith:wght@400;700' },
  { id: 'niramit', label: 'Niramit (อ่อนช้อยละมุน)', family: 'Niramit', fallback: 'sans-serif', lang: 'both', category: 'serif', source: 'google', googleParam: 'Niramit:wght@400;600;700' },

  // ป้าย / ลูกเล่นพิเศษ
  { id: 'pattaya', label: 'Pattaya (ตัวเอียงนีออน/บาร์)', family: 'Pattaya', fallback: 'sans-serif', lang: 'both', category: 'special', source: 'google', googleParam: 'Pattaya' },
  { id: 'koho', label: 'KoHo (เรขาคณิตเก๋ๆ)', family: 'KoHo', fallback: 'sans-serif', lang: 'both', category: 'special', source: 'google', googleParam: 'KoHo:wght@400;600;700' },

  // น่ารัก / ลายมือ
  { id: 'playpen-sans-thai', label: 'Playpen Sans Thai (ลายมือใหม่)', family: 'Playpen Sans Thai', fallback: 'cursive', lang: 'both', category: 'cute', source: 'google', googleParam: 'Playpen+Sans+Thai:wght@400;600;700' },
  { id: 'mali', label: 'Mali (ลายมือซอฟต์)', family: 'Mali', fallback: 'cursive', lang: 'both', category: 'cute', source: 'google', googleParam: 'Mali:wght@400;600;700' },
  { id: 'itim', label: 'Itim (ลายมือสบายตา)', family: 'Itim', fallback: 'cursive', lang: 'both', category: 'cute', source: 'google', googleParam: 'Itim' },
  { id: 'sriracha', label: 'Sriracha (เมจิกขี้เล่น)', family: 'Sriracha', fallback: 'cursive', lang: 'both', category: 'cute', source: 'google', googleParam: 'Sriracha' },
  { id: 'mitr', label: 'Mitr (กลมมนอ่านยาวดี)', family: 'Mitr', fallback: 'sans-serif', lang: 'both', category: 'cute', source: 'google', googleParam: 'Mitr:wght@400;500' },
  { id: 'krub', label: 'Krub (โค้งมนเป็นมิตร)', family: 'Krub', fallback: 'sans-serif', lang: 'both', category: 'cute', source: 'google', googleParam: 'Krub:wght@400;600' },

  // มินิมอล / โมเดิร์น & โมโน / ระบบ
  { id: 'anuphan', label: 'Anuphan (มินิมอล iOS)', family: 'Anuphan', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'Anuphan:wght@400;600;700' },
  { id: 'ibm-plex-sans-thai', label: 'IBM Plex Sans Thai (เรียบเฉียบ)', family: 'IBM Plex Sans Thai', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'IBM+Plex+Sans+Thai:wght@400;600' },
  { id: 'ibm-plex-sans-thai-looped', label: 'IBM Plex Thai Looped (มีหัวคลีน)', family: 'IBM Plex Sans Thai Looped', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'IBM+Plex+Sans+Thai+Looped:wght@400;600;700' },
  { id: 'noto-sans-thai', label: 'Noto Sans Thai (มาตรฐานสากล)', family: 'Noto Sans Thai', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'Noto+Sans+Thai:wght@400;600' },
  { id: 'noto-sans-thai-looped', label: 'Noto Sans Thai Looped (มีหัวสมดุล)', family: 'Noto Sans Thai Looped', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'Noto+Sans+Thai+Looped:wght@400;600;700' },
  { id: 'prompt', label: 'Prompt (คลีนยอดฮิต)', family: 'Prompt', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'Prompt:wght@400;600;700' },
  { id: 'kanit', label: 'Kanit (กระชับแข็งแรง)', family: 'Kanit', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'Kanit:wght@400;600;700' },
  { id: 'k2d', label: 'K2D (สตรีท/มหาลัย)', family: 'K2D', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'K2D:wght@400;600;700' },
  { id: 'bai-jamjuree', label: 'Bai Jamjuree (โมเดิร์นเท่)', family: 'Bai Jamjuree', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'Bai+Jamjuree:wght@400;600' },
  { id: 'athiti', label: 'Athiti (โปร่งมินิมอล)', family: 'Athiti', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'Athiti:wght@400;600' },
  { id: 'sarabun', label: 'Sarabun (เอกสาร/แฟ้มประวัติ)', family: 'Sarabun', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'google', googleParam: 'Sarabun:wght@400;600' },
  { id: 'chakra-petch', label: 'Chakra Petch (เหลี่ยมตัดไซไฟ/HUD)', family: 'Chakra Petch', fallback: 'sans-serif', lang: 'both', category: 'mono', source: 'google', googleParam: 'Chakra+Petch:wght@400;600;700' },

  // =========================================================================
  // 2. ไทย — jsDelivr คลัง lazywasabi (18 ฟอนต์)
  // =========================================================================
  { id: 'line-seed-sans-th', label: 'LINE Seed Sans TH (ฟีลแอปแชทจริง)', family: 'LINE Seed Sans TH', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'jsdelivr-css', cssUrl: `${LAZY}/LINESeedSansTH/LINESeedSansTH.css` },
  { id: 'anakotmai', label: 'Anakotmai (คมเท่)', family: 'Anakotmai', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'jsdelivr-css', cssUrl: `${LAZY}/Anakotmai/Anakotmai.css` },
  { id: 'boon', label: 'Boon (คลีนมาก)', family: 'Boon', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'jsdelivr-css', cssUrl: `${LAZY}/Boon/Boon.css` },
  { id: 'loma', label: 'Loma (กลมใส)', family: 'Loma', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'jsdelivr-css', cssUrl: `${LAZY}/Loma/Loma.css` },
  { id: 'garuda', label: 'Garuda (เรียบชัด)', family: 'Garuda', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'jsdelivr-css', cssUrl: `${LAZY}/Garuda/Garuda.css` },
  { id: 'umpush', label: 'Umpush (กว้างสไตล์ป้าย)', family: 'Umpush', fallback: 'sans-serif', lang: 'both', category: 'special', source: 'jsdelivr-css', cssUrl: `${LAZY}/Umpush/Umpush.css` },
  { id: 'droid-sans-thai', label: 'Droid Sans Thai (แอนดรอยด์เรโทร)', family: 'Droid Sans Thai', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'jsdelivr-css', cssUrl: `${LAZY}/DroidSansThai/DroidSansThai.css` },
  { id: 'tlwg-typewriter', label: 'Tlwg Typewriter (พิมพ์ดีดแฟ้มคดี)', family: 'Tlwg Typewriter', fallback: 'monospace', lang: 'both', category: 'mono', source: 'jsdelivr-css', cssUrl: `${LAZY}/TlwgTypewriter/TlwgTypewriter.css` },
  { id: 'tlwg-typist', label: 'Tlwg Typist (พิมพ์ดีดหัวกลม)', family: 'Tlwg Typist', fallback: 'monospace', lang: 'both', category: 'mono', source: 'jsdelivr-css', cssUrl: `${LAZY}/TlwgTypist/TlwgTypist.css` },
  { id: 'boonjot', label: 'BoonJot (ลายมือจดโน้ต)', family: 'BoonJot', fallback: 'cursive', lang: 'both', category: 'cute', source: 'jsdelivr-css', cssUrl: `${LAZY}/BoonJot/BoonJot.css` },
  { id: 'purisa', label: 'Purisa (ลายมือปากกาเอียง)', family: 'Purisa', fallback: 'cursive', lang: 'both', category: 'cute', source: 'jsdelivr-css', cssUrl: `${LAZY}/Purisa/Purisa.css` },
  { id: 'sawasdee', label: 'Sawasdee (ผอมมนไดอารี่)', family: 'Sawasdee', fallback: 'sans-serif', lang: 'both', category: 'cute', source: 'jsdelivr-css', cssUrl: `${LAZY}/Sawasdee/Sawasdee.css` },
  { id: 'boontook', label: 'BoonTook (ตัวหนาอิมแพกต์)', family: 'BoonTook', fallback: 'sans-serif', lang: 'both', category: 'special', source: 'jsdelivr-css', cssUrl: `${LAZY}/BoonTook/BoonTook.css` },
  { id: 'boontook-mon', label: 'BoonTook Mon (ตัวหนาขอบมนเรโทร)', family: 'BoonTook Mon', fallback: 'sans-serif', lang: 'both', category: 'special', source: 'jsdelivr-css', cssUrl: `${LAZY}/BoonTookMon/BoonTookMon.css` },
  { id: 'chulabhorn-display', label: 'Chulabhorn Likit Display (พาดหัวหรู)', family: 'Chulabhorn Likit Display', fallback: 'serif', lang: 'both', category: 'serif', source: 'jsdelivr-css', cssUrl: `${LAZY}/ChulabhornLikitDisplay/ChulabhornLikitDisplay.css` },
  { id: 'chulabhorn-text', label: 'Chulabhorn Likit Text (อ่านยาวหรู)', family: 'Chulabhorn Likit Text', fallback: 'serif', lang: 'both', category: 'serif', source: 'jsdelivr-css', cssUrl: `${LAZY}/ChulabhornLikitText/ChulabhornLikitText.css` },
  { id: 'kinnari', label: 'Kinnari (นิยายเก่า)', family: 'Kinnari', fallback: 'serif', lang: 'both', category: 'serif', source: 'jsdelivr-css', cssUrl: `${LAZY}/Kinnari/Kinnari.css` },
  { id: 'norasi', label: 'Norasi (วรรณกรรมคลาสสิก)', family: 'Norasi', fallback: 'serif', lang: 'both', category: 'serif', source: 'jsdelivr-css', cssUrl: `${LAZY}/Norasi/Norasi.css` },

  // =========================================================================
  // 3. ไทย — jsDelivr สายแรร์ & ลูกเล่นเฉพาะทาง (10 ฟอนต์)
  // =========================================================================
  { id: 'boonbaan', label: 'BoonBaan (กลมอบอุ่น)', family: 'BoonBaan', fallback: 'sans-serif', lang: 'both', category: 'cute', source: 'jsdelivr-css', cssUrl: 'https://cdn.jsdelivr.net/gh/fontuni/boonbaan@master/css/boonbaan-all.css' },
  { id: 'vain', label: 'Vain (แถบดำเซ็นเซอร์ลับ)', family: 'Vain', fallback: 'sans-serif', lang: 'both', category: 'special', source: 'jsdelivr-css', cssUrl: 'https://cdn.jsdelivr.net/gh/fontuni/vain@master/css/vain-all.css' },
  { id: 'vain-mon', label: 'Vain Mon (แถบดำขอบมน)', family: 'Vain Mon', fallback: 'sans-serif', lang: 'both', category: 'special', source: 'jsdelivr-css', cssUrl: 'https://cdn.jsdelivr.net/gh/fontuni/vain@master/css/vain-all.css' },
  { id: 'rysana-sans', label: 'Rysana Sans (โมเดิร์น Variable)', family: 'Rysana Sans', fallback: 'sans-serif', lang: 'both', category: 'minimal', source: 'jsdelivr-css', cssUrl: 'https://cdn.jsdelivr.net/npm/rysana-type@1.0.1/css/rysana.css' },
  { id: 'rysana-mono', label: 'Rysana Mono (โค้ดรองรับไทย)', family: 'Rysana Mono', fallback: 'monospace', lang: 'both', category: 'mono', source: 'jsdelivr-css', cssUrl: 'https://cdn.jsdelivr.net/npm/rysana-type@1.0.1/css/rysana.css' },
  {
    id: 'plaimanas07',
    label: 'Plaimanas07 (วิจิตรร่วมสมัย + เอียงแท้)',
    family: 'Plaimanas07',
    fallback: 'serif',
    lang: 'both',
    category: 'serif',
    source: 'font-face',
    fontFaces: [
      { url: 'https://cdn.jsdelivr.net/gh/cadsondemak/Plaimanas07@main/fonts/ttf/Plaimanas07-Regular.ttf', format: 'truetype', weight: 400, style: 'normal' },
      { url: 'https://cdn.jsdelivr.net/gh/cadsondemak/Plaimanas07@main/fonts/ttf/Plaimanas07-Italic.ttf', format: 'truetype', weight: 400, style: 'italic' },
    ],
  },
  { id: 'civic-monoline', label: 'Civic Monoline (ป้ายเขียนมือ)', family: 'CivicMonoline', fallback: 'sans-serif', lang: 'both', category: 'special', source: 'font-face', fontFaces: [{ url: 'https://cdn.jsdelivr.net/gh/rcampbellbassac/CivicMonoline@main/fonts/CivicMonoline-Regular.woff2', format: 'woff2' }] },
  { id: 'tuktuk', label: 'TukTuk (ป้ายเส้นซ้อน Inline)', family: 'TukTukThai', fallback: 'sans-serif', lang: 'both', category: 'special', source: 'font-face', fontFaces: [{ url: 'https://cdn.jsdelivr.net/gh/rcampbellbassac/TukTuk@main/fonts/TukTuk-Regular.woff2', format: 'woff2' }] },
  { id: 'krathong', label: 'Krathong (พู่กันวิจิตร)', family: 'KrathongThai', fallback: 'cursive', lang: 'both', category: 'cute', source: 'font-face', fontFaces: [{ url: 'https://cdn.jsdelivr.net/gh/rcampbellbassac/Krathong@main/fonts/Krathong-Regular.woff2', format: 'woff2' }] },
  { id: 'chotmai', label: 'Chotmai (ลายมือปากกาลูกลื่น)', family: 'ChotmaiThai', fallback: 'cursive', lang: 'both', category: 'cute', source: 'font-face', fontFaces: [{ url: 'https://cdn.jsdelivr.net/gh/rcampbellbassac/Chotmai@main/fonts/Chotmai-Regular.woff2', format: 'woff2' }] },

  // =========================================================================
  // 4. ไทย — ชุด SIPA ต้นฉบับ (13 ฟอนต์)
  // =========================================================================
  {
    id: 'sipa-sarabun',
    label: 'TH SarabunNew (เอกสารราชการ)',
    family: 'SipaSarabun',
    fallback: 'sans-serif',
    lang: 'th',
    category: 'minimal',
    source: 'font-face',
    sizeBoost: 4,
    fontFaces: [
      { url: `${SIPA}/THSarabunNew.ttf`, format: 'truetype', weight: 400, style: 'normal' },
      { url: `${SIPA}/THSarabunNew%20Bold.ttf`, format: 'truetype', weight: 700, style: 'normal' },
    ],
  },
  { id: 'sipa-charm', label: 'TH Charm of AU (คัดลายมือต้นฉบับ)', family: 'SipaCharm', fallback: 'cursive', lang: 'th', category: 'gothic', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20Charm%20of%20AU.ttf`, format: 'truetype' }] },
  { id: 'sipa-mali', label: 'TH Mali Grade6 (ลายมือ ป.6 ต้นฉบับ)', family: 'SipaMali', fallback: 'cursive', lang: 'th', category: 'cute', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20Mali%20Grade6.ttf`, format: 'truetype' }] },
  { id: 'sipa-srisakdi', label: 'TH Srisakdi Bold (อาลักษณ์ต้นฉบับ)', family: 'SipaSrisakdi', fallback: 'serif', lang: 'th', category: 'gothic', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20Srisakdi%20Bold.ttf`, format: 'truetype' }] },
  { id: 'sipa-charmonman', label: 'TH Charmonman (หางยาวต้นฉบับ)', family: 'SipaCharmonman', fallback: 'cursive', lang: 'th', category: 'gothic', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20Charmonman.ttf`, format: 'truetype' }] },
  { id: 'sipa-k2d', label: 'TH K2D July8 (โมเดิร์นต้นฉบับ)', family: 'SipaK2D', fallback: 'sans-serif', lang: 'th', category: 'minimal', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20K2D%20July8.ttf`, format: 'truetype' }] },
  { id: 'sipa-chakra', label: 'TH Chakra Petch (เหลี่ยมตัดต้นฉบับ)', family: 'SipaChakra', fallback: 'sans-serif', lang: 'th', category: 'mono', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20Chakra%20Petch.ttf`, format: 'truetype' }] },
  { id: 'sipa-baijam', label: 'TH Baijam (เรียบเท่ต้นฉบับ)', family: 'SipaBaijam', fallback: 'sans-serif', lang: 'th', category: 'minimal', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20Baijam.ttf`, format: 'truetype' }] },
  { id: 'sipa-fahkwang', label: 'TH Fahkwang (ฟ้ากว้างต้นฉบับ)', family: 'SipaFahkwang', fallback: 'sans-serif', lang: 'th', category: 'serif', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20Fahkwang.ttf`, format: 'truetype' }] },
  { id: 'sipa-kodchasal', label: 'TH Kodchasal (คชสารต้นฉบับ)', family: 'SipaKodchasal', fallback: 'sans-serif', lang: 'th', category: 'serif', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20Kodchasal.ttf`, format: 'truetype' }] },
  { id: 'sipa-koho', label: 'TH KoHo (โกโห้ต้นฉบับ)', family: 'SipaKoHo', fallback: 'sans-serif', lang: 'th', category: 'special', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20KoHo.ttf`, format: 'truetype' }] },
  { id: 'sipa-krub', label: 'TH Krub (ครับต้นฉบับ)', family: 'SipaKrub', fallback: 'sans-serif', lang: 'th', category: 'cute', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20Krub.ttf`, format: 'truetype' }] },
  { id: 'sipa-niramit', label: 'TH Niramit AS (นิรมิตต้นฉบับ)', family: 'SipaNiramit', fallback: 'sans-serif', lang: 'th', category: 'serif', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${SIPA}/TH%20Niramit%20AS.ttf`, format: 'truetype' }] },

  // =========================================================================
  // 5. ไทย — ตระกูล TF (9 ฟอนต์ · SIL OFL 1.1)
  // =========================================================================
  { id: 'tf-arluck', label: 'TF Arluck (อาลักษณ์พีเรียด)', family: 'TFArluck', fallback: 'serif', lang: 'th', category: 'gothic', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${TF}/TF%20Arluck.ttf`, format: 'truetype' }] },
  { id: 'tf-nopscript', label: 'TF NopScript (ลายมือวิจิตร)', family: 'TFNopScript', fallback: 'cursive', lang: 'th', category: 'gothic', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${TF}/TF%20NopScript.ttf`, format: 'truetype' }] },
  { id: 'tf-srivichai', label: 'TF Srivichai (ราชวงศ์/ไทยประยุกต์)', family: 'TFSrivichai', fallback: 'serif', lang: 'th', category: 'gothic', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${TF}/TF%20Srivichai.ttf`, format: 'truetype' }] },
  { id: 'tf-phethai', label: 'TF Phethai (พาดหัวหรู/นิตยสาร)', family: 'TFPhethai', fallback: 'serif', lang: 'th', category: 'serif', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${TF}/TF%20Phethai.ttf`, format: 'truetype' }] },
  { id: 'tf-manawika', label: 'TF Manawika (อ่อนช้อย/ดราม่า)', family: 'TFManawika', fallback: 'serif', lang: 'th', category: 'serif', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${TF}/TF%20Manawika.ttf`, format: 'truetype' }] },
  { id: 'tf-uthong', label: 'TF Uthong (นิยายคลาสสิก)', family: 'TFUthong', fallback: 'serif', lang: 'th', category: 'serif', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${TF}/TF%20Uthong.ttf`, format: 'truetype' }] },
  { id: 'tf-pimai', label: 'TF Pimai (ป้าย/โปสเตอร์)', family: 'TFPimai', fallback: 'sans-serif', lang: 'th', category: 'special', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${TF}/TF%20Pimai.ttf`, format: 'truetype' }] },
  { id: 'tf-intanon', label: 'TF Intanon (เรียบสะอาด)', family: 'TFIntanon', fallback: 'sans-serif', lang: 'th', category: 'minimal', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${TF}/TF%20Intanon.ttf`, format: 'truetype' }] },
  { id: 'tf-pimpakarn', label: 'TF Pimpakarn (โค้งมนโรแมนติก)', family: 'TFPimpakarn', fallback: 'serif', lang: 'th', category: 'serif', source: 'font-face', sizeBoost: 4, fontFaces: [{ url: `${TF}/TF%20Pimpakarn.ttf`, format: 'truetype' }] },

  // =========================================================================
  // 6. อังกฤษ — Google Fonts (30 ฟอนต์)
  // =========================================================================
  // หรู / Serif / นิตยสาร (7)
  { id: 'cinzel', label: 'Cinzel (แฟนตาซีหรู/ปราสาท)', family: 'Cinzel', fallback: 'serif', lang: 'en', category: 'serif', source: 'google', googleParam: 'Cinzel:wght@600;700' },
  { id: 'playfair-display', label: 'Playfair Display (นิตยสาร/โรแมนติก)', family: 'Playfair Display', fallback: 'serif', lang: 'en', category: 'serif', source: 'google', googleParam: 'Playfair+Display:ital,wght@0,700;1,700' },
  { id: 'cormorant-garamond', label: 'Cormorant Garamond (ราชวงศ์ผู้ดี)', family: 'Cormorant Garamond', fallback: 'serif', lang: 'en', category: 'serif', source: 'google', googleParam: 'Cormorant+Garamond:ital,wght@0,700;1,700' },
  { id: 'great-vibes', label: 'Great Vibes (ลายเซ็น/จดหมายรัก)', family: 'Great Vibes', fallback: 'cursive', lang: 'en', category: 'serif', source: 'google', googleParam: 'Great+Vibes' },
  { id: 'bodoni-moda', label: 'Bodoni Moda (ปก Vogue)', family: 'Bodoni Moda', fallback: 'serif', lang: 'en', category: 'serif', source: 'google', googleParam: 'Bodoni+Moda:ital,wght@0,700;1,700' },
  { id: 'italiana', label: 'Italiana (เส้นบางหรูหรา)', family: 'Italiana', fallback: 'serif', lang: 'en', category: 'serif', source: 'google', googleParam: 'Italiana' },
  { id: 'im-fell-english-sc', label: 'IM Fell English SC (หนังสือเก่า)', family: 'IM Fell English SC', fallback: 'serif', lang: 'en', category: 'serif', source: 'google', googleParam: 'IM+Fell+English+SC' },

  // โกธิก / สยองขวัญ / ดาร์ก (7)
  { id: 'unifraktur-maguntia', label: 'UnifrakturMaguntia (ดาร์กโกธิก)', family: 'UnifrakturMaguntia', fallback: 'serif', lang: 'en', category: 'gothic', source: 'google', googleParam: 'UnifrakturMaguntia' },
  { id: 'pirata-one', label: 'Pirata One (โกธิกอ่านง่าย)', family: 'Pirata One', fallback: 'cursive', lang: 'en', category: 'gothic', source: 'google', googleParam: 'Pirata+One' },
  { id: 'creepster', label: 'Creepster (สยองขวัญ/ฮาโลวีน)', family: 'Creepster', fallback: 'cursive', lang: 'en', category: 'gothic', source: 'google', googleParam: 'Creepster' },
  { id: 'nosifer', label: 'Nosifer (ตัวเลือดหยด)', family: 'Nosifer', fallback: 'cursive', lang: 'en', category: 'gothic', source: 'google', googleParam: 'Nosifer' },
  { id: 'rubik-wet-paint', label: 'Rubik Wet Paint (สีหยด/เลือดสาด)', family: 'Rubik Wet Paint', fallback: 'cursive', lang: 'en', category: 'gothic', source: 'google', googleParam: 'Rubik+Wet+Paint' },
  { id: 'eater', label: 'Eater (ตัวผุพังหลอนๆ)', family: 'Eater', fallback: 'cursive', lang: 'en', category: 'gothic', source: 'google', googleParam: 'Eater' },
  { id: 'metal-mania', label: 'Metal Mania (อันเดอร์กราวด์/ร็อก)', family: 'Metal Mania', fallback: 'cursive', lang: 'en', category: 'gothic', source: 'google', googleParam: 'Metal+Mania' },

  // โมโน / พิกเซล / ระบบ / Y2K (10)
  { id: 'special-elite', label: 'Special Elite (พิมพ์ดีดหมึกแตก)', family: 'Special Elite', fallback: 'monospace', lang: 'en', category: 'mono', source: 'google', googleParam: 'Special+Elite' },
  { id: 'courier-prime', label: 'Courier Prime (สคริปต์หนัง/แฟ้มคดี)', family: 'Courier Prime', fallback: 'monospace', lang: 'en', category: 'mono', source: 'google', googleParam: 'Courier+Prime:wght@400;700' },
  { id: 'orbitron', label: 'Orbitron (ไซไฟ/บอทระบบ)', family: 'Orbitron', fallback: 'sans-serif', lang: 'en', category: 'mono', source: 'google', googleParam: 'Orbitron:wght@600;700' },
  { id: 'share-tech-mono', label: 'Share Tech Mono (แฮกเกอร์/ดิจิทัล)', family: 'Share Tech Mono', fallback: 'monospace', lang: 'en', category: 'mono', source: 'google', googleParam: 'Share+Tech+Mono' },
  { id: 'unbounded', label: 'Unbounded (ล้ำยุค/Y2K)', family: 'Unbounded', fallback: 'sans-serif', lang: 'en', category: 'mono', source: 'google', googleParam: 'Unbounded:wght@600;800' },
  { id: 'syne', label: 'Syne (แฟชั่น/สตรีท Y2K)', family: 'Syne', fallback: 'sans-serif', lang: 'en', category: 'special', source: 'google', googleParam: 'Syne:wght@700;800' },
  { id: 'silkscreen', label: 'Silkscreen (พิกเซล 8-bit)', family: 'Silkscreen', fallback: 'monospace', lang: 'en', category: 'mono', source: 'google', googleParam: 'Silkscreen:wght@400;700' },
  { id: 'press-start-2p', label: 'Press Start 2P (เกม 8-bit แท้)', family: 'Press Start 2P', fallback: 'monospace', lang: 'en', category: 'mono', source: 'google', googleParam: 'Press+Start+2P' },
  { id: 'vt323', label: 'VT323 (จอ CRT ยุค 90)', family: 'VT323', fallback: 'monospace', lang: 'en', category: 'mono', source: 'google', googleParam: 'VT323' },
  { id: 'bungee-shade', label: 'Bungee Shade (ป้าย 3D มีเงา)', family: 'Bungee Shade', fallback: 'cursive', lang: 'en', category: 'special', source: 'google', googleParam: 'Bungee+Shade' },

  // น่ารัก / พาสเทล / ลายมือ (6)
  { id: 'fredoka', label: 'Fredoka (กลมพองเยลลี่)', family: 'Fredoka', fallback: 'sans-serif', lang: 'en', category: 'cute', source: 'google', googleParam: 'Fredoka:wght@500;600' },
  { id: 'cherry-bomb-one', label: 'Cherry Bomb One (บับเบิล Y2K)', family: 'Cherry Bomb One', fallback: 'cursive', lang: 'en', category: 'cute', source: 'google', googleParam: 'Cherry+Bomb+One' },
  { id: 'pacifico', label: 'Pacifico (พู่กันเรโทร/คาเฟ่)', family: 'Pacifico', fallback: 'cursive', lang: 'en', category: 'cute', source: 'google', googleParam: 'Pacifico' },
  { id: 'caveat', label: 'Caveat (ลายมือโน้ต/โพลารอยด์)', family: 'Caveat', fallback: 'cursive', lang: 'en', category: 'cute', source: 'google', googleParam: 'Caveat:wght@600;700' },
  { id: 'patrick-hand', label: 'Patrick Hand (ลายมือโน้ตคลีน)', family: 'Patrick Hand', fallback: 'cursive', lang: 'en', category: 'cute', source: 'google', googleParam: 'Patrick+Hand' },
  { id: 'gloria-hallelujah', label: 'Gloria Hallelujah (เมจิกขี้เล่น)', family: 'Gloria Hallelujah', fallback: 'cursive', lang: 'en', category: 'cute', source: 'google', googleParam: 'Gloria+Hallelujah' },
];

// =========================================================================
// Helper Functions
// =========================================================================

/** ค้นหาฟอนต์จาก id */
export function getFontById(id?: string): FontOption | undefined {
  if (!id) return undefined;
  return FONTS.find((f) => f.id === id);
}

/** กรองฟอนต์สำหรับปุ่ม Filter ใน UI */
export function filterFonts(options: {
  lang?: FontLang | 'all';
  category?: FontCategory | 'all';
  search?: string;
}): FontOption[] {
  const { lang = 'all', category = 'all', search = '' } = options;
  const q = search.trim().toLowerCase();

  return FONTS.filter((font) => {
    const matchLang =
      lang === 'all' ||
      font.lang === lang ||
      (lang === 'th' && font.lang === 'both') ||
      (lang === 'en' && font.lang === 'both');

    const matchCat = category === 'all' || font.category === category;
    const matchSearch =
      !q ||
      font.label.toLowerCase().includes(q) ||
      font.family.toLowerCase().includes(q);

    return matchLang && matchCat && matchSearch;
  });
}

export interface GenerateFontCssResult {
  /** บล็อก @import และ @font-face (เรียง @import บนสุดตามกฎ Rubii) */
  headCss: string;
  /** ค่า font-family สำหรับหัวข้อ (มี !important) */
  headingFontFamily: string;
  /** ค่า font-family สำหรับเนื้อหา (มี !important) */
  bodyFontFamily: string;
  /** จำนวนกฎ @import + @font-face ที่ใช้ (Rubii ห้ามเกิน 8) */
  ruleCount: number;
  /** true ถ้าจำนวนกฎอยู่ในลิมิตปลอดภัย (<= 8) */
  isRubiiSafe: boolean;
}

/**
 * สร้างโค้ด CSS ฟอนต์ที่ผ่านใน Rubii
 * - ส่ง 1 ตัว (primaryFont) -> ใช้ทั้งกล่อง (หัวข้อ + เนื้อหา)
 * - ส่ง 2 ตัว (primaryFont, bodyFont) -> แยกฟอนต์หัวข้อกับฟอนต์เนื้อหา
 */
export function generateFontCss(
  primaryFont: FontOption | string,
  bodyFont?: FontOption | string,
  extraFonts: string[] = []
): GenerateFontCssResult {
  const heading =
    typeof primaryFont === 'string' ? getFontById(primaryFont) : primaryFont;
  const body =
    bodyFont
      ? typeof bodyFont === 'string'
        ? getFontById(bodyFont)
        : bodyFont
      : heading;

  const selected = [heading, body, ...extraFonts.map(id=>getFontById(id))].filter(
    (f, idx, arr): f is FontOption =>
      Boolean(f) && arr.findIndex((x) => x?.id === f?.id) === idx
  );

  const googleParams: string[] = [];
  const jsdelivrCssUrls = new Set<string>();
  const fontFaceBlocks: string[] = [];

  for (const font of selected) {
    if (font.source === 'google' && font.googleParam) {
      googleParams.push(`family=${font.googleParam}`);
    } else if (font.source === 'jsdelivr-css' && font.cssUrl) {
      jsdelivrCssUrls.add(font.cssUrl);
    } else if (font.source === 'font-face' && font.fontFaces?.length) {
      for (const v of font.fontFaces) {
        const weightLine = v.weight ? ` font-weight: ${v.weight};` : '';
        const styleLine = v.style ? ` font-style: ${v.style};` : '';
        fontFaceBlocks.push(
          `@font-face { font-family: '${font.family}'; src: url('${v.url}') format('${v.format}');${weightLine}${styleLine} font-display: swap; }`
        );
      }
    }
  }

  // เรียง @import ไว้บนสุดเสมอ (มัด Google Fonts ไว้ใน 1 บรรทัด)
  const importLines: string[] = [];
  if (googleParams.length > 0) {
    importLines.push(
      `@import url('https://fonts.googleapis.com/css2?${googleParams.join('&')}&display=swap');`
    );
  }
  for (const url of jsdelivrCssUrls) {
    importLines.push(`@import url('${url}');`);
  }

  const headCss = [...importLines, ...fontFaceBlocks].join('\n');
  const ruleCount = importLines.length + fontFaceBlocks.length;

  // ถ้าหัวข้อเป็นฟอนต์อังกฤษล้วน ให้เติมฟอนต์เนื้อหาเป็น fallback เผื่อพิมพ์ไทยปน
  const headingFontFamily = heading
    ? heading.lang === 'en' && body && body.id !== heading.id
      ? `'${heading.family}', '${body.family}', ${heading.fallback} !important`
      : `'${heading.family}', ${heading.fallback} !important`
    : 'sans-serif !important';

  const bodyFontFamily = body
    ? `'${body.family}', ${body.fallback} !important`
    : 'sans-serif !important';

  return {
    headCss,
    headingFontFamily,
    bodyFontFamily,
    ruleCount,
    isRubiiSafe: ruleCount <= 8,
  };
}
