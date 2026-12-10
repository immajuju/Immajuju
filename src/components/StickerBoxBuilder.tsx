import React, { useMemo, useState } from 'react';
import { FONT_PAIR_PRESETS, getFontPairPreset } from '../utils/fontPairings';

export interface StickerModuleItem {
  id: 'date' | 'time' | 'location' | 'thought' | 'moodBar' | 'outfit' | 'action' | 'secret';
  tag: string;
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
    tag: 'sd',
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
    tag: 'st',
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
    tag: 'sl',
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
    tag: 'sm',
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
    tag: 'sp',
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
    tag: 'so',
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
    tag: 'sa',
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
    tag: 'sk',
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

type ExportMode = 'tag-first' | 'regex-bundle';
type SurfaceTheme = 'dark-glass' | 'pastel-cream' | 'cyber-neon' | 'vintage-paper';
type BorderKind = 'solid' | 'dashed' | 'dotted' | 'double' | 'glow';
type MotionKind = 'none' | 'float' | 'jelly' | 'pulse' | 'flicker';

const SURFACE_THEMES: Array<{
  id: SurfaceTheme;
  label: string;
  bg: string;
  cardBg: string;
  ink: string;
  muted: string;
}> = [
  {
    id: 'dark-glass',
    label: '🌙 ดาร์กกลาส',
    bg: 'linear-gradient(155deg, rgba(24,16,36,0.94), rgba(38,22,56,0.92))',
    cardBg: 'rgba(255,255,255,0.06)',
    ink: '#f9f2ff',
    muted: 'rgba(235,216,255,0.72)',
  },
  {
    id: 'pastel-cream',
    label: '☁️ พาสเทลใส',
    bg: 'linear-gradient(155deg, #fff7fb, #f4ebff)',
    cardBg: 'rgba(255,255,255,0.78)',
    ink: '#351b49',
    muted: '#73508e',
  },
  {
    id: 'cyber-neon',
    label: '🖤 นีออนไซเบอร์',
    bg: 'linear-gradient(155deg, #090b16, #141028)',
    cardBg: 'rgba(255,255,255,0.04)',
    ink: '#eef6ff',
    muted: '#9db4d8',
  },
  {
    id: 'vintage-paper',
    label: '📜 กระดาษครีม',
    bg: 'linear-gradient(155deg, #fdf8ee, #f5ead6)',
    cardBg: 'rgba(255,252,245,0.82)',
    ink: '#3a2a1d',
    muted: '#7a604b',
  },
];

const BORDER_OPTIONS: Array<{ id: BorderKind; label: string }> = [
  { id: 'solid', label: 'เส้นทึบเรียบ' },
  { id: 'dashed', label: 'เส้นประสติ๊กเกอร์' },
  { id: 'dotted', label: 'เส้นไข่ปลา' },
  { id: 'double', label: 'กรอบคู่หรู' },
  { id: 'glow', label: 'เรืองแสงนีออน' },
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
  const [exportMode, setExportMode] = useState<ExportMode>('tag-first');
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
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeStickers = useMemo(() => stickers.filter((s) => s.enabled), [stickers]);
  const hasBarSticker = useMemo(
    () => activeStickers.some((s) => s.kind === 'bar'),
    [activeStickers]
  );
  const surface = useMemo(
    () => SURFACE_THEMES.find((t) => t.id === surfaceId) || SURFACE_THEMES[0],
    [surfaceId]
  );
  const fontPair = useMemo(() => getFontPairPreset(fontPairId), [fontPairId]);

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
      setExportMode('tag-first');
      setBoxTitle('STATUS · โมเมนต์ตอนนี้');
      setCornerEmoji('✦');
      setSurfaceId('pastel-cream');
      setAccentColor('#ec4899');
      setSecondaryColor('#8b5cf6');
      setBorderKind('solid');
      setMotionKind('none');
      setFontPairId('clean-modern');
      setStickers((prev) =>
        prev.map((s) => ({
          ...s,
          enabled: s.id === 'date' || s.id === 'time' || s.id === 'thought',
        }))
      );
      onNotify('✨ ใช้สูตร "มินิมอลนิ่งสนิท" (แท็กอิสระ · ไม่ต้องใช้ Regex เลย!)', 'ok');
    } else if (recipe === 'coquette') {
      setExportMode('tag-first');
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
      onNotify('🎀 ใช้สูตร "Coquette หวานเด้งดึ๋ง" (โหมดแท็กอิสระ) แล้ว!', 'ok');
    } else {
      setExportMode('tag-first');
      setBoxTitle('SYS_LOG // 2000s');
      setCornerEmoji('⚡');
      setSurfaceId('cyber-neon');
      setAccentColor('#38bdf8');
      setSecondaryColor('#f472b6');
      setBorderKind('glow');
      setMotionKind('flicker');
      setMotionSpeed(2.2);
      setFontPairId('y2k-pixel');
      setStickers((prev) =>
        prev.map((s) => ({
          ...s,
          enabled: ['date', 'time', 'location', 'thought', 'moodBar', 'action'].includes(s.id),
        }))
      );
      onNotify('👾 ใช้สูตร "Y2K ไซเบอร์เรืองแสง" (โหมดแท็กอิสระ) แล้ว!', 'ok');
    }
  };

  const generated = useMemo(() => {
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

    // =========================================================================
    // MODE 1: TAG-FIRST (เอกลักษณ์ของจู · เสถียร 99.9% ในโมเดลถูก & Footer ยาว)
    // =========================================================================
    if (exportMode === 'tag-first') {
      const barSticker = activeStickers.find((s) => s.kind === 'bar');
      const inlineTags = activeStickers.filter((s) => s.kind === 'inline');
      const blockTags = activeStickers.filter((s) => s.kind === 'block');

      const inlineTagCss = inlineTags
        .map(
          (s) => `${s.tag} {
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
${s.tag}::before {
  content: "${escCssStr(s.emoji)} ";
  ${emAnimRule}
}`
        )
        .join('\n');

      const blockTagCss = blockTags
        .map(
          (s) => `${s.tag} {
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
${s.tag}::before {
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
        ? `.ju-sb-bar-row {
  margin-top: 7px;
  padding: 8px 10px;
  border-radius: ${Math.max(8, borderRadius - 6)}px;
  background: ${surface.cardBg};
  border: 1px solid ${secondaryColor}33;
  display: grid;
  gap: 3px;
}
.ju-sb-bar-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.ju-sb-lbl { font-size: 11px; font-weight: 700; color: ${surface.muted}; display: inline-flex; align-items: center; gap: 4px; }
.ju-sb-pct { font-size: 11.5px; font-weight: 800; color: ${accentColor}; }
.ju-sb-track { width: 100%; height: 8px; border-radius: 999px; background: ${secondaryColor}2b; overflow: hidden; margin-top: 3px; }
.ju-sb-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, ${accentColor}, ${secondaryColor}); transition: width 0.35s ease; }`
        : '';

      const globalCss = `${fontImport}/* 🎀 Immajuju Sticker Box · Tag-First Mode (เสถียรแม้โมเดลถูก/Footer ยาว) */
${motionKeyframes}
ju-box {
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
ju-box::before {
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
    ? `ju-box::after {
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

      const regexExpression = barSticker
        ? `/<${barSticker.tag}>\\s*(\\d{1,3})\\s*%?\\s*<\\/${barSticker.tag}>/g`
        : '';
      const regexReplacement = barSticker
        ? `<div class="ju-sb-bar-row"><div class="ju-sb-bar-head"><span class="ju-sb-lbl">${escapeHtml(barSticker.emoji)} ${escapeHtml(barSticker.label)}</span><span class="ju-sb-pct">$1%</span></div><div class="ju-sb-track"><div class="ju-sb-fill" style="width:$1%"></div></div></div>`
        : '';

      const tagLines = activeStickers.map((s) => `<${s.tag}>...</${s.tag}>`).join('\n');
      const promptRules = activeStickers
        .map((s) => `- <${s.tag}> ${s.label}: ${s.promptRule}`)
        .join('\n');

      const systemPrompt = `Begin (or end) EVERY reply with this status block using these exact tags:
<ju-box>
${tagLines}
</ju-box>
Rules:
- Keep every tag properly closed. No markdown inside tags.
${promptRules}`;

      // Render exact Tag-First HTML in preview
      const previewInnerTags = activeStickers
        .map((s) => {
          if (s.kind === 'bar') {
            const pct = Math.min(100, Math.max(0, Number(s.sampleValue) || 75));
            return regexReplacement.split('$1').join(String(pct));
          }
          return `<${s.tag}>${escapeHtml(s.sampleValue)}</${s.tag}>`;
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
  <ju-box>${previewInnerTags}</ju-box>
  <div style="margin-top:12px;padding:10px 12px;border-radius:14px;background:${surfaceId === 'pastel-cream' || surfaceId === 'vintage-paper' ? 'rgba(139,92,246,0.08)' : 'rgba(255,255,255,0.05)'};color:${surfaceId === 'pastel-cream' || surfaceId === 'vintage-paper' ? '#4a2160' : '#d8c8eb'};font-size:12.5px;line-height:1.55;">
    “ยืนนิ่งทำไมตรงนั้นล่ะครับ... เข้ามาใกล้ๆ สิ เดี๋ยวเปียกฝนหมดนะ”
  </div>
</body>
</html>`;

      return {
        needsRegex: !!barSticker,
        regexName: barSticker ? `bar · ${barSticker.label}` : '',
        regexExpression,
        regexReplacement,
        globalCss,
        systemPrompt,
        previewSrcDoc,
      };
    }

    // =========================================================================
    // MODE 2: REGEX BUNDLE (1 กฎรวมชุด เหมาะกับสถานะสั้นๆ 2–3 ช่อง)
    // =========================================================================
    const inlineItems = activeStickers.filter((s) => s.kind === 'inline');
    const bodyItems = activeStickers.filter((s) => s.kind !== 'inline');
    const indexById: Record<string, number> = {};
    activeStickers.forEach((s, idx) => {
      indexById[s.id] = idx + 1;
    });

    const regexParts = activeStickers.map((s) => `\\s*<${s.tag}>([^<]*)<\\/${s.tag}>`);
    const regexExpression = `/<sb>${regexParts.join('')}\\s*<\\/sb>/g`;

    const headerChipsHtml = inlineItems
      .map(
        (s) =>
          `<span class="ju-sb-pill"><span class="ju-sb-em">${escapeHtml(s.emoji)}</span> $${indexById[s.id]}</span>`
      )
      .join('');

    const bodyHtml = bodyItems
      .map((s) => {
        const g = indexById[s.id];
        if (s.kind === 'bar') {
          return `<div class="ju-sb-row ju-sb-bar-row"><div class="ju-sb-bar-head"><span class="ju-sb-lbl"><span class="ju-sb-em">${escapeHtml(s.emoji)}</span> ${escapeHtml(s.label)}</span><span class="ju-sb-pct">$${g}%</span></div><div class="ju-sb-track"><div class="ju-sb-fill" style="width:$${g}%"></div></div></div>`;
        }
        return `<div class="ju-sb-row"><span class="ju-sb-lbl"><span class="ju-sb-em">${escapeHtml(s.emoji)}</span> ${escapeHtml(s.label)}</span><span class="ju-sb-val">$${g}</span></div>`;
      })
      .join('');

    const decoTag = cornerEmoji
      ? `<span class="ju-sb-deco" aria-hidden="true">${escapeHtml(cornerEmoji)}</span>`
      : '';

    const regexReplacement = `<div class="ju-sb-card">${decoTag}<div class="ju-sb-head"><span class="ju-sb-title">${escapeHtml(boxTitle)}</span>${headerChipsHtml ? `<div class="ju-sb-pills">${headerChipsHtml}</div>` : ''}</div>${bodyHtml ? `<div class="ju-sb-body">${bodyHtml}</div>` : ''}</div>`;

    const globalCss = `${fontImport}/* 🎀 Immajuju Sticker Box · Regex Bundle CSS */
${motionKeyframes}
.ju-sb-card {
  position: relative;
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
.ju-sb-deco { position: absolute; top: -10px; right: 12px; font-size: 18px; filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.25)); ${emAnimRule} }
.ju-sb-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding-bottom: 8px; margin-bottom: 8px; border-bottom: 1px dashed ${accentColor}55; }
.ju-sb-title { font-size: 13.5px; font-weight: 800; letter-spacing: 0.02em; color: ${accentColor}; ${headFontRule} }
.ju-sb-pills { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.ju-sb-pill { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 700; background: ${accentColor}22; border: 1px solid ${accentColor}55; color: ${surface.ink}; }
.ju-sb-em { ${emAnimRule} }
.ju-sb-body { display: grid; gap: 7px; }
.ju-sb-row { padding: 8px 10px; border-radius: ${Math.max(8, borderRadius - 6)}px; background: ${surface.cardBg}; border: 1px solid ${secondaryColor}33; display: grid; gap: 3px; }
.ju-sb-lbl { font-size: 11px; font-weight: 700; color: ${surface.muted}; display: inline-flex; align-items: center; gap: 4px; }
.ju-sb-val { font-size: 13px; line-height: 1.45; color: ${surface.ink}; }
.ju-sb-bar-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.ju-sb-pct { font-size: 11.5px; font-weight: 800; color: ${accentColor}; }
.ju-sb-track { width: 100%; height: 8px; border-radius: 999px; background: ${secondaryColor}2b; overflow: hidden; margin-top: 3px; }
.ju-sb-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, ${accentColor}, ${secondaryColor}); transition: width 0.35s ease; }`;

    const tagSequence = `<sb>${activeStickers.map((s) => `<${s.tag}>...</${s.tag}>`).join('')}</sb>`;
    const promptRules = activeStickers
      .map((s) => `- <${s.tag}> ${s.label}: ${s.promptRule}`)
      .join('\n');

    const systemPrompt = `Begin EVERY reply with this exact status block before any narration:
${tagSequence}
Rules:
- Put the entire <sb>...</sb> block on a single line, in this exact tag order, with all tags closed. No markdown, line breaks, or extra < > inside values.
${promptRules}`;

    let previewInner = regexReplacement;
    activeStickers.forEach((s, idx) => {
      const val =
        s.kind === 'bar'
          ? String(Math.min(100, Math.max(0, Number(s.sampleValue) || 75)))
          : escapeHtml(s.sampleValue);
      previewInner = previewInner.split(`$${idx + 1}`).join(val);
    });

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
  ${previewInner}
  <div style="margin-top:12px;padding:10px 12px;border-radius:14px;background:${surfaceId === 'pastel-cream' || surfaceId === 'vintage-paper' ? 'rgba(139,92,246,0.08)' : 'rgba(255,255,255,0.05)'};color:${surfaceId === 'pastel-cream' || surfaceId === 'vintage-paper' ? '#4a2160' : '#d8c8eb'};font-size:12.5px;line-height:1.55;">
    “ยืนนิ่งทำไมตรงนั้นล่ะครับ... เข้ามาใกล้ๆ สิ เดี๋ยวเปียกฝนหมดนะ”
  </div>
</body>
</html>`;

    return {
      needsRegex: true,
      regexName: `status · ${boxTitle}`,
      regexExpression,
      regexReplacement,
      globalCss,
      systemPrompt,
      previewSrcDoc,
    };
  }, [
    exportMode,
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
            🎀 ตู้สติ๊กเกอร์ — ประกอบโค้ดสถานะเองทีละชิ้น
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: '13.5px' }}>
            เอกลักษณ์สายแท็กของจู: แปะเฉพาะช่องที่อยากได้ แยกแท็กอิสระไม่พังยกกล่องแม้ในโมเดลถูกหรือ Footer ยาวๆ ปรับสี เส้นกรอบ ฟอนต์ และเปิด/ปิดแอนิเมชันดุ๊กดิ๊กได้อิสระ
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

      {/* Export Mode Switcher Banner */}
      <div className="glass ju-sb-mode-bar">
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={exportMode === 'tag-first' ? 'jelly sm' : 'btn-glass sm'}
            onClick={() => setExportMode('tag-first')}
          >
            🏷️ โหมดแท็กอิสระ (แนะนำ · เอกลักษณ์จู)
          </button>
          <button
            type="button"
            className={exportMode === 'regex-bundle' ? 'jelly sm' : 'btn-glass sm'}
            onClick={() => setExportMode('regex-bundle')}
          >
            ⚙️ โหมด Regex รวมก้อน (1 กฎสั้นๆ)
          </button>
        </div>
        <span className="ju-sb-mode-note">
          {exportMode === 'tag-first'
            ? hasBarSticker
              ? '🛡️ เสถียร 99.9% ในโมเดลถูก/Footer ยาว — ใช้ CSS แท็กอิสระ + แยก Regex จิ๋วเฉพาะหลอด % (ลืมแท็กไหน ที่เหลือยังสวยครบ!)'
              : '🛡️ เสถียร 100% — ใช้แท็ก + CSS ล้วน (ไม่ต้องวาง Regex เลย บอทลืมแท็กไหนก็ไม่แตก!)'
            : '⚙️ เหมาะกับสถานะสั้น 2–3 ช่องที่ต้องการวางกฎ Regex แค่ 1 กฎ (บอทต้องส่งแท็กครบตามลำดับ)'}
        </span>
      </div>

      <div className="ju-sb-grid">
        {/* LEFT: STICKER CABINET & STYLE CONTROLS */}
        <div className="ju-sb-controls">
          <section className="glass ju-sb-panel">
            <h2 className="cute ju-sb-sec-title">1. เลือกสติ๊กเกอร์ที่จะแปะลงกล่อง ({activeStickers.length} ชิ้น)</h2>
            <p className="muted small" style={{ margin: '0 0 10px' }}>
              ติ๊กเปิดเฉพาะช่องที่อยากใช้ และเปลี่ยนอิโมจิตกแต่งได้โดยไม่กระทบแท็กระบบ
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
                      <code className="ju-sb-tag-chip">&lt;{st.tag}&gt;</code>
                      {exportMode === 'tag-first' && (
                        <span className="ju-sb-kind-pill">
                          {st.kind === 'bar' ? 'Regex จิ๋ว' : 'Tag CSS'}
                        </span>
                      )}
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

        {/* RIGHT: LIVE PREVIEW + RUBII CODE OUTPUT */}
        <div className="ju-sb-preview-col">
          <section className="glass ju-sb-panel ju-sb-sticky">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <h2 className="cute ju-sb-sec-title" style={{ margin: 0 }}>
                👀 พรีวิวสดในแชต Rubii
              </h2>
              <button
                type="button"
                className="jelly sm"
                onClick={() => {
                  const bundle = [
                    generated.needsRegex
                      ? `=== REGEX EXPRESSION ===\n${generated.regexExpression}\n\n=== REGEX REPLACEMENT ===\n${generated.regexReplacement}\n`
                      : '=== REGEX ===\n(โหมดแท็กอิสระ: ไม่ต้องตั้งกฎ Regex เลย!)\n',
                    `=== GLOBAL CSS ===\n${generated.globalCss}\n`,
                    `=== SYSTEM PROMPT ===\n${generated.systemPrompt}`,
                  ].join('\n');
                  void copyText('all', bundle, 'ชุดโค้ดตู้สติ๊กเกอร์ทั้งหมด');
                }}
              >
                {copiedKey === 'all' ? '✓ คัดลอกทั้งชุดแล้ว!' : '📋 คัดลอกทั้งชุด'}
              </button>
            </div>

            <div className="ju-sb-iframe-wrap">
              <iframe
                srcDoc={generated.previewSrcDoc}
                sandbox="allow-scripts"
                title="พรีวิวตู้สติ๊กเกอร์ Rubii"
                style={{ width: '100%', height: '310px', border: 0, borderRadius: '14px' }}
              />
            </div>

            {/* Output 1: Global CSS (Always #1 in Tag-First!) */}
            <div className="ju-sb-code-block">
              <div className="ju-sb-code-head">
                <b>01 · CSS ส่วนกลาง (Global CSS — หัวใจของโหมดแท็กอิสระ)</b>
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

            {/* Output 2: Optional / Tiny Regex */}
            {generated.needsRegex ? (
              <div className="ju-sb-code-block">
                <div className="ju-sb-code-head">
                  <b>
                    {exportMode === 'tag-first'
                      ? '02 · กฎ Regex จิ๋ว (เฉพาะหลอด % แยกอิสระ ไม่ทำให้แท็กอื่นหลุด)'
                      : '02 · กฎ Regex รวมก้อน (สไตล์และ Regex → เพิ่มกฎ)'}
                  </b>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('exp', generated.regexExpression, 'Expression')}
                    >
                      {copiedKey === 'exp' ? '✓ Expression' : 'คัดลอก Expression'}
                    </button>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('rep', generated.regexReplacement, 'Replacement')}
                    >
                      {copiedKey === 'rep' ? '✓ Replacement' : 'คัดลอก Replacement'}
                    </button>
                  </div>
                </div>
                <pre className="ju-sb-pre">{`Name: ${generated.regexName}\nApply to: Character messages\nMatches in: Raw content (with HTML tags)\n\nExpression:\n${generated.regexExpression}\n\nReplacement:\n${generated.regexReplacement}`}</pre>
              </div>
            ) : (
              <div className="ju-sb-no-regex-pill">
                ✨ โหมดแท็กอิสระชุดนี้ <b>ไม่ต้องตั้งกฎ Regex เลย!</b> แค่วาง CSS ส่วนกลาง + Prompt ก็สวยครบและไม่มีวันหลุด
              </div>
            )}

            {/* Output 3: System Prompt */}
            <div className="ju-sb-code-block">
              <div className="ju-sb-code-head">
                <b>{generated.needsRegex ? '03' : '02'} · Prompt ตั้งค่าโมเมนต์ (ให้บอทพิมพ์เฉพาะแท็กที่เลือก)</b>
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() => void copyText('prompt', generated.systemPrompt, 'Prompt ตั้งค่าโมเมนต์')}
                >
                  {copiedKey === 'prompt' ? '✓ คัดลอก Prompt แล้ว' : '📋 คัดลอก Prompt'}
                </button>
              </div>
              <pre className="ju-sb-pre">{generated.systemPrompt}</pre>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
