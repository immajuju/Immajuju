import type { SmartOverrides, SmartScanResult } from './smartCustomizer';
import { buildHueShiftColorPatch, shiftHexHsl } from './smartCustomizer';

export interface CharacterProfile {
  id: string;
  name: string;
  nickname: string;
  age: string;
  birthday: string;
  height: string;
  mbti: string;
  role: string;
  quote: string;
  avatarUrl: string;
  hueShift: number;
  satShift: number;
  updatedAt: number;
}

const WARDROBE_KEY = 'immajuju_wardrobe_v1';

export function loadWardrobeProfiles(): CharacterProfile[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(WARDROBE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWardrobeProfiles(list: CharacterProfile[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WARDROBE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function createEmptyCharacterProfile(): CharacterProfile {
  return {
    id: `char_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    nickname: '',
    age: '',
    birthday: '',
    height: '',
    mbti: '',
    role: '',
    quote: '',
    avatarUrl: '',
    hueShift: 0,
    satShift: 0,
    updatedAt: Date.now(),
  };
}

function matchProfileField(labelOrToken: string, p: CharacterProfile): string | null {
  const s = labelOrToken.toLowerCase();
  if (p.nickname && /(ชื่อเล่น|nickname|โค้ดเนม|นามแฝง|alias)/.test(s)) return p.nickname;
  if (p.name && /(ชื่อเต็ม|ชื่อ-สกุล|ชื่อตัวละคร|full\s*name|name|ชื่อหลัก|ชื่อไทย|ชื่ออังกฤษ)/.test(s)) return p.name;
  if (p.mbti && /(mbti|บุคลิกภาพ|ไทป์|personality)/.test(s)) return p.mbti;
  if (p.age && /(อายุ|age)/.test(s)) return p.age;
  if (p.birthday && /(วันเกิด|birthday|dob|เกิดวันที่)/.test(s)) return p.birthday;
  if (p.height && /(ส่วนสูง|height|ซม\.|cm)/.test(s)) return p.height;
  if (p.role && /(อาชีพ|ตำแหน่ง|บทบาท|คณะ|ภาควิชา|สาขา|สังกัด|role|job|class)/.test(s)) return p.role;
  if (p.quote && /(คำคม|ประโยคเด็ด|quote|สโลแกน|คติ|คำพูด)/.test(s)) return p.quote;
  return null;
}

export function applyWardrobeToSmartOverrides(
  profile: CharacterProfile,
  scan: SmartScanResult
): { overrides: SmartOverrides; matchedCount: number } {
  const texts: Record<string, string> = {};
  const images: Record<string, string> = {};
  let colors: Record<string, string> = {};
  let matchedCount = 0;

  for (const t of scan.texts) {
    const val = matchProfileField(`${t.label} ${t.original}`, profile);
    if (val) {
      texts[t.original] = val;
      matchedCount += 1;
    }
  }

  if (profile.avatarUrl.trim() && scan.images.length > 0) {
    images[scan.images[0].url] = profile.avatarUrl.trim();
    matchedCount += 1;
  }

  if ((profile.hueShift !== 0 || profile.satShift !== 0) && scan.colors.length > 0) {
    colors = buildHueShiftColorPatch(scan.colors, profile.hueShift, profile.satShift);
    matchedCount += Object.keys(colors).length;
  }

  return {
    overrides: { colors, images, texts },
    matchedCount,
  };
}

export function applyWardrobeToBlueprintVars(
  profile: CharacterProfile,
  vars: Array<{ key: string; label: string; type: string; value: string }>
): { patch: Record<string, string>; matchedCount: number } {
  const patch: Record<string, string> = {};
  let matchedCount = 0;
  let imageApplied = false;

  for (const v of vars) {
    if (v.type === 'color' && (profile.hueShift !== 0 || profile.satShift !== 0)) {
      patch[v.key] = shiftHexHsl(v.value, profile.hueShift, profile.satShift);
      matchedCount += 1;
    } else if (v.type === 'image' && !imageApplied && profile.avatarUrl.trim()) {
      patch[v.key] = profile.avatarUrl.trim();
      imageApplied = true;
      matchedCount += 1;
    } else if (v.type !== 'color' && v.type !== 'image') {
      const val = matchProfileField(`${v.label} ${v.key} ${v.value}`, profile);
      if (val) {
        patch[v.key] = val;
        matchedCount += 1;
      }
    }
  }

  return { patch, matchedCount };
}
