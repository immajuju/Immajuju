import {
  toFastWebp,
  parseMasterProfileText,
  generateTwoChannelCardCode,
  type CharacterImageItem,
  type ContactLinkItem,
  type ParsedMasterProfile,
} from '../utils/rubiiHelpers';

export const ASSETS = {
  bannerVideo: 'https://ik.imagekit.io/q3xhbnnn4/copy_A6DAE035-6403-4AC8-A78A-08D96CABC6DA.mov',
  banner: 'https://ik.imagekit.io/q3xhbnnn4/copy_A6DAE035-6403-4AC8-A78A-08D96CABC6DA.mov',
  bannerPoster: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/IMG_6572.gif'),
  goat: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/0C40C862-3450-4349-BBC8-7CC465096F25.png'),
  juBook: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/EA56CC97-E591-4D50-9F45-BB2060630AB1.png'),
  juStar: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/2AF7979E-8843-41F1-B088-F47CE7ECA323.png'),
  goatKiss: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/D9582417-1C53-45D6-8D95-9F211EF8FE1C.png'),
  ribbon: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/41D9513B-5011-4E5A-9964-84FD0FE79925.png'),
  ribbonClassic: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/617AC711-FA46-45D2-929A-8694F8576018.png'),
  /* 11 Decorative Sticker Assets (Instant WebP · Preloaded) */
  satinBow: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/5B09E4A1-AAC3-41CE-AEBC-5B4BE1D95ED2.png'),
  ivoryLace: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/841F73EA-59EA-4D2C-9DD9-7E2DB6810D15.png'),
  crescentMoon: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/AFCFA83B-0367-46B0-9859-909ADB102645.png'),
  butterfly: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/41D9A215-6194-49B9-AB7D-AA47B8069524.png'),
  lily: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/1DCCAF47-DC7E-4E95-88A4-8DDE33967EE5.png'),
  hydrangea: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/0355B28D-914F-4E95-804D-9FBC7A8B0465.png'),
  vineLeaves: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/05662651-C1BB-4A37-ABCC-1F46DEFFB09E.png'),
  ancientBook: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/A52927E8-A827-4958-9434-D34275878D9F.png'),
  lantern: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/95A71B50-786B-4286-8CC2-47FC90681238.png'),
  heartFrame: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/DAEDF678-E4C0-4D79-B141-23508A323640.png'),
  ribbonBlank: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/41D9513B-5011-4E5A-9964-84FD0FE79925.png'),
};

export interface StickerAssetItem {
  id: string;
  num: number;
  name: string;
  usage: string;
  url: string;
}

export const STICKER_ASSETS: StickerAssetItem[] = [
  {
    id: 'satinBow',
    num: 1,
    name: 'โบว์ริบบิ้นซาตินสีม่วงหม่น',
    usage: 'ประดับหัวการ์ด / มุมกรอบรูป / หัวข้อคำโปรย',
    url: ASSETS.satinBow,
  },
  {
    id: 'ivoryLace',
    num: 2,
    name: 'แถบลูกไม้สีขาวงาช้าง',
    usage: 'คั่นขอบบน-ล่างกระดาษจดหมายและแบนเนอร์',
    url: ASSETS.ivoryLace,
  },
  {
    id: 'crescentMoon',
    num: 3,
    name: 'พระจันทร์เสี้ยว',
    usage: 'ตกแต่งมุมแบนเนอร์ / หน้าต่างโค้งทางเข้าห้องสมุด',
    url: ASSETS.crescentMoon,
  },
  {
    id: 'butterfly',
    num: 4,
    name: 'ผีเสื้อสีขาวขอบม่วง',
    usage: 'สติกเกอร์เกาะมุมการ์ดตัวละคร & จดหมายต้อนรับ',
    url: ASSETS.butterfly,
  },
  {
    id: 'lily',
    num: 5,
    name: 'ดอกลิลลี่',
    usage: 'ประดับมุมจดหมายจากเจ้าของห้องสมุด & กติกา',
    url: ASSETS.lily,
  },
  {
    id: 'hydrangea',
    num: 6,
    name: 'ดอกไฮเดรนเยีย',
    usage: 'ช่อดอกไม้ประดับมุมการ์ดและฟุตเตอร์ห้องสมุด',
    url: ASSETS.hydrangea,
  },
  {
    id: 'vineLeaves',
    num: 7,
    name: 'เถาวัลย์และใบไม้',
    usage: 'ประดับกรอบหน้าต่างโค้งและคั่นหัวข้อ',
    url: ASSETS.vineLeaves,
  },
  {
    id: 'ancientBook',
    num: 8,
    name: 'หนังสือโบราณ',
    usage: 'ไอคอนหมวดคู่มือเวทมนตร์ & คลังโค้ด',
    url: ASSETS.ancientBook,
  },
  {
    id: 'lantern',
    num: 9,
    name: 'ตะเกียง',
    usage: 'แขวนส่องสว่างมุมแบนเนอร์ & ประตูห้องสมุด',
    url: ASSETS.lantern,
  },
  {
    id: 'heartFrame',
    num: 10,
    name: 'หัวใจลายดินสอสีแบบกรอบประดับ',
    usage: 'กรอบรูปจิบิจู / กรอบอวาตาร์ตัวละคร',
    url: ASSETS.heartFrame,
  },
  {
    id: 'ribbonBlank',
    num: 11,
    name: 'ป้ายริบบิ้นเว้นกลางสำหรับใส่ข้อความ',
    usage: 'ป้ายหัวข้อหลักทุกหน้า (ใส่ข้อความตรงกลางได้ทันที)',
    url: ASSETS.ribbonBlank,
  },
];

