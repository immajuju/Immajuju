import type { CodeEntry, CodeVariable, TagItem, RegexRuleItem } from '../data/seedData';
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

export function shiftHexHsl(rawHex: string, hueDeg: number, satDelta = 0): string {
  const hex = normalizeHex6(rawHex);
  if (!hex) return rawHex;
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const nh = (((h + hueDeg) % 360) + 360) % 360;
  const ns = s < 0.04 ? s : Math.max(0, Math.min(1, s + satDelta / 100));
  const c = (1 - Math.abs(2 * l - 1)) * ns;
  const x = c * (1 - Math.abs(((nh / 60) % 2) - 1));
  const m = l - c / 2;
  let rr = 0, gg = 0, bb = 0;
  if (nh < 60) [rr, gg, bb] = [c, x, 0];
  else if (nh < 120) [rr, gg, bb] = [x, c, 0];
  else if (nh < 180) [rr, gg, bb] = [0, c, x];
  else if (nh < 240) [rr, gg, bb] = [0, x, c];
  else if (nh < 300) [rr, gg, bb] = [x, 0, c];
  else [rr, gg, bb] = [c, 0, x];
  const toHex = (v: number) => Math.round(Math.max(0, Math.min(255, (v + m) * 255))).toString(16).padStart(2, '0');
  return `#${toHex(rr)}${toHex(gg)}${toHex(bb)}`;
}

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


