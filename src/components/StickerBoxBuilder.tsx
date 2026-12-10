import React, { useMemo, useState } from 'react';
import { FONT_PAIR_PRESETS, getFontPairPreset } from '../utils/fontPairings';
import {
  buildRubiiStylePackV1,
  downloadRubiiStylePackJson,
  sanitizeJsonFilename,
} from '../utils/rubiiStylePack';

export interface StickerModuleItem {
  id: 'date' | 'time' | 'location' | 'thought' | 'moodBar' | 'outfit' | 'action' | 'secret';
  shortKey: string;
  defaultLabel: string;
  defaultEmoji: string;
  sampleValue: string;
  promptRule: string;
  kind: 'inline' | 'block' | 'thought' | 'bar';
  enabled: boolean;
  label: string;
  emoji: string;
}

const INITIAL_STICKERS: StickerModuleItem[] = [
  {
    id: 'date',
    shortKey: 'day',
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
    defaultLabel: 'ระดับความหวั่นไหว',
    defaultEmoji: '💗',
    sampleValue: '84',
    promptRule: 'ตัวเลข 0-100 เท่านั้น (ไม่ต้องใส่เครื่องหมาย %)',
    kind: 'bar',
    enabled: true,
    label: 'ระดับความหวั่นไหว',
    emoji: '💗',
  },
  {
    id: 'outfit',
    shortKey: 'fit',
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
    defaultLabel: 'สถานะลับ',
    defaultEmoji: '🗝️',
    sampleValue: 'แอบเก็บของขวัญไว้ในกระเป๋าเสื้อ',
    promptRule: 'ความลับหรือสิ่งที่ซ่อนอยู่สั้นๆ',
    kind: 'block',
    enabled: false,
    label: 'สถานะลับ',
    emoji: '🗝️',
  },
];

type InstallMethod = 'manual' | 'json';
type SurfaceTheme = 'dark-glass' | 'pastel-cream' | 'cyber-neon' | 'vintage-paper';
type BorderKind = 'solid' | 'dashed' | 'dotted' | 'double' | 'glow';
type MotionKind = 'none' | 'float' | 'jelly' | 'pulse' | 'flicker';

const SURFACE_THEMES: Array<{
  id: SurfaceTheme;
  code: string;
  label: string;
  bg: string;
  cardBg: string;
  ink: string;
  muted: string;
}> = [
  {
    id: 'dark-glass',
    code: 'dg',
    label: '🌙 ดาร์กกลาส',
    bg: 'linear-gradient(155deg, rgba(24,16,36,0.96), rgba(38,22,56,0.94))',
    cardBg: 'rgba(255,255,255,0.06)',
    ink: '#f9f2ff',
    muted: 'rgba(235,216,255,0.75)',
  },
  {
    id: 'pastel-cream',
    code: 'pc',
    label: '☁️ พาสเทลใส',
    bg: 'linear-gradient(155deg, #fff7fb, #f4ebff)',
    cardBg: 'rgba(255,255,255,0.82)',
    ink: '#351b49',
    muted: '#73508e',
  },
  {
    id: 'cyber-neon',
    code: 'cn',
    label: '🖤 นีออนไซเบอร์',
    bg: 'linear-gradient(155deg, #090b16, #141028)',
    cardBg: 'rgba(255,255,255,0.05)',
    ink: '#eef6ff',
    muted: '#9db4d8',
  },
  {
    id: 'vintage-paper',
    code: 'vp',
    label: '📜 กระดาษครีม',
    bg: 'linear-gradient(155deg, #fdf8ee, #f5ead6)',
    cardBg: 'rgba(255,252,245,0.86)',
    ink: '#3a2a1d',
    muted: '#7a604b',
  },
];

const BORDER_OPTIONS: Array<{ id: BorderKind; code: string; label: string }> = [
  { id: 'solid', code: 's', label: 'เส้นทึบเรียบ' },
  { id: 'dashed', code: 'd', label: 'เส้นประสติ๊กเกอร์' },
  { id: 'dotted', code: 't', label: 'เส้นไข่ปลา' },
  { id: 'double', code: 'b', label: 'กรอบคู่หรู' },
  { id: 'glow', code: 'g', label: 'เรืองแสงนีออน' },
];

const MOTION_OPTIONS: Array<{ id: MotionKind; label: string }> = [
  { id: 'none', label: '🚫 ปิดแอนิเมชัน (นิ่งสนิท)' },
  { id: 'float', label: '🫧 ลอยเบาๆ' },
  { id: 'jelly', label: '🍡 เด้งดึ๋งนุ่มๆ' },
  { id: 'pulse', label: '💓 เรืองแสงชีพจร' },
  { id: 'flicker', label: '⚡ กระพริบไซเบอร์' },
];

const CORNER_DECO_OPTIONS = ['🎀', '✦', '🦋', '🍒', '🌙', '⚡', '🐾', ''];
const EMOJI_QUICK_PICKS = ['🎀', '✨', '💭', '💗', '🌙', '📍', '📅', '🕒', '🦋', '🍒', '⚡', '🗝️', '🧸', '🖤', '🫧'];

function escapeHtml(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export interface StickerBoxBuilderProps {
  onBackHome: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'info' | 'warn') => void;
}