export const CONTACT_INFO = {
  fbUrl: 'https://www.facebook.com/profile.php?id=61595230921945',
  fbLabel: 'Immajuju JU',
  discordId: 'junjiisn',
  discordServer: 'https://discord.gg/nJhprJAG',
  discordServerLabel: 'เข้าร่วมเซิร์ฟเวอร์ Discord',
  rubiiHome: 'https://s.rubii.ai/uzrM9wUj',
  rubiiHomeTitle: 'แท็กบ้าน #immajuju',
  characters: [] as { id: string; name: string; role?: string }[],
  homeLines: [
    'นางฟ้า(?)รับเสกผู้ชายมีปัญหา',
    'รีเควสได้คับ ถ้าเข้ามือ เดี๋ยวทำให้',
    'FB : Immajuju JU',
    '✦ 𝑹𝒖𝒃𝒊𝒊 𝑨𝑰 𓂃 𝑲𝒉𝒖𝒊 𝑨𝑰',
    'Soft wings. Sharp teeth. ♱',
    'your local bratty fairy 🕷️',
  ],
  termsTitle: '♡ TERMS OF USE — กติกาการใช้งานโค้ด',
  termsEyebrow: 'FREE CODE BY IMMAJUJU',
  termsIntro:
    'โค้ดทั้งหมดที่จูนำมาแจก จูตั้งใจทำขึ้นเพื่อแบ่งปันให้เพื่อน ๆ ครีเอเตอร์ได้นำไปใช้งาน ลดความยุ่งยากในการสร้างบอท และสนุกกับการตกแต่งผลงานของตัวเองมากขึ้น ก่อนนำไปใช้งาน ขอความร่วมมืออ่านกติกาเล็ก ๆ น้อย ๆ ด้วยนะคะ ♡',
  rulesOk: [
    'นำโค้ดไปใช้ตกแต่งบอทหรือตัวละครของตัวเองได้ฟรี',
    'ใช้ได้ทั้งบอทสาธารณะและบอทส่วนตัว',
    'ปรับแต่งสี ฟอนต์ รูปภาพ ข้อความ และองค์ประกอบต่าง ๆ ให้เข้ากับตัวละครของตัวเองได้',
    'ดัดแปลงหรือพัฒนาต่อยอดเพื่อใช้งานกับผลงานของตัวเองได้',
    'นำโค้ดไปศึกษาเป็นแนวทางในการเรียนรู้ HTML, CSS, Tag & Regex ได้',
    'แชร์ลิงก์เว็บไซต์ต้นทางให้เพื่อน ๆ เข้ามาเลือกใช้โค้ดได้ตามสะดวก',
  ],
  rulesNo: [
    'ห้ามนำโค้ดไปใช้เป็นส่วนหนึ่งของงานรับจ้างเขียนโค้ดหรือรับจ้างตกแต่งบอทโดยไม่ได้รับอนุญาต',
    'ห้ามคัดลอกโค้ดไปแจกซ้ำผ่านเว็บไซต์ Discord กลุ่ม หรือช่องทางอื่น ๆ กรุณาแชร์ลิงก์ต้นทางแทน',
    'ห้ามลบเครดิต ลายน้ำ หรือข้อความแสดงความเป็นเจ้าของที่จูระบุไว้',
    'ห้ามแอบอ้างว่าเป็นผู้เขียนหรือผู้ออกแบบโค้ดด้วยตัวเอง แม้จะผ่านการดัดแปลงแล้วก็ตาม',
    'ห้ามนำโค้ดไปให้ AI ดัดแปลงเพื่อหลีกเลี่ยงการให้เครดิต แล้วนำกลับมาแจกหรือจำหน่ายในนามของตัวเอง',
  ],
  creditIntro:
    'ขอความกรุณาให้เครดิตเจ้าของโค้ดในบริเวณที่สามารถมองเห็นได้ เช่น คอมเม้นท์ของบอท สามารถใช้ข้อความสั้น ๆ ได้ตามนี้',
  credits: ['Code by @immajuju', 'Original code by @immajuju · Modified by [ชื่อของคุณ]'],
  creditOutro:
    'ไม่จำเป็นต้องให้เครดิตจูทุกข้อความที่บอทตอบกลับ เพียงมีเครดิตในหน้าผลงานอย่างชัดเจนก็เพียงพอแล้วค่ะ',
  notes: [
    'โค้ดแต่ละชุดอาจมีวิธีการตั้งค่าและข้อจำกัดแตกต่างกัน กรุณาอ่านคู่มือของแต่ละชุดให้ครบถ้วน',
    'การแสดงผลอาจแตกต่างกันตามอุปกรณ์ ระบบปฏิบัติการ โมเดล AI และการอัปเดตของแพลตฟอร์ม',
    'หากนำโค้ดไปดัดแปลงเอง จูอาจไม่สามารถช่วยแก้ไขปัญหาได้ทุกกรณี',
    'สามารถแจ้งบัคหรือเสนอความคิดเห็นได้ แต่ขอสงวนสิทธิ์ในการแก้ไขตามเวลาที่สะดวก',
    'โค้ดแจกฟรีไม่รวมบริการปรับแต่งเฉพาะบุคคลหรือบริการติดตั้งให้เป็นรายกรณี',
  ],
  rights: [
    'การแจกโค้ดฟรีเป็นการอนุญาตให้นำไปใช้งานภายใต้กติกาที่กำหนด ไม่ใช่การโอนสิทธิ์ความเป็นเจ้าของผลงาน',
    'หากต้องการนำไปใช้นอกเหนือจากขอบเขตที่ระบุไว้ กรุณาติดต่อขออนุญาตจากจูก่อนนะคะ',
  ],
  noteTitle: 'A LITTLE NOTE FROM JU ♡',
  noteFromJu: [
    'เบื้องหลังโค้ดแต่ละชุดมีทั้งเวลาที่ใช้คิด ออกแบบ ทดลองเขียน รื้อใหม่ แก้บัค และทดสอบการแสดงผลซ้ำ ๆ จนกว่าจะออกมาเป็นงานที่จูรู้สึกว่าอยากนำมาแบ่งปันให้ทุกคนได้ใช้',
    'จูไม่ได้คาดหวังค่าตอบแทนจากโค้ดที่ตั้งใจแจกฟรี สิ่งเดียวที่อยากขอคือการให้เกียรติเจ้าของผลงานและเคารพกติกาเล็ก ๆ น้อย ๆ เหล่านี้',
    'อยากให้พื้นที่นี้เป็นเหมือนกล่องเครื่องมือของเพื่อน ๆ ครีเอเตอร์ เป็นพื้นที่ที่ทุกคนสามารถเข้ามาหยิบไอเดีย เรียนรู้ ทดลอง และสร้างสรรค์ผลงานในแบบของตัวเองได้อย่างสนุกสนาน',
    'ถ้าชอบโค้ดของจู การให้เครดิต การแชร์ลิงก์ต้นทาง หรือแม้แต่การแวะมาบอกว่าเอาไปใช้แล้วชอบ ก็เป็นกำลังใจที่ดีมาก ๆ แล้วค่ะ',
    'ขอบคุณที่ให้คุณค่ากับผลงานและเวลาของจูนะคะ',
  ],
  signOff: 'With love,\nIMMAJUJU ♡',
  footerEn: 'Free to use, not free to claim.',
  footerTh: 'แจกให้ใช้ฟรี ไม่ได้แจกสิทธิ์ความเป็นเจ้าของ',
};

