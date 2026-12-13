export type StickerPartCategory =
  | 'basic'
  | 'lifestyle'
  | 'romance'
  | 'mobile'
  | 'roleplay';

export type StickerPartId =
  // Basic (8 — v48)
  | 'date'
  | 'time'
  | 'location'
  | 'thought'
  | 'moodBar'
  | 'outfit'
  | 'action'
  | 'secret'
  // SP1 (4)
  | 'weather'
  | 'bgm'
  | 'chibi'
  | 'dualGauge'
  // SP2 (6)
  | 'relation'
  | 'inventory'
  | 'quest'
  | 'notif'
  | 'triStats'
  | 'secretDrawer'
  // SP3 (6)
  | 'phoneBar'
  | 'polaroid'
  | 'pulseBpm'
  | 'rpgStatus'
  | 'wallet'
  | 'sceneHint'
  // SP4 (6)
  | 'voiceNote'
  | 'receipt'
  | 'clue'
  | 'dangerAlert'
  | 'socialNote'
  | 'sealedLetter'
  | 'mask'
  | 'pocket'
  | 'encore'
  | 'spoiler'
  | 'promise';

export interface StickerPartConfig {
  origin?:StickerPartId; hidden?:boolean; ink?:string; face?:string; section?:string;
  id: StickerPartId;
  shortKey: string;
  category: StickerPartCategory;
  verifiedBatch: 'v48' | 'SP1' | 'SP2' | 'SP3' | 'SP4' | 'SP5';
  defaultLabel: string;
  defaultEmoji: string;
  sampleValue: string;
  promptRule: string;
  /**
   * 'inline' | 'block' | 'thought' | 'bar' = original shell-adaptive parts
   * 'special_tag' = verified custom Tag Decorator part (SP1–SP4)
   * 'special_regex' = verified custom Regex shortcode part (SP1–SP4)
   */
  kind: 'inline' | 'block' | 'thought' | 'bar' | 'special_tag' | 'special_regex';
  /** Shortcode syntax hint shown on chip for regex parts (e.g., "ชื่อ|ค่า") */
  regexHint?: string;
  enabled: boolean;
  label: string;
  emoji: string;
}

export const STICKER_CATEGORIES: Array<{
  id: 'all' | StickerPartCategory;
  icon: string;
  label: string;
}> = [
  { id: 'all', icon: '✨', label: 'ทั้งหมด' },
  { id: 'basic', icon: '📅', label: 'พื้นฐาน' },
  { id: 'lifestyle', icon: '🎀', label: 'น่ารัก & ไลฟ์สไตล์' },
  { id: 'romance', icon: '💗', label: 'ความสัมพันธ์ & เกจ' },
  { id: 'mobile', icon: '📱', label: 'มือถือ & โซเชียล' },
  { id: 'roleplay', icon: '⚔️', label: 'โรลเพลย์ & เนื้อเรื่อง' },
];

/**
 * คลังสติ๊กเกอร์ที่จูเทสแสดงผลจริงในแอป Rubii AI แล้วทั้งหมด 30 ชิ้น
 * (พื้นฐาน 8 + SP1 4 + SP2 6 + SP3 6 + SP4 6)
 */