export const StickerBoxBuilder: React.FC<StickerBoxBuilderProps> = ({
  onBackHome,
  onNotify,
}) => {
  const [installMethod, setInstallMethod] = useState<InstallMethod>('manual');
  const [boxTitle, setBoxTitle] = useState<string>('STATUS · บันทึกหัวใจ');
  const [cornerEmoji, setCornerEmoji] = useState<string>('🎀');
  const [stickers, setStickers] = useState<StickerModuleItem[]>(INITIAL_STICKERS);
  const [surfaceId, setSurfaceId] = useState<SurfaceTheme>('dark-glass');
  const [accentColor, setAccentColor] = useState<string>('#f472b6');
  const [secondaryColor, setSecondaryColor] = useState<string>('#a78bfa');
  const [borderKind, setBorderKind] = useState<BorderKind>('dashed');
  const [borderRadius, setBorderRadius] = useState<number>(18);
  const [motionKind, setMotionKind] = useState<MotionKind>('jelly');
  const [motionSpeed, setMotionSpeed] = useState<number>(2.6);
  const [fontPairId, setFontPairId] = useState<string>('sweet-coquette');
  const [enableFooterGuardRegex, setEnableFooterGuardRegex] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [packNameCustom, setPackNameCustom] = useState<string>('');
  const [packIntroCustom, setPackIntroCustom] = useState<string>('');
  const [packAuthor, setPackAuthor] = useState<string>('immajuju');

  const activeStickers = useMemo(() => stickers.filter((s) => s.enabled), [stickers]);
  const surface = useMemo(
    () => SURFACE_THEMES.find((t) => t.id === surfaceId) || SURFACE_THEMES[0],
    [surfaceId]
  );
  const borderObj = useMemo(
    () => BORDER_OPTIONS.find((b) => b.id === borderKind) || BORDER_OPTIONS[0],
    [borderKind]
  );
  const fontPair = useMemo(() => getFontPairPreset(fontPairId), [fontPairId]);

  // Unique short-code prefix derived from the exact style look (e.g., "dgd" = dark-glass + dashed)
  const stylePrefix = `${surface.code}${borderObj.code}`;

  const toggleSticker = (id: StickerModuleItem['id']) => {
    setStickers((prev) => {
      const enabledCount = prev.filter((s) => s.enabled).length;
      return prev.map((s) => {
        if (s.id !== id) return s;
        if (s.enabled && enabledCount <= 1) {
          onNotify('ต้องเปิดไว้อย่างน้อย 1 สติ๊กเกอร์นะครับ 🎀', 'warn');
          return s;
        }
        return { ...s, enabled: !s.enabled };
      });
    });
  };

  const updateStickerField = (
    id: StickerModuleItem['id'],
    field: 'label' | 'emoji' | 'sampleValue',
    val: string
  ) => {
    setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: val } : s)));
  };

  const moveSticker = (id: StickerModuleItem['id'], dir: -1 | 1) => {
    setStickers((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const applyQuickRecipe = (recipe: 'minimal' | 'coquette' | 'y2k') => {
    if (recipe === 'minimal') {
      setBoxTitle('STATUS · โมเมนต์ตอนนี้');
      setCornerEmoji('✦');
      setSurfaceId('pastel-cream');
      setAccentColor('#ec4899');
      setSecondaryColor('#8b5cf6');
      setBorderKind('solid');
      setMotionKind('none');
      setFontPairId('clean-modern');
      setEnableFooterGuardRegex(false);
      setStickers((prev) =>
        prev.map((s) => ({
          ...s,
          enabled: s.id === 'date' || s.id === 'time' || s.id === 'thought',
        }))
      );
      onNotify('✨ ใช้สูตร "มินิมอลนิ่งสนิท" (แท็กตกแต่งล้วน · ไม่ต้องตั้ง Regex!)', 'ok');
    } else if (recipe === 'coquette') {
      setBoxTitle('DIARY · บันทึกความรู้สึก');
      setCornerEmoji('🎀');
      setSurfaceId('dark-glass');
      setAccentColor('#f472b6');
      setSecondaryColor('#c084fc');
      setBorderKind('dashed');
      setMotionKind('jelly');
      setMotionSpeed(2.6);
      setFontPairId('sweet-coquette');
      setStickers((prev) =>
        prev.map((s) => ({
          ...s,
          enabled: ['date', 'time', 'location', 'thought', 'moodBar'].includes(s.id),
        }))
      );
      onNotify('🎀 ใช้สูตร "Coquette หวานเด้งดึ๋ง" แล้ว!', 'ok');
    } else {
      setBoxTitle('SYS_LOG // 2000s');
      setCornerEmoji('⚡');
      setSurfaceId('cyber-neon');
      setAccentColor('#38bdf8');
      setSecondaryColor('#f472b6');
      setBorderKind('glow');
      setMotionKind('flicker');
      setMotionSpeed(2.2);
      setFontPairId('y2k-pixel');
      setEnableFooterGuardRegex(true);
      setStickers((prev) =>
        prev.map((s) => ({
          ...s,
          enabled: ['date', 'time', 'location', 'thought', 'moodBar', 'action'].includes(s.id),
        }))
      );
      onNotify('👾 ใช้สูตร "Y2K ไซเบอร์เรืองแสง" แล้ว!', 'ok');
    }
  };

  // Generate exact Rubii AI Tag Decorator + Global CSS + Regex + System Prompt + Test Text
  // following Ju's BM2 specification!
  const generated = useMemo(() => {
    const p = stylePrefix;
    const boxTagName = `${p}_box`;
    const tagNameOf = (s: StickerModuleItem) => `${p}_${s.shortKey}`;
    const barSticker = activeStickers.find((s) => s.kind === 'bar');
    const tagStickers = activeStickers.filter((s) => s.kind !== 'bar');

    // 1. แท็กตกแต่ง (Rubii Tag Decorators: underscore tag name + HTML replacement with $1)
    const tagDecorators: Array<{
      id: string;
      tagName: string;
      title: string;
      replacement: string;
    }> = [
      {
        id: 'box',
        tagName: boxTagName,
        title: 'กล่องครอบหลัก (Wrapper)',
        replacement: `<div class="${p}-box"><div class="${p}-head"><span class="${p}-title">${escapeHtml(boxTitle)}</span>${
          cornerEmoji ? `<span class="${p}-corner">${escapeHtml(cornerEmoji)}</span>` : ''
        }</div><div class="${p}-body">$1</div></div>`,
      },
      ...tagStickers.map((s) => {
        const tName = tagNameOf(s);
        let replacement = '';
        if (s.kind === 'inline') {
          replacement = `<span class="${p}-pill"><span class="${p}-em">${escapeHtml(s.emoji)}</span> $1</span>`;
        } else if (s.kind === 'thought') {
          replacement = `<div class="${p}-thought"><div class="${p}-th-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</div><div class="${p}-th-txt">“$1”</div></div>`;
        } else {
          replacement = `<div class="${p}-row"><div class="${p}-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</div><div class="${p}-val">$1</div></div>`;
        }
        return {
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement,
        };
      }),
    ];

    const allDecoratorsCopyText = `1. แท็กตกแต่ง (${tagDecorators.length} แท็ก — โครงสร้างหลัก)\n(ใช้กับ: ข้อความตัวละคร ทุกแท็ก)\n\n${tagDecorators
      .map((d) => ` * ${d.tagName}\n${d.replacement}`)
      .join('\n\n')}`;

    // 2. CSS ส่วนกลาง (Global CSS with !important & Rubii br/p guards like BM2)
    const borderCss =
      borderKind === 'glow'
        ? `border:1.5px solid ${accentColor} !important;box-shadow:0 0 18px ${accentColor}55,inset 0 0 10px ${secondaryColor}28 !important;`
        : borderKind === 'double'
        ? `border:3px double ${accentColor} !important;box-shadow:0 10px 24px -10px ${accentColor}44 !important;`
        : `border:1.8px ${borderKind} ${accentColor} !important;box-shadow:0 10px 24px -12px ${accentColor}40 !important;`;

    const motionKeyframes =
      motionKind === 'float'
        ? `@keyframes ${p}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}\n`
        : motionKind === 'jelly'
        ? `@keyframes ${p}-jelly{0%,100%{transform:scale(1,1)}35%{transform:scale(1.06,0.94)}65%{transform:scale(0.96,1.05)}}\n`
        : motionKind === 'pulse'
        ? `@keyframes ${p}-pulse{0%,100%{box-shadow:0 0 10px ${accentColor}44}50%{box-shadow:0 0 22px ${accentColor}99}}\n`
        : motionKind === 'flicker'
        ? `@keyframes ${p}-flicker{0%,100%{opacity:1}48%{opacity:0.96}50%{opacity:0.78}52%{opacity:1}}\n`
        : '';

    const cardAnimRule =
      motionKind === 'float'
        ? `animation:${p}-float ${motionSpeed}s ease-in-out infinite !important;`
        : motionKind === 'pulse'
        ? `animation:${p}-pulse ${motionSpeed}s ease-in-out infinite !important;`
        : motionKind === 'flicker'
        ? `animation:${p}-flicker ${motionSpeed}s linear infinite !important;`
        : '';

    const emAnimRule =
      motionKind === 'jelly'
        ? `display:inline-block !important;animation:${p}-jelly ${motionSpeed}s ease-in-out infinite !important;`
        : 'display:inline-block !important;';

    const fontImport = fontPair.googleFontsUrl ? `@import url('${fontPair.googleFontsUrl}');\n` : '';
    const bodyFontRule = fontPair.bodyFont ? `font-family:${fontPair.bodyFont} !important;` : `font-family:'Kanit',Tahoma,sans-serif !important;`;
    const headFontRule = fontPair.displayFont ? `font-family:${fontPair.displayFont} !important;` : bodyFontRule;

    const barCssBlock = barSticker
      ? `.${p}-stat{flex:1 0 100% !important;width:100% !important;padding:8px 10px !important;border-radius:${Math.max(8, borderRadius - 6)}px !important;background:${surface.cardBg} !important;border:1px solid ${secondaryColor}38 !important;box-sizing:border-box !important;}
.${p}-bar-head{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:6px !important;margin-bottom:5px !important;}
.${p}-pct{font-size:11.5px !important;font-weight:800 !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;}
.${p}-bar-bg{width:100% !important;height:8px !important;border-radius:999px !important;background:${secondaryColor}2b !important;overflow:hidden !important;}
.${p}-bar-fill{height:100% !important;border-radius:999px !important;background:linear-gradient(90deg,${accentColor},${secondaryColor}) !important;transition:width 0.35s ease !important;}\n`
      : '';

    const globalCss = `${fontImport}/* 🎀 Immajuju Sticker Box · รหัสสไตล์ [${p.toUpperCase()}] */
.${p}-box{display:flex !important;flex-direction:column !important;width:100% !important;max-width:520px !important;margin:12px auto !important;padding:13px 14px !important;box-sizing:border-box !important;border-radius:${borderRadius}px !important;background:${surface.bg} !important;color:${surface.ink} !important;-webkit-text-fill-color:${surface.ink} !important;${borderCss}${bodyFontRule}${cardAnimRule}}
.${p}-box br{display:none !important;}
.${p}-box p{margin:0 !important;padding:0 !important;display:inline !important;}
.${p}-ghost{font-size:1px !important;line-height:1px !important;color:transparent !important;-webkit-text-fill-color:transparent !important;user-select:none !important;}
.${p}-head{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:8px !important;padding-bottom:8px !important;margin-bottom:9px !important;border-bottom:1px dashed ${accentColor}55 !important;}
.${p}-title{font-size:13.5px !important;font-weight:800 !important;letter-spacing:0.02em !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;${headFontRule}}
.${p}-corner{font-size:17px !important;line-height:1 !important;filter:drop-shadow(0 2px 5px rgba(0,0,0,0.22)) !important;${emAnimRule}}
.${p}-body{display:flex !important;flex-wrap:wrap !important;align-items:stretch !important;gap:7px !important;width:100% !important;box-sizing:border-box !important;}
.${p}-pill{display:inline-flex !important;align-items:center !important;gap:5px !important;padding:4px 10px !important;border-radius:999px !important;font-size:11.5px !important;font-weight:700 !important;background:${accentColor}22 !important;border:1px solid ${accentColor}55 !important;color:${surface.ink} !important;-webkit-text-fill-color:${surface.ink} !important;box-sizing:border-box !important;}
.${p}-em{${emAnimRule}}
.${p}-row{flex:1 0 100% !important;width:100% !important;padding:8px 10px !important;border-radius:${Math.max(8, borderRadius - 6)}px !important;background:${surface.cardBg} !important;border:1px solid ${secondaryColor}35 !important;box-sizing:border-box !important;}
.${p}-lbl{display:block !important;font-size:11px !important;font-weight:700 !important;color:${surface.muted} !important;-webkit-text-fill-color:${surface.muted} !important;margin-bottom:2px !important;}
.${p}-val{display:block !important;font-size:13px !important;line-height:1.45 !important;color:${surface.ink} !important;-webkit-text-fill-color:${surface.ink} !important;}
.${p}-thought{flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:${Math.max(8, borderRadius - 6)}px !important;background:${surface.cardBg} !important;border-left:3px solid ${accentColor} !important;border-top:1px solid ${secondaryColor}28 !important;border-right:1px solid ${secondaryColor}28 !important;border-bottom:1px solid ${secondaryColor}28 !important;box-sizing:border-box !important;}
.${p}-th-lbl{display:block !important;font-size:10.5px !important;font-weight:700 !important;letter-spacing:0.04em !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;margin-bottom:3px !important;}
.${p}-th-txt{display:block !important;font-size:13px !important;font-style:italic !important;line-height:1.5 !important;color:${surface.ink} !important;-webkit-text-fill-color:${surface.ink} !important;}
${barCssBlock}${motionKeyframes}`.trim();

    // 3. Regex เสริม (เรียงตามลำดับ — เฉพาะเกจบาร์และกันแท็กหลุด Footer ยาว)
    const regexRules: Array<{
      id: string;
      name: string;
      purpose: string;
      expression: string;
      replacement: string;
    }> = [];

    if (barSticker) {
      regexRules.push({
        id: 'gauge-bar',
        name: `${p}-bar`,
        purpose: `แปลงโค้ดสั้น [${p}_bar:ชื่อ|ค่า] เป็นหลอดเกจเปอร์เซ็นต์ (ไม่กระทบแท็กอื่น)`,
        expression: `/\\[${p}_bar:([^\\[\\]<>&|\\r\\n]+)\\|(\\d{1,3})\\]/g`,
        replacement: `<div class="${p}-stat"><div class="${p}-bar-head"><span class="${p}-lbl">${escapeHtml(barSticker.emoji)} $1</span><span class="${p}-pct">$2%</span></div><div class="${p}-bar-bg"><div class="${p}-bar-fill" style="width:$2%;"><span class="${p}-ghost">·</span></div></div></div>`,
      });
    }

    if (enableFooterGuardRegex) {
      regexRules.push({
        id: 'footer-cleanup',
        name: `${p}-cleanup (วางล่างสุด)`,
        purpose: 'เก็บกวาดแท็กหรือโค้ดสั้นที่หลุด/ค้างท้ายข้อความ (เหมาะกับ Footer ยาวหรือโมเดลราคาถูก)',
        expression: `/\\[\\/?${p}_[a-z0-9_]+(?::[^\\[\\]\\r\\n<>]*)?\\]/g`,
        replacement: '',
      });
    }

    // 4. พรอมต์ที่ใช้คู่กัน (System Prompt — BM2 style)
    const promptExampleLines = activeStickers.map((s) => {
      if (s.kind === 'bar') {
        return `[${p}_bar:${s.label}|${s.sampleValue}]`;
      }
      const tName = tagNameOf(s);
      return `<${tName}>${s.sampleValue}</${tName}>`;
    });

    const promptRuleLines = activeStickers.map((s) => {
      if (s.kind === 'bar') {
        return `- [${p}_bar:${s.label}|ตัวเลข] : ${s.promptRule}`;
      }
      const tName = tagNameOf(s);
      return `- <${tName}>...</${tName}> : ${s.promptRule}`;
    });

    const systemPrompt = `1. ลำดับการตอบกลับ
- ส่งกล่องสถานะ <${boxTagName}>...</${boxTagName}> ไว้บนสุด (หรือท้ายสุด) ของทุกข้อความตัวละครเสมอ

2. วิธีเขียนข้อมูลและข้อบังคับ
${promptRuleLines.join('\n')}

3. รูปแบบจริงที่ต้องส่งทุกครั้ง (ห้ามเปลี่ยนชื่อแท็ก)
<${boxTagName}>
${promptExampleLines.join('\n')}
</${boxTagName}>

4. กฎเหล็ก
- ห้ามพิมพ์โค้ด HTML เช่น <div> หรือ <span> ออกมาเอง ให้ใช้เฉพาะแท็กตกแต่งข้างต้นเท่านั้น
- ปิดแท็กทุกอันให้ครบทุกครั้งเพื่อไม่ให้กล่องสถานะเพี้ยน`;

    // 5. ข้อความเทสต์ (Test Text — ready to paste into Rubii AI)
    const testText = `<${boxTagName}>
${promptExampleLines.join('\n')}
</${boxTagName}>

“ยืนนิ่งทำไมตรงนั้นล่ะครับ... เข้ามาใกล้ๆ สิ เดี๋ยวเปียกฝนหมดนะ”`;

    // Live Preview rendering using the EXACT same Tag Decorators + Regex + Global CSS!
    const previewBodyHtml = activeStickers
      .map((s) => {
        if (s.kind === 'bar' && barSticker) {
          const pct = Math.min(100, Math.max(0, Number(s.sampleValue) || 75));
          return `<div class="${p}-stat"><div class="${p}-bar-head"><span class="${p}-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</span><span class="${p}-pct">${pct}%</span></div><div class="${p}-bar-bg"><div class="${p}-bar-fill" style="width:${pct}%;"><span class="${p}-ghost">·</span></div></div></div>`;
        }
        const dec = tagDecorators.find((d) => d.id === s.id);
        if (!dec) return '';
        return dec.replacement.replace('$1', escapeHtml(s.sampleValue));
      })
      .join('');

    const boxDecorator = tagDecorators[0];
    const renderedBoxHtml = boxDecorator.replacement.replace('$1', previewBodyHtml);

    const previewSrcDoc = `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  body { margin: 0; padding: 14px 12px; background: ${surfaceId === 'pastel-cream' || surfaceId === 'vintage-paper' ? '#faf5ff' : '#120d1d'}; min-height: 100vh; box-sizing: border-box; font-family: 'IBM Plex Sans Thai', system-ui, sans-serif; }
  ${globalCss}
</style>
</head>
<body>
  ${renderedBoxHtml}
  <div style="margin-top:12px;padding:10px 12px;border-radius:14px;background:${surfaceId === 'pastel-cream' || surfaceId === 'vintage-paper' ? 'rgba(139,92,246,0.08)' : 'rgba(255,255,255,0.05)'};color:${surfaceId === 'pastel-cream' || surfaceId === 'vintage-paper' ? '#4a2160' : '#d8c8eb'};font-size:12.5px;line-height:1.55;">
    “ยืนนิ่งทำไมตรงนั้นล่ะครับ... เข้ามาใกล้ๆ สิ เดี๋ยวเปียกฝนหมดนะ”
  </div>
</body>
</html>`;

    const resolvedPackName =
      packNameCustom.trim() || `${boxTitle.trim() || 'Sticker Box'} · ${p.toUpperCase()}`;
    const resolvedPackIntro =
      packIntroCustom.trim() ||
      `กล่องสถานะตู้สติ๊กเกอร์ (${surface.label.replace(/^[^\s]+\s*/, '')} · ${tagDecorators.length} แท็ก${
        regexRules.length > 0 ? ` · ${regexRules.length} Regex` : ''
      })`;

    const rubiiPack = buildRubiiStylePackV1({
      name: resolvedPackName,
      intro: resolvedPackIntro,
      by: packAuthor.trim() || 'immajuju',
      sample: testText,
      prompt: systemPrompt,
      css: globalCss,
      tags: tagDecorators.map((d) => ({
        name: d.tagName,
        html: d.replacement,
        target: 'character',
      })),
      regexRules: regexRules.map((r) => ({
        name: r.name.replace(/\s*\(วางล่างสุด\)\s*$/, ''),
        expression: r.expression,
        replacement: r.replacement,
        enabled: true,
        scope: 'source',
        target: 'character',
      })),
    });
    const rubiiPackJsonText = JSON.stringify(rubiiPack, null, 2);
    const rubiiPackFilename = sanitizeJsonFilename(
      `${boxTitle || 'sticker-box'}-${p}`
    );

    return {
      boxTagName,
      tagDecorators,
      allDecoratorsCopyText,
      globalCss,
      regexRules,
      systemPrompt,
      testText,
      previewSrcDoc,
      rubiiPack,
      rubiiPackJsonText,
      rubiiPackFilename,
      resolvedPackName,
      resolvedPackIntro,
    };
  }, [
    stylePrefix,
    activeStickers,
    boxTitle,
    cornerEmoji,
    surface,
    surfaceId,
    accentColor,
    secondaryColor,
    borderKind,
    borderRadius,
    motionKind,
    motionSpeed,
    fontPair,
    enableFooterGuardRegex,
    packNameCustom,
    packIntroCustom,
    packAuthor,
  ]);

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(`✓ คัดลอก ${label} เรียบร้อยแล้ว!`, 'ok');
      setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      onNotify('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณากดค้างเพื่อคัดลอก', 'warn');
    }
  };

  return (
    <div className="ju-sb-page">
      <div className="ju-sb-hero glass pearl lace">
        <div>
          <span className="badge admin">🎀 EXCLUSIVE BY IMMAJUJU · RUBII TAG DECORATOR STUDIO</span>
          <h1 className="cute" style={{ margin: '6px 0 4px', fontSize: '26px' }}>
            🎀 ตู้สติ๊กเกอร์ — ประกอบโค้ดสถานะสายแท็กทีละชิ้น
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: '13.5px' }}>
            สร้างชุด <b>แท็กตกแต่ง (<code>{stylePrefix}_*</code>) + Global CSS + Regex เสริม + พรอมต์ + ข้อความเทสต์</b> พร้อมวางลง Rubii AI ทีละช่องได้ทันที
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn-glass sm" onClick={() => applyQuickRecipe('minimal')}>
            ☁️ สูตรมินิมอลนิ่งสนิท
          </button>
          <button type="button" className="btn-glass sm" onClick={() => applyQuickRecipe('coquette')}>
            🎀 สูตรหวานเด้งดึ๋ง
          </button>
          <button type="button" className="btn-glass sm" onClick={() => applyQuickRecipe('y2k')}>
            👾 สูตร Y2K นีออน
          </button>
          <button type="button" className="btn-glass sm" onClick={onBackHome}>
            ← กลับคลังโค้ด
          </button>
        </div>
      </div>

      <div className="ju-sb-grid">
        {/* LEFT: STICKER CABINET & STYLE CONTROLS */}
        <div className="ju-sb-controls">
          <section className="glass ju-sb-panel">
            <h2 className="cute ju-sb-sec-title">1. เลือกสติ๊กเกอร์ที่จะแปะลงกล่อง ({activeStickers.length} ชิ้น)</h2>
            <p className="muted small" style={{ margin: '0 0 10px' }}>
              ติ๊กเปิดเฉพาะช่องที่อยากใช้ เปลี่ยนอิโมจิและหัวข้อได้อิสระ โดยแท็กแต่ละอันจะได้ชื่อเฉพาะสไตล์ <code>{stylePrefix}_*</code>
            </p>

            <div className="ju-sb-sticker-list">
              {stickers.map((st, idx) => (
                <div key={st.id} className={`ju-sb-sticker-item ${st.enabled ? 'is-on' : ''}`}>
                  <div className="ju-sb-sticker-top">
                    <label className="ju-sb-check">
                      <input
                        type="checkbox"
                        checked={st.enabled}
                        onChange={() => toggleSticker(st.id)}
                      />
                      <span className="ju-sb-sticker-em">{st.emoji}</span>
                      <b>{st.label}</b>
                      <code className="ju-sb-tag-chip">
                        {st.kind === 'bar'
                          ? `[${stylePrefix}_bar:ชื่อ|ค่า]`
                          : `${stylePrefix}_${st.shortKey}`}
                      </code>
                      {st.kind === 'bar' && <span className="ju-sb-kind-pill">Regex เกจบาร์</span>}
                    </label>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        type="button"
                        className="btn-glass sm"
                        style={{ padding: '2px 7px', fontSize: '11px' }}
                        disabled={idx === 0}
                        onClick={() => moveSticker(st.id, -1)}
                        title="เลื่อนขึ้น"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn-glass sm"
                        style={{ padding: '2px 7px', fontSize: '11px' }}
                        disabled={idx === stickers.length - 1}
                        onClick={() => moveSticker(st.id, 1)}
                        title="เลื่อนลง"
                      >
                        ↓
                      </button>
                    </div>
                  </div>

                  {st.enabled && (
                    <div className="ju-sb-sticker-edit">
                      <input
                        className="field sm"
                        style={{ width: '58px', textAlign: 'center' }}
                        value={st.emoji}
                        onChange={(e) => updateStickerField(st.id, 'emoji', e.target.value)}
                        aria-label={`อิโมจิตกแต่งของ ${st.defaultLabel}`}
                        title="อิโมจิตกแต่ง"
                      />
                      <input
                        className="field sm"
                        style={{ flex: '1 1 120px' }}
                        value={st.label}
                        onChange={(e) => updateStickerField(st.id, 'label', e.target.value)}
                        placeholder="ชื่อป้ายหัวข้อ"
                      />
                      <input
                        className="field sm"
                        style={{ flex: '2 1 160px' }}
                        value={st.sampleValue}
                        onChange={(e) => updateStickerField(st.id, 'sampleValue', e.target.value)}
                        placeholder="ตัวอย่างข้อความพรีวิว"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="glass ju-sb-panel">
            <h2 className="cute ju-sb-sec-title">2. แต่งสี · เส้นกรอบ · ฟอนต์ · แอนิเมชันดุ๊กดิ๊ก</h2>

            <div className="ju-sb-form-grid">
              <label className="ju-sb-field">
                <span>ชื่อหัวกล่องสถานะ</span>
                <input
                  className="field sm"
                  value={boxTitle}
                  onChange={(e) => setBoxTitle(e.target.value)}
                />
              </label>

              <div className="ju-sb-field">
                <span>สติ๊กเกอร์ประดับมุมกล่อง</span>
                <div className="ju-font-pills">
                  {CORNER_DECO_OPTIONS.map((em) => (
                    <button
                      key={em || 'none'}
                      type="button"
                      className={`ju-font-pill ${cornerEmoji === em ? 'is-active' : ''}`}
                      onClick={() => setCornerEmoji(em)}
                    >
                      {em || 'ไม่ใส่'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ju-sb-field">
                <span>พื้นหลังกล่อง</span>
                <div className="ju-font-pills">
                  {SURFACE_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`ju-font-pill ${surfaceId === t.id ? 'is-active' : ''}`}
                      onClick={() => setSurfaceId(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ju-sb-color-row">
                <label className="ju-sb-color-pick">
                  <span>🎨 สีหลัก</span>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                  />
                  <code>{accentColor}</code>
                </label>
                <label className="ju-sb-color-pick">
                  <span>✨ สีรอง</span>
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                  />
                  <code>{secondaryColor}</code>
                </label>
              </div>

              <div className="ju-sb-field">
                <span>เส้นกรอบ (Border)</span>
                <div className="ju-font-pills">
                  {BORDER_OPTIONS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className={`ju-font-pill ${borderKind === b.id ? 'is-active' : ''}`}
                      onClick={() => setBorderKind(b.id)}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="ju-sb-field">
                <span>ความโค้งมุมกล่อง ({borderRadius}px)</span>
                <input
                  type="range"
                  min={4}
                  max={28}
                  value={borderRadius}
                  onChange={(e) => setBorderRadius(Number(e.target.value))}
                />
              </label>

              <div className="ju-sb-field">
                <span>แอนิเมชันดุ๊กดิ๊ก</span>
                <div className="ju-font-pills">
                  {MOTION_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`ju-font-pill ${motionKind === m.id ? 'is-active' : ''}`}
                      onClick={() => setMotionKind(m.id)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {motionKind !== 'none' && (
                <label className="ju-sb-field">
                  <span>ความเร็ว/จังหวะแอนิเมชัน ({motionSpeed.toFixed(1)} วินาที)</span>
                  <input
                    type="range"
                    min={0.8}
                    max={5.0}
                    step={0.2}
                    value={motionSpeed}
                    onChange={(e) => setMotionSpeed(Number(e.target.value))}
                  />
                </label>
              )}

              <div className="ju-sb-field">
                <span>🔤 คู่ฟอนต์ไทย–อังกฤษ</span>
                <div className="ju-font-pills">
                  {FONT_PAIR_PRESETS.map((fp) => (
                    <button
                      key={fp.id}
                      type="button"
                      className={`ju-font-pill ${fontPairId === fp.id ? 'is-active' : ''}`}
                      onClick={() => setFontPairId(fp.id)}
                    >
                      {fp.icon} {fp.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="ju-sb-check" style={{ paddingTop: '4px' }}>
                <input
                  type="checkbox"
                  checked={enableFooterGuardRegex}
                  onChange={(e) => setEnableFooterGuardRegex(e.target.checked)}
                />
                <span>🛡️ เพิ่มกฎ Regex กันแท็กหลุด ({stylePrefix}-cleanup · สำหรับ Footer ยาวมากๆ)</span>
              </label>

              <div className="ju-sb-field">
                <span>คลังอิโมจิแตะก๊อปเร็ว</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                  {EMOJI_QUICK_PICKS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      className="btn-glass sm"
                      style={{ padding: '3px 8px', fontSize: '14px' }}
                      onClick={() => void copyText(`em-${em}`, em, `อิโมจิ ${em}`)}
                      title="แตะเพื่อคัดลอกอิโมจิ"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT: LIVE PREVIEW + 2 INSTALL METHODS + EXACT RUBII 5-SECTION FORMAT */}
        <div className="ju-sb-preview-col">
          <section className="glass ju-sb-panel ju-sb-sticky">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <h2 className="cute ju-sb-sec-title" style={{ margin: 0 }}>
                👀 พรีวิวสดในแชต Rubii
              </h2>
              <span className="badge" style={{ fontSize: '11px' }}>
                รหัสชุดนี้: {stylePrefix.toUpperCase()}
              </span>
            </div>

            <div className="ju-sb-iframe-wrap">
              <iframe
                srcDoc={generated.previewSrcDoc}
                sandbox="allow-scripts"
                title="พรีวิวตู้สติ๊กเกอร์ Rubii"
                style={{ width: '100%', height: '300px', border: 0, borderRadius: '14px' }}
              />
            </div>

            {/* 2 INSTALL METHODS CHOOSER */}
            <div className="ju-sb-method-tabs" role="tablist" aria-label="เลือกวิธีนำโค้ดไปติดตั้ง">
              <button
                type="button"
                role="tab"
                aria-selected={installMethod === 'manual'}
                className={installMethod === 'manual' ? 'jelly sm' : 'btn-glass sm'}
                onClick={() => setInstallMethod('manual')}
              >
                1. 📋 ก็อปวางเองทีละช่อง
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={installMethod === 'json'}
                className={installMethod === 'json' ? 'jelly sm' : 'btn-glass sm'}
                onClick={() => setInstallMethod('json')}
              >
                2. 📦 นำออกเป็นไฟล์ .json (อัปโหลดทีเดียว)
              </button>
            </div>

            {installMethod === 'json' ? (
              <div className="ju-sb-json-soon">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>📦</span>
                    <b>นำออกเป็นไฟล์ `.json` (rubii-style-pack v1)</b>
                  </div>
                  <span className="badge" style={{ fontSize: '11px' }}>
                    {generated.tagDecorators.length} แท็ก · CSS · {generated.regexRules.length} Regex · พรอมต์
                  </span>
                </div>

                <p className="muted small" style={{ margin: '0 0 10px', lineHeight: 1.55 }}>
                  แพ็คครบทั้ง <b>แท็กตกแต่ง + CSS ส่วนกลาง + Regex + พรอมต์ + ข้อความเทสต์</b> ในรูปแบบ <code>rubii-style-pack</code> v1 พร้อมกดนำเข้าทีเดียวใน Rubii AI
                </p>

                <div className="ju-sb-form-grid" style={{ marginBottom: '12px' }}>
                  <label className="ju-sb-field">
                    <span>ชื่อแพ็กในไฟล์ .json (name)</span>
                    <input
                      className="field sm"
                      value={packNameCustom}
                      onChange={(e) => setPackNameCustom(e.target.value)}
                      placeholder={generated.resolvedPackName}
                    />
                  </label>
                  <label className="ju-sb-field">
                    <span>แนะนำในบรรทัดเดียว (intro)</span>
                    <input
                      className="field sm"
                      value={packIntroCustom}
                      onChange={(e) => setPackIntroCustom(e.target.value)}
                      placeholder={generated.resolvedPackIntro}
                    />
                  </label>
                  <label className="ju-sb-field">
                    <span>เครดิตผู้สร้าง (by)</span>
                    <input
                      className="field sm"
                      value={packAuthor}
                      onChange={(e) => setPackAuthor(e.target.value)}
                      placeholder="immajuju"
                    />
                  </label>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <button
                    type="button"
                    className="jelly sm"
                    onClick={() => {
                      const fname = downloadRubiiStylePackJson(
                        generated.rubiiPack,
                        generated.rubiiPackFilename
                      );
                      onNotify(`📦 ดาวน์โหลดไฟล์ ${fname} เรียบร้อยแล้ว!`, 'ok');
                    }}
                  >
                    📦 ดาวน์โหลดไฟล์ .json ({generated.rubiiPackFilename})
                  </button>
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() =>
                      void copyText('json-pack', generated.rubiiPackJsonText, 'โค้ด .json (rubii-style-pack)')
                    }
                  >
                    {copiedKey === 'json-pack' ? '✓ คัดลอก .json แล้ว' : '📋 คัดลอกโค้ด .json'}
                  </button>
                </div>

                <details style={{ marginTop: '6px' }}>
                  <summary style={{ cursor: 'pointer', fontSize: '12px', fontWeight: 700 }}>
                    👀 ดูตัวอย่างโครงสร้างไฟล์ .json ก่อนดาวน์โหลด
                  </summary>
                  <pre className="ju-sb-pre" style={{ marginTop: '8px', maxHeight: '260px' }}>
                    {generated.rubiiPackJsonText}
                  </pre>
                </details>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '12px', marginTop: '10px' }}>
                {/* 1. แท็กตกแต่ง (โครงสร้างหลัก — ชื่อแท็ก + โค้ดแทนที่ HTML $1) */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>1. แท็กตกแต่ง ({generated.tagDecorators.length} แท็ก — โครงสร้างหลัก)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() =>
                        void copyText('all-dec', generated.allDecoratorsCopyText, 'โพยแท็กตกแต่งทั้งหมด')
                      }
                    >
                      {copiedKey === 'all-dec' ? '✓ คัดลอกแล้ว' : '📋 ก็อปโพยแท็กทั้งหมด'}
                    </button>
                  </div>
                  <div className="ju-sb-sub-note">(ใช้กับ: ข้อความตัวละคร ทุกแท็ก)</div>

                  <div className="ju-sb-tag-grid">
                    {generated.tagDecorators.map((dec) => (
                      <div key={dec.id} className="ju-sb-dec-card">
                        <div className="ju-sb-dec-head">
                          <div className="ju-sb-dec-name">
                            <code>{dec.tagName}</code>
                            <small className="muted">{dec.title}</small>
                          </div>
                          <div style={{ display: 'flex', gap: '5px' }}>
                            <button
                              type="button"
                              className="btn-glass sm"
                              style={{ padding: '3px 8px', fontSize: '11px' }}
                              onClick={() =>
                                void copyText(`tname-${dec.id}`, dec.tagName, `ชื่อแท็ก ${dec.tagName}`)
                              }
                            >
                              {copiedKey === `tname-${dec.id}` ? '✓ ชื่อแท็ก' : 'ก็อปชื่อแท็ก'}
                            </button>
                            <button
                              type="button"
                              className="btn-glass sm"
                              style={{ padding: '3px 8px', fontSize: '11px' }}
                              onClick={() =>
                                void copyText(`trep-${dec.id}`, dec.replacement, `โค้ดแทนที่ ${dec.tagName}`)
                              }
                            >
                              {copiedKey === `trep-${dec.id}` ? '✓ โค้ดแทนที่' : 'ก็อปโค้ดแทนที่'}
                            </button>
                          </div>
                        </div>
                        <pre className="ju-sb-dec-html">{dec.replacement}</pre>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. CSS ส่วนกลาง (Global CSS) */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>2. CSS ส่วนกลาง (Global CSS)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('css', generated.globalCss, 'CSS ส่วนกลาง')}
                    >
                      {copiedKey === 'css' ? '✓ คัดลอก CSS แล้ว' : '📋 คัดลอก CSS'}
                    </button>
                  </div>
                  <pre className="ju-sb-pre">{generated.globalCss}</pre>
                </div>

                {/* 3. Regex เสริม (เรียงตามลำดับ) */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>3. Regex เสริม (เรียงตามลำดับ)</b>
                  </div>
                  <div className="ju-sb-sub-note">
                    (ใช้กับ: ข้อความตัวละคร · ค้นหาใน: เนื้อหาต้นฉบับรวมแท็กHTML ทุกกฎ)
                  </div>

                  {generated.regexRules.length === 0 ? (
                    <div className="ju-sb-no-regex-pill">
                      ✨ ชุดนี้ <b>ไม่ต้องตั้งกฎ Regex เลย!</b> เพราะใช้แท็กตกแต่ง + CSS ส่วนกลางล้วน แค่วางข้อ 1 และ 2 ก็ใช้งานได้ทันที
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gap: '8px' }}>
                      {generated.regexRules.map((rule) => (
                        <div key={rule.id} className="ju-sb-regex-card">
                          <div className="ju-sb-code-head">
                            <span style={{ fontSize: '11.5px', fontWeight: 700 }}>
                              ⚙️ ชื่อกฎ: <code>{rule.name}</code>
                            </span>
                            <div style={{ display: 'flex', gap: '5px' }}>
                              <button
                                type="button"
                                className="btn-glass sm"
                                style={{ padding: '3px 8px', fontSize: '11px' }}
                                onClick={() =>
                                  void copyText(`re-exp-${rule.id}`, rule.expression, `นิพจน์ (${rule.name})`)
                                }
                              >
                                {copiedKey === `re-exp-${rule.id}` ? '✓ นิพจน์' : 'ก็อปนิพจน์'}
                              </button>
                              <button
                                type="button"
                                className="btn-glass sm"
                                style={{ padding: '3px 8px', fontSize: '11px' }}
                                onClick={() =>
                                  void copyText(`re-rep-${rule.id}`, rule.replacement, `ข้อความแทนที่ (${rule.name})`)
                                }
                              >
                                {copiedKey === `re-rep-${rule.id}` ? '✓ แทนที่' : 'ก็อปแทนที่'}
                              </button>
                            </div>
                          </div>
                          <small className="muted" style={{ fontSize: '11px' }}>
                            {rule.purpose}
                          </small>
                          <pre className="ju-sb-pre">{`นิพจน์:\n${rule.expression}\n\nข้อความแทนที่:\n${rule.replacement || '(ปล่อยว่างไว้)'}`}</pre>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 4. พรอมต์ที่ใช้คู่กัน (System Prompt) */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>4. พรอมต์ที่ใช้คู่กัน (System Prompt)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('prompt', generated.systemPrompt, 'พรอมต์ที่ใช้คู่กัน')}
                    >
                      {copiedKey === 'prompt' ? '✓ คัดลอกพรอมต์แล้ว' : '📋 คัดลอกพรอมต์'}
                    </button>
                  </div>
                  <pre className="ju-sb-pre">{generated.systemPrompt}</pre>
                </div>

                {/* 5. ข้อความเทสต์ (Test Text) */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>5. ข้อความเทสต์ (Test Text)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('test', generated.testText, 'ข้อความเทสต์')}
                    >
                      {copiedKey === 'test' ? '✓ คัดลอกเทสต์แล้ว' : '📋 คัดลอกข้อความเทสต์'}
                    </button>
                  </div>
                  <pre className="ju-sb-pre">{generated.testText}</pre>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
