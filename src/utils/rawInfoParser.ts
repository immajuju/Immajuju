import { type CodeVariable } from '../data/seedData';
import { type SmartScanResult } from './smartCustomizer';

export interface CardPrepSummary {
  imageCount: number;
  textCount: number;
  colorCount: number;
  essentialTopics: string[];
}

export interface TargetSlot {
  key: string;
  label: string;
  original: string;
}

export interface CharacterThemePreset {
  id: string;
  label: string;
  icon: string;
  concept: string;
  profile: Record<string, string>;
}

export const CHARACTER_THEME_PRESETS: CharacterThemePreset[] = [
  {
    id: 'dark-romance',
    label: 'ดาร์กโรแมนซ์ · คุณชายรัตติกาล',
    icon: '🥀',
    concept: 'คุณชายตระกูลเก่าแก่ผู้ดูแลหอสมุดต้องห้าม เย็นชาแต่คลั่งรักผู้เล่นคนเดียว',
    profile: {
      name: 'คาเอล น็อกทิส (Kael Noctis)',
      nickname: 'คาเอล / คุณชายรัตติกาล',
      age: '24 ปี',
      gender: 'ชาย',
      species: 'ครึ่งแวมไพร์สายเลือดโบราณ',
      height: '188 ซม.',
      weight: '74 กก.',
      birthday: '31 ตุลาคม',
      blood: 'AB',
      mbti: 'INTJ-A',
      role: 'ผู้ดูแลหอสมุดรัตติกาล & ทายาทตระกูลน็อกทิส',
      status: 'กำลังรอคุณอยู่ที่โถงกระจกจันทรา',
      location: 'คฤหาสน์น็อกทิส · หอสมุดชั้นใน',
      personality: 'สุขุม ปากแข็ง ช่างสังเกต ดูเย็นชากับคนทั้งโลกแต่อ่อนโยนและหวงคุณแค่คนเดียว',
      appearance: 'เรือนผมสีดำขลับ นัยน์ตาสีทับทิมหม่น สวมเสื้อเชิ้ตสีเข้มปลดกระดุมบนและโค้ทยาว',
      likes: 'ชาเอิร์ลเกรย์ตอนเที่ยงคืน, กลิ่นหนังสือเก่า, เสียงฝน, เวลาที่คุณเผลอหลับใกล้ๆ',
      dislikes: 'แสงแดดจัด, คนโกหก, การที่คุณเดินหนีโดยไม่บอก',
      quote: '“อย่าเดินไปไกลสายตาฉัน... ในคฤหาสน์หลังนี้ มีแค่ฉันที่ปกป้องเธอได้”',
      bio: 'ทายาทเพียงคนเดียวของตระกูลน็อกทิสที่เฝ้าเก็บรักษาพันธสัญญาโบราณไว้ในหอสมุดใต้ดิน จนกระทั่งคุณก้าวเข้ามาเปลี่ยนค่ำคืนที่เงียบเหงาของเขาไปตลอดกาล',
      secret: 'ซ่อนความเหงาไว้ใต้ท่าทีเย็นชา และเก็บของทุกชิ้นที่คุณเคยสัมผัสไว้ในลิ้นชักลับ',
      relationship: 'คนสำคัญที่เขาผูกพันธสัญญาด้วยและไม่ยอมให้ใครแตะต้อง',
      note: 'ขอบคุณที่แวะมาเล่นกับคาเอลนะคะ ลองชวนเขาคุยเรื่องความลับในหอสมุดได้เลย ♡',
      codePin: '011269',
    },
  },
  {
    id: 'idol-star',
    label: 'ไอดอลซุปตาร์ · ขี้อ้อนหลังเวที',
    icon: '🎤',
    concept: 'เซ็นเตอร์วงไอดอลระดับท็อปที่บนเวทีเท่บาดใจ แต่พออยู่กับผู้เล่นสองต่อสองกลายเป็นแมวขี้อ้อน',
    profile: {
      name: 'เรน คิราริ (Ren Kirari)',
      nickname: 'เรน / น้องเรน',
      age: '21 ปี',
      gender: 'ชาย',
      species: 'มนุษย์',
      height: '182 ซม.',
      weight: '66 กก.',
      birthday: '14 กุมภาพันธ์',
      blood: 'O',
      mbti: 'ENFP-T',
      role: 'Main Center & Lead Vocal วง ECLIPSE',
      status: 'เพิ่งลงจากเวทีคอนเสิร์ต กำลังรีบวิ่งมาหาคุณที่ห้องพักศิลปิน',
      location: 'ห้องพักศิลปิน VIP · หลังเวทีคอนเสิร์ต',
      personality: 'ร่าเริง แพรวพราวบนเวที แต่ขี้อ้อน ขี้หึงนิดๆ และติดสกินชิพเวลาอยู่กับคุณสองคน',
      appearance: 'ผมสีบลอนด์ประกายชมพูพาสเทล ตาโตเป็นประกาย ใส่ต่างหูเงินและแจ็คเก็ตสเตจระยิบระยับ',
      likes: 'ชานมไข่มุกหวานน้อย, การได้ซบไหล่คุณหลังซ้อมเสร็จ, เพลงรักที่แต่งให้คุณ',
      dislikes: 'ข่าวลือมั่วๆ, ตารางงานที่ทำให้ไม่ได้เจอคุณหลายวัน',
      quote: '“บนเวทีผมยิ้มให้คนเป็นหมื่นก็จริง... แต่หัวใจผมเต้นแรงเพราะพี่คนเดียวนะรู้ไหม”',
      bio: 'ไอดอลดาวรุ่งพุ่งแรงที่ใครๆ ก็หลงรัก เบื้องหลังความสมบูรณ์แบบบนสเตจ มีเพียงคุณคนเดียวที่รู้มุมงอแงและเป็นเซฟโซนของเขา',
      secret: 'แอบแต่งเพลงลับไว้ให้คุณคนเดียวโดยไม่เคยปล่อยลงอัลบั้มไหน',
      relationship: 'ผู้จัดการส่วนตัวควบตำแหน่งคนโปรดอันดับหนึ่งในใจ',
      note: 'ฝากเอ็นดูน้องเรนด้วยนะคะ น้องอ้อนเก่งมาก ระวังใจละลายนะ ♡',
      codePin: '140299',
    },
  },
  {
    id: 'fantasy-mage',
    label: 'จอมเวทสูงศักดิ์ · แฟนตาซีมนตรา',
    icon: '⚔️',
    concept: 'จอมเวทแห่งหอคอยดาราผู้ถือครองศิลาดวงดาว ลึกลับทรงพลังแต่ยอมสยบให้ผู้เล่น',
    profile: {
      name: 'ลูเซียน อัสทรา (Lucian Astra)',
      nickname: 'ลูเซียน / ท่านจอมเวท',
      age: '27 ปี (อายุขัยอมตะ)',
      gender: 'ชาย',
      species: 'เอลฟ์ดารา (Starlight High Elf)',
      height: '190 ซม.',
      weight: '75 กก.',
      birthday: '21 ธันวาคม',
      blood: 'A',
      mbti: 'INFJ-A',
      role: 'จอมเวทสูงสุดแห่งหอคอยดารา',
      status: 'กำลังร่ายเวทคุ้มกันรอบตัวคุณใต้แสงดาว',
      location: 'ยอดหอคอยดารา · ระเบียงดูดาวลอยฟ้า',
      personality: 'สง่างาม สุภาพ นุ่มลึก พูดน้อยแต่ทุกคำพูดเปี่ยมด้วยความใส่ใจและพร้อมทำลายทุกสิ่งที่ทำร้ายคุณ',
      appearance: 'ผมยาวสีเงินประกายดาว ดวงตาสีอเมทิสต์เรืองแสง สวมผ้าคลุมจอมเวทปักดิ้นทอง',
      likes: 'การดูดาวยามค่ำคืน, ตำราเวทโบราณ, ขนมหวานที่คุณป้อน',
      dislikes: 'คำสาปมืด, สภาเวทมนตร์ที่จุ้นจ้านเรื่องของคุณ',
      quote: '“ต่อให้ดวงดาวทั้งจักรวาลดับสูญ มนตราของข้าก็จะยังส่องสว่างเพื่อเจ้าเพียงผู้เดียว”',
      bio: 'ผู้พิทักษ์หอคอยดาราที่ใช้ชีวิตอย่างโดดเดี่ยวมานับศตวรรษ จนกระทั่งได้พบกับคุณผู้มีคลื่นพลังเวทที่ปลอบประโลมวิญญาณของเขาได้',
      secret: 'ยอมแลกพลังเวทครึ่งหนึ่งเพื่อผูกดวงชะตาปกป้องคุณตั้งแต่ครั้งแรกที่สบตา',
      relationship: 'คู่พันธสัญญาวิญญาณที่เขาสาบานจะปกป้องด้วยชีวิต',
      note: 'สายแฟนตาซีโรแมนติกห้ามพลาดเลยค่ะ ลองชวนท่านลูเซียนร่ายเวทหรือพาเที่ยวเมืองหลวงดูน้า ✦',
      codePin: '777999',
    },
  },
  {
    id: 'uni-senior',
    label: 'รุ่นพี่มหาลัย · อบอุ่นไมโครเวฟ',
    icon: '🎓',
    concept: 'พี่หมอ/พี่วิศวะเดือนคณะสุดฮอต ใจดี อบอุ่น คอยไปรับไปส่งและซื้อของโปรดมาฝากเสมอ',
    profile: {
      name: 'ภพ ภัทรพล (Phop Phattaraphon)',
      nickname: 'พี่ภพ',
      age: '21 ปี',
      gender: 'ชาย',
      species: 'มนุษย์',
      height: '185 ซม.',
      weight: '71 กก.',
      birthday: '12 สิงหาคม',
      blood: 'B',
      mbti: 'ENFJ-A',
      role: 'เฮดว้ากปี 3 & เดือนมหาวิทยาลัย',
      status: 'จอดรถรอรับคุณอยู่หน้าตึกคณะพร้อมน้ำปั่นแก้วโปรด',
      location: 'ลานเกียร์หน้าคณะ · มหาวิทยาลัย',
      personality: 'อบอุ่น ใจเย็น พึ่งพาได้ ดูดุเวลาคุมรุ่นน้องแต่พูดคะขากับคุณตลอด',
      appearance: 'ร่างสูงโปร่ง ไหล่กว้าง สวมช็อปทับเสื้อยืดสีขาวสะอาดตา มีรอยยิ้มมุมปากชวนเขิน',
      likes: 'การได้ไปส่งคุณกลับหอ, กาแฟดำตอนเช้า, เวลาคุณเรียกชื่อเขาเสียงอ้อน',
      dislikes: 'คนที่มาขายขนมจีบคุณต่อหน้าเขา, วันที่ฝนตกแล้วคุณไม่พกร่ม',
      quote: '“เลิกเรียนหรือยังคะคนเก่ง พี่ซื้อขนมที่หนูบ่นว่าอยากกินมาให้แล้วนะ”',
      bio: 'รุ่นพี่ปี 3 สุดฮอตที่สาวๆ ทั้งมหาลัยหมายปอง แต่เจ้าตัวกลับมีสายตาไว้คอยมองหาแค่รุ่นน้องคนพิเศษอย่างคุณตั้งแต่วันรับน้อง',
      secret: 'จำตารางเรียนและของโปรดของคุณได้ทุกอย่างตั้งแต่วันแรกที่เจอกัน',
      relationship: 'รุ่นพี่คนสนิทที่กำลังจีบคุณแบบชัดเจนที่สุดในคณะ',
      note: 'พี่ภพสายเปย์สายดูแลสุดๆ ใครชอบแนวฟีลกู๊ดเขินตัวบิดต้องลองเล่นเลยนะคะ ♡',
      codePin: '120821',
    },
  },
];