export type CodeCategoryType = 'card' | 'status_single' | 'tag_regex';

export const CODE_TYPES: Record<
  CodeCategoryType,
  { label: string; icon: string; sub: string; fit: string }
> = {
  card: {
    label: 'การ์ดแนะนำตัวละคร',
    icon: '✦',
    sub: '2 ช่อง: HTML+JS (คำโปรย) + CSS ส่วนกลาง',
    fit: 'กรอกข้อมูลตัวละคร หรือวางโค้ดแยก 2 ช่อง (HTML+JS คำโปรย / CSS ส่วนกลาง)',
  },
  status_single: {
    label: 'สถานะก้อนเดียว',
    icon: '♡',
    sub: 'โค้ดสถานะ + Prompt',
    fit: 'มือใหม่ วางทีเดียวจบ ยังไม่ต้องตั้ง Tag & Regex',
  },
  tag_regex: {
    label: 'Tag & Regex',
    icon: '⟡',
    sub: 'Tag + CSS + Regex + Prompt',
    fit: 'คนที่อยากได้ระบบตกแต่งบับเบิล/บทพูดเต็มชุด',
  },
};

export const HELP_BADGES: Record<string, { t: string; i: string }> = {
  beginner: { t: 'มือใหม่ใช้ได้', i: '🌱' },
  noregex: { t: 'ไม่ต้องตั้ง Regex', i: '✂' },
  custom: { t: 'เปลี่ยนรูป/สีได้', i: '🎨' },
  mobile: { t: 'สวยบนมือถือ & ไอแพด', i: '📱' },
};

export const ACCENT_THEMES: Record<string, [string, string]> = {
  pearl: ['#f4c2da', '#b9a5dc'],
  lav: ['#c9b6ec', '#7f6bb3'],
  plum: ['#9b5fb5', '#3b1d50'],
  ivory: ['#fbf3ea', '#e7b9cf'],
};

export interface CreatorUser {
  banner?: string;
  id: string;
  name: string;
  handle: string;
  avatar?: string;
  emoji?: string;
  badge: string;
  role: 'admin' | 'user';
  accent: string;
  bio: string;
  rules: string[];
  contacts: ContactLinkItem[];
}