function rgbToHex6(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function hexToRgbTuple(hex: string): [number, number, number] | null {
  const norm = normalizeHex6(hex);
  if (!norm) return null;
  return [
    parseInt(norm.slice(1, 3), 16),
    parseInt(norm.slice(3, 5), 16),
    parseInt(norm.slice(5, 7), 16),
  ];
}


function isHumanBracketPlaceholder(inner: string): boolean {
  if (!inner || inner.length > 120) return false;
  // Skip CSS attribute selectors & HTML/JS syntax
  if (/^(?:data-|aria-|type=|class=|id=|href=|src=|name=|value=|true$|false$)/i.test(inner)) return false;
  if (/^[a-z0-9_-]+\s*=/i.test(inner)) return false;
  // Skip JS arrays, operators (%, +, *, etc.), regex character classes, quotes, method calls, semicolons
  if (/^\.\.\.|^['"`]|['"`]$|[\\;{}()=%+*&!~^<>?]/.test(inner)) return false;
  if (/\.(?:length|dataset|style|classList|value|trim|split|slice|indexOf|match|replace|target)\b/i.test(inner)) return false;
  // Skip camelCase JS variable identifiers like [pSel], [curIdx], [tabId], [imgIdx]
  if (/^[a-z_$]+[A-Z][a-zA-Z0-9_$]*$/.test(inner)) return false;
  if (/^[a-zA-Z_$][a-zA-Z0-9_$,\s]*$/.test(inner) && (inner.length <= 2 || inner.includes(','))) return false;
  // Skip JS dotted property access like [b.dataset.i] or [e.target] or [i%PAL.length]
  if (/^[a-zA-Z0-9_$]+\.[a-zA-Z_$][a-zA-Z0-9_$.]*$/.test(inner)) return false;
  // Skip JS array indices like [0], [1], [i], [ti] (but ALLOW 3+ digit template numbers like [000])
  if (/^\d{1,2}$/.test(inner)) return false;
  // Skip Rubii Regex syntax tokens such as [gls_chibi:url|mood], [gls_round:01], [g4_rel:...|80]
  if (inner.includes('|') || /^[a-z0-9_-]+\s*:/i.test(inner)) return false;
  // Skip URLs or CSS/JS noise
  if (/^https?:/i.test(inner)) return false;
  // Must have Thai characters, or 3+ Latin letters, or 3+ digits (like [000])
  const hasThai = /[\u0E00-\u0E7F]/.test(inner);
  const hasWord = /[A-Za-z]{3,}/.test(inner);
  const hasCodeNum = /^\d{3,}$/.test(inner);
  return hasThai || hasWord || hasCodeNum;
}

export function scanCodeForSmartCustomize(
  code: CodeEntry,
  vals: Record<string, string> = {},
  extended = false
): SmartScanResult {
  const html = fillVarsSimple(code.html, vals);
  const css = fillVarsSimple(code.css, vals);
  const sample = fillVarsSimple(code.sample, vals);
  const tagsJoined = (code.tags || []).map((t) => fillVarsSimple(t.html, vals)).join('\n');
  const rulesJoined = (code.rules || []).map((r) => fillVarsSimple(r.replace, vals)).join('\n');
  const allCode = `${css}\n${html}\n${tagsJoined}\n${rulesJoined}`;

  // 1) Detect Hex AND rgb()/rgba() Colors (so glassmorphism rgba themes customize cleanly too!)
  const colorCounts = new Map<string, number>();
  const hexRe = /#(?:[a-f\d]{8}|[a-f\d]{6}|[a-f\d]{4}|[a-f\d]{3})(?![\w-])/gi;
  let m: RegExpExecArray | null;
  while ((m = hexRe.exec(allCode)) !== null) {
    const norm = normalizeHex6(m[0].slice(0,m[0].length>=7?7:4));
    if (!norm) continue;
    colorCounts.set(norm, (colorCounts.get(norm) || 0) + 1);
  }
  const rgbaRe = /rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([0-9.]+))?\s*\)/gi;
  let rm: RegExpExecArray | null;
  while ((rm = rgbaRe.exec(allCode)) !== null) {
    const r = Number(rm[1]);
    const g = Number(rm[2]);
    const b = Number(rm[3]);
    const a = rm[4] !== undefined ? Number(rm[4]) : 1;
    // Skip subtle pure-black drop shadows rgba(0,0,0,0.1~0.3) so shadows don't clutter the palette
    if (r === 0 && g === 0 && b === 0 && a <= 0.35) continue;
    const norm = rgbToHex6(r, g, b);
    colorCounts.set(norm, (colorCounts.get(norm) || 0) + 1);
  }

  let colorEntries = Array.from(colorCounts.entries()).sort((a, b) => b[1] - a[1]);
  const nonBW = colorEntries.filter(([h]) => h !== '#000000' && h !== '#ffffff');
  if (!extended && nonBW.length >= 2) {
    colorEntries = nonBW;
  }

  const colors: SmartColorToken[] = colorEntries.slice(0, extended ? undefined : 8).map(([hex, count], idx) => {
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
    .slice(0, extended ? undefined : 12)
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
    if (kind !== 'placeholder' && /^[0-9.,:%pxrememvhvw\s+\-*/()•·✦♡♥★☆✕✓]+$/i.test(clean)) return;
    if (clean.includes('{{') || clean.includes('}}')) return;
    seenText.add(clean);
    texts.push({ original: clean, label, kind });
  };

  // 3a) Bracket placeholders like [Nickname], [ชื่อตัวละคร], [000], [ข้อความจากผู้สร้าง...] (excludes <script>/<style>/comments)
  const bracketSource = `${html}\n${sample}`
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ');
  const bracketRe = /\[([^\[\]\n<>]{1,120})\]/g;
  while ((m = bracketRe.exec(bracketSource)) !== null) {
    const inner = m[1].trim();
    if (!isHumanBracketPlaceholder(inner)) continue;
    addText(m[0], `📝 ช่องกรอก ${m[0]}`, 'placeholder');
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

  // 3c) Static System Labels in Tag Decorator & Regex Replacement templates (non-placeholder UI text)
  const templateSource = `${tagsJoined}\n${rulesJoined}`
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ');
  const textNodeRe = />([^<>\n]{1,120})</g;
  let sysCount = 0;
  while ((m = textNodeRe.exec(templateSource)) !== null && texts.length < 90) {
    const raw = m[1].replace(/\s+/g, ' ').trim();
    if (!raw) continue;
    if (/[{};=]/.test(raw)) continue;
    // Split around $1, $2, ... capture placeholders so static labels like "เช็คอิน:", "อยู่ที่", "รู้สึก", "แจ้งเตือนเมื่อ" are cleanly editable
    const parts = raw.split(/\$\d+/g);
    for (const part of parts) {
      const cleaned = part.replace(/\s+/g, ' ').trim();
      if (!cleaned || cleaned.length < 2) continue;
      // Require at least 2 Thai/Latin/digit characters (skip pure emojis or punctuation)
      const wordChars = cleaned.match(/[A-Za-z0-9\u0E00-\u0E7F]/g);
      if (!wordChars || wordChars.length < 2) continue;
      const beforeLen = texts.length;
      addText(cleaned, `🏷️ หัวข้อในการ์ด #${sysCount + 1}`, 'text');
      if (texts.length > beforeLen) sysCount += 1;
    }
  }

  // 3d) Visible HTML Text Nodes (outside <script> and <style>)
  const strippedHtml = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ');
  let textCount = 0;
  textNodeRe.lastIndex = 0;
  while ((m = textNodeRe.exec(strippedHtml)) !== null && texts.length < 90) {
    const raw = m[1].replace(/\s+/g, ' ').trim();
    if (!raw || raw.length < 2) continue;
    // Skip raw CSS/JS fragments
    if (/[{};=]/.test(raw)) continue;
    const beforeLen = texts.length;
    addText(raw, `💬 ข้อความในการ์ด #${textCount + 1}`, 'text');
    if (texts.length > beforeLen) textCount += 1;
  }

  return {
    colors,
    images,
    texts: texts.slice(0, 120),
  };
}

export function buildHueShiftColorPatch(
  scannedColors: SmartColorToken[],
  hueDeg: number,
  satDelta = 0
): Record<string, string> {
  const patch: Record<string, string> = {};
  for (const c of scannedColors) {
    patch[c.hex] = shiftHexHsl(c.hex, hueDeg, satDelta);
  }
  return patch;
}

function replaceAllColorsSinglePass(str: string, colorMap: Record<string, string>): string {
  const entries = Object.entries(colorMap).filter(([k, v]) => k && v && k.toLowerCase() !== v.toLowerCase());
  if (!str || entries.length === 0) return str;
  const lookup = new Map<string, string>();
  for (const [k, v] of entries) {
    const normKey = normalizeHex6(k);
    if (normKey) lookup.set(normKey, v);
  }
  let out = str.replace(/#(?:[a-f\d]{8}|[a-f\d]{6}|[a-f\d]{4}|[a-f\d]{3})(?![\w-])/gi, (match) => {
    const n=match.length>=7?7:4;
    const norm = normalizeHex6(match.slice(0,n));
    if (norm && lookup.has(norm)) return lookup.get(norm)!+match.slice(n).repeat(n===4?2:1);
    return match;
  });
  out = out.replace(
    /rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([0-9.]+))?\s*\)/gi,
    (match, rStr, gStr, bStr, aStr) => {
      const norm = rgbToHex6(Number(rStr), Number(gStr), Number(bStr));
      const targetHex = lookup.get(norm);
      if (!targetHex) return match;
      const rgb = hexToRgbTuple(targetHex);
      if (!rgb) return match;
      return aStr !== undefined
        ? `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${aStr})`
        : `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
    }
  );
  return out;
}

function replaceStringsLongestFirst(str: string, map: Record<string, string>, isImage = false): string {
  const entries = Object.entries(map)
    .filter(([k, v]) => k && v.trim() && v.trim() !== k)
    .sort((a, b) => b[0].length - a[0].length);
  if (!str || entries.length === 0) return str;
  // Apply swaps in a single pass so two slots can trade URLs.
  const targets = new Map(entries.map(([orig,value])=>[orig,
    isImage && !/\.gif(?:[?#]|$)/i.test(value) ? toFastWebp(value.trim()) : value]));
  const pattern = new RegExp(entries.map(([orig])=>escapeRegExp(orig)).join('|'),'g');
  return str.replace(pattern,match=>targets.get(match)!);
}

// Text-Node-Only safe replacer: mutates ONLY visible text between HTML tags (>...<) and whitelisted <script> config strings.
// Never touches HTML tag names, attributes (class/style/src), CSS, or Regex syntax tokens.
function replaceTextNodesSafely(
  htmlStr: string,
  textMap: Record<string, string>,
  allowScriptConfig = false
): string {
  const entries = Object.entries(textMap)
    .filter(([k, v]) => k && v.trim() && v.trim() !== k)
    .sort((a, b) => b[0].length - a[0].length);
  if (!htmlStr || entries.length === 0) return htmlStr;

  const pattern = new RegExp(entries.map(([orig])=>escapeRegExp(orig)).join('|'),'g');
  const replaceInChunk = (chunk:string) => chunk.replace(pattern,match=>textMap[match]);

  // Tokenize into <script>...</script>, <style>...</style>, HTML tags <...>, and text nodes
  const tokenRe = /(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<[^>]+>)/gi;
  const parts = htmlStr.split(tokenRe);
  return parts
    .map((part, idx) => {
      // Odd indices are matched tags/script/style blocks
      if (idx % 2 === 1) {
        if (allowScriptConfig && /^<script\b/i.test(part)) {
          // Only replace inside quoted string values of JS object properties: key: "orig" or key: 'orig'
          let scriptOut = part;
          for (const [orig, nextVal] of entries) {
            const safeVal = nextVal.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/'/g, "\\'");
            const escapedOrig = orig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const kvStrRe = new RegExp(`(:\\s*)(['"])${escapedOrig}\\2`, 'g');
            scriptOut = scriptOut.replace(kvStrRe, `$1$2${safeVal}$2`);
          }
          return scriptOut;
        }
        return part;
      }
      // Even indices are visible text nodes outside tags
      return replaceInChunk(part);
    })
    .join('');
}

