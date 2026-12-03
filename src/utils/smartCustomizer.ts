import type { CodeEntry } from '../data/seedData';
import { toFastWebp } from './rubiiHelpers';

export interface SmartColorToken {
  hex: string;
  label: string;
  role: 'accent' | 'accent2' | 'darkBg' | 'lightBg';
  count: number;
}

export interface SmartImageToken {
  url: string;
  label: string;
}

export interface SmartTextToken {
  original: string;
  label: string;
  kind: 'placeholder' | 'config' | 'text';
}

export interface SmartScanResult {
  colors: SmartColorToken[];
  images: SmartImageToken[];
  texts: SmartTextToken[];
}

export interface SmartOverrides {
  colors: Record<string, string>;
  images: Record<string, string>;
  texts: Record<string, string>;
}

export const EMPTY_SMART_OVERRIDES: SmartOverrides = {
  colors: {},
  images: {},
  texts: {},
};

export interface SmartThemePreset {
  id: string;
  label: string;
  emoji: string;
  accent: string;
  accent2: string;
  darkBg: string;
  lightBg: string;
}

export const SMART_THEME_PRESETS: SmartThemePreset[] = [
  { id: 'doll-pink', label: 'ชมพูตุ๊กตา', emoji: '🌸', accent: '#f4b8d4', accent2: '#b9a5dc', darkBg: '#23142e', lightBg: '#fff6fb' },
  { id: 'ice-blue', label: 'ฟ้าน้ำแข็ง', emoji: '❄️', accent: '#7dd3fc', accent2: '#60a5fa', darkBg: '#0f1d33', lightBg: '#f0f9ff' },
  { id: 'lavender', label: 'ม่วงลาเวนเดอร์', emoji: '🔮', accent: '#c4b5fd', accent2: '#a78bfa', darkBg: '#1e1433', lightBg: '#f5f3ff' },
  { id: 'mint', label: 'เขียวมิ้นต์', emoji: '🌿', accent: '#6ee7b7', accent2: '#34d399', darkBg: '#0e2420', lightBg: '#ecfdf5' },
  { id: 'peach', label: 'ส้มพีช', emoji: '🍑', accent: '#fdba74', accent2: '#fb923c', darkBg: '#291710', lightBg: '#fff7ed' },
  { id: 'royal-gold', label: 'ทองหรู', emoji: '👑', accent: '#fcd34d', accent2: '#d97706', darkBg: '#211a0e', lightBg: '#fffbeb' },
  { id: 'wine-red', label: 'แดงไวน์', emoji: '🍷', accent: '#fda4af', accent2: '#be123c', darkBg: '#290f18', lightBg: '#fff1f2' },
  { id: 'mono', label: 'ขาวดำ', emoji: '🖤', accent: '#e5e7eb', accent2: '#9ca3af', darkBg: '#141418', lightBg: '#fafafa' },
];

function normalizeHex6(raw: string): string | null {
  const s = raw.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(s)) return s;
  if (/^#[0-9a-f]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  }
  return null;
}

function classifyHexRole(hex: string): { role: 'accent' | 'accent2' | 'darkBg' | 'lightBg'; label: string } {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const sat = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));

  if (l < 0.24) return { role: 'darkBg', label: 'สีพื้นหลังเข้ม' };
  if (l > 0.86 && sat < 0.35) return { role: 'lightBg', label: 'สีพื้นหลังอ่อน / ตัวอักษร' };
  if (sat >= 0.32) return { role: 'accent', label: 'สีหลัก / ไฮไลต์' };
  return { role: 'accent2', label: 'สีรอง / เส้นขอบ' };
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function fillVarsSimple(str: string | undefined, vals: Record<string, string>): string {
  return String(str || '').replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vals ? vals[k] : m));
}