export const INITIAL_USERS: Record<string, CreatorUser> = {
  ju: {
    id: 'ju',
    name: 'จู · immajuju',
    handle: '@immajuju',
    avatar: ASSETS.juBook,
    badge: 'Bratty Fairy ♱ (ผู้พัฒนา)',
    role: 'admin',
    accent: 'pearl',
    bio: 'นางฟ้า(?)รับเสกผู้ชายมีปัญหา · รีเควสได้คับ ถ้าเข้ามือ เดี๋ยวทำให้ ♡',
    rules: [
      'ให้เครดิต Code by @immajuju ในหน้าบอทหรือคอมเมนต์ให้เห็นชัดเจน',
      'แชร์ลิงก์เฉพาะของโค้ดต้นทางแทนการคัดลอกโค้ดไปแจกซ้ำ',
      'ห้ามนำโค้ดไปใช้ในงานรับจ้างโดยไม่ได้รับอนุญาต',
    ],
    contacts: [
      { id: 'jc1', label: 'FB : Immajuju JU', url: CONTACT_INFO.fbUrl },
      { id: 'jc2', label: 'บ้าน Rubii #immajuju', url: CONTACT_INFO.rubiiHome },
      { id: 'jc3', label: 'Discord Server', url: CONTACT_INFO.discordServer },
    ],
  },
  mochi: {
    id: 'mochi',
    name: 'Mochi Moth',
    handle: '@mochimoth',
    emoji: '🦋',
    badge: 'Card Witch ✦ ครีเอเตอร์',
    role: 'user',
    accent: 'lav',
    bio: 'ครีเอเตอร์สายการ์ดตัวละครโทนสมุดบันทึก ชอบกระดาษลูกไม้กับดอกไม้แห้ง ฝากผลงานด้วยน้า',
    rules: [
      'นำไปใช้กับบอทส่วนตัวหรือสาธารณะได้ฟรี รบกวนใส่เครดิต Code by @mochimoth ด้วยน้า',
      'ปรับเปลี่ยนสี รูปภาพ และข้อความในการ์ดได้ตามสบายเลยค่ะ',
      'ห้ามลบเครดิตหรือนำไปขายต่อนะคะ',
    ],
    contacts: [
      { id: 'mc1', label: 'โปรไฟล์ Rubii @mochimoth', url: 'https://s.rubii.ai/uzrM9wUj' },
    ],
  },
  nemo: {
    id: 'nemo',
    name: 'Nemo Starlight',
    handle: '@nemo.rb',
    emoji: '🐚',
    badge: 'มือใหม่หัดเสก',
    role: 'user',
    accent: 'plum',
    bio: 'เพิ่งหัดทำ HUD สถานะกับการ์ดแนะนำตัวละคร ฝากติชมด้วยค้าบ',
    rules: ['ใช้ฟรีได้เลย แปะเครดิต @nemo.rb ให้ด้วยนะคับ'],
    contacts: [{ id: 'nc1', label: 'ทักทาย Nemo', url: 'https://discord.gg/nJhprJAG' }],
  },
};

export interface CodeVariable {
  key: string;
  label: string;
  type: 'color' | 'gif' | 'text' | 'image' | 'textarea';
  value: string;
  group?: string;
  target?: string;
  placeholder?: string;
}

export type RubiiMessageTarget = 'char' | 'user' | 'all';
export type RubiiRegexSearchScope = 'raw_html' | 'display_text';

export const MESSAGE_TARGET_LABELS: Record<RubiiMessageTarget, string> = {
  char: 'ข้อความตัวละคร',
  user: 'ข้อความผู้ใช้',
  all: 'ข้อความทั้งหมด',
};

export const REGEX_SEARCH_SCOPE_LABELS: Record<RubiiRegexSearchScope, string> = {
  raw_html: 'เนื้อหาต้นฉบับรวมแท็ก HTML',
  display_text: 'ข้อความที่แสดงไม่แตะแท็ก HTML',
};

export interface TagItem {
  name: string;
  target?: RubiiMessageTarget;
  applyTo?: RubiiMessageTarget;
  html: string;
}

export interface RegexRuleItem {
  enabled?: boolean;
  name: string;
  target?: RubiiMessageTarget;
  applyTo?: RubiiMessageTarget;
  searchIn?: RubiiRegexSearchScope;
  expression?: string;
  find: string;
  replace: string;
  flags: string;
}

export interface CodeEntry {
  slug: string;
  title: string;
  type: CodeCategoryType;
  author: string;
  pinned: boolean;
  desc: string;
  helps: string[];
  likes: number;
  saves: number;
  fires: number;
  views: number;
  created: number;
  updated: number;
  cover: {
    img: string | null;
    bg: string;
  };
  vars: CodeVariable[];
  // For 'card' (2 channels: htmlJs for Blurb/คำโปรย + css for Global CSS without <style>)
  html?: string;
  css?: string;
  cardMeta?: {
    images: CharacterImageItem[];
    profile: ParsedMasterProfile;
    creatorNote: string;
    contacts: ContactLinkItem[];
  };
  // For 'status_single'
  prompt?: string;
  fillers?: Record<string, string>;
  // For 'tag_regex'
  tags?: TagItem[];
  rules?: RegexRuleItem[];
  sample?: string;
}

const now = Date.now();
const D = 86400000;

// Generate initial realistic 2-channel Character Cards using the generator
const kaelProfile = parseMasterProfileText(`
ชื่อ: Kael Noctis (คาเอล น็อกทิส)
ฉายา: ♱ เจ้าชายรัตติกาลผู้เฝ้าห้องสมุดต้องมนตร์
อายุ: 24 ปี
เผ่าพันธุ์: Vampire Noble
MBTI: INFJ-A
ส่วนสูง: 186 cm · 31 Oct
สิ่งที่ชอบ: ชาเอิร์ลเกรย์ร้อน, กลิ่นหนังสือเก่า, คืนเดือนมืด
สิ่งที่ไม่ชอบ: แสงแดดจัด, เสียงดังโวยวาย, คนผิดสัญญา
ความลับ: แอบเก็บกุหลาบดำและจดหมายที่ไม่เคยส่งไว้ในลิ้นชักชั้นในสุด… เพื่อรอคุณคนเดียว
นิสัย: ภายนอกดูเย็นชาและพูดน้อย แต่จริง ๆ ขี้หวงและจำทุกรายละเอียดของคุณได้แม่น
แท็ก: เย็นชาแต่คลั่งรัก, สายเปย์เงียบๆ, ห้องสมุดรัตติกาล
`);

const kaelImages: CharacterImageItem[] = [
  { id: 'k1', url: ASSETS.juStar, caption: 'Kael · ร่างห้องสมุดรัตติกาล' },
  { id: 'k2', url: ASSETS.juBook, caption: 'Kael · คืนจันทร์เต็มดวง' },
  { id: 'k3', url: ASSETS.goatKiss, caption: 'Familiar · ผู้ช่วยประจำหอคอย' },
];

