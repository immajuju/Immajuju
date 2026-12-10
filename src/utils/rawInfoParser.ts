import type { SmartScanResult } from './smartCustomizer';

export interface CardSlotDescriptor {
  key: string;
  label: string;
  original: string;
}

export interface CardPrepSummary {
  imageCount: number;
  imageLabels: string[];
  textCount: number;
  essentialTopics: string[];
  slots: CardSlotDescriptor[];
}

export function buildCardPrepSummary(
  isBlueprint: boolean,
  blueprintVars: Array<{ key: string; label: string; type: string; value: string }>,
  smartScan: SmartScanResult
): CardPrepSummary {
  const imageLabels = isBlueprint
    ? blueprintVars.filter((v) => v.type === 'image').map((v) => v.label)
    : smartScan.images.map((im) => im.label);

  const slots: CardSlotDescriptor[] = isBlueprint
    ? blueprintVars
        .filter((v) => v.type !== 'color' && v.type !== 'image')
        .map((v) => ({ key: v.key, label: v.label, original: v.value }))
    : smartScan.texts.map((t) => ({ key: t.original, label: t.label, original: t.original }));

  // Summarize top distinct topics (up to 6 clean labels)
  const seen = new Set<string>();
  const essentialTopics: string[] = [];
  for (const s of slots) {
    const clean = s.label
      .replace(/^\[|\]$/g, '')
      .replace(/\s*\(.*?\)\s*/g, '')
      .replace(/\s*เช่น.*$/i, '')
      .trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    essentialTopics.push(clean);
    if (essentialTopics.length >= 6) break;
  }

  return {
    imageCount: imageLabels.length,
    imageLabels,
    textCount: slots.length,
    essentialTopics,
    slots,
  };
}

export function buildAiPromptForCard(codeTitle: string, summary: CardPrepSummary): string {
  const lines = [
    `ช่วยคิด/จัดระเบียบข้อมูลตัวละครสำหรับใส่การ์ด "${codeTitle}" ให้หน่อย`,
    `ตอบกลับมาในรูปแบบ "ชื่อช่อง: ข้อมูล" ทีละบรรทัด (ไม่ต้องใส่เครื่องหมาย ** หรือคำอธิบายเพิ่ม) ตามรายการนี้:`,
    '',
  ];
  summary.slots.forEach((s) => {
    const clean = s.label.replace(/^\[|\]$/g, '').trim();
    lines.push(`${clean}: `);
  });
  if (summary.imageCount > 0) {
    lines.push('');
    lines.push(`(หมายเหตุ: การ์ดนี้ใช้ลิงก์รูปทั้งหมด ${summary.imageCount} ใบ)`);
  }
  return lines.join('\n');
}

function normalizeKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\[\]\(\)\{\}"'•·•✦✨\-–—:：_\/]/g, ' ')
    .replace(/เช่น.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const SYNONYM_GROUPS: RegExp[] = [
  /(ชื่อเล่น|nickname|โค้ดเนม|นามแฝง|alias)/,
  /(ชื่อเต็ม|ชื่อ สกุล|ชื่อตัวละคร|ชื่อจริง|full name|character name|^name$|^ชื่อ$)/,
  /(mbti|บุคลิกภาพ|ไทป์|personality type)/,
  /(อายุ|age)/,
  /(วันเกิด|birthday|dob|เกิดวันที่)/,
  /(ส่วนสูง|height|ซม|cm)/,
  /(น้ำหนัก|weight|กก|kg)/,
  /(กรุ๊ปเลือด|blood)/,
  /(เพศ|gender|สรรพนาม|pronoun)/,
  /(อาชีพ|ตำแหน่ง|บทบาท|คณะ|ภาควิชา|สาขา|สังกัด|role|job|occupation)/,
  /(คำคม|ประโยคเด็ด|quote|สโลแกน|คติ|คำพูด)/,
  /(นิสัย|บุคลิก|trait|personality)/,
  /(ชอบ|สิ่งที่ชอบ|like|favorite)/,
  /(ไม่ชอบ|เกลียด|dislike|hate)/,
  /(งานอดิเรก|hobby|hobbies)/,
  /(ประวัติ|เรื่องราว|เบื้องหลัง|bio|backstory|history)/,
  /(ความลับ|secret)/,
  /(ความสัมพันธ์|relation|status|สถานะ)/,
];

function scoreMatch(rawKey: string, slotLabel: string): number {
  const a = normalizeKey(rawKey);
  const b = normalizeKey(slotLabel);
  if (!a || !b) return 0;
  if (a === b) return 100;
  if (b.includes(a) || a.includes(b)) return 70;
  for (const re of SYNONYM_GROUPS) {
    if (re.test(a) && re.test(b)) return 60;
  }
  // Word overlap
  const aWords = a.split(' ').filter((w) => w.length >= 2);
  const bWords = b.split(' ').filter((w) => w.length >= 2);
  let overlap = 0;
  for (const w of aWords) {
    if (bWords.some((bw) => bw.includes(w) || w.includes(bw))) overlap += 1;
  }
  return overlap > 0 ? overlap * 25 : 0;
}

export interface RawParseResult {
  textMatches: Record<string, string>;
  imageUrls: string[];
  matchedCount: number;
}

export function parseRawCharacterInfo(
  rawText: string,
  slots: CardSlotDescriptor[]
): RawParseResult {
  const textMatches: Record<string, string> = {};
  const imageUrls: string[] = [];

  // 1. Extract all image URLs from raw text
  const urlMatches = rawText.match(/https?:\/\/[^\s"'<>)\]]+/gi) || [];
  for (const u of urlMatches) {
    if (!imageUrls.includes(u)) imageUrls.push(u);
  }

  // 2. Parse "Key: Value" / "Key = Value" / "Key - Value" lines
  const pairs: Array<{ key: string; val: string }> = [];
  const lines = rawText.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.replace(/^[\s\-•*✦✨\d.)]+/, '').trim();
    if (!line) continue;
    const m = line.match(/^([^:=–—]{1,55})\s*[:=]\s*(.+)$/);
    if (m) {
      const k = m[1].trim();
      const v = m[2].trim();
      if (v && !/^https?:\/\//i.test(v)) {
        pairs.push({ key: k, val: v });
      }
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

  // 4. Inline regex fallbacks if user pasted a free-form paragraph without colons
  const mbtiHit = rawText.match(/([IE][NS][FT][JP](?:-[AT])?)/i);
  if (mbtiHit) {
    const mbtiSlot = slots.find((s) => /mbti|บุคลิกภาพ/i.test(`${s.label} ${s.original}`) && !textMatches[s.key]);
    if (mbtiSlot) textMatches[mbtiSlot.key] = mbtiHit[1].toUpperCase();
  }
  const heightHit = rawText.match(/(\d{3})\s*(?:ซม\.?|cm)/i);
  if (heightHit) {
    const hSlot = slots.find((s) => /ส่วนสูง|height/i.test(`${s.label} ${s.original}`) && !textMatches[s.key]);
    if (hSlot) textMatches[hSlot.key] = `${heightHit[1]} ซม.`;
  }
  const ageHit = rawText.match(/(?:อายุ|age)\s*[:=]?\s*(\d{1,3})/i);
  if (ageHit) {
    const aSlot = slots.find((s) => /อายุ|age/i.test(`${s.label} ${s.original}`) && !textMatches[s.key]);
    if (aSlot) textMatches[aSlot.key] = ageHit[1];
  }

  return {
    textMatches,
    imageUrls,
    matchedCount: Object.keys(textMatches).length + (imageUrls.length > 0 ? 1 : 0),
  };
}