export function scanCodeForSmartCustomize(
  code: CodeEntry,
  vals: Record<string, string> = {}
): SmartScanResult {
  const html = fillVarsSimple(code.html, vals);
  const css = fillVarsSimple(code.css, vals);
  const sample = fillVarsSimple(code.sample, vals);
  const tagsJoined = (code.tags || []).map((t) => fillVarsSimple(t.html, vals)).join('\n');
  const rulesJoined = (code.rules || []).map((r) => fillVarsSimple(r.replace, vals)).join('\n');
  const allCode = `${css}\n${html}\n${tagsJoined}\n${rulesJoined}`;

  // 1) Detect Hex Colors
  const colorCounts = new Map<string, number>();
  const hexRe = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g;
  let m: RegExpExecArray | null;
  while ((m = hexRe.exec(allCode)) !== null) {
    const norm = normalizeHex6(m[0]);
    if (!norm) continue;
    colorCounts.set(norm, (colorCounts.get(norm) || 0) + 1);
  }

  let colorEntries = Array.from(colorCounts.entries()).sort((a, b) => b[1] - a[1]);
  const nonBW = colorEntries.filter(([h]) => h !== '#000000' && h !== '#ffffff');
  if (nonBW.length >= 2) {
    colorEntries = nonBW;
  }

  const colors: SmartColorToken[] = colorEntries.slice(0, 8).map(([hex, count], idx) => {
    const { role, label } = classifyHexRole(hex);
    return {
      hex,
      role: idx === 0 && role === 'accent' ? 'accent' : idx === 1 && role === 'accent' ? 'accent2' : role,
      label: `${label} #${idx + 1}`,
      count,
    };
  });

  // 2) Detect Image URLs
  const imgSet = new Set<string>();
  const imgUrlPatterns = [
    /src\s*=\s*["'](https?:\/\/[^"'\s<>]+)["']/gi,
    /url\(\s*["']?(https?:\/\/[^"')\s]+)["']?\s*\)/gi,
    /["'](https?:\/\/[^"'\s<>]+\.(?:png|jpe?g|webp|gif|avif)(?:\?[^"'\s<>]*)?)["']/gi,
    /["'](https?:\/\/(?:ik\.imagekit\.io|i\.imgur\.com|img2\.pic\.in\.th|showing\.link|cdn\.discordapp\.com)\/[^"'\s<>]+)["']/gi,
  ];
  for (const re of imgUrlPatterns) {
    let im: RegExpExecArray | null;
    while ((im = re.exec(allCode)) !== null) {
      const u = im[1]?.trim();
      if (!u || u.includes('fonts.googleapis') || u.includes('fonts.gstatic')) continue;
      imgSet.add(u);
    }
  }
  const images: SmartImageToken[] = Array.from(imgSet)
    .slice(0, 12)
    .map((url, idx) => ({
      url,
      label: `รูปภาพที่ ${idx + 1}`,
    }));

  // 3) Detect Editable Texts (Bracket Placeholders + JS Config Strings + Visible HTML Text)
  const texts: SmartTextToken[] = [];
  const seenText = new Set<string>();
  const addText = (original: string, label: string, kind: SmartTextToken['kind']) => {
    const clean = original.trim();
    if (!clean || clean.length < 2 || clean.length > 140) return;
    if (seenText.has(clean)) return;
    if (/^https?:\/\//i.test(clean)) return;
    if (/^#[0-9a-f]{3,8}$/i.test(clean)) return;
    if (/^[0-9.,:%pxrememvhvw\s+\-*/()•·✦♡♥★☆✕✓]+$/i.test(clean)) return;
    if (clean.includes('{{') || clean.includes('}}')) return;
    seenText.add(clean);
    texts.push({ original: clean, label, kind });
  };

  // 3a) Bracket placeholders like [Nickname], [ชื่อตัวละคร], [สถานที่]
  const bracketSource = `${html}\n${sample}`;
  const bracketRe = /\[([^\[\]\n]{2,40})\]/g;
  while ((m = bracketRe.exec(bracketSource)) !== null) {
    const inner = m[1].trim();
    if (/^(?:data-|aria-|type=|class=|id=|0|1|2|3|4|5|6|7|8|9|true|false)/i.test(inner)) continue;
    if (/^[a-z0-9_-]+=/.test(inner)) continue;
    addText(m[0], `ช่องแทนค่า ${m[0]}`, 'placeholder');
  }

  // 3b) JS Config Object Strings inside <script>...</script>
  const scriptRe = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  const configKeyMap: Record<string, string> = {
    name: 'ชื่อตัวละคร',
    nickname: 'ชื่อเล่น',
    title: 'หัวข้อ / ชื่อการ์ด',
    subtitle: 'คำโปรยรอง',
    tagline: 'คำโปรย',
    role: 'บทบาท / ตำแหน่ง',
    age: 'อายุ',
    height: 'ส่วนสูง',
    weight: 'น้ำหนัก',
    gender: 'เพศ',
    species: 'เผ่าพันธุ์',
    mbti: 'MBTI',
    occupation: 'อาชีพ',
    bio: 'ประวัติ / คำอธิบาย',
    quote: 'คำพูดประจำตัว',
    note: 'ข้อความจากครีเอเตอร์',
    caption: 'คำบรรยายภาพ',
    label: 'ป้ายข้อความ',
    credit: 'เครดิต',
    author: 'ชื่อผู้สร้าง',
    status: 'สถานะ',
    location: 'สถานที่',
  };
  while ((m = scriptRe.exec(html)) !== null) {
    const jsBody = m[1];
    const kvRe = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*(['"])([^'"\n\\]{2,120})\2/g;
    let km: RegExpExecArray | null;
    while ((km = kvRe.exec(jsBody)) !== null) {
      const key = km[1].toLowerCase();
      if (key in configKeyMap) {
        addText(km[3], configKeyMap[key], 'config');
      }
    }
  }

  // 3c) Visible HTML Text Nodes (outside <script> and <style>)
  const strippedHtml = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ');
  const textNodeRe = />([^<>\n]{2,120})</g;
  let textCount = 0;
  while ((m = textNodeRe.exec(strippedHtml)) !== null && texts.length < 20) {
    const raw = m[1].replace(/\s+/g, ' ').trim();
    if (!raw || raw.length < 2) continue;
    // Skip raw CSS/JS fragments
    if (/[{};=]/.test(raw)) continue;
    textCount += 1;
    addText(raw, `ข้อความในการ์ด #${textCount}`, 'text');
  }

  return {
    colors,
    images,
    texts: texts.slice(0, 20),
  };
}

export function buildPresetColorPatch(
  scannedColors: SmartColorToken[],
  preset: SmartThemePreset
): Record<string, string> {
  const patch: Record<string, string> = {};
  let accentIdx = 0;
  for (const c of scannedColors) {
    if (c.role === 'darkBg') {
      patch[c.hex] = preset.darkBg;
    } else if (c.role === 'lightBg') {
      patch[c.hex] = preset.lightBg;
    } else if (c.role === 'accent' && accentIdx === 0) {
      patch[c.hex] = preset.accent;
      accentIdx += 1;
    } else {
      patch[c.hex] = preset.accent2;
      accentIdx += 1;
    }
  }
  return patch;
}

function replaceAllColorsSinglePass(str: string, colorMap: Record<string, string>): string {
  const entries = Object.entries(colorMap).filter(([k, v]) => k && v && k.toLowerCase() !== v.toLowerCase());
  if (!str || entries.length === 0) return str;
  const lookup = new Map<string, string>();
  for (const [k, v] of entries) {
    lookup.set(k.toLowerCase(), v);
  }
  return str.replace(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g, (match) => {
    const norm = normalizeHex6(match);
    if (norm && lookup.has(norm)) return lookup.get(norm)!;
    return match;
  });
}

function replaceStringsLongestFirst(str: string, map: Record<string, string>, isImage = false): string {
  const entries = Object.entries(map)
    .filter(([k, v]) => k && v.trim() && v.trim() !== k)
    .sort((a, b) => b[0].length - a[0].length);
  if (!str || entries.length === 0) return str;
  let out = str;
  for (const [orig, nextVal] of entries) {
    const replacement = isImage ? toFastWebp(nextVal.trim()) : nextVal;
    out = out.split(orig).join(replacement);
  }
  return out;
}

export function applySmartOverrides(code: CodeEntry, overrides?: SmartOverrides): CodeEntry {
  if (!overrides) return code;
  const hasColors = Object.values(overrides.colors || {}).some(Boolean);
  const hasImages = Object.values(overrides.images || {}).some((v) => v && v.trim());
  const hasTexts = Object.values(overrides.texts || {}).some((v) => v && v.trim());
  if (!hasColors && !hasImages && !hasTexts) return code;

  const transformCodeStr = (s: string | undefined, includeTexts = true): string => {
    if (!s) return s || '';
    let res = s;
    if (hasImages) res = replaceStringsLongestFirst(res, overrides.images, true);
    if (hasColors) res = replaceAllColorsSinglePass(res, overrides.colors);
    if (includeTexts && hasTexts) res = replaceStringsLongestFirst(res, overrides.texts, false);
    return res;
  };

  return {
    ...code,
    html: transformCodeStr(code.html, true),
    css: transformCodeStr(code.css, false),
    sample: transformCodeStr(code.sample, true),
    tags: (code.tags || []).map((t) => ({
      ...t,
      html: transformCodeStr(t.html, true),
    })),
    rules: (code.rules || []).map((r) => ({
      ...r,
      replace: transformCodeStr(r.replace, true),
    })),
  };
}

export function countActiveOverrides(overrides?: SmartOverrides): number {
  if (!overrides) return 0;
  const c = Object.entries(overrides.colors || {}).filter(([k, v]) => v && v.toLowerCase() !== k.toLowerCase()).length;
  const i = Object.values(overrides.images || {}).filter((v) => v && v.trim()).length;
  const t = Object.values(overrides.texts || {}).filter((v) => v && v.trim()).length;
  return c + i + t;
}

export function loadSavedSmartOverrides(slug: string): SmartOverrides {
  if (typeof window === 'undefined') return EMPTY_SMART_OVERRIDES;
  try {
    const raw = window.localStorage.getItem(`immajuju_smart_v1_${slug}`);
    if (!raw) return EMPTY_SMART_OVERRIDES;
    const parsed = JSON.parse(raw);
    return {
      colors: parsed?.colors && typeof parsed.colors === 'object' ? parsed.colors : {},
      images: parsed?.images && typeof parsed.images === 'object' ? parsed.images : {},
      texts: parsed?.texts && typeof parsed.texts === 'object' ? parsed.texts : {},
    };
  } catch {
    return EMPTY_SMART_OVERRIDES;
  }
}

export function saveSmartOverridesLocal(slug: string, overrides: SmartOverrides) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`immajuju_smart_v1_${slug}`, JSON.stringify(overrides));
  } catch {
    // ignore quota errors
  }
}

export function clearSmartOverridesLocal(slug: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(`immajuju_smart_v1_${slug}`);
  } catch {
    // ignore
  }
}