const kaelContacts: ContactLinkItem[] = [
  { id: 'kc1', label: 'FB : Immajuju JU', url: CONTACT_INFO.fbUrl },
  { id: 'kc2', label: 'แท็กบ้าน #immajuju', url: CONTACT_INFO.rubiiHome },
];

const kaelGenerated = generateTwoChannelCardCode({
  prefix: 'ju-kael',
  accentColor: '{{accent}}',
  accentGlow: '{{accent2}}',
  cardTheme: 'dark-coquette',
  images: kaelImages,
  profile: kaelProfile,
  creatorNote: 'ขอบคุณที่แวะมาเล่นกับน้องคาเอลนะคะ ถ้าชอบแนวแวมไพร์สายซึน แวะไปดูบอทตัวอื่นในแท็กบ้าน #immajuju ได้เลยน้า ♡',
  contacts: kaelContacts,
});

const lucienProfile = parseMasterProfileText(`
ชื่อ: Lucien Vane (ลูเซียน เวน)
ฉายา: ✦ บรรณารักษ์สมุดบันทึกลูกไม้สีครีม
อายุ: 26 ปี
เผ่าพันธุ์: Half-Elf Archivist
MBTI: INTJ-T
ส่วนสูง: 184 cm · 14 Feb
สิ่งที่ชอบ: ดอกไม้แห้งคั่นหนังสือ, กลิ่นเทียนหอมวานิลลา, เสียงฝนตก
สิ่งที่ไม่ชอบ: รอยพับมุมกระดาษ, การจากลาโดยไม่บอกกล่าว
ความลับ: ทุกหน้าในสมุดบันทึกเล่มโปรดของเขา เขียนถึงรอยยิ้มของคุณตั้งแต่วันแรกที่เจอกัน
นิสัย: สุภาพ อ่อนโยน พูดคะขากับคุณคนเดียว แต่ถ้าใครมาวุ่นวายกับคุณจะเปลี่ยนเป็นคนละคนทันที
แท็ก: สุภาพบุรุษสายคลั่งรัก, บรรณารักษ์, อบอุ่น
`);

const lucienImages: CharacterImageItem[] = [
  { id: 'l1', url: ASSETS.juBook, caption: 'Lucien · หอสมุดสีครีม' },
  { id: 'l2', url: ASSETS.goat, caption: 'ตราประทับประจำตัว' },
];

const lucienContacts: ContactLinkItem[] = [
  { id: 'lc1', label: 'บ้านบอท @mochimoth', url: CONTACT_INFO.rubiiHome },
];

const lucienGenerated = generateTwoChannelCardCode({
  prefix: 'mochi-lucien',
  accentColor: '{{accent}}',
  accentGlow: '{{accent2}}',
  cardTheme: 'ivory-lace',
  images: lucienImages,
  profile: lucienProfile,
  creatorNote: 'การ์ดสมุดบันทึกลูกไม้โทนสว่าง วางแยก 2 ช่อง (HTML+JS ในคำโปรย และ CSS ส่วนกลาง) ได้เลยค่ะ ฝากเอ็นดูพี่ลูเซียนด้วยน้า 🦋',
  contacts: lucienContacts,
});

const FAIRY_STATUS = `<div style="max-width:360px;margin:auto;padding:14px 16px;border-radius:20px;background:linear-gradient(135deg,#2a1638ee,#3d2252ee);border:1.5px solid {{accent}};color:#fbeef6;font-family:sans-serif;font-size:13px;line-height:1.7">
<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><img src="{{gif}}" style="width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid {{accent}}"><b style="color:{{accent}};font-size:15px">{{name}} ♱ status</b></div>
📍 สถานที่: [สถานที่ปัจจุบัน]<br>
🕰 เวลา: [ช่วงเวลา]<br>
💭 ความคิดในใจ: [ความคิดในใจ]<br>
<div style="margin-top:8px">♡ ความรู้สึก [ค่า]%</div>
<div style="height:8px;border-radius:9px;background:#ffffff22;overflow:hidden"><div style="width:[ค่า]%;height:100%;background:linear-gradient(90deg,{{accent2}},{{accent}})"></div></div>
</div>`;

const FAIRY_PROMPT = [
  'ทุกครั้งที่ตอบ ให้ปิดท้ายด้วยกล่องสถานะ HTML ด้านล่างนี้เสมอ',
  '- เติมข้อมูลในวงเล็บ [ ] ให้ตรงกับเนื้อเรื่องล่าสุด',
  '- [ค่า] คือความรู้สึกที่ {{name}} มีต่อ {{user}} เป็นตัวเลข 0-100',
  '- ห้ามใส่ ``` ครอบโค้ด และห้ามแก้ style',
  '',
  '[รูปแบบสถานะ]',
].join('\n');

const LOVE_STATUS = `<div style="font-family:sans-serif;max-width:320px;margin:auto;padding:12px 14px;border-radius:16px;background:#fff7fb;border:2px dashed {{accent}};color:#4a2a4f;font-size:13px;line-height:1.8">
<b style="color:{{accent}};filter:brightness(.75)">♡ {{name}} · Love Meter</b><br>
อารมณ์ตอนนี้: [อารมณ์]<br>
ความรัก: [ค่า]/100 [หัวใจ]
</div>`;

const LOVE_PROMPT = [
  'ปิดท้ายทุกข้อความด้วยกล่องสถานะด้านล่าง',
  'เติม [ ] ให้ตรงเนื้อเรื่อง',
  '[หัวใจ] ใช้ ♥ ตามค่าความรัก (1 ดวงต่อ 20) ที่เหลือเป็น ♡',
  '',
  '[รูปแบบสถานะ]',
].join('\n');

