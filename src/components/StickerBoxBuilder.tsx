import React, { useMemo, useState } from 'react';
import { FONT_PAIR_PRESETS, getFontPairPreset } from '../utils/fontPairings';

export interface StickerModuleItem {
  id: 'date' | 'time' | 'location' | 'thought' | 'moodBar' | 'outfit' | 'action' | 'secret';
  shortKey: string;
  defaultLabel: string;
  defaultEmoji: string;
  sampleValue: string;
  promptRule: string;
  kind: 'inline' | 'block' | 'bar';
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
    promptRule: 'ความคิดในใจลึกๆ ของตัวละคร 1 ประโยคสั้นๆ',
    kind: 'block',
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
    bg: 'linear-gradient(155deg, rgba(24,16,36,0.94), rgba(38,22,56,0.92))',
    cardBg: 'rgba(255,255,255,0.06)',
    ink: '#f9f2ff',
    muted: 'rgba(235,216,255,0.72)',
  },
  {
    id: 'pastel-cream',
    code: 'pc',
    label: '☁️ พาสเทลใส',
    bg: 'linear-gradient(155deg, #fff7fb, #f4ebff)',
    cardBg: 'rgba(255,255,255,0.78)',
    ink: '#351b49',
    muted: '#73508e',
  },
  {
    id: 'cyber-neon',
    code: 'cn',
    label: '🖤 นีออนไซเบอร์',
    bg: 'linear-gradient(155deg, #090b16, #141028)',
    cardBg: 'rgba(255,255,255,0.04)',
    ink: '#eef6ff',
    muted: '#9db4d8',
  },
  {
    id: 'vintage-paper',
    code: 'vp',
    label: '📜 กระดาษครีม',
    bg: 'linear-gradient(155deg, #fdf8ee, #f5ead6)',
    cardBg: 'rgba(255,252,245,0.82)',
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

function escCssStr(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
}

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
      onNotify('✨ ใช้สูตร "มินิมอลนิ่งสนิท" (แท็กแยกทีละอัน · ไม่ต้องใช้ Regex!)', 'ok');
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

  // Generate Tag-First Output in Ju's exact 3-step order:
  // 1. แท็กตกแต่ง (แยกทีละอันตามรหัสย่อเฉพาะหน้าตาโค้ด)
  // 2. CSS ส่วนกลาง
  // 3. Regex (เฉพาะเกจบาร์ % และกันแท็กหลุดกรณี Footer ยาวมาก)
  const generated = useMemo(() => {
    const boxTag = `${stylePrefix}-box`;
    const tagOf = (s: StickerModuleItem) => `${stylePrefix}-${s.shortKey}`;

    const borderCss =
      borderKind === 'glow'
        ? `border: 1.5px solid ${accentColor}; box-shadow: 0 0 18px ${accentColor}55, inset 0 0 10px ${secondaryColor}28;`
        : borderKind === 'double'
        ? `border: 3px double ${accentColor}; box-shadow: 0 10px 24px -10px ${accentColor}44;`
        : `border: 1.8px ${borderKind} ${accentColor}; box-shadow: 0 10px 24px -12px ${accentColor}40;`;

    const motionKeyframes =
      motionKind === 'float'
        ? `@keyframes juSbFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }`
        : motionKind === 'jelly'
        ? `@keyframes juSbJelly { 0%, 100% { transform: scale(1, 1); } 35% { transform: scale(1.03, 0.96); } 65% { transform: scale(0.98, 1.03); } }`
        : motionKind === 'pulse'
        ? `@keyframes juSbPulse { 0%, 100% { box-shadow: 0 0 10px ${accentColor}44; } 50% { box-shadow: 0 0 22px ${accentColor}99; } }`
        : motionKind === 'flicker'
        ? `@keyframes juSbFlicker { 0%, 100% { opacity: 1; } 48% { opacity: 0.96; } 50% { opacity: 0.78; } 52% { opacity: 1; } }`
        : '';

    const cardAnimRule =
      motionKind === 'float'
        ? `animation: juSbFloat ${motionSpeed}s ease-in-out infinite;`
        : motionKind === 'pulse'
        ? `animation: juSbPulse ${motionSpeed}s ease-in-out infinite;`
        : motionKind === 'flicker'
        ? `animation: juSbFlicker ${motionSpeed}s linear infinite;`
        : '';

    const emAnimRule =
      motionKind === 'jelly'
        ? `display: inline-block; animation: juSbJelly ${motionSpeed}s ease-in-out infinite;`
        : 'display: inline-block;';

    const fontImport = fontPair.googleFontsUrl ? `@import url('${fontPair.googleFontsUrl}');\n\n` : '';
    const bodyFontRule = fontPair.bodyFont ? `font-family: ${fontPair.bodyFont};` : '';
    const headFontRule = fontPair.displayFont ? `font-family: ${fontPair.displayFont};` : '';

    // 1. Individual Tag Decorator cards (แยกทีละอัน!)
    const individualTags = activeStickers.map((s) => {
      const tName = tagOf(s);
      return {
        id: s.id,
        tagName: tName,
        label: s.label,
        emoji: s.emoji,
        kind: s.kind,
        snippet: `<${tName}>${s.label}</${tName}>`,
        promptLine: `- <${tName}>${s.label}</${tName}> : ${s.promptRule}`,
      };
    });

    const fullTagPrompt = `ใส่กล่องสถานะนี้ในทุกข้อความของตัวละคร โดยแยกแต่ละแท็กให้ครบและปิดแท็กทุกอัน:
<${boxTag}>
${individualTags.map((t) => t.snippet).join('\n')}
</${boxTag}>
กติกาแต่ละแท็ก:
${individualTags.map((t) => t.promptLine).join('\n')}`;

    // 2. Global CSS targeting each unique short-code tag
    const inlineTags = activeStickers.filter((s) => s.kind === 'inline');
    const blockTags = activeStickers.filter((s) => s.kind === 'block');
    const barSticker = activeStickers.find((s) => s.kind === 'bar');

    const inlineTagCss = inlineTags
      .map(
        (s) => `${tagOf(s)} {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: 0 6px 6px 0;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  background: ${accentColor}22;
  border: 1px solid ${accentColor}55;
  color: ${surface.ink};
}
${tagOf(s)}::before {
  content: "${escCssStr(s.emoji)} ";
  ${emAnimRule}
}`
      )
      .join('\n');

    const blockTagCss = blockTags
      .map(
        (s) => `${tagOf(s)} {
  display: block;
  margin-top: 7px;
  padding: 8px 10px;
  border-radius: ${Math.max(8, borderRadius - 6)}px;
  background: ${surface.cardBg};
  border: 1px solid ${secondaryColor}33;
  font-size: 13px;
  line-height: 1.48;
  color: ${surface.ink};
}
${tagOf(s)}::before {
  content: "${escCssStr(`${s.emoji} ${s.label}`)}";
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: ${surface.muted};
  margin-bottom: 3px;
}`
      )
      .join('\n');

    const barCss = barSticker
      ? `.${stylePrefix}-bar-row {
  margin-top: 7px;
  padding: 8px 10px;
  border-radius: ${Math.max(8, borderRadius - 6)}px;
  background: ${surface.cardBg};
  border: 1px solid ${secondaryColor}33;
  display: grid;
  gap: 3px;
}
.${stylePrefix}-bar-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.${stylePrefix}-lbl { font-size: 11px; font-weight: 700; color: ${surface.muted}; display: inline-flex; align-items: center; gap: 4px; }
.${stylePrefix}-pct { font-size: 11.5px; font-weight: 800; color: ${accentColor}; }
.${stylePrefix}-track { width: 100%; height: 8px; border-radius: 999px; background: ${secondaryColor}2b; overflow: hidden; margin-top: 3px; }
.${stylePrefix}-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, ${accentColor}, ${secondaryColor}); transition: width 0.35s ease; }`
      : '';

    const globalCss = `${fontImport}/* 🎀 Immajuju Sticker Box · รหัสสไตล์ [${stylePrefix.toUpperCase()}] */
${motionKeyframes}
${boxTag} {
  position: relative;
  display: block;
  margin: 10px auto;
  padding: 13px 14px;
  max-width: 100%;
  border-radius: ${borderRadius}px;
  background: ${surface.bg};
  color: ${surface.ink};
  ${borderCss}
  ${bodyFontRule}
  ${cardAnimRule}
  box-sizing: border-box;
}
${boxTag}::before {
  content: "${escCssStr(boxTitle)}";
  display: block;
  font-size: 13.5px;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: ${accentColor};
  padding-bottom: 7px;
  margin-bottom: 8px;
  border-bottom: 1px dashed ${accentColor}55;
  ${headFontRule}
}
${
  cornerEmoji
    ? `${boxTag}::after {
  content: "${escCssStr(cornerEmoji)}";
  position: absolute;
  top: -10px;
  right: 12px;
  font-size: 18px;
  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.25));
  ${emAnimRule}
}`
    : ''
}
${inlineTagCss}
${blockTagCss}
${barCss}`;

    // 3. Optional Regex Rules (เฉพาะเกจบาร์ % และกันแท็กหลุดกรณี Footer ยาวมาก)
    const regexRules: Array<{
      id: string;
      name: string;
      purpose: string;
      expression: string;
      replacement: string;
    }> = [];

    if (barSticker) {
      const bTag = tagOf(barSticker);
      regexRules.push({
        id: 'gauge-bar',
        name: `เกจบาร์ · ${barSticker.label} (${bTag})`,
        purpose: 'แปลงตัวเลข 0–100 เป็นหลอดเปอร์เซ็นต์แบบแยกอิสระ (ไม่กระทบแท็กอื่น)',
        expression: `/<${bTag}>\\s*(\\d{1,3})\\s*%?\\s*<\\/${bTag}>/g`,
        replacement: `<div class="${stylePrefix}-bar-row"><div class="${stylePrefix}-bar-head"><span class="${stylePrefix}-lbl">${escapeHtml(barSticker.emoji)} ${escapeHtml(barSticker.label)}</span><span class="${stylePrefix}-pct">$1%</span></div><div class="${stylePrefix}-track"><div class="${stylePrefix}-fill" style="width:$1%"></div></div></div>`,
      });
    }

    if (enableFooterGuardRegex) {
      const tagUnion = [boxTag, ...activeStickers.map((s) => tagOf(s))].join('|');
      regexRules.push({
        id: 'footer-guard',
        name: `กันแท็กหลุด Footer ยาว (${stylePrefix})`,
        purpose: 'เก็บกวาดแท็กเปิด/ปิดที่บอทพิมพ์ขาดหรือค้างท้ายประโยคในโมเดลราคาถูก',
        expression: `/<\\/?(?:${tagUnion})(?=\\s|$)/g`,
        replacement: '',
      });
    }

    // Live preview HTML using the exact same Tag-First structure
    const previewInnerTags = activeStickers
      .map((s) => {
        if (s.kind === 'bar' && regexRules[0]) {
          const pct = Math.min(100, Math.max(0, Number(s.sampleValue) || 75));
          return regexRules[0].replacement.split('$1').join(String(pct));
        }
        const t = tagOf(s);
        return `<${t}>${escapeHtml(s.sampleValue)}</${t}>`;
      })
      .join('');

    const previewSrcDoc = `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  body { margin: 0; padding: 16px 14px; background: ${surfaceId === 'pastel-cream' || surfaceId === 'vintage-paper' ? '#faf5ff' : '#120d1d'}; min-height: 100vh; box-sizing: border-box; font-family: 'IBM Plex Sans Thai', system-ui, sans-serif; }
  ${globalCss}
</style>
</head>
<body>
  <${boxTag}>${previewInnerTags}</${boxTag}>
  <div style="margin-top:12px;padding:10px 12px;border-radius:14px;background:${surfaceId === 'pastel-cream' || surfaceId === 'vintage-paper' ? 'rgba(139,92,246,0.08)' : 'rgba(255,255,255,0.05)'};color:${surfaceId === 'pastel-cream' || surfaceId === 'vintage-paper' ? '#4a2160' : '#d8c8eb'};font-size:12.5px;line-height:1.55;">
    “ยืนนิ่งทำไมตรงนั้นล่ะครับ... เข้ามาใกล้ๆ สิ เดี๋ยวเปียกฝนหมดนะ”
  </div>
</body>
</html>`;

    return {
      boxTag,
      individualTags,
      fullTagPrompt,
      globalCss,
      regexRules,
      previewSrcDoc,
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
          <span className="badge admin">🎀 EXCLUSIVE BY IMMAJUJU · TAG-FIRST STICKER BOX</span>
          <h1 className="cute" style={{ margin: '6px 0 4px', fontSize: '26px' }}>
            🎀 ตู้สติ๊กเกอร์ — ประกอบโค้ดสถานะสายแท็กทีละชิ้น
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: '13.5px' }}>
            กระจายแท็กตกแต่งแยกทีละอันตามรหัสย่อเฉพาะหน้าตาโค้ด (<code>{stylePrefix}-*</code>) ปรับสี เส้นกรอบ ฟอนต์ อิโมจิ และแอนิเมชันได้อิสระ เสถียรไม่พังยกกล่อง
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
              ติ๊กเปิดเฉพาะช่องที่อยากใช้ เปลี่ยนอิโมจิตกแต่งได้อิสระ โดยแท็กแต่ละอันจะได้รหัสย่อเฉพาะสไตล์ <code>{stylePrefix}-*</code>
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
                      <code className="ju-sb-tag-chip">&lt;{stylePrefix}-{st.shortKey}&gt;</code>
                      {st.kind === 'bar' && <span className="ju-sb-kind-pill">เกจบาร์ Regex</span>}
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
                <span>🛡️ เพิ่มกฎ Regex กันแท็กหลุด (เปิดเฉพาะกรณีทำ Footer ยาวมากๆ)</span>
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

        {/* RIGHT: LIVE PREVIEW + 2 INSTALL METHODS + JU'S 3-STEP ORDER */}
        <div className="ju-sb-preview-col">
          <section className="glass ju-sb-panel ju-sb-sticky">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <h2 className="cute ju-sb-sec-title" style={{ margin: 0 }}>
                👀 พรีวิวสดในแชต Rubii
              </h2>
              <span className="badge" style={{ fontSize: '11px' }}>
                รหัสย่อชุดนี้: {stylePrefix}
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '20px' }}>📦</span>
                  <b>นำออกเป็นไฟล์ `.json` ฉบับที่แต่งแล้วเพื่ออัปโหลดทีเดียวใน Rubii</b>
                </div>
                <p className="muted small" style={{ margin: '0 0 10px', lineHeight: 1.55 }}>
                  เตรียมเมนูไว้รองรับเรียบร้อยแล้วครับ! ในเฟสถัดไป (หลังเทสตู้สติ๊กเกอร์ผ่าน) ปุ่มนี้จะแพ็คทั้ง <b>แท็กตกแต่ง ({generated.individualTags.length} แท็ก) + CSS ส่วนกลาง + กฎ Regex ({generated.regexRules.length} กฎ)</b> เป็นไฟล์ `.json` ฉบับปรับแต่งแล้วให้กด Import ทีเดียวจบใน Rubii
                </p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-glass sm"
                    disabled
                    style={{ opacity: 0.72, cursor: 'not-allowed' }}
                  >
                    ⏳ กำลังพัฒนาต่อในเฟส .json (เร็วๆ นี้)
                  </button>
                  <button
                    type="button"
                    className="jelly sm"
                    onClick={() => setInstallMethod('manual')}
                  >
                    สลับไปวิธีที่ 1: ก็อปวางทีละช่อง →
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '12px', marginTop: '10px' }}>
                {/* STEP 1: แท็กตกแต่ง (แยกทีละอัน!) */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>1 · แท็กตกแต่ง (แยกทีละอัน · รหัสย่อ {stylePrefix})</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('prompt', generated.fullTagPrompt, 'ชุดแท็กทั้งหมด + Prompt')}
                    >
                      {copiedKey === 'prompt' ? '✓ คัดลอกชุดแท็กแล้ว' : '📋 คัดลอกรวม + Prompt'}
                    </button>
                  </div>

                  <div className="ju-sb-tag-grid">
                    <div className="ju-sb-tag-card">
                      <div>
                        <small className="muted">กล่องครอบหลัก</small>
                        <code>{`<${generated.boxTag}>...</${generated.boxTag}>`}</code>
                      </div>
                      <button
                        type="button"
                        className="btn-glass sm"
                        style={{ padding: '3px 9px', fontSize: '11px' }}
                        onClick={() =>
                          void copyText('box-tag', `<${generated.boxTag}>\n\n</${generated.boxTag}>`, 'แท็กกล่องครอบ')
                        }
                      >
                        {copiedKey === 'box-tag' ? '✓' : 'ก็อป'}
                      </button>
                    </div>

                    {generated.individualTags.map((tg) => (
                      <div key={tg.id} className="ju-sb-tag-card">
                        <div>
                          <small className="muted">
                            {tg.emoji} {tg.label}
                          </small>
                          <code>{tg.snippet}</code>
                        </div>
                        <button
                          type="button"
                          className="btn-glass sm"
                          style={{ padding: '3px 9px', fontSize: '11px' }}
                          onClick={() => void copyText(`tg-${tg.id}`, tg.snippet, `แท็ก ${tg.label}`)}
                        >
                          {copiedKey === `tg-${tg.id}` ? '✓' : 'ก็อป'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* STEP 2: CSS ส่วนกลาง */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>2 · CSS ส่วนกลาง (Global CSS)</b>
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

                {/* STEP 3: Regex (เฉพาะเกจบาร์ % และกันแท็กหลุดกรณี Footer ยาวมาก) */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>3 · กฎ Regex (เกจบาร์ % / กันแท็กหลุด Footer ยาว)</b>
                  </div>

                  {generated.regexRules.length === 0 ? (
                    <div className="ju-sb-no-regex-pill">
                      ✨ ชุดนี้ <b>ไม่ต้องตั้งกฎ Regex เลย!</b> เพราะใช้แท็กตกแต่ง + CSS ล้วน แค่วางขั้นที่ 1 และ 2 ก็ใช้งานได้ทันที
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gap: '8px' }}>
                      {generated.regexRules.map((rule) => (
                        <div key={rule.id} className="ju-sb-regex-card">
                          <div className="ju-sb-code-head">
                            <span style={{ fontSize: '11.5px', fontWeight: 700 }}>
                              ⚙️ {rule.name}
                            </span>
                            <div style={{ display: 'flex', gap: '5px' }}>
                              <button
                                type="button"
                                className="btn-glass sm"
                                style={{ padding: '3px 8px', fontSize: '11px' }}
                                onClick={() =>
                                  void copyText(`re-exp-${rule.id}`, rule.expression, `Expression (${rule.name})`)
                                }
                              >
                                {copiedKey === `re-exp-${rule.id}` ? '✓ Exp' : 'ก็อป Expression'}
                              </button>
                              <button
                                type="button"
                                className="btn-glass sm"
                                style={{ padding: '3px 8px', fontSize: '11px' }}
                                onClick={() =>
                                  void copyText(`re-rep-${rule.id}`, rule.replacement, `Replacement (${rule.name})`)
                                }
                              >
                                {copiedKey === `re-rep-${rule.id}` ? '✓ Rep' : 'ก็อป Replacement'}
                              </button>
                            </div>
                          </div>
                          <small className="muted" style={{ fontSize: '11px' }}>
                            {rule.purpose}
                          </small>
                          <pre className="ju-sb-pre">{`Expression:\n${rule.expression}\n\nReplacement:\n${rule.replacement || '(เว้นว่างเพื่อลบแท็กค้าง)'}`}</pre>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