export const INITIAL_VERIFIED_STICKERS: StickerPartConfig[] = [
  // ================= BASIC (8) =================
  {
    id: 'date',
    shortKey: 'day',
    category: 'basic',
    verifiedBatch: 'v48',
    defaultLabel: 'วัน',
    defaultEmoji: '📅',
    sampleValue: 'ศุกร์ 14 ก.พ.',
    promptRule: 'วันที่หรือวันในเรื่อง (สั้นๆ <= 18 ตัวอักษร)',
    kind: 'inline',
    enabled: true,
    label: 'วัน',
    emoji: '📅',
  },
  {
    id: 'time',
    shortKey: 'time',
    category: 'basic',
    verifiedBatch: 'v48',
    defaultLabel: 'เวลา',
    defaultEmoji: '🕒',
    sampleValue: '23:42 น.',
    promptRule: 'เวลาปัจจุบันในฉาก (เช่น 23:42 น.)',
    kind: 'inline',
    enabled: true,
    label: 'เวลา',
    emoji: '🕒',
  },
  {
    id: 'location',
    shortKey: 'loc',
    category: 'basic',
    verifiedBatch: 'v48',
    defaultLabel: 'สถานที่',
    defaultEmoji: '📍',
    sampleValue: 'ระเบียงห้องชั้น 12 · ฝนตกปรอยๆ',
    promptRule: 'สถานที่ปัจจุบันสั้นๆ (<= 30 ตัวอักษร)',
    kind: 'block',
    enabled: true,
    label: 'สถานที่',
    emoji: '📍',
  },
  {
    id: 'thought',
    shortKey: 'mind',
    category: 'basic',
    verifiedBatch: 'v48',
    defaultLabel: 'ความคิดในใจ',
    defaultEmoji: '💭',
    sampleValue: 'ทำไมวันนี้เงียบผิดปกติ... หรือกำลังงอนฉันอยู่จริงๆ นะ',
    promptRule: 'ความคิดในใจลึกๆ ของตัวละคร 1 ประโยคสั้นๆ (ไม่ต้องใส่เครื่องหมายคำพูด)',
    kind: 'thought',
    enabled: true,
    label: 'ความคิดในใจ',
    emoji: '💭',
  },
  {
    id: 'moodBar',
    shortKey: 'bar',
    category: 'basic',
    verifiedBatch: 'v48',
    defaultLabel: 'ระดับความหวั่นไหว',
    defaultEmoji: '💗',
    sampleValue: '84',
    promptRule: 'ตัวเลข 0-100 เท่านั้น (ไม่ต้องใส่เครื่องหมาย %)',
    kind: 'bar',
    regexHint: 'ชื่อ|ค่า',
    enabled: true,
    label: 'ระดับความหวั่นไหว',
    emoji: '💗',
  },
  {
    id: 'outfit',
    shortKey: 'fit',
    category: 'basic',
    verifiedBatch: 'v48',
    defaultLabel: 'ชุดที่ใส่',
    defaultEmoji: '👗',
    sampleValue: 'เสื้อเชิ้ตสีดำปลดกระดุมบน + กางเกงสแล็ก',
    promptRule: 'ชุดหรือเครื่องแต่งกายปัจจุบันสั้นๆ',
    kind: 'block',
    enabled: false,
    label: 'ชุดที่ใส่',
    emoji: '👗',
  },
  {
    id: 'action',
    shortKey: 'act',
    category: 'basic',
    verifiedBatch: 'v48',
    defaultLabel: 'ท่าทางตอนนี้',
    defaultEmoji: '✨',
    sampleValue: 'พิงขอบระเบียง มองหน้าคุณไม่วางตา',
    promptRule: 'ท่าทางหรือภาษากายสั้นๆ ของตัวละคร',
    kind: 'block',
    enabled: false,
    label: 'ท่าทางตอนนี้',
    emoji: '✨',
  },
  {
    id: 'secret',
    shortKey: 'sec',
    category: 'basic',
    verifiedBatch: 'v48',
    defaultLabel: 'สถานะลับ',
    defaultEmoji: '🗝️',
    sampleValue: 'แอบเก็บของขวัญไว้ในกระเป๋าเสื้อ',
    promptRule: 'ความลับหรือสิ่งที่ซ่อนอยู่สั้นๆ',
    kind: 'block',
    enabled: false,
    label: 'สถานะลับ',
    emoji: '🗝️',
  },

  // ================= LIFESTYLE (6) =================
  {
    id: 'weather',
    shortKey: 'wth',
    category: 'lifestyle',
    verifiedBatch: 'SP1',
    defaultLabel: 'สภาพอากาศ',
    defaultEmoji: '🌤️',
    sampleValue: 'ฝนตกปรอยๆ · 24°C',
    promptRule: 'สภาพอากาศและอุณหภูมิสั้นๆ (เช่น ฝนตกปรอยๆ · 24°C)',
    kind: 'special_tag',
    enabled: false,
    label: 'สภาพอากาศ',
    emoji: '🌤️',
  },
  {
    id: 'bgm',
    shortKey: 'bgm',
    category: 'lifestyle',
    verifiedBatch: 'SP1',
    defaultLabel: 'เพลงประกอบฉาก (BGM)',
    defaultEmoji: '🎵',
    sampleValue: 'Lover — Taylor Swift',
    promptRule: 'ชื่อเพลงและศิลปินที่เข้ากับบรรยากาศฉากตอนนี้',
    kind: 'special_tag',
    enabled: false,
    label: 'เพลงประกอบฉาก (BGM)',
    emoji: '🎵',
  },
  {
    id: 'chibi',
    shortKey: 'chibi',
    category: 'lifestyle',
    verifiedBatch: 'SP1',
    defaultLabel: 'ช่องรูป Chibi จิ๋ว',
    defaultEmoji: '🧸',
    sampleValue: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&h=200&fit=crop|กำลังแอบมองคุณอยู่เงียบๆ นะ',
    promptRule: 'รูปแบบ ลิงก์รูป|ข้อความจิ๋ว 1 ประโยค (คั่นด้วย |)',
    kind: 'special_regex',
    regexHint: 'ลิงก์รูป|ข้อความ',
    enabled: false,
    label: 'ช่องรูป Chibi จิ๋ว',
    emoji: '🧸',
  },
  {
    id: 'polaroid',
    shortKey: 'polaroid',
    category: 'lifestyle',
    verifiedBatch: 'SP3',
    defaultLabel: 'โพลารอยด์ความทรงจำ',
    defaultEmoji: '📸',
    sampleValue: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&h=360&fit=crop|คืนฝนพรำใต้แสงไฟถนน · 23:42',
    promptRule: 'รูปแบบ ลิงก์รูป|แคปชันใต้ภาพสั้นๆ (คั่นด้วย |)',
    kind: 'special_regex',
    regexHint: 'ลิงก์รูป|แคปชัน',
    enabled: false,
    label: 'โพลารอยด์ความทรงจำ',
    emoji: '📸',
  },
  {
    id: 'receipt',
    shortKey: 'receipt',
    category: 'lifestyle',
    verifiedBatch: 'SP4',
    defaultLabel: 'ใบเสร็จ / บิลคาเฟ่',
    defaultEmoji: '🧾',
    sampleValue: 'ลาเต้เย็น x2 · เค้กสตรอว์เบอร์รี x1|฿345',
    promptRule: 'รูปแบบ รายการสินค้า|ยอดรวม (คั่นด้วย |)',
    kind: 'special_regex',
    regexHint: 'รายการ|ยอดรวม',
    enabled: false,
    label: 'ใบเสร็จ / บิลคาเฟ่',
    emoji: '🧾',
  },
  {
    id: 'wallet',
    shortKey: 'wallet',
    category: 'lifestyle',
    verifiedBatch: 'SP3',
    defaultLabel: 'กระเป๋าเงิน',
    defaultEmoji: '💳',
    sampleValue: '฿4,850 (แอบกันไว้ซื้อของขวัญแล้ว)',
    promptRule: 'ยอดเงินหรือทรัพยากรที่มีอยู่ตอนนี้สั้นๆ',
    kind: 'special_tag',
    enabled: false,
    label: 'กระเป๋าเงิน',
    emoji: '💳',
  },

  // ================= ROMANCE & GAUGES (5) =================
  {
    id: 'dualGauge',
    shortKey: 'dual',
    category: 'romance',
    verifiedBatch: 'SP1',
    defaultLabel: 'เกจคู่ 2 หลอด',
    defaultEmoji: '💖',
    sampleValue: 'ความหวั่นไหว|84|ความไว้ใจ|68',
    promptRule: 'รูปแบบ ชื่อ1|ค่า1|ชื่อ2|ค่า2 (ค่า 0-100 เท่านั้น ห้ามใส่ %)',
    kind: 'special_regex',
    regexHint: 'ชื่อ1|ค่า1|ชื่อ2|ค่า2',
    enabled: false,
    label: 'เกจคู่ 2 หลอด',
    emoji: '💖',
  },
  {
    id: 'relation',
    shortKey: 'rel',
    category: 'romance',
    verifiedBatch: 'SP2',
    defaultLabel: 'สถานะความสัมพันธ์',
    defaultEmoji: '💌',
    sampleValue: 'แฟนเก่าที่ยังหวง · Lv.7',
    promptRule: 'สถานะความสัมพันธ์ปัจจุบันและเลเวลสั้นๆ',
    kind: 'special_tag',
    enabled: false,
    label: 'สถานะความสัมพันธ์',
    emoji: '💌',
  },
  {
    id: 'triStats',
    shortKey: 'tri',
    category: 'romance',
    verifiedBatch: 'SP2',
    defaultLabel: 'ค่าพลัง 3 ช่องแนวนอน',
    defaultEmoji: '📊',
    sampleValue: 'ความหึง|95|ความอ่อนโยน|78|ความอดทน|32',
    promptRule: 'รูปแบบ ชื่อ1|ค่า1|ชื่อ2|ค่า2|ชื่อ3|ค่า3 (ค่า 0-100 เท่านั้น)',
    kind: 'special_regex',
    regexHint: 'ชื่อ1|ค่า1|ชื่อ2|ค่า2|ชื่อ3|ค่า3',
    enabled: false,
    label: 'ค่าพลัง 3 ช่องแนวนอน',
    emoji: '📊',
  },
  {
    id: 'pulseBpm',
    shortKey: 'pulse',
    category: 'romance',
    verifiedBatch: 'SP3',
    defaultLabel: 'มาตรวัดชีพจร BPM',
    defaultEmoji: '❤️‍🔥',
    sampleValue: '118|หัวใจเต้นแรงขึ้นทันทีตอนคุณขยับเข้ามาใกล้',
    promptRule: 'รูปแบบ ตัวเลขBPM|อาการสั้นๆ (คั่นด้วย |)',
    kind: 'special_regex',
    regexHint: 'BPM|อาการ',
    enabled: false,
    label: 'มาตรวัดชีพจร BPM',
    emoji: '❤️‍🔥',
  },
  {
    id: 'secretDrawer',
    shortKey: 'sdraw',
    category: 'romance',
    verifiedBatch: 'SP2',
    defaultLabel: 'ลิ้นชักความลับกดเปิดได้',
    defaultEmoji: '🔒',
    sampleValue: 'จริงๆ แล้วเขาแอบสั่งเค้กสตรอว์เบอร์รีร้านโปรดไว้เซอร์ไพรส์คุณตั้งแต่เมื่อวาน',
    promptRule: 'ความลับที่ซ่อนไว้ให้ผู้ใช้แตะเปิดอ่านเอง 1 ประโยค',
    kind: 'special_tag',
    enabled: false,
    label: 'ลิ้นชักความลับกดเปิดได้',
    emoji: '🔒',
  },

  // ================= MOBILE & SOCIAL (4) =================
  {
    id: 'phoneBar',
    shortKey: 'phone',
    category: 'mobile',
    verifiedBatch: 'SP3',
    defaultLabel: 'แถบสถานะมือถือ',
    defaultEmoji: '📶',
    sampleValue: '5G · BANGKOK|87',
    promptRule: 'รูปแบบ เครือข่ายหรือเมือง|แบต0-100 (คั่นด้วย |)',
    kind: 'special_regex',
    regexHint: 'เครือข่าย|แบต%',
    enabled: false,
    label: 'แถบสถานะมือถือ',
    emoji: '📶',
  },
  {
    id: 'notif',
    shortKey: 'notif',
    category: 'mobile',
    verifiedBatch: 'SP2',
    defaultLabel: 'แจ้งเตือนแชตเข้า',
    defaultEmoji: '📱',
    sampleValue: 'พี่เจ (เพื่อนสนิท)|เฮ้ย สรุปคืนนี้มาปาร์ตี้ปะ หรือติดง้อใครอยู่?',
    promptRule: 'รูปแบบ ชื่อผู้ส่ง|ข้อความแจ้งเตือนสั้นๆ (คั่นด้วย |)',
    kind: 'special_regex',
    regexHint: 'ผู้ส่ง|ข้อความ',
    enabled: false,
    label: 'แจ้งเตือนแชตเข้า',
    emoji: '📱',
  },
  {
    id: 'voiceNote',
    shortKey: 'voice',
    category: 'mobile',
    verifiedBatch: 'SP4',
    defaultLabel: 'ข้อความเสียง Voice Note',
    defaultEmoji: '🎙️',
    sampleValue: '0:14|อย่าเพิ่งนอนนะ... เดี๋ยวฉันแวะซื้อนมอุ่นๆ ขึ้นไปให้ที่ห้อง',
    promptRule: 'รูปแบบ ความยาวเช่น0:14|คำถอดเสียงสั้นๆ (คั่นด้วย |)',
    kind: 'special_regex',
    regexHint: 'เวลา|คำพูด',
    enabled: false,
    label: 'ข้อความเสียง Voice Note',
    emoji: '🎙️',
  },
  {
    id: 'socialNote',
    shortKey: 'social',
    category: 'mobile',
    verifiedBatch: 'SP4',
    defaultLabel: 'โซเชียล / IG Note จิ๋ว',
    defaultEmoji: '💬',
    sampleValue: '@immajuju.bot|ฝนตกแบบนี้ไม่น่าออกไปไหนเลย คิดถึงคนข้างห้องจัง',
    promptRule: 'รูปแบบ @ชื่อแอค|โพสต์สั้นๆ (คั่นด้วย |)',
    kind: 'special_regex',
    regexHint: '@ชื่อแอค|โพสต์',
    enabled: false,
    label: 'โซเชียล / IG Note จิ๋ว',
    emoji: '💬',
  },

  // ================= ROLEPLAY & STORY (7) =================
  {
    id: 'inventory',
    shortKey: 'inv',
    category: 'roleplay',
    verifiedBatch: 'SP2',
    defaultLabel: 'กระเป๋าไอเทม',
    defaultEmoji: '🎒',
    sampleValue: 'กุญแจห้อง 1204 · ร่มพับสีดำ · ลูกอมรสมิ้นต์',
    promptRule: 'ของที่พกติดตัว 2-3 อย่าง คั่นด้วย ·',
    kind: 'special_tag',
    enabled: false,
    label: 'กระเป๋าไอเทม',
    emoji: '🎒',
  },
  {
    id: 'quest',
    shortKey: 'quest',
    category: 'roleplay',
    verifiedBatch: 'SP2',
    defaultLabel: 'ภารกิจฉากนี้',
    defaultEmoji: '🎯',
    sampleValue: 'ง้อให้หายงอนก่อนเที่ยงคืนนี้ให้ได้',
    promptRule: 'เป้าหมายหรือภารกิจของตัวละครในฉากนี้ 1 ประโยค',
    kind: 'special_tag',
    enabled: false,
    label: 'ภารกิจฉากนี้',
    emoji: '🎯',
  },
  {
    id: 'rpgStatus',
    shortKey: 'rpg',
    category: 'roleplay',
    verifiedBatch: 'SP3',
    defaultLabel: 'แถบ RPG HP / MP / Gold',
    defaultEmoji: '⚔️',
    sampleValue: '92|65|1,480 G',
    promptRule: 'รูปแบบ HP0-100|MP0-100|จำนวนเงิน (คั่นด้วย |)',
    kind: 'special_regex',
    regexHint: 'HP|MP|GOLD',
    enabled: false,
    label: 'แถบ RPG HP / MP / Gold',
    emoji: '⚔️',
  },
  {
    id: 'sceneHint',
    shortKey: 'hint',
    category: 'roleplay',
    verifiedBatch: 'SP3',
    defaultLabel: 'คำใบ้ฉากถัดไป',
    defaultEmoji: '💡',
    sampleValue: 'ลองทักเรื่องกล่องกำมะหยี่เล็กๆ ที่โผล่ออกมาจากกระเป๋าเสื้อโค้ตของเขาดูสิ',
    promptRule: 'คำใบ้สั้นๆ สำหรับการโต้ตอบในฉากถัดไป',
    kind: 'special_tag',
    enabled: false,
    label: 'คำใบ้ฉากถัดไป',
    emoji: '💡',
  },
  {
    id: 'clue',
    shortKey: 'clue',
    category: 'roleplay',
    verifiedBatch: 'SP4',
    defaultLabel: 'เบาะแส / หลักฐานคดี',
    defaultEmoji: '🔎',
    sampleValue: 'พบรอยเปื้อนหมึกสีแดงจางๆ บนซองจดหมายที่ถูกซ่อนใต้ลิ้นชัก',
    promptRule: 'เบาะแสหรือหลักฐานที่เพิ่งค้นพบในฉาก',
    kind: 'special_tag',
    enabled: false,
    label: 'เบาะแส / หลักฐานคดี',
    emoji: '🔎',
  },
  {
    id: 'dangerAlert',
    shortKey: 'danger',
    category: 'roleplay',
    verifiedBatch: 'SP4',
    defaultLabel: 'เตือนเรดแฟลก / อันตราย',
    defaultEmoji: '⚠️',
    sampleValue: 'HIGH · 88%|สายตาเขาจ้องคุณนิ่งผิดปกติและเริ่มขยับเข้ามาปิดทางออก',
    promptRule: 'รูปแบบ ระดับ|อาการหรือสถานการณ์ (คั่นด้วย |)',
    kind: 'special_regex',
    regexHint: 'ระดับ|สถานการณ์',
    enabled: false,
    label: 'เตือนเรดแฟลก / อันตราย',
    emoji: '⚠️',
  },
  {
    id: 'sealedLetter',
    shortKey: 'letter',
    category: 'roleplay',
    verifiedBatch: 'SP4',
    defaultLabel: 'จดหมายตราประทับ',
    defaultEmoji: '🕯️',
    sampleValue: 'จงจำไว้ว่าประตูห้องนี้เปิดต้อนรับเจ้าเสมอ ไม่ว่าจะคืนนี้หรือคืนไหนก็ตาม',
    promptRule: 'ข้อความสั้นๆ ในจดหมายหรือคำสาบานแนวแฟนตาซี/โกธิก',
    kind: 'special_tag',
    enabled: false,
    label: 'จดหมายตราประทับ',
    emoji: '🕯️',
  },
  {
    id: 'mask', shortKey: 'mask', category: 'roleplay', verifiedBatch: 'SP5',
    defaultLabel: 'ท่าที vs ความรู้สึกจริง', label: 'ท่าที vs ความรู้สึกจริง', defaultEmoji: '🎭', emoji: '🎭',
    sampleValue: 'ยิ้มแล้วบอกให้ไปสิ|กลัวว่าเธอจะไม่กลับมา', promptRule: 'ท่าทีที่เห็น|ความรู้สึกจริงของตัวละคร คั่นด้วย |',
    kind: 'special_regex', regexHint: 'ท่าที|ความรู้สึกจริง', enabled: false,
  },
  {
    id: 'pocket', shortKey: 'pocket', category: 'roleplay', verifiedBatch: 'SP5',
    defaultLabel: 'ของที่เพิ่งได้มา', label: 'ของที่เพิ่งได้มา', defaultEmoji: '🎒', emoji: '🎒',
    sampleValue: 'คีย์การ์ดสำรอง · รับจากไผ่หน้าลิฟต์', promptRule: 'ระบุของชิ้นล่าสุดที่ได้มาและที่มา ถ้ายังไม่มีให้ตอบว่าว่าง',
    kind: 'special_tag', enabled: false,
  },
  {
    id: 'encore', shortKey: 'encore', category: 'roleplay', verifiedBatch: 'SP5',
    defaultLabel: 'เพลงถัดไป', label: 'เพลงถัดไป', defaultEmoji: '🎵', emoji: '🎵',
    sampleValue: 'คืนฝนพรำ · เมื่อทั้งคู่สบตากัน', promptRule: 'ตั้งชื่อเพลงถัดไปและบอกจังหวะในฉากที่จะเปลี่ยนเพลง',
    kind: 'special_tag', enabled: false,
  },
  {
    id: 'spoiler', shortKey: 'spoiler', category: 'roleplay', verifiedBatch: 'SP5',
    defaultLabel: 'ความลับของซีน', label: 'ความลับของซีน', defaultEmoji: '🔒', emoji: '🔒',
    sampleValue: 'เขาจำรหัสได้ตั้งแต่ครั้งแรก แต่ยังอยากให้เธอเปิดประตูให้', promptRule: 'เผยความลับหนึ่งอย่างที่ตัวละครยังไม่ยอมพูดในฉากนี้',
    kind: 'special_tag', enabled: false,
  },
  {
    id: 'promise', shortKey: 'promise', category: 'roleplay', verifiedBatch: 'SP5',
    defaultLabel: 'สัญญาที่ยังค้าง', label: 'สัญญาที่ยังค้าง', defaultEmoji: '🪢', emoji: '🪢',
    sampleValue: 'กลับไปคืนกุญแจให้เธอก่อนเที่ยงคืน', promptRule: 'สรุปสัญญาที่ยังไม่ได้ทำและกำหนดเวลา ถ้าไม่มีให้ตอบว่าไม่มี',
    kind: 'special_tag', enabled: false,
  },
];