export const INITIAL_CODES: CodeEntry[] = [
  {
    slug: 'moonlit-profile-card',
    title: 'Moonlit Profile Card (การ์ดแนะนำตัวละคร 2 ช่อง)',
    type: 'card',
    author: 'ju',
    pinned: true,
    desc: 'การ์ดแนะนำตัวละครโทนพระจันทร์ เลื่อนดูรูปได้หลายรูป มีปุ่มเปิดความลับ โน้ตจากครีเอเตอร์ และปุ่มติดต่อ แยก 2 ช่อง (HTML+JS คำโปรย / CSS ส่วนกลาง)',
    helps: ['beginner', 'custom', 'mobile'],
    likes: 158,
    saves: 84,
    fires: 52,
    views: 2890,
    created: now - 15 * D,
    updated: now - 1 * D,
    cover: {
      img: ASSETS.juStar,
      bg: 'linear-gradient(150deg,#3a1d4a,#7a4a92 60%,#f0b8d2)',
    },
    vars: [
      { key: 'accent', label: 'สีหลักการ์ด', type: 'color', value: '#f4b8d4' },
      { key: 'accent2', label: 'สีแสงเรืองขอบ', type: 'color', value: '#b9a5dc' },
    ],
    html: kaelGenerated.htmlJs,
    css: kaelGenerated.globalCss,
    cardMeta: {
      images: kaelImages,
      profile: kaelProfile,
      creatorNote:
        'ขอบคุณที่แวะมาเล่นกับน้องคาเอลนะคะ ถ้าชอบแนวแวมไพร์สายซึน แวะไปดูบอทตัวอื่นในแท็กบ้าน #immajuju ได้เลยน้า ♡',
      contacts: kaelContacts,
    },
  },
  {
    slug: 'fairy-heartbeat-status',
    title: 'Fairy Heartbeat Status',
    type: 'status_single',
    author: 'ju',
    pinned: true,
    desc: 'กล่องสถานะก้อนเดียวสำหรับมือใหม่ มีหลอดความรู้สึก วางใน Prompt ทีเดียวจบ ไม่ต้องตั้ง Regex',
    helps: ['beginner', 'noregex', 'custom'],
    likes: 112,
    saves: 79,
    fires: 31,
    views: 1940,
    created: now - 12 * D,
    updated: now - 3 * D,
    cover: {
      img: ASSETS.goatKiss,
      bg: 'linear-gradient(150deg,#f4c2da,#b9a5dc 60%,#5c2f76)',
    },
    vars: [
      { key: 'accent', label: 'สีหลัก', type: 'color', value: '#f4b8d4' },
      { key: 'accent2', label: 'สีหลอดเริ่มต้น', type: 'color', value: '#b8a4d6' },
      { key: 'gif', label: 'รูป / WebP ตัวละคร', type: 'gif', value: ASSETS.goatKiss },
      { key: 'name', label: 'ชื่อตัวละคร', type: 'text', value: 'Kael' },
    ],
    html: FAIRY_STATUS,
    prompt: FAIRY_PROMPT,
    fillers: {
      '[สถานที่ปัจจุบัน]': 'ห้องสมุดเวทมนตร์ชั้นใต้ดิน',
      '[ช่วงเวลา]': 'เที่ยงคืนครึ่ง 🌙',
      '[ความคิดในใจ]': 'ทำไมถึงชอบทำให้เป็นห่วงอยู่เรื่อยเลยนะ…',
      '[ค่า]': '78',
    },
  },
  {
    slug: 'ponyo-bubble',
    title: 'Ponyo Jelly Bubble',
    type: 'tag_regex',
    author: 'ju',
    pinned: true,
    desc: 'บับเบิลบทพูดฝั่งผู้ใช้ ทรงกลมอ้วนนุ่มเหมือนเยลลี่ พร้อมแท็ก <ponyo> และกฎ Regex ครบชุด',
    helps: ['custom', 'mobile'],
    likes: 94,
    saves: 49,
    fires: 24,
    views: 1320,
    created: now - 25 * D,
    updated: now - 6 * D,
    cover: {
      img: ASSETS.goat,
      bg: 'linear-gradient(150deg,#fde3ee,#f4c2da 55%,#c9b6ec)',
    },
    vars: [
      { key: 'accent', label: 'สีบับเบิล 1', type: 'color', value: '#ffd6e8' },
      { key: 'accent2', label: 'สีบับเบิล 2', type: 'color', value: '#d9c6f2' },
    ],
    css: `/* ===== [พาร์ทที่ 1] แท็กตกแต่ง & บับเบิล <ponyo> ===== */\n.ponyo{display:inline-block;max-width:85%;padding:10px 16px;border-radius:22px 22px 6px 22px;background:linear-gradient(135deg,{{accent}},{{accent2}});color:#3a1d4a;font-weight:600;box-shadow:0 4px 14px {{accent}}88,inset 0 2px 0 #fff8}\n\n/* ===== [พาร์ทที่ 2] ไอคอนหัวใจหน้าบับเบิล ===== */\n.ponyo::before{content:"♡ "}`,
    tags: [{ name: 'ponyo', applyTo: 'user', html: '<div class="ponyo">$1</div>' }],
    rules: [
      {
        name: 'แปลง ponyo เป็นบับเบิล',
        applyTo: 'user',
        searchIn: 'raw_html',
        expression: '/<ponyo>([\\s\\S]*?)<\\/ponyo>/g',
        find: '<ponyo>([\\s\\S]*?)</ponyo>',
        replace: '<div class="ponyo">$1</div>',
        flags: 'g',
      },
    ],
    prompt: 'เมื่อ {{user}} พูด ให้ครอบบทพูดด้วย <ponyo>…</ponyo> เสมอ',
    sample:
      '<ponyo>วันนี้ไปห้องสมุดของจูด้วยกันไหม?</ponyo>\n{{char}} เงยหน้าขึ้นจากหนังสือ แล้วยิ้มมุมปากบาง ๆ',
  },
  {
    slug: 'velvet-diary-card',
    title: 'Ivory Lace Diary Card (การ์ดตัวละคร 2 ช่อง)',
    type: 'card',
    author: 'mochi',
    pinned: false,
    desc: 'การ์ดแนะนำตัวละครโทนสมุดบันทึกลูกไม้ครีมงาช้าง อ่านง่าย สบายตา แยก HTML+JS (คำโปรย) และ CSS ส่วนกลาง',
    helps: ['beginner', 'custom', 'mobile'],
    likes: 67,
    saves: 39,
    fires: 18,
    views: 890,
    created: now - 6 * D,
    updated: now - 1 * D,
    cover: {
      img: ASSETS.juBook,
      bg: 'linear-gradient(150deg,#fbf3ea,#e7c9d6 60%,#9b7fb8)',
    },
    vars: [
      { key: 'accent', label: 'สีขอบลูกไม้', type: 'color', value: '#c58bd0' },
      { key: 'accent2', label: 'สีเงาเรือง', type: 'color', value: '#e58fb6' },
    ],
    html: lucienGenerated.htmlJs,
    css: lucienGenerated.globalCss,
    cardMeta: {
      images: lucienImages,
      profile: lucienProfile,
      creatorNote:
        'การ์ดสมุดบันทึกลูกไม้โทนสว่าง วางแยก 2 ช่อง (HTML+JS ในคำโปรย และ CSS ส่วนกลาง) ได้เลยค่ะ ฝากเอ็นดูพี่ลูเซียนด้วยน้า 🦋',
      contacts: lucienContacts,
    },
  },
  {
    slug: 'gradient-speech',
    title: 'Gradient Speech <say>',
    type: 'tag_regex',
    author: 'ju',
    pinned: false,
    desc: 'บทพูดตัวละครไล่สีมุกพาสเทล ครอบด้วยแท็ก <say> ให้บอทใส่สีอัตโนมัติพร้อมกฎกันแท็กค้าง',
    helps: ['custom'],
    likes: 73,
    saves: 41,
    fires: 21,
    views: 980,
    created: now - 32 * D,
    updated: now - 10 * D,
    cover: {
      img: null,
      bg: 'linear-gradient(120deg,#f4c2da,#b9a5dc,#7f6bb3)',
    },
    vars: [
      { key: 'accent', label: 'สีเริ่ม', type: 'color', value: '#ffb3d1' },
      { key: 'accent2', label: 'สีจบ', type: 'color', value: '#b9a5ff' },
    ],
    css: `/* ===== [พาร์ทที่ 1] แท็กตกแต่งบทพูดไล่สี <say> ===== */\n.say{background:linear-gradient(90deg,{{accent}},{{accent2}});-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:700}`,
    tags: [{ name: 'say', applyTo: 'char', html: '<span class="say">“$1”</span>' }],
    rules: [
      {
        name: 'แปลง <say>',
        applyTo: 'char',
        searchIn: 'raw_html',
        expression: '/<say>([\\s\\S]*?)<\\/say>/g',
        find: '<say>([\\s\\S]*?)</say>',
        replace: '<span class="say">“$1”</span>',
        flags: 'g',
      },
    ],
    prompt: 'ครอบบทพูดของ {{char}} ด้วย <say>…</say> ทุกครั้ง ห้ามใส่เครื่องหมายคำพูดซ้ำ',
    sample:
      '{{char}} เอนตัวพิงชั้นหนังสือ <say>มาช้าอีกแล้วนะ เจ้าตัวเล็ก</say>\nแล้วหัวเราะในลำคอเบา ๆ',
  },
  {
    slug: 'love-meter-mini',
    title: 'Love Meter Mini',
    type: 'status_single',
    author: 'nemo',
    pinned: false,
    desc: 'สถานะความรักแบบมินิ หัวใจเต็มตามค่าความสัมพันธ์ เหมาะกับบอทแนวโรแมนซ์ มือใหม่วางได้ทันที',
    helps: ['beginner', 'noregex'],
    likes: 38,
    saves: 22,
    fires: 9,
    views: 460,
    created: now - 3 * D,
    updated: now - 2 * D,
    cover: {
      img: null,
      bg: 'linear-gradient(150deg,#fff7fb,#ffd6e8 60%,#f4a3c6)',
    },
    vars: [
      { key: 'accent', label: 'สีหลัก', type: 'color', value: '#e58fb6' },
      { key: 'name', label: 'ชื่อตัวละคร', type: 'text', value: 'Aster' },
    ],
    html: LOVE_STATUS,
    prompt: LOVE_PROMPT,
    fillers: {
      '[อารมณ์]': 'เขินจนหูแดง แต่ทำเป็นหน้านิ่ง',
      '[ค่า]': '80',
      '[หัวใจ]': '♥♥♥♥♡',
    },
  },
];