export function applySmartOverrides(code: CodeEntry, overrides?: SmartOverrides): CodeEntry {
  if (!overrides) return code;
  const hasColors = Object.values(overrides.colors || {}).some(Boolean);
  const hasImages = Object.values(overrides.images || {}).some((v) => v && v.trim());
  const textEntries = Object.entries(overrides.texts || {}).filter(([, v]) => v && v.trim());
  const hasTexts = textEntries.length > 0;
  if (!hasColors && !hasImages && !hasTexts) return code;

  // On sample text, only apply bracket-placeholder overrides ([...]) so system tags/Regex tokens are never altered
  const samplePlaceholderMap: Record<string, string> = {};
  for (const [k, v] of textEntries) {
    if (k.startsWith('[') && k.endsWith(']')) {
      samplePlaceholderMap[k] = v;
    }
  }
  const hasSamplePlaceholders = Object.keys(samplePlaceholderMap).length > 0;

  const transformHtmlSafe = (s: string | undefined, allowScriptConfig = false): string => {
    if (!s) return s || '';
    let res = s;
    if (hasImages) res = replaceStringsLongestFirst(res, overrides.images, true);
    if (hasColors) res = replaceAllColorsSinglePass(res, overrides.colors);
    if (hasTexts) res = replaceTextNodesSafely(res, overrides.texts, allowScriptConfig);
    return res;
  };

  const transformCssOnly = (s: string | undefined): string => {
    if (!s) return s || '';
    let res = s;
    if (hasImages) res = replaceStringsLongestFirst(res, overrides.images, true);
    if (hasColors) res = replaceAllColorsSinglePass(res, overrides.colors);
    return res;
  };

  const transformSampleSafe = (s: string | undefined): string => {
    if (!s) return s || '';
    let res = s;
    if (hasImages) res = replaceStringsLongestFirst(res, overrides.images, true);
    if (hasSamplePlaceholders) res = replaceStringsLongestFirst(res, samplePlaceholderMap, false);
    return res;
  };

  return {
    ...code,
    html: transformHtmlSafe(code.html, true),
    css: transformCssOnly(code.css),
    sample: transformSampleSafe(code.sample),
    tags: (code.tags || []).map((t) => ({
      ...t,
      html: transformHtmlSafe(t.html, false),
    })),
    rules: (code.rules || []).map((r) => ({
      ...r,
      replace: transformHtmlSafe(r.replace, false),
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

/* ============================================================================
   PER-CARD CUSTOM BLUEPRINT EXTRACTOR & APPLIER (ตรงตามโค้ดการ์ดนั้นเป๊ะๆ)
   ============================================================================ */

export const BLUEPRINT_GROUPS = [
  '🎨 โทนสี',
  '🖼️ รูปภาพหลัก',
  '🎀 ภาพตกแต่ง / GIF',
  '👤 ข้อมูลตัวละคร',
  '💬 หัวข้อ & ข้อความ',
  '⚙️ ตั้งค่าอื่นๆ',
] as const;

export function hasCustomBlueprint(code?: CodeEntry | null): boolean {
  if (!code || !Array.isArray(code.vars) || code.vars.length === 0) return false;
  return code.vars.some((v) => Boolean((v.target && v.target.trim()) || (v.group && v.group.trim())));
}

function stripTagsClean(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&/gi, '&')
    .replace(/"/gi, '"')
    .replace(/'/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractBlueprintFromRawCode(input: {
  html?: string;
  css?: string;
  prompt?: string;
  tags?: TagItem[];
  rules?: RegexRuleItem[];
  sample?: string;
}): CodeVariable[] {
  const html = String(input.html || '');
  const css = String(input.css || '');
  const tagsJoined = (input.tags || []).map((t) => t.html || '').join('\n');
  const rulesJoined = (input.rules || []).map((r) => r.replace || '').join('\n');
  const fullHtml = `${html}\n${tagsJoined}\n${rulesJoined}`;
  const allCode = `${css}\n${fullHtml}`;

  const fields: CodeVariable[] = [];
  const seenTargets = new Set<string>();
  let keyCounter = 1;
  const makeKey = (prefix: string) => `${prefix}_${keyCounter++}`;

  // 1) CSS Custom Properties (Theme Colors) — e.g. --pk:#ff4fa3, --siren-red:#ff3b6b, --red:#a5262a
  const cssVarRe = /(--[a-zA-Z0-9_-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\b/g;
  const seenColors = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = cssVarRe.exec(allCode)) !== null) {
    const varName = m[1];
    const rawHex = m[2];
    const norm = normalizeHex6(rawHex);
    if (!norm || seenColors.has(norm)) continue;
    if (norm === '#000000' || norm === '#ffffff') continue;
    seenColors.add(norm);
    const { label } = classifyHexRole(norm);
    fields.push({
      key: makeKey('color'),
      label: `${label} (${varName})`,
      type: 'color',
      value: norm,
      target: rawHex,
      group: '🎨 โทนสี',
    });
    if (seenColors.size >= 8) break;
  }

  // Fallback to general hex colors if no CSS variables found
  if (seenColors.size === 0) {
    const hexCounts = new Map<string, string>();
    const hexRe = /#(?:[a-f\d]{8}|[a-f\d]{6}|[a-f\d]{4}|[a-f\d]{3})(?![\w-])/gi;
    while ((m = hexRe.exec(allCode)) !== null) {
      const norm = normalizeHex6(m[0].slice(0,m[0].length>=7?7:4));
      if (!norm || norm === '#000000' || norm === '#ffffff') continue;
      if (!hexCounts.has(norm)) hexCounts.set(norm, m[0]);
      if (hexCounts.size >= 6) break;
    }
    let cIdx = 1;
    for (const [norm, rawHex] of hexCounts.entries()) {
      const { label } = classifyHexRole(norm);
      fields.push({
        key: makeKey('color'),
        label: `${label} #${cIdx++}`,
        type: 'color',
        value: norm,
        target: rawHex,
        group: '🎨 โทนสี',
      });
    }
  }

  // 2) Images & Decorative GIFs from <img src / data-src> + JS media objects
  const seenUrls = new Set<string>();
  const addImageField = (url: string, labelHint: string, isDecoHint = false) => {
    const cleanUrl = url.trim();
    if (!cleanUrl || seenUrls.has(cleanUrl)) return;
    if (/fonts\.googleapis|gstatic\.com/i.test(cleanUrl)) return;
    seenUrls.add(cleanUrl);
    const isGifOrDeco =
      isDecoHint ||
      /\.gif(\?|$)/i.test(cleanUrl) ||
      /(sticker|deco|credit|fire|doll|door|truck|airfryer|ext|icon|logo|ลายเซ็น|เปลวไฟ|ตุ๊กตา|ตกแต่ง)/i.test(labelHint);
    const group = isGifOrDeco ? '🎀 ภาพตกแต่ง / GIF' : '🖼️ รูปภาพหลัก';
    const countInGroup = fields.filter((f) => f.group === group).length + 1;
    fields.push({
      key: makeKey(isGifOrDeco ? 'gif' : 'img'),
      label: labelHint && labelHint.length >= 2 ? labelHint.slice(0, 48) : `${isGifOrDeco ? 'ภาพตกแต่ง' : 'รูปภาพ'} #${countInGroup}`,
      type: isGifOrDeco ? 'gif' : 'image',
      value: cleanUrl,
      target: cleanUrl,
      group,
      placeholder: 'วางลิงก์รูปภาพใหม่ (https://...)',
    });
  };

  // Scan <figure> with <img> + optional data-caption / figcaption
  const figRe = /<figure\b([^>]*)>([\s\S]*?)<\/figure>/gi;
  while ((m = figRe.exec(fullHtml)) !== null) {
    const figAttrs = m[1] || '';
    const figInner = m[2] || '';
    const capAttr = figAttrs.match(/data-caption=["']([^"']+)["']/i)?.[1] || '';
    const figCap = figInner.match(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1] || '';
    const imgM = figInner.match(/<img\b[^>]*\b(?:src|data-src)=["'](https?:\/\/[^"']+)["'][^>]*>/i);
    if (imgM) {
      const alt = imgM[0].match(/alt=["']([^"']*)["']/i)?.[1] || '';
      const label = stripTagsClean(figCap) || stripTagsClean(capAttr) || stripTagsClean(alt);
      addImageField(imgM[1], label, /sticker|credit|deco/i.test(figAttrs + figInner));
    }
  }

  // Scan all remaining <img> tags (both src and data-src)
  const imgTagRe = /<img\b[^>]*\b(?:src|data-src)=["'](https?:\/\/[^"']+)["'][^>]*>/gi;
  while ((m = imgTagRe.exec(fullHtml)) !== null) {
    const tag = m[0];
    const url = m[1];
    const alt = tag.match(/alt=["']([^"']*)["']/i)?.[1] || '';
    const isDeco = /sticker|deco|credit|fire|doll/i.test(tag);
    addImageField(url, stripTagsClean(alt), isDeco);
  }

  // Scan JS media maps: "key": "https://...png/jpg/webp/gif"
  const jsMediaRe = /["']([a-zA-Z0-9_-]{2,28})["']\s*:\s*["'](https?:\/\/[^"']+\.(?:png|jpe?g|webp|gif)(?:\?[^"']*)?)["']/gi;
  while ((m = jsMediaRe.exec(allCode)) !== null) {
    const keyName = m[1];
    const url = m[2];
    const isDeco = /\.gif(\?|$)/i.test(url) || /(fire|doll|truck|door|ext|airfryer|credit|sticker)/i.test(keyName);
    addImageField(url, `รูปในสคริปต์ (${keyName})`, isDeco);
  }

  // Any remaining standalone image URLs (e.g. showimg.link or catbox)
  const rawImgRe = /https?:\/\/[^\s"'`<>)]+\.(?:png|jpe?g|webp|gif)(?:\?[^\s"'`<>)]*)?/gi;
  while ((m = rawImgRe.exec(allCode)) !== null) {
    addImageField(m[0], '', /\.gif(\?|$)/i.test(m[0]));
  }

  // 3) Character Profile Key-Value Stats (strip <script> and <style> first so JS/CSS never leaks)
  const htmlMarkupOnly = fullHtml
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ');

  const addTextField = (label: string, val: string, group: string, multiline = false) => {
    const cleanVal = val.trim();
    if (!cleanVal || cleanVal.length < 1 || cleanVal.length > 260) return;
    if (seenTargets.has(cleanVal)) return;
    if (/^https?:\/\//i.test(cleanVal)) return;
    seenTargets.add(cleanVal);
    fields.push({
      key: makeKey('txt'),
      label: label.slice(0, 46),
      type: multiline || cleanVal.length > 68 ? 'textarea' : 'text',
      value: cleanVal,
      target: cleanVal,
      group,
    });
  };

  // Pattern A: <div class="k">Label</div><div class="v">Value</div> (Dutchmill Strawberry & Neon)
  const kvDivRe = /<div\b[^>]*class=["'][^"']*\bk\b[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*<div\b[^>]*class=["'][^"']*\bv\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi;
  while ((m = kvDivRe.exec(htmlMarkupOnly)) !== null) {
    const k = stripTagsClean(m[1]);
    const v = stripTagsClean(m[2]);
    if (k && v) addTextField(k, v, '👤 ข้อมูลตัวละคร');
  }

  // Pattern B: <div class="dossier-cell"><small>Label</small><strong>Value</strong></div> (Phop)
  const dossierRe = /<small[^>]*>([\s\S]*?)<\/small>\s*<strong[^>]*>([\s\S]*?)<\/strong>/gi;
  while ((m = dossierRe.exec(htmlMarkupOnly)) !== null) {
    const k = stripTagsClean(m[1]);
    const v = stripTagsClean(m[2]);
    if (k && v) addTextField(k, v, '👤 ข้อมูลตัวละคร');
  }

  // Pattern C: <dt>Label</dt><dd>Value</dd> (Chol 1707)
  const dtddRe = /<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/gi;
  while ((m = dtddRe.exec(htmlMarkupOnly)) !== null) {
    const k = stripTagsClean(m[1]);
    const v = stripTagsClean(m[2]);
    if (k && v) addTextField(k, v, '👤 ข้อมูลตัวละคร');
  }

  // 4) Titles, Hero Name, Quotes & Bracket Placeholders
  const titleM = htmlMarkupOnly.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleM) {
    const t = stripTagsClean(titleM[1]);
    if (t) addTextField('ชื่อหน้าการ์ด (Title)', t, '💬 หัวข้อ & ข้อความ');
  }

  const h1Re = /<h1[^>]*>([\s\S]*?)<\/h1>/gi;
  let h1Count = 0;
  while ((m = h1Re.exec(htmlMarkupOnly)) !== null && h1Count < 2) {
    const txt = stripTagsClean(m[1]);
    if (txt && txt.length >= 2) {
      h1Count++;
      addTextField(h1Count === 1 ? 'หัวข้อหลัก (H1)' : `หัวข้อหลัก #${h1Count}`, txt, '💬 หัวข้อ & ข้อความ');
    }
  }

  const quoteRe = /<(?:div|p)\b[^>]*class=["'][^"']*(?:say|bubble|r-first-quote|hero-real|r-fullname)[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|p)>/gi;
  let qIdx = 0;
  while ((m = quoteRe.exec(htmlMarkupOnly)) !== null && qIdx < 6) {
    const txt = stripTagsClean(m[1]);
    if (txt && txt.length >= 4) {
      qIdx++;
      addTextField(`คำพูด / คำโปรย #${qIdx}`, txt, '💬 หัวข้อ & ข้อความ');
    }
  }

  // Bracket placeholders like [ชื่อตัวละคร], [000], [ข้อความจากผู้สร้าง...] — extract ALL from clean HTML markup only (no <script>/<style>)
  const bpBracketSource = htmlMarkupOnly;
  const bracketRe = /\[([^\[\]\n<>]{1,120})\]/g;
  let brCount = 0;
  while ((m = bracketRe.exec(bpBracketSource)) !== null && brCount < 120) {
    const token = m[0];
    const inner = m[1].trim();
    if (!isHumanBracketPlaceholder(inner)) continue;
    if (seenTargets.has(token)) continue;
    brCount++;
    addTextField(inner, token, '💬 หัวข้อ & ข้อความ');
  }

  // Special Vault Passcode (const CODE='011269')
  const codePinM = allCode.match(/const\s+CODE\s*=\s*['"]([0-9A-Za-z]{3,12})['"]/);
  if (codePinM) {
    addTextField('รหัสปลดล็อกลับ (Vault Code)', codePinM[1], '⚙️ ตั้งค่าอื่นๆ');
  }

  return fields;
}

export function applyBlueprintOverrides(
  code: CodeEntry,
  customVals: Record<string, string>
): CodeEntry {
  if (!hasCustomBlueprint(code)) return code;
  const activeVars = (code.vars || []).filter((v) => {
    const nextVal = customVals[v.key];
    return typeof nextVal === 'string' && nextVal.trim() !== '' && nextVal !== v.value;
  });
  if (activeVars.length === 0) return code;

  const applyStr = (raw?: string, isCss = false): string | undefined => {
    if (typeof raw !== 'string') return raw;
    let out = raw;
    for (const v of activeVars) {
      const nextVal = customVals[v.key];
      const targetStr = (v.target || v.value || '').trim();
      if (!targetStr) continue;
      if (v.type === 'color') {
        const re = new RegExp(escapeRegExp(targetStr), 'gi');
        out = out.replace(re, nextVal);
      } else if (v.type === 'image' || v.type === 'gif') {
        const finalUrl = !isCss && /\.gif(\?|$)/i.test(nextVal) ? nextVal : toFastWebp(nextVal);
        out = out.split(targetStr).join(finalUrl);
      } else {
        out = out.split(targetStr).join(nextVal);
      }
      // Also replace {{key}} if author used template placeholders
      if (v.key) {
        out = out.split(`{{${v.key}}}`).join(nextVal);
      }
    }
    return out;
  };

  return {
    ...code,
    html: applyStr(code.html, false),
    css: applyStr(code.css, true),
    prompt: applyStr(code.prompt, false),
    sample: applyStr(code.sample, false),
    tags: (code.tags || []).map((t) => ({ ...t, html: applyStr(t.html, false) || t.html })),
    rules: (code.rules || []).map((r) => ({ ...r, replace: applyStr(r.replace, false) || r.replace })),
  };
}

