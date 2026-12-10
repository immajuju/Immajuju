import { CodeVariable } from '../data/seedData';
import { SmartScanResult } from './smartCustomizer';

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
      relationship: 'รุ่นพี่คนสนิทที่กำลังจีบคุณแบบชัดเจนที่สุดในคณะ',
      note: 'พี่ภพสายเปย์สายดูแลสุดๆ ใครชอบแนวฟีลกู๊ดเขินตัวบิดต้องลองเล่นเลยนะคะ ♡',
      codePin: '120821',
    },
  },
];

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
  ['อายุ', 'age', 'วัย', 'ปี'],
  ['เพศ', 'gender', 'sex', 'pronoun'],
  ['เผ่า', 'เผ่าพันธุ์', 'species', 'race', 'สายพันธุ์', 'origin'],
  ['ส่วนสูง', 'สูง', 'height', 'cm', 'ซม'],
  ['น้ำหนัก', 'หนัก', 'weight', 'kg', 'กก'],
  ['วันเกิด', 'เกิด', 'birthday', 'birth', 'dob', 'ราศี'],
  ['กรุ๊ปเลือด', 'หมู่เลือด', 'blood', 'bloodtype'],
  ['mbti', 'บุคลิกภาพ', 'ไทป์'],
  ['อาชีพ', 'บทบาท', 'ตำแหน่ง', 'role', 'occupation', 'job', 'class', 'สังกัด', 'คณะ', 'ชั้นปี'],
  ['นิสัย', 'บุคลิก', 'personality', 'trait', 'traits', 'คาแรคเตอร์'],
  ['รูปลักษณ์', 'หน้าตา', 'ลักษณะ', 'appearance', 'look', 'visual', 'ชุด', 'การแต่งกาย'],
  ['ชอบ', 'สิ่งที่ชอบ', 'ของโปรด', 'like', 'likes', 'favorite', 'hobby', 'งานอดิเรก'],
  ['ไม่ชอบ', 'สิ่งที่เกลียด', 'เกลียด', 'กลัว', 'dislike', 'dislikes', 'hate', 'fear'],
  ['คำพูด', 'คำโปรย', 'ประโยค', 'quote', 'tagline', 'motto', 'greeting', 'ทักทาย', 'say', 'bubble'],
  ['ประวัติ', 'เรื่องราว', 'ปูมหลัง', 'ข้อมูล', 'bio', 'backstory', 'story', 'lore', 'description', 'summary'],
  ['ความสัมพันธ์', 'สถานะกับคุณ', 'relationship', 'relation', 'bond', 'user'],
  ['สถานที่', 'ที่อยู่', 'พิกัด', 'location', 'place', 'room', 'world'],
  ['สถานะ', 'status', 'mood', 'อารมณ์', 'กำลังทำ'],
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
export function classifySlotCategory(slot: TargetSlot): keyof typeof CHARACTER_THEME_PRESETS[0]['profile'] {
  const combined = `${slot.label} ${slot.original}`.toLowerCase();
  const orig = slot.original.trim();

  if (/ชื่อเล่น|nickname|nick|ฉายา|alias|codename/.test(combined)) return 'nickname';
  if (/อายุ|age|\b\d{1,3}\s*ปี\b/.test(combined)) return 'age';
  if (/ส่วนสูง|สูง|height|\b\d{3}\s*(?:cm|ซม)/.test(combined)) return 'height';
  if (/น้ำหนัก|หนัก|weight|\b\d{2,3}\s*(?:kg|กก)/.test(combined)) return 'weight';
  if (/วันเกิด|เกิด|birthday|birth|dob|\b\d{1,2}\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(combined)) return 'birthday';
  if (/กรุ๊ปเลือด|หมู่เลือด|blood/.test(combined)) return 'blood';
  if (/mbti|ไทป์|\b[ie][ns][ft][jp](?:-[at])?\b/i.test(combined)) return 'mbti';
  if (/เพศ|gender|sex|pronoun/.test(combined)) return 'gender';
  if (/เผ่า|species|race|สายพันธุ์|vampire|noble|elf|demon|human|แวมไพร์|ปีศาจ|เอลฟ์/.test(combined)) return 'species';
  if (/ไม่ชอบ|เกลียด|กลัว|dislike|hate|fear|แสงแดด|คนผิดสัญญา/.test(combined)) return 'dislikes';
  if (/ชอบ|ของโปรด|งานอดิเรก|like|favorite|hobby|ชาเอิร์ลเกรย์|หนังสือเก่า/.test(combined)) return 'likes';
  if (/นิสัย|บุคลิก|personality|trait|เย็นชา|คลั่งรัก|ขี้หวง|สายเปย์/.test(combined)) return 'personality';
  if (/รูปลักษณ์|หน้าตา|ลักษณะ|appearance|look|ชุด/.test(combined)) return 'appearance';
  if (/ความสัมพันธ์|relationship|relation|bond/.test(combined)) return 'relationship';
  if (/สถานที่|ที่อยู่|พิกัด|location|place|world|ห้องสมุด|หอคอย|คฤหาสน์/.test(combined)) return 'location';
  if (/สถานะ|status|mood|อารมณ์/.test(combined)) return 'status';
  if (/คำพูด|คำโปรย|ประโยค|quote|tagline|motto|say|bubble|ทักทาย|^♱/.test(combined) || /^[“"]/.test(orig)) return 'quote';
  if (/ผู้สร้าง|ครีเอเตอร์|เครดิต|โน้ต|ข้อความจาก|ขอบคุณที่แวะ|author|creator|credit|note/.test(combined)) return 'note';
  if (/รหัส|pin|passcode|vault|000|code/.test(combined)) return 'codePin';
  if (/อาชีพ|บทบาท|ตำแหน่ง|role|occupation|job|class|สังกัด|คณะ|เจ้าชาย|ผู้เฝ้า/.test(combined)) return 'role';
  if (/ชื่อ|name|char|hero|title|หัวข้อ/.test(combined) || /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\s*\([\u0E00-\u0E7F\s]+\)$/.test(orig)) return 'name';
  return 'bio';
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
    profile.bio = `${customConcept} — ${foundPreset.profile.bio}`;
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
  const sheetLines: string[] = [
    `# ข้อมูลตัวละครสำหรับการ์ด: ${codeTitle}`,
  ];

  slots.forEach((slot) => {
    const cleanLabel = slot.label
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

    // 1. Handle star-prefixed badge chips (e.g. "✦ 24 ปี", "✦ INFJ-A")
    if (orig.startsWith('✦')) {
      val = chipVariants[chipIdx % chipVariants.length];
      chipIdx++;
    } else if (orig.includes('·') && orig.length <= 36) {
      // 2. Handle gallery caption format ("Kael · ร่างห้องสมุดรัตติกาล")
      val = captionVariants[capIdx % captionVariants.length];
      capIdx++;
    } else {
      const cat = classifySlotCategory(slot);
      if (cat !== 'bio') {
        val = orig.startsWith('♱') ? `♱ ${profile.role}` : profile[cat];
      } else if (/^\[.+\]$/.test(orig)) {
        // Explicit bracket placeholder [ประวัติ] / [ข้อมูล]
        val = profile.bio;
      } else {
        // Visible text node without explicit keyword — cycle through rich distinct fields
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
} {
  const textMatches: Record<string, string> = {};
  const imageUrls: string[] = [];

  if (!rawText || !rawText.trim()) {
    return { textMatches, imageUrls };
  }

  // 1. Extract all image URLs from raw text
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

  // 2. Parse "Key: Value" / "Key = Value" / "Key - Value" / "Key | Value" lines
  const pairs: Array<{ key: string; val: string }> = [];
  const freeLines: string[] = [];
  const lines = rawText.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.replace(/^[\s\-•*✦✨\d.)#]+/, '').trim();
    if (!line) continue;
    if (/^https?:\/\//i.test(line)) continue;
    const m = line.match(/^([^:=–—|]{1,55})\s*[:=–—|]\s*(.+)$/);
    if (m) {
      const k = m[1].trim();
      const v = m[2].trim();
      if (v && !/^https?:\/\//i.test(v)) {
        pairs.push({ key: k, val: v });
      }
    } else {
      freeLines.push(line);
    }
  }

  // 3. Match each slot to best unused pair (or best matching pair)
  const usedPairs = new Set<number>();
  for (const slot of slots) {
    let bestIdx = -1;
    let bestScore = 0;
    pairs.forEach((pair, idx) => {
      const sc = scoreMatch(pair.key, `${slot.label} ${slot.original}`);
      const adjusted = usedPairs.has(idx) ? sc - 15 : sc;
      if (adjusted > bestScore && sc >= 40) {
        bestScore = adjusted;
        bestIdx = idx;
      }
    });
    if (bestIdx >= 0) {
      textMatches[slot.key] = pairs[bestIdx].val;
      usedPairs.add(bestIdx);
    }
  }

  // 4. Smart extraction from free-form text (MBTI, height, weight, age, quotes, name, bio)
  const mbtiHit = rawText.match(/\b([IE][NS][FT][JP](?:-[AT])?)\b/i);
  const heightHit = rawText.match(/(\d{3}\s*(?:cm|ซม\.?|เซนติเมตร))/i);
  const weightHit = rawText.match(/(\d{2,3}\s*(?:kg|กก\.?|กิโลกรัม))/i);
  const ageHit = rawText.match(/(?:อายุ|age)\s*[:=]?\s*(\d{1,3}\s*(?:ปี|ขวบ|yrs?)?)/i) || rawText.match(/\b(\d{2}\s*ปี)\b/);
  const quoteHit = rawText.match(/[“"]([^”"\n]{4,140})[”"]/);
  const pinHit = rawText.match(/\b(\d{4,6})\b/);

  for (const slot of slots) {
    if (textMatches[slot.key]) continue;
    const lbl = `${slot.label} ${slot.original}`.toLowerCase();
    if (mbtiHit && lbl.includes('mbti')) {
      textMatches[slot.key] = mbtiHit[1].toUpperCase();
    } else if (heightHit && (lbl.includes('สูง') || lbl.includes('height'))) {
      textMatches[slot.key] = heightHit[1];
    } else if (weightHit && (lbl.includes('หนัก') || lbl.includes('weight'))) {
      textMatches[slot.key] = weightHit[1];
    } else if (ageHit && (lbl.includes('อายุ') || lbl.includes('age'))) {
      textMatches[slot.key] = ageHit[1];
    } else if (quoteHit && /คำพูด|คำโปรย|ประโยค|quote|tagline|say|bubble/.test(lbl)) {
      textMatches[slot.key] = `“${quoteHit[1]}”`;
    } else if (pinHit && /รหัส|pin|passcode|vault|000/.test(lbl)) {
      textMatches[slot.key] = pinHit[1];
    }
  }

  // 5. Map remaining unused pairs or free-form lines into remaining unfilled slots by order/length
  const remainingPairVals = pairs
    .filter((_, idx) => !usedPairs.has(idx))
    .map((p) => p.val);
  const pool = [...remainingPairVals, ...freeLines].filter((s) => s.length >= 2);
  let poolIdx = 0;

  for (const slot of slots) {
    if (textMatches[slot.key]) continue;
    if (poolIdx < pool.length) {
      textMatches[slot.key] = pool[poolIdx++];
    }
  }

  return { textMatches, imageUrls };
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
    // If some slots are still empty after raw parsing, fill remaining slots contextually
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