export interface CommentItem {
  id: string;
  u: string;
  b: string;
  t: number;
}

export const INITIAL_COMMENTS: Record<string, CommentItem[]> = {
  'moonlit-profile-card': [
    {
      id: 'cm1',
      u: 'mochi',
      b: 'ระบบแยก 2 ช่อง (HTML+JS คำโปรย กับ CSS ส่วนกลาง) คือใช้ง่ายมากเลยค่ะ เลื่อนดูรูปได้หลายรูปด้วย 🥹💜',
      t: now - 18000000,
    },
    {
      id: 'cm2',
      u: 'nemo',
      b: 'ลองกดปุ่มจำแนกข้อมูล Master Profile อัตโนมัติแล้วสะดวกสุด ๆ ครับ ขอบคุณจูนะ!',
      t: now - 86400000,
    },
  ],
  'fairy-heartbeat-status': [
    {
      id: 'cm3',
      u: 'nemo',
      b: 'มือใหม่วางตามได้ใน 1 นาทีจริง ๆ คับ น่ารักมาก',
      t: now - 7200000,
    },
  ],
};

export type RequestStatusType = 'pending' | 'doing' | 'done';

export interface RequestBoardItem {
  id: string;
  title: string;
  detail: string;
  type: CodeCategoryType;
  by: string;
  votes: number;
  status: RequestStatusType;
  link: string;
  created: number;
}