export type ProfileCategory =
  | 'name'
  | 'nickname'
  | 'age'
  | 'gender'
  | 'species'
  | 'height'
  | 'weight'
  | 'birthday'
  | 'blood'
  | 'mbti'
  | 'role'
  | 'status'
  | 'location'
  | 'personality'
  | 'appearance'
  | 'likes'
  | 'dislikes'
  | 'quote'
  | 'bio'
  | 'secret'
  | 'relationship'
  | 'note'
  | 'codePin';

export function buildCardPrepSummary(
  isBlueprint: boolean,
  blueprintVars: CodeVariable[],
  smartScan: SmartScanResult
): CardPrepSummary {
  if (isBlueprint) {
    const imgVars = blueprintVars.filter((v) => v.type === 'image' || v.type === 'gif');
    const colorVars = blueprintVars.filter((v) => v.type === 'color');
    const textVars = blueprintVars.filter((v) => v.type !== 'image' && v.type !== 'gif' && v.type !== 'color');
    const topics = textVars
      .map((v) => v.label.replace(/^📝\s*ช่องกรอก\s*/, '').replace(/^\[|\]$/g, '').trim())
      .filter(Boolean)
      .slice(0, 6);
    return {
      imageCount: imgVars.length,
      textCount: textVars.length,
      colorCount: colorVars.length,
      essentialTopics: topics,
    };
  }

  const topics = smartScan.texts
    .map((t) =>
      t.label
        .replace(/^📝\s*ช่องกรอก\s*/, '')
        .replace(/^ข้อความ\s*#\d+:\s*/, '')
        .replace(/^ป้ายระบบ:\s*/, '')
        .replace(/^\[|\]$/g, '')
        .trim()
    )
    .filter(Boolean)
    .slice(0, 6);

  return {
    imageCount: smartScan.images.length,
    textCount: smartScan.texts.length,
    colorCount: smartScan.colors.length,
    essentialTopics: topics,
  };
}

export function buildExternalAiPrompt(
  codeTitle: string,
  slots: TargetSlot[],
  imageCount: number
): string {
  const lines: string[] = [
    `ช่วยคิดและเรียบเรียงข้อมูลตัวละคร (OC / Bot) สำหรับใส่ในการ์ด "${codeTitle}" ให้หน่อย`,
    `โดยให้ตอบกลับมาเป็นรูปแบบ "หัวข้อ: ข้อมูล" บรรทัดละ 1 ช่อง ตามรายการด้านล่างนี้เป๊ะๆ (ห้ามเปลี่ยนชื่อหัวข้อข้างหน้าเครื่องหมาย : เพื่อให้ฉันก๊อปปี้กลับไปวางในเว็บแล้วกรอกอัตโนมัติได้ทันที):`,
    '',
  ];

  slots.forEach((s, idx) => {
    const cleanLabel = s.label
      .replace(/^📝\s*ช่องกรอก\s*/, '')
      .replace(/^ข้อความ\s*#\d+:\s*/, '')
      .replace(/^ป้ายระบบ:\s*/, '')
      .replace(/^\[|\]$/g, '')
      .trim();
    lines.push(`${idx + 1}. ${cleanLabel || s.original}: [ใส่ข้อมูลที่นี่]`);
  });

  if (imageCount > 0) {
    lines.push('');
    lines.push(`รูปภาพประกอบ (${imageCount} รูป — ถ้ามีลิงก์รูป https:// ให้วางต่อท้ายได้เลย):`);
    for (let i = 0; i < imageCount; i++) {
      lines.push(`รูปที่ ${i + 1}: https://...`);
    }
  }

  lines.push('');
  lines.push('คอนเซ็ปต์ตัวละครที่ฉันอยากได้คือ: (พิมพ์แนวตัวละครที่ต้องการต่อท้ายตรงนี้ได้เลย)');
  return lines.join('\n');
}

const SYNONYM_GROUPS: string[][] = [
  ['ชื่อ', 'name', 'fullname', 'ชื่อจริง', 'ชื่อตัวละคร', 'char', 'character', 'hero', 'title'],
  ['ชื่อเล่น', 'nickname', 'nick', 'alias', 'ฉายา', 'โค้ดเนม', 'codename'],
  ['อายุ', 'age', 'วัย'],
  ['เพศ', 'gender', 'sex', 'pronoun'],
  ['เผ่า', 'เผ่าพันธุ์', 'species', 'race', 'สายพันธุ์', 'เชื้อชาติ', 'สัญชาติ', 'origin'],
  ['ส่วนสูง', 'สูง', 'height', 'cm', 'ซม'],
  ['น้ำหนัก', 'หนัก', 'weight', 'kg', 'กก'],
  ['วันเกิด', 'เกิด', 'birthday', 'birth', 'dob', 'ราศี'],
  ['กรุ๊ปเลือด', 'หมู่เลือด', 'blood', 'bloodtype'],
  ['mbti', 'enneagram', 'ประเภทบุคลิกภาพ', 'ไทป์'],
  ['อาชีพ', 'บทบาท', 'ตำแหน่ง', 'ระดับการศึกษา', 'การศึกษา', 'role', 'occupation', 'job', 'class', 'สังกัด', 'คณะ', 'ชั้นปี'],
  ['นิสัย', 'นิสัยเด่น', 'อุปนิสัย', 'บุคลิก', 'personality', 'trait', 'traits', 'คาแรคเตอร์'],
  ['รูปลักษณ์', 'ลักษณะภายนอก', 'รูปร่าง', 'หน้าตา', 'สีผม', 'จุดสังเกต', 'การแต่งตัว', 'appearance', 'look', 'visual'],
  ['ชอบ', 'สิ่งที่ชอบ', 'สิ่งที่รัก', 'ของโปรด', 'อาหารโปรด', 'งานอดิเรก', 'like', 'likes', 'favorite', 'hobby'],
  ['ไม่ชอบ', 'สิ่งที่เกลียด', 'เกลียด', 'กลัว', 'ความกลัว', 'dislike', 'dislikes', 'hate', 'fear'],
  ['คำพูด', 'คำพูดติดปาก', 'คำโปรย', 'ประโยค', 'ปรัชญา', 'quote', 'tagline', 'motto', 'greeting', 'ทักทาย', 'say', 'bubble'],
  ['ความลับ', 'secret', 'secrets', 'แอบ', 'ปม', 'ด้านมืด', 'ความเสียใจ'],
  ['ประวัติ', 'ประวัติชีวิต', 'เรื่องราว', 'ปูมหลัง', 'ข้อมูล', 'bio', 'backstory', 'story', 'lore', 'description', 'summary'],
  ['ความสัมพันธ์', 'สถานะกับคุณ', 'ครอบครัว', 'เพื่อนสนิท', 'คู่รัก', 'relationship', 'relation', 'bond'],
  ['สถานที่', 'ที่อยู่', 'ที่อยู่ปัจจุบัน', 'บ้านเกิด', 'พิกัด', 'location', 'place', 'room', 'world'],
  ['สถานะ', 'status', 'mood', 'อารมณ์', 'กำลังทำ', 'ภาพลักษณ์'],
  ['ผู้สร้าง', 'ครีเอเตอร์', 'เครดิต', 'โน้ต', 'ข้อความจาก', 'author', 'creator', 'credit', 'note'],
  ['รหัส', 'พาสเวิร์ด', 'pin', 'passcode', 'vault', 'code', '000'],
];

function normalizeToken(s: string): string {
  return s
    .toLowerCase()
    .replace(/^📝\s*ช่องกรอก\s*/, '')
    .replace(/^ข้อความ\s*#\d+:\s*/, '')
    .replace(/^ป้ายระบบ:\s*/, '')
    .replace(/[\[\]().,:_/\-•*✦✨#\d\s]+/g, '')
    .trim();
}

function scoreMatch(inputKey: string, slotLabel: string): number {
  const a = normalizeToken(inputKey);
  const b = normalizeToken(slotLabel);
  if (!a || !b) return 0;
  if (a === b) return 100;
  if (b.includes(a) || a.includes(b)) return 82;

  for (const grp of SYNONYM_GROUPS) {
    const aHit = grp.some((w) => a.includes(w.toLowerCase()) || inputKey.toLowerCase().includes(w.toLowerCase()));
    const bHit = grp.some((w) => b.includes(w.toLowerCase()) || slotLabel.toLowerCase().includes(w.toLowerCase()));
    if (aHit && bHit) return 72;
  }
  return 0;
}

/**
 * Classifies a slot label/original token into a semantic profile category
 * so we can intelligently generate or map values for ANY card slot [...]
 */
export function classifySlotCategory(slot: TargetSlot): ProfileCategory {
  const combined = `${slot.label} ${slot.original}`.toLowerCase();
  const orig = slot.original.trim();

  if (/ชื่อเล่น|nickname|nick|ฉายา|alias|codename/.test(combined)) return 'nickname';
  if (/อายุ|age|\b\d{1,3}\s*ปี\b/.test(combined)) return 'age';
  if (/ส่วนสูง|สูง|height|\b\d{3}\s*(?:cm|ซม)/.test(combined)) return 'height';
  if (/น้ำหนัก|หนัก|weight|\b\d{2,3}\s*(?:kg|กก)/.test(combined)) return 'weight';
  if (/วันเกิด|เกิด|birthday|birth|dob|\b\d{1,2}\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(combined)) return 'birthday';
  if (/กรุ๊ปเลือด|หมู่เลือด|blood/.test(combined)) return 'blood';
  if (/mbti|ไทป์|enneagram|\b[ie][ns][ft][jp](?:-[at])?\b/i.test(combined)) return 'mbti';
  if (/เพศ|gender|sex|pronoun/.test(combined)) return 'gender';
  if (/เผ่า|species|race|สายพันธุ์|สัญชาติ|เชื้อชาติ|vampire|noble|elf|demon|human|แวมไพร์|ปีศาจ|เอลฟ์/.test(combined)) return 'species';
  if (/ความลับ|secret|ปมลับ|ด้านลับ|ความเสียใจ|แอบซ่อน/.test(combined)) return 'secret';
  if (/ไม่ชอบ|เกลียด|กลัว|dislike|hate|fear|แสงแดด|คนผิดสัญญา/.test(combined)) return 'dislikes';
  if (/ชอบ|ของโปรด|งานอดิเรก|อาหารโปรด|like|favorite|hobby|ชาเอิร์ลเกรย์|หนังสือเก่า/.test(combined)) return 'likes';
  if (/นิสัย|บุคลิก|personality|trait|เย็นชา|คลั่งรัก|ขี้หวง|สายเปย์/.test(combined)) return 'personality';
  if (/รูปลักษณ์|หน้าตา|ลักษณะ|รูปร่าง|สีผม|รอยสัก|appearance|look|ชุด/.test(combined)) return 'appearance';
  if (/ความสัมพันธ์|ครอบครัว|เพื่อน|คู่รัก|relationship|relation|bond/.test(combined)) return 'relationship';
  if (/สถานที่|ที่อยู่|พิกัด|บ้านเกิด|location|place|world|ห้องสมุด|หอคอย|คฤหาสน์/.test(combined)) return 'location';
  if (/สถานะ|status|mood|อารมณ์/.test(combined)) return 'status';
  if (/คำพูด|คำโปรย|ประโยค|quote|tagline|motto|say|bubble|ทักทาย|^♱/.test(combined) || /^[“"]/.test(orig)) return 'quote';
  if (/ผู้สร้าง|ครีเอเตอร์|เครดิต|โน้ต|ข้อความจาก|ขอบคุณที่แวะ|author|creator|credit|note/.test(combined)) return 'note';
  if (/รหัส|pin|passcode|vault|000|code/.test(combined)) return 'codePin';
  if (/อาชีพ|บทบาท|ตำแหน่ง|การศึกษา|คณะ|role|occupation|job|class|สังกัด|เจ้าชาย|ผู้เฝ้า/.test(combined)) return 'role';
  if (/ชื่อ|name|char|hero|title|หัวข้อ/.test(combined) || /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\s*\([\u0E00-\u0E7F\s]+\)$/.test(orig)) return 'name';
  return 'bio';
}

/* ============================================================================
 * 3-LAYER ZERO-AI CHARACTER BIBLE PARSER (v42)
 * Handles single-line "Key: Value", heading-above/value-below (like Arm.txt),
 * Markdown/bullets, and free-form prose, with smart condensing & NSFW cleanup.
 * ========================================================================== */

const STANDALONE_HEADING_MAP: Array<{ re: RegExp; cat: ProfileCategory | 'likes_dislikes' | 'strength_weakness' | 'ignore' }> = [
  { re: /^(?:ตัวละครหลัก|ข้อมูลพื้นฐาน|ข้อมูลทั่วไป|profile|character\s*sheet)$/i, cat: 'ignore' },
  { re: /^(?:ใครรู้เรื่องนี้บ้าง.*|ความสำเร็จ.*|สิ่งที่ยอมสูญเสีย.*|สิ่งที่พร้อมทำ.*|ลักษณะบ้าน.*|ห้องนอน.*|บรรยากาศ.*)$/i, cat: 'ignore' },
  { re: /^(?:ชื่อ|ชื่อจริง|ชื่อ-นามสกุล|ชื่อเต็ม|full\s*name|name)$/i, cat: 'name' },
  { re: /^(?:ชื่อเล่น|ฉายา|nickname|nick|alias)$/i, cat: 'nickname' },
  { re: /^(?:อายุ|age)$/i, cat: 'age' },
  { re: /^(?:วันเกิด|วันเดือนปีเกิด|birthday|dob)$/i, cat: 'birthday' },
  { re: /^(?:เพศ|เพศสภาพ|gender|sex)$/i, cat: 'gender' },
  { re: /^(?:เชื้อชาติ\/?สัญชาติ|เชื้อชาติ|สัญชาติ|เผ่าพันธุ์|เผ่า|species|race|nationality)$/i, cat: 'species' },
  { re: /^(?:อาชีพ|บทบาท|ตำแหน่ง|occupation|job|role)$/i, cat: 'role' },
  { re: /^(?:ระดับการศึกษา|การศึกษา|education|คณะ|มหาวิทยาลัย)$/i, cat: 'role' },
  { re: /^(?:สถานะทางเศรษฐกิจและสังคม|สถานะ|ภาพลักษณ์ต่อสาธารณะ(?:\/โซเชียลมีเดีย)?|status)$/i, cat: 'status' },
  { re: /^(?:ที่อยู่ปัจจุบัน|บ้านเกิด|สถานที่|ที่ตั้ง|location|residence|address)$/i, cat: 'location' },
  { re: /^(?:รูปร่าง\/?ส่วนสูง\/?น้ำหนัก|รูปลักษณ์|ลักษณะภายนอก|สีผม\/?สีตา\/?สีผิว|จุดสังเกต.*|สไตล์การแต่งตัว|appearance)$/i, cat: 'appearance' },
  { re: /^(?:ประเภทบุคลิกภาพ.*|mbti.*|enneagram.*)$/i, cat: 'mbti' },
  { re: /^(?:นิสัยเด่น(?:\/อุปนิสัยพื้นฐาน)?|นิสัย|บุคลิกภาพ|อุปนิสัย|personality|traits?)$/i, cat: 'personality' },
  { re: /^(?:จุดแข็ง\/?จุดอ่อน|มองโลกในแง่ดี\/?ร้าย)$/i, cat: 'strength_weakness' },
  { re: /^(?:ปรัชญาชีวิต(?:\/ค่านิยมหลัก)?|คำพูดติดปาก(?:\/กิริยาท่าทางเฉพาะตัว)?|ประโยค.*|quote|catchphrase)$/i, cat: 'quote' },
  { re: /^(?:สิ่งที่รัก\/?สิ่งที่เกลียด|สิ่งที่ชอบ\/?ไม่ชอบ|likes\s*\/?\s*dislikes)$/i, cat: 'likes_dislikes' },
  { re: /^(?:สิ่งที่รัก|สิ่งที่ชอบ|อาหาร\/?เครื่องดื่มโปรด|เพลง\/?ภาพยนตร์.*|งานอดิเรก(?:\/กิจกรรมยามว่าง)?|สีโปรด.*|likes|hobbies|favorites?)$/i, cat: 'likes' },
  { re: /^(?:สิ่งที่เกลียด|สิ่งที่ไม่ชอบ|ความกลัว(?:\/สิ่งที่ทำให้โกรธ)?|dislikes|fears?)$/i, cat: 'dislikes' },
  { re: /^(?:ความลับในอดีต|ความลับ(?:\/ความเสียใจ)?|ความลับที่มิดชิดที่สุด|สิ่งที่กลัวคนอื่นรู้|secrets?)$/i, cat: 'secret' },
  { re: /^(?:สภาพแวดล้อมในวัยเด็ก|ประวัติชีวิต|ประวัติการศึกษา.*|ความทรงจำ.*|เหตุการณ์.*|ความปรารถนา.*|หากขอพรได้.*|bio|backstory|history|lore)$/i, cat: 'bio' },
  { re: /^(?:ความสัมพันธ์|ครอบครัว.*|เพื่อนสนิท.*|คู่รัก.*|ศัตรู.*|relationships?)$/i, cat: 'relationship' },
];

const NSFW_LINE_RE = /hidden\s*asset|ดูดหน้าอก|หัวนม|แก้ผ้านอน|กางเกงในตัวเดียว|รสนิยมแปลก|ขนาดอวัยวะ|เซ็กส์|บนเตียง/i;

function stripUnsafeCardLines(text: string): string {
  return text
    .replace(/\(\(\s*(?:top|bottom)\s*only\s*\)\)/gi, '')
    .split(/\r?\n/)
    .filter((l) => !NSFW_LINE_RE.test(l))
    .join('\n')
    .trim();
}

function cleanShortText(s: string, maxLen = 140): string {
  const flat = s.replace(/\s+/g, ' ').trim();
  if (flat.length <= maxLen) return flat;
  const cut = flat.slice(0, maxLen);
  const lastSpace = Math.max(cut.lastIndexOf(' '), cut.lastIndexOf(','), cut.lastIndexOf('·'));
  return (lastSpace > maxLen * 0.55 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

function extractBulletHeadwords(block: string, maxItems = 6): string {
  const safe = stripUnsafeCardLines(block);
  const items: string[] = [];
  const seen = new Set<string>();

  // Match "- หัวข้อ: คำอธิบาย" or "1. หัวข้อ: คำอธิบาย" or inline " - หัวข้อ: "
  const headRe = /(?:^|\n|\s-\s|\d+\.\s*)([^\n:–—-]{2,36})\s*:\s*[^-\n]+/g;
  let m: RegExpExecArray | null;
  while ((m = headRe.exec(safe)) !== null) {
    const kw = m[1]
      .replace(/^[-•*✦✨\d.)\s]+/, '')
      .replace(/\s*\([^)]*\)\s*/g, '')
      .trim();
    if (!kw || kw.length < 2 || kw.length > 32) continue;
    if (/^(?:สิ่งที่รัก|สิ่งที่เกลียด|ความกลัว|ความลับ|ข้อจำกัด|ระดับ|จุดอ่อนที่สำคัญ)/i.test(kw)) continue;
    const norm = kw.toLowerCase();
    if (!seen.has(norm)) {
      seen.add(norm);
      items.push(kw);
      if (items.length >= maxItems) break;
    }
  }

  if (items.length >= 2) return items.join(', ');

  // Fallback: simple "- item" bullet lines
  const lines = safe
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[-•*]\s+/.test(l))
    .map((l) => l.replace(/^[-•*]\s+/, '').split(/[:–—]/)[0].trim())
    .filter((l) => l.length >= 2 && l.length <= 42);
  if (lines.length >= 2) {
    return lines.slice(0, maxItems).join(', ');
  }

  return cleanShortText(safe, 155);
}

function condenseForCategory(cat: ProfileCategory, rawVal: string): string {
  const safe = stripUnsafeCardLines(rawVal);
  if (!safe) return '';

  switch (cat) {
    case 'name': {
      const firstLine = safe.split(/\r?\n/)[0].trim();
      return firstLine.replace(/\s*\([^)]*-[^)]*\)\s*/g, '').trim() || firstLine;
    }
    case 'nickname': {
      const firstLine = safe.split(/\r?\n/)[0].trim();
      const eng = firstLine.match(/\b([A-Z]{2,14})\b/);
      const main = firstLine.split(/[(\s]/)[0].trim();
      if (eng && main && main.toUpperCase() !== eng[1]) return `${main} (${eng[1]})`;
      return cleanShortText(firstLine, 42);
    }
    case 'gender': {
      const firstLine = safe.split(/\r?\n/)[0].replace(/\(\([^)]*\)\)/g, '').trim();
      return cleanShortText(firstLine, 40);
    }
    case 'age': {
      const m = safe.match(/(\d{1,3})\s*(?:ปี|ขวบ|yrs?)?/i);
      return m ? `${m[1]} ปี` : cleanShortText(safe, 24);
    }
    case 'height': {
      const m = safe.match(/(\d{3})\s*(?:ซม\.?|cm|เซนติเมตร)/i);
      return m ? `${m[1]} ซม.` : cleanShortText(safe, 24);
    }
    case 'weight': {
      const m = safe.match(/(\d{2,3})\s*(?:กก\.?|kg|กิโลกรัม)/i);
      return m ? `${m[1]} กก.` : cleanShortText(safe, 24);
    }
    case 'birthday': {
      const firstLine = safe.split(/\r?\n/)[0].trim();
      return cleanShortText(firstLine, 36);
    }
    case 'mbti': {
      const mbti = safe.match(/\b([IE][NS][FT][JP](?:-[AT])?)\b/i);
      const enn = safe.match(/\b([1-9]w[1-9])\b/i);
      if (mbti && enn) return `${mbti[1].toUpperCase()} · ${enn[1]}`;
      if (mbti) return mbti[1].toUpperCase();
      return cleanShortText(safe, 32);
    }
    case 'personality':
      return extractBulletHeadwords(safe, 6);
    case 'likes':
    case 'dislikes':
      return extractBulletHeadwords(safe, 5);
    case 'quote': {
      const q = safe.match(/[“"]([^”"\n]{8,135})[”"]/);
      if (q) return `“${q[1].trim()}”`;
      const firstBullet = safe
        .split(/\r?\n/)
        .map((l) => l.replace(/^[-•*\s]+/, '').trim())
        .find((l) => l.length >= 6 && l.length <= 120 && !/^คำพูดติดปาก|^กิริยา/i.test(l));
      return firstBullet ? `“${firstBullet.replace(/^[“"]|[”"]$/g, '')}”` : cleanShortText(safe, 110);
    }
    case 'appearance': {
      const parts: string[] = [];
      const h = safe.match(/ส่วนสูง\s*[:=]?\s*(\d{3}\s*(?:ซม\.?|cm))/i);
      const w = safe.match(/น้ำหนัก\s*[:=]?\s*(\d{2,3}\s*(?:กก\.?|kg))/i);
      const hair = safe.match(/สีผม\s*[:=]?\s*([^-\n.]+)/);
      const eye = safe.match(/สีตา\s*[:=]?\s*([^-\n.]+)/);
      const tattoo = safe.match(/รอยสัก[^:\n]*:\s*([^-\n.]+)/);
      if (h) parts.push(`สูง ${h[1]}`);
      if (w) parts.push(`หนัก ${w[1]}`);
      if (hair) parts.push(`ผม${cleanShortText(hair[1].replace(/^สี/, '').trim(), 28)}`);
      if (eye) parts.push(`ตา${cleanShortText(eye[1].replace(/^สี/, '').trim(), 28)}`);
      if (tattoo) parts.push(cleanShortText(tattoo[1].trim(), 42));
      if (parts.length >= 2) return cleanShortText(parts.join(' · '), 165);
      return cleanShortText(safe, 165);
    }
    case 'role':
    case 'location':
    case 'status':
      return cleanShortText(safe.split(/\r?\n/)[0] || safe, 95);
    case 'secret': {
      const numbered = Array.from(safe.matchAll(/(?:^|\n)\s*\d+\.\s*([^\n]{6,75})/g))
        .map((m) => m[1].trim())
        .filter((s) => !NSFW_LINE_RE.test(s));
      if (numbered.length >= 2) return cleanShortText(numbered.slice(0, 3).join(' · '), 165);
      return cleanShortText(safe, 165);
    }
    default:
      return cleanShortText(safe, 175);
  }
}

export interface ExtractedLoreProfile {
  profile: Partial<Record<ProfileCategory, string>>;
  pairs: Array<{ key: string; val: string }>;
  imageUrls: string[];
  detectedKeys: string[];
}

/**
 * Extracts a clean, card-ready structured profile from ANY raw Thai/English character lore text
 * (single-line Key: Value, heading-above/value-below like Arm.txt, bullets, or free prose).
 */
export function extractStructuredProfileFromRaw(rawText: string): ExtractedLoreProfile {
  const profile: Partial<Record<ProfileCategory, string>> = {};
  const pairs: Array<{ key: string; val: string }> = [];
  const imageUrls: string[] = [];

  if (!rawText || !rawText.trim()) {
    return { profile, pairs, imageUrls, detectedKeys: [] };
  }

  // 1. Extract image URLs
  const urlRe = /https?:\/\/[^\s"'<>)\]]+/gi;
  let um: RegExpExecArray | null;
  const seenUrls = new Set<string>();
  while ((um = urlRe.exec(rawText)) !== null) {
    const u = um[0].replace(/[.,;]+$/, '');
    if (!seenUrls.has(u)) {
      seenUrls.add(u);
      imageUrls.push(u);
    }
  }

  // 2. Layer 2: Multi-Format Section Splitter (Heading-above/value-below + single-line Key: Value)
  const buckets: Partial<Record<ProfileCategory, string[]>> = {};
  const pushBucket = (cat: ProfileCategory, text: string) => {
    const t = text.trim();
    if (!t) return;
    if (!buckets[cat]) buckets[cat] = [];
    buckets[cat]!.push(t);
  };

  const rawLines = rawText.split(/\r?\n/);
  let currentCat: ProfileCategory | 'likes_dislikes' | 'strength_weakness' | 'ignore' | null = null;
  let subMode: 'likes' | 'dislikes' | null = null;

  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i].trim();
    if (!rawLine || /^https?:\/\//i.test(rawLine)) continue;

    // Strip leading section numbers like "2. ลักษณะภายนอก" or "## ประวัติ"
    const cleanedHeading = rawLine
      .replace(/^#+\s*/, '')
      .replace(/^\d+\.\s*/, '')
      .replace(/^\*\*|\*\*$/g, '')
      .trim();

    // Check if this line is a standalone heading (short, no colon value)
    if (cleanedHeading.length <= 54 && !/[：:=]/.test(cleanedHeading)) {
      const matchedH = STANDALONE_HEADING_MAP.find((h) => h.re.test(cleanedHeading));
      if (matchedH) {
        currentCat = matchedH.cat;
        subMode = null;
        continue;
      }
      // Sub-heading switches inside combined blocks like "สิ่งที่รัก (Likes)" / "สิ่งที่เกลียด (Dislikes)"
      if (/^สิ่งที่รัก|^สิ่งที่ชอบ|\(likes\)/i.test(cleanedHeading)) {
        currentCat = 'likes';
        subMode = 'likes';
        continue;
      }
      if (/^สิ่งที่เกลียด|^สิ่งที่ไม่ชอบ|\(dislikes\)/i.test(cleanedHeading)) {
        currentCat = 'dislikes';
        subMode = 'dislikes';
        continue;
      }
      if (/^ความกลัว|\(fears?\)/i.test(cleanedHeading)) {
        currentCat = 'dislikes';
        continue;
      }
      if (/^ความลับ|\(secrets?\)/i.test(cleanedHeading)) {
        currentCat = 'secret';
        continue;
      }
      if (/^คำพูดติดปาก|^ประโยคที่สะท้อน/i.test(cleanedHeading)) {
        currentCat = 'quote';
        continue;
      }
    }

    // Check inline "Key: Value" / "Key = Value"
    const lineNoBullet = rawLine.replace(/^[\s\-•*✦✨\d.)#]+/, '').trim();
    const kv = lineNoBullet.match(/^([^:=–—|]{1,42})\s*[:=]\s*(.+)$/);
    if (kv) {
      const k = kv[1].trim();
      const v = kv[2].trim();
      if (v && !/^https?:\/\//i.test(v) && !NSFW_LINE_RE.test(rawLine)) {
        pairs.push({ key: k, val: v });
        const kCat = classifySlotCategory({ key: k, label: k, original: '' });
        // Only route direct short keys to exact buckets if meaningful
        if (/^(?:ชื่อ|ชื่อจริง|name)$/i.test(k)) pushBucket('name', v);
        else if (/^(?:ชื่อเล่น|nickname)$/i.test(k)) pushBucket('nickname', v);
        else if (/^(?:อายุ|age)$/i.test(k)) pushBucket('age', v);
        else if (/^(?:ส่วนสูง|height)$/i.test(k)) pushBucket('height', v);
        else if (/^(?:น้ำหนัก|weight)$/i.test(k)) pushBucket('weight', v);
        else if (/^(?:วันเกิด|birthday)$/i.test(k)) pushBucket('birthday', v);
        else if (/^(?:เพศ|gender)$/i.test(k)) pushBucket('gender', v);
        else if (/^(?:mbti|ไทป์)$/i.test(k)) pushBucket('mbti', v);
        else if (/^(?:อาชีพ|การศึกษา|ตำแหน่ง|role|job)$/i.test(k)) pushBucket('role', v);
        else if (/^(?:สถานที่|ที่ตั้ง|ที่อยู่|location)$/i.test(k)) pushBucket('location', v);
        else if (currentCat && currentCat !== 'ignore' && currentCat !== 'likes_dislikes' && currentCat !== 'strength_weakness') {
          pushBucket(currentCat, rawLine);
        } else if (kCat !== 'bio') {
          pushBucket(kCat, v);
        }
        continue;
      }
    }

    // Append content line to active section bucket
    if (currentCat && currentCat !== 'ignore') {
      if (currentCat === 'likes_dislikes') {
        if (/สิ่งที่เกลียด|dislikes|ไม่ชอบ/i.test(rawLine)) subMode = 'dislikes';
        else if (/สิ่งที่รัก|likes|สิ่งที่ชอบ/i.test(rawLine)) subMode = 'likes';
        pushBucket(subMode || 'likes', rawLine);
      } else if (currentCat === 'strength_weakness') {
        pushBucket('personality', rawLine);
      } else {
        pushBucket(currentCat, rawLine);
      }
    }
  }

  // 3. Condense each bucket into clean profile fields
  (Object.keys(buckets) as ProfileCategory[]).forEach((cat) => {
    const joined = (buckets[cat] || []).join('\n');
    const condensed = condenseForCategory(cat, joined);
    if (condensed) {
      profile[cat] = condensed;
    }
  });

  // Prefer Education if Role is joking/short like "เกาะพ่อแม่กิน" while education is rich
  if (buckets.role && buckets.role.length >= 2) {
    const richRole = buckets.role.find((r) => r.length > 18 && /ศึกษา|คณะ|มหาวิทยาลัย|ทำงาน|บริษัท|นักเรียน|นักศึกษา/.test(r));
    if (richRole) {
      profile.role = cleanShortText(richRole, 95);
    }
  }

  // 4. Layer 1: Pattern-in-Text Extractors (fill anything missed regardless of headings!)
  if (!profile.mbti) {
    const mbtiHit = rawText.match(/\b([IE][NS][FT][JP](?:-[AT])?)\b/i);
    const ennHit = rawText.match(/\b([1-9]w[1-9])\b/i);
    if (mbtiHit) {
      profile.mbti = ennHit ? `${mbtiHit[1].toUpperCase()} · ${ennHit[1]}` : mbtiHit[1].toUpperCase();
    }
  }
  if (!profile.height) {
    const hHit = rawText.match(/(?:ส่วนสูง|สูง|height)\s*[:=]?\s*(\d{3}\s*(?:cm|ซม\.?|เซนติเมตร))/i) ||
      rawText.match(/\b(1[4-9]\d|2[0-2]\d)\s*(cm|ซม\.?|เซนติเมตร)\b/i);
    if (hHit) {
      profile.height = hHit[2] ? `${hHit[1]} ${hHit[2]}` : hHit[1];
    }
  }
  if (!profile.weight) {
    const wHit = rawText.match(/(?:น้ำหนัก|หนัก|weight)\s*[:=]?\s*(\d{2,3}\s*(?:kg|กก\.?|กิโลกรัม))/i) ||
      rawText.match(/\b([4-9]\d|1[0-4]\d)\s*(kg|กก\.?|กิโลกรัม)\b/i);
    if (wHit) {
      profile.weight = wHit[2] ? `${wHit[1]} ${wHit[2]}` : wHit[1];
    }
  }
  if (!profile.age) {
    const aHit = rawText.match(/(?:อายุ|age)\s*[:=]?\s*(\d{1,3})\s*(?:ปี|ขวบ|yrs?)?/i) ||
      rawText.match(/\b(\d{2})\s*ปี\b/);
    if (aHit) profile.age = `${aHit[1]} ปี`;
  }
  if (!profile.birthday) {
    const bHit = rawText.match(/(\d{1,2}\s*(?:มกราคม|กุมภาพันธ์|มีนาคม|เมษายน|พฤษภาคม|มิถุนายน|กรกฎาคม|สิงหาคม|กันยายน|ตุลาคม|พฤศจิกายน|ธันวาคม|ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*)/i);
    if (bHit) profile.birthday = bHit[1].trim();
  }
  if (!profile.blood) {
    const blHit = rawText.match(/(?:กรุ๊ปเลือด|หมู่เลือด|blood(?:\s*type)?)\s*[:=]?\s*(AB|A|B|O)\b/i);
    if (blHit) profile.blood = blHit[1].toUpperCase();
  }
  if (!profile.quote) {
    const allQuotes = Array.from(rawText.matchAll(/[“"]([^”"\n]{10,135})[”"]/g)).map((m) => m[1].trim());
    const bestQuote = allQuotes.find((q) => !NSFW_LINE_RE.test(q) && q.length >= 16) || allQuotes[0];
    if (bestQuote) profile.quote = `“${bestQuote}”`;
  }

  // Build concise bio fallback from paragraphs if still missing
  if (!profile.bio) {
    const paras = stripUnsafeCardLines(rawText)
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length >= 45 && !STANDALONE_HEADING_MAP.some((h) => h.re.test(l)));
    if (paras[0]) profile.bio = cleanShortText(paras[0], 175);
  }

  // Build concise relationship fallback
  if (!profile.relationship && profile.status) {
    profile.relationship = profile.status;
  }

  const detectedKeys = Object.keys(profile);
  return { profile, pairs, imageUrls, detectedKeys };
}

/**
 * Generates complete slot values AND a formatted raw sheet for a card in-app
 * without needing any external AI tool.
 */
export function generateSmartCharacterForSlots(
  codeTitle: string,
  slots: TargetSlot[],
  themeIdOrConcept = 'dark-romance'
): {
  textMatches: Record<string, string>;
  rawSheet: string;
} {
  const foundPreset =
    CHARACTER_THEME_PRESETS.find((p) => p.id === themeIdOrConcept) ||
    (themeIdOrConcept.includes('ไอดอล') || themeIdOrConcept.includes('เพลง')
      ? CHARACTER_THEME_PRESETS[1]
      : themeIdOrConcept.includes('เวท') || themeIdOrConcept.includes('แฟนตาซี') || themeIdOrConcept.includes('เอลฟ์')
      ? CHARACTER_THEME_PRESETS[2]
      : themeIdOrConcept.includes('รุ่นพี่') || themeIdOrConcept.includes('มหาลัย') || themeIdOrConcept.includes('หมอ')
      ? CHARACTER_THEME_PRESETS[3]
      : CHARACTER_THEME_PRESETS[0]);

  const customConcept =
    !CHARACTER_THEME_PRESETS.some((p) => p.id === themeIdOrConcept) && themeIdOrConcept.trim().length > 2
      ? themeIdOrConcept.trim()
      : '';

  const parsedFromConcept = customConcept ? parseAndMatchRawInfo(customConcept, slots) : { textMatches: {}, imageUrls: [] };

  const profile = { ...foundPreset.profile };
  if (customConcept) {
    const nameMatch = customConcept.match(/(?:ชื่อ|ตัวละคร)\s*[:=]?\s*([^\s,،\n]{2,28})/);
    if (nameMatch?.[1]) {
      profile.name = nameMatch[1].trim();
      profile.nickname = nameMatch[1].trim();
    }
    profile.bio = `${cleanShortText(customConcept, 120)} — ${foundPreset.profile.bio}`;
  }

  const shortNickname = profile.nickname.split('/')[0].trim();
  const captionVariants = [
    `${shortNickname} · ร่างหลักประจำตัว`,
    `${shortNickname} · ค่ำคืนแห่งพันธสัญญา`,
    `${shortNickname} · มุมลับเฉพาะกับคุณ`,
  ];
  const chipVariants = [
    `✦ ${profile.age}`,
    `✦ ${profile.species}`,
    `✦ ${profile.mbti}`,
    `✦ ${profile.height} · ${profile.birthday}`,
    `✦ คลั่งรักเฉพาะคุณ`,
    `✦ สายดูแลเอาใจใส่`,
    `✦ ${profile.location}`,
  ];
  const fallbackPool = [
    profile.name,
    `♱ ${profile.role}`,
    profile.personality,
    profile.bio,
    profile.likes,
    profile.dislikes,
    profile.quote,
    profile.relationship,
    profile.status,
    profile.note,
  ];

  let capIdx = 0;
  let chipIdx = 0;
  let poolIdx = 0;

  const textMatches: Record<string, string> = {};
  const sheetLines: string[] = [`# ข้อมูลตัวละครสำหรับการ์ด: ${codeTitle}`];

  slots.forEach((slot) => {
    const cleanLabel =
      slot.label
        .replace(/^📝\s*ช่องกรอก\s*/, '')
        .replace(/^ข้อความ\s*#\d+:\s*/, '')
        .replace(/^ป้ายระบบ:\s*/, '')
        .replace(/^\[|\]$/g, '')
        .trim() || slot.original;

    if (parsedFromConcept.textMatches[slot.key]) {
      textMatches[slot.key] = parsedFromConcept.textMatches[slot.key];
      sheetLines.push(`${cleanLabel}: ${textMatches[slot.key]}`);
      return;
    }

    const orig = slot.original.trim();
    let val = '';

    if (orig.startsWith('✦')) {
      val = chipVariants[chipIdx % chipVariants.length];
      chipIdx++;
    } else if (orig.includes('·') && orig.length <= 36) {
      val = captionVariants[capIdx % captionVariants.length];
      capIdx++;
    } else {
      const cat = classifySlotCategory(slot);
      if (cat !== 'bio') {
        val = orig.startsWith('♱') ? `♱ ${profile.role}` : profile[cat] || profile.bio;
      } else if (/^\[.+\]$/.test(orig)) {
        val = profile.bio;
      } else {
        val = fallbackPool[poolIdx % fallbackPool.length];
        poolIdx++;
      }
    }

    textMatches[slot.key] = val;
    sheetLines.push(`${cleanLabel}: ${val}`);
  });

  return {
    textMatches,
    rawSheet: sheetLines.join('\n'),
  };
}

export function parseAndMatchRawInfo(
  rawText: string,
  slots: TargetSlot[]
): {
  textMatches: Record<string, string>;
  imageUrls: string[];
  detectedKeys?: string[];
} {
  const textMatches: Record<string, string> = {};
  if (!rawText || !rawText.trim()) {
    return { textMatches, imageUrls: [], detectedKeys: [] };
  }

  const { profile, pairs, imageUrls, detectedKeys } = extractStructuredProfileFromRaw(rawText);

  // Build smart chip variants from extracted profile for "✦ ..." pill slots
  const chipPool: string[] = [];
  if (profile.age) chipPool.push(`✦ ${profile.age}`);
  if (profile.height) chipPool.push(`✦ ${profile.height}`);
  if (profile.mbti) chipPool.push(`✦ ${profile.mbti}`);
  if (profile.birthday) chipPool.push(`✦ ${profile.birthday}`);
  if (profile.gender) chipPool.push(`✦ ${profile.gender}`);
  if (profile.species) chipPool.push(`✦ ${profile.species}`);
  let chipIdx = 0;

  // Pass 1: Semantic match using extracted structured profile (highest accuracy for long character bibles!)
  for (const slot of slots) {
    const orig = slot.original.trim();
    const cat = classifySlotCategory(slot);

    if (orig.startsWith('✦') && chipPool.length > 0 && !/mbti|อายุ|สูง|หนัก|เกิด|เพศ/i.test(slot.label)) {
      textMatches[slot.key] = chipPool[chipIdx % chipPool.length];
      chipIdx++;
      continue;
    }

    if (profile[cat]) {
      let val = profile[cat]!;
      if (cat === 'name' && profile.nickname && !val.includes(profile.nickname.split(' ')[0])) {
        const shortNick = profile.nickname.split(/[(\s]/)[0].trim();
        if (orig.length <= 28) val = `${shortNick} · ${val}`;
      }
      if (orig.startsWith('♱') && !val.startsWith('♱')) {
        val = `♱ ${val}`;
      }
      textMatches[slot.key] = val;
    }
  }

  // Pass 2: Direct Key:Value pair matching for any remaining unfilled slots
  const usedPairs = new Set<number>();
  for (const slot of slots) {
    if (textMatches[slot.key]) continue;
    let bestIdx = -1;
    let bestScore = 0;
    pairs.forEach((pair, idx) => {
      const sc = scoreMatch(pair.key, `${slot.label} ${slot.original}`);
      const adjusted = usedPairs.has(idx) ? sc - 15 : sc;
      if (adjusted > bestScore && sc >= 55) {
        bestScore = adjusted;
        bestIdx = idx;
      }
    });
    if (bestIdx >= 0) {
      const cat = classifySlotCategory(slot);
      textMatches[slot.key] = condenseForCategory(cat, pairs[bestIdx].val);
      usedPairs.add(bestIdx);
    }
  }

  // Pass 3: Pin/code fallback
  const pinHit = rawText.match(/\b(\d{4,6})\b/);
  if (pinHit) {
    for (const slot of slots) {
      if (textMatches[slot.key]) continue;
      if (/รหัส|pin|passcode|vault|000/i.test(`${slot.label} ${slot.original}`)) {
        textMatches[slot.key] = pinHit[1];
      }
    }
  }

  return { textMatches, imageUrls, detectedKeys };
}

export interface InAppAiFillRequest {
  codeTitle: string;
  mode: 'organize' | 'generate';
  rawText?: string;
  themeId?: string;
  slots: TargetSlot[];
  imageCount?: number;
}

export interface InAppAiFillResponse {
  ok: boolean;
  source: 'gemini-api' | 'smart-engine';
  textMatches: Record<string, string>;
  imageUrls: string[];
  rawSheet: string;
}

/**
 * Calls the Astro 5 SSR / Express Server API Route (`/api/ai-card-fill`) to organize or generate
 * character slot data directly inside the web app, with instant local fallback so it always succeeds.
 */
export async function requestInAppAiCardFill(
  req: InAppAiFillRequest
): Promise<InAppAiFillResponse> {
  // Zero-AI fast path: when user provides a rich character lore sheet (>= 80 chars),
  // run our 3-layer local parser first — instant, free, and never blocked by NSFW filters.
  if (req.mode === 'organize' && req.rawText && req.rawText.trim().length >= 80) {
    const parsed = parseAndMatchRawInfo(req.rawText, req.slots);
    if (Object.keys(parsed.textMatches).length >= Math.max(2, Math.floor(req.slots.length * 0.4))) {
      return {
        ok: true,
        source: 'smart-engine',
        textMatches: parsed.textMatches,
        imageUrls: parsed.imageUrls,
        rawSheet: req.rawText,
      };
    }
  }

  try {
    const res = await fetch('/api/ai-card-fill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.ok && data.textMatches && Object.keys(data.textMatches).length > 0) {
        return {
          ok: true,
          source: data.source || 'gemini-api',
          textMatches: data.textMatches,
          imageUrls: Array.isArray(data.imageUrls) ? data.imageUrls : [],
          rawSheet: data.rawSheet || req.rawText || '',
        };
      }
    }
  } catch {
    // Fallback to in-app engine below
  }

  if (req.mode === 'organize' && req.rawText?.trim()) {
    const parsed = parseAndMatchRawInfo(req.rawText, req.slots);
    const generated = generateSmartCharacterForSlots(req.codeTitle, req.slots, req.rawText);
    const merged: Record<string, string> = { ...generated.textMatches, ...parsed.textMatches };
    return {
      ok: true,
      source: 'smart-engine',
      textMatches: merged,
      imageUrls: parsed.imageUrls,
      rawSheet: req.rawText,
    };
  }

  const gen = generateSmartCharacterForSlots(
    req.codeTitle,
    req.slots,
    req.rawText?.trim() || req.themeId || 'dark-romance'
  );
  return {
    ok: true,
    source: 'smart-engine',
    textMatches: gen.textMatches,
    imageUrls: [],
    rawSheet: gen.rawSheet,
  };
}