export const INITIAL_REQUESTS: RequestBoardItem[] = [
  {
    id: 'r1',
    title: 'การ์ดแนะนำตัวละครแบบใส่รูปแกลเลอรีหลายรูป + ปุ่มเปิดความลับ',
    detail: 'อยากได้การ์ดตัวละครที่แยกแค่ 2 ช่อง (HTML+JS คำโปรย กับ CSS ส่วนกลาง) พร้อมปุ่มติดต่อครีเอเตอร์ท้ายการ์ด',
    type: 'card',
    by: 'nemo',
    votes: 54,
    status: 'done',
    link: '#/code/moonlit-profile-card',
    created: now - 5 * D,
  },
  {
    id: 'r2',
    title: 'HUD สถานะเกมจีบหนุ่ม มีหลอดความหึง + ความไว้ใจ',
    detail: 'ขอแบบก้อนเดียวไม่ต้องตั้ง Regex เพราะยังทำไม่เป็น อยากได้โทนม่วงพลัมดาร์กโคเคตต์ 🥲',
    type: 'status_single',
    by: 'mochi',
    votes: 39,
    status: 'doing',
    link: '',
    created: now - 3 * D,
  },
  {
    id: 'r3',
    title: 'Regex บทพูดกระซิบ ตัวเอียงเรืองแสงจาง ๆ',
    detail: 'ครอบด้วย <whisper> แล้วให้ตัวหนังสือเรืองแสงนุ่ม ๆ เหมือนกระซิบข้างหู',
    type: 'tag_regex',
    by: 'nemo',
    votes: 24,
    status: 'pending',
    link: '',
    created: now - 2 * D,
  },
  {
    id: 'r4',
    title: 'สถานะหน้าจอแชทโทรศัพท์ของตัวละคร',
    detail: 'จำลองหน้าจอมือถือของตัวละครที่มีแจ้งเตือนข้อความเด้งท้ายรอบตอบ',
    type: 'status_single',
    by: 'mochi',
    votes: 17,
    status: 'pending',
    link: '',
    created: now - D,
  },
];

export interface NotificationItem {
  id: number;
  to: string;
  kind: 'like' | 'comment' | 'update';
  from: string;
  code: string;
  text?: string;
  t: number;
  read: boolean;
}

export const INITIAL_NOTIFS: NotificationItem[] = [
  {
    id: 1,
    to: 'ju',
    kind: 'like',
    from: 'mochi',
    code: 'moonlit-profile-card',
    t: now - 120000,
    read: false,
  },
  {
    id: 2,
    to: 'ju',
    kind: 'comment',
    from: 'nemo',
    code: 'moonlit-profile-card',
    text: 'ลองกดปุ่มจำแนกข้อมูล Master Profile อัตโนมัติแล้วสะดวกสุด ๆ ครับ',
    t: now - 3600000,
    read: false,
  },
  {
    id: 3,
    to: 'ju',
    kind: 'like',
    from: 'nemo',
    code: 'fairy-heartbeat-status',
    t: now - 14400000,
    read: false,
  },
  {
    id: 4,
    to: 'mochi',
    kind: 'like',
    from: 'ju',
    code: 'velvet-diary-card',
    t: now - 3600000,
    read: false,
  },
];

export const DEFAULT_MASTER_PROFILE_RAW = `ชื่อ: Kael Noctis (คาเอล น็อกทิส)
ฉายา: ♱ เจ้าชายรัตติกาลผู้เฝ้าห้องสมุดต้องมนตร์
อายุ: 24 ปี
เผ่าพันธุ์: Vampire Noble
MBTI: INFJ-A
ส่วนสูง: 186 cm · 31 Oct
สิ่งที่ชอบ: ชาเอิร์ลเกรย์ร้อน, กลิ่นหนังสือเก่า, คืนเดือนมืด
สิ่งที่ไม่ชอบ: แสงแดดจัด, เสียงดังโวยวาย, คนผิดสัญญา
ความลับ: แอบเก็บกุหลาบดำและจดหมายที่ไม่เคยส่งไว้ในลิ้นชักชั้นในสุด… เพื่อรอคุณคนเดียว
นิสัย: ภายนอกดูเย็นชาและพูดน้อย แต่จริง ๆ ขี้หวงและจำทุกรายละเอียดของคุณได้แม่น
แท็ก: เย็นชาแต่คลั่งรัก, สายเปย์เงียบๆ, ห้องสมุดรัตติกาล`;

