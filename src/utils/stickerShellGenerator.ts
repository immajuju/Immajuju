import type { FontPairPreset } from './fontPairings';
import { generateFontCss } from '../data/fonts';
import { getBgPatternById } from '../data/bgPatternThemes';
import type { VerifiedBoxShellMeta } from '../data/stickerBoxShells';
import type { StickerPartConfig } from '../data/stickerPartsCatalog';
import { buildSpecialStickerPart, type SpecialPartResult } from './stickerSpecialParts';

export type { StickerPartConfig };

export interface SurfaceThemeConfig {
  id: 'dark-glass' | 'pastel-cream' | 'cyber-neon' | 'vintage-paper';
  code: string;
  label: string;
  bg: string;
  cardBg: string;
  ink: string;
  muted: string;
}

export type BorderKind = 'solid' | 'dotted' | 'double' | 'glow';
export type MotionKind = 'none' | 'float' | 'jelly' | 'pulse' | 'flicker';
export type PreviewBackdrop = 'auto' | 'dark' | 'light' | 'wallpaper';

export interface ShellGenInput {
  shell: VerifiedBoxShellMeta;
  prefix: string;
  boxTitle: string;
  cornerEmoji: string;
  activeStickers: StickerPartConfig[];
  surface: SurfaceThemeConfig;
  accentColor: string;
  secondaryColor: string;
  borderKind: BorderKind;
  borderWidth?: number;
  borderColor?: string;
  glowSize?: number;
  glowColor?: string;
  transparentBox?: boolean;
  bgPatternId?: string;
  bgImageUrl?: string;
  bgOverlayOpacity?: number;
  borderRadius: number;
  motionKind: MotionKind;
  motionSpeed: number;
  fontPair: FontPairPreset;
  headingFontId?: string;
  bodyFontId?: string;
  collapsibleBox?: boolean;
  previewBackdrop?: PreviewBackdrop;
  enableFooterGuardRegex: boolean;
  singleStickerOnly?: boolean;
}

export interface GeneratedTagDecorator {
  id: string;
  tagName: string;
  title: string;
  replacement: string;
}

export interface GeneratedRegexRule {
  id: string;
  name: string;
  purpose: string;
  expression: string;
  replacement: string;
}

export interface ShellGenOutput {
  boxTagName: string;
  tagDecorators: GeneratedTagDecorator[];
  allDecoratorsCopyText: string;
  globalCss: string;
  regexRules: GeneratedRegexRule[];
  systemPrompt: string;
  testText: string;
  previewSrcDoc: string;
}

function escapeHtml(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function generateVerifiedShellBundle(input: ShellGenInput): ShellGenOutput {
  const {
    shell,
    prefix: p,
    boxTitle,
    cornerEmoji,
    activeStickers,
    surface,
    accentColor,
    secondaryColor,
    borderKind,
    borderWidth,
    borderColor,
    glowSize,
    glowColor,
    transparentBox,
    bgPatternId,
    bgImageUrl,
    bgOverlayOpacity,
    borderRadius,
    motionKind,
    motionSpeed,
    fontPair,
    headingFontId,
    bodyFontId,
    collapsibleBox,
    previewBackdrop,
    enableFooterGuardRegex,
    singleStickerOnly,
  } = input;

  const boxTagName = `${p}_box`;
  const tagNameOf = (s: StickerPartConfig) => `${p}_${s.shortKey}`;
  const barSticker = activeStickers.find((s) => s.kind === 'bar');
  const baseTagStickers = activeStickers.filter(
    (s) => s.kind === 'inline' || s.kind === 'block' || s.kind === 'thought'
  );
  const specialStickers = activeStickers.filter(
    (s) => s.kind === 'special_tag' || s.kind === 'special_regex'
  );

  const bgPattern = getBgPatternById(bgPatternId);
  const cleanBgUrl = (bgImageUrl || '').trim().replace(/['"\n\r()]/g, '');
  const baseIsLight =
    shell.id === 'diary' ||
    (shell.id === 'card' && (surface.id === 'pastel-cream' || surface.id === 'vintage-paper'));
  const isLightBox =
    bgPattern && !cleanBgUrl && !transparentBox ? bgPattern.tone === 'light' : baseIsLight;

  // Split stickers for 2-part shells (iOS Glass collapsible / Ticket top+stub)
  const isTopSticker = (s: StickerPartConfig) =>
    s.kind === 'inline' || s.id === 'location' || s.id === 'weather' || s.id === 'phoneBar';
  const topStickers = activeStickers.filter(isTopSticker);
  const bottomStickers = activeStickers.filter((s) => !isTopSticker(s));

  // Rubii-safe keyframes using from/to + px (no % keyframes!)
  // Note: When pulse is active, omit !important on base box-shadow so @keyframes can animate it cleanly.
  const shadowImp = motionKind === 'pulse' ? '' : ' !important';

  // V58/V59: Background GIF/Photo, Clear Glass Transparent Box, 50 Pattern Themes, Custom Border & Glow
  const overlayAlpha = Math.min(0.85, Math.max(0, (bgOverlayOpacity ?? 45) / 100));
  const effBorderColor = borderColor || accentColor;
  const effBorderWidth = borderWidth ?? 1.5;
  const effGlowSize = glowSize ?? (borderKind === 'glow' ? 18 : 0);
  const effGlowColor = glowColor || accentColor;

  // V60: Rubii-safe Dashed Border using 4-edge repeating-linear-gradient (zero border-style:dashed/dotted!)
  const useSafeDashed = borderKind === 'dotted' && effBorderWidth > 0;
  const dashPx = Math.max(2, Math.round(effBorderWidth));
  const dashEdgesBg = useSafeDashed
    ? `repeating-linear-gradient(90deg,${effBorderColor} 0px,${effBorderColor} 8px,transparent 8px,transparent 14px) 0 0/100% ${dashPx}px no-repeat,` +
      `repeating-linear-gradient(90deg,${effBorderColor} 0px,${effBorderColor} 8px,transparent 8px,transparent 14px) 0 100%/100% ${dashPx}px no-repeat,` +
      `repeating-linear-gradient(180deg,${effBorderColor} 0px,${effBorderColor} 8px,transparent 8px,transparent 14px) 0 0/${dashPx}px 100% no-repeat,` +
      `repeating-linear-gradient(180deg,${effBorderColor} 0px,${effBorderColor} 8px,transparent 8px,transparent 14px) 100% 0/${dashPx}px 100% no-repeat,`
    : '';
  const dashEdgeSizes = `100% ${dashPx}px,100% ${dashPx}px,${dashPx}px 100%,${dashPx}px 100%`;

  const resolveBoxBg = (defaultBg: string): string => {
    if (cleanBgUrl) {
      const scrim =
        isLightBox && !transparentBox
          ? `rgba(255,250,245,${overlayAlpha.toFixed(2)})`
          : `rgba(12,10,22,${overlayAlpha.toFixed(2)})`;
      return `background:${dashEdgesBg}linear-gradient(${scrim},${scrim}),url('${cleanBgUrl}') center/cover no-repeat !important;`;
    }
    if (transparentBox) {
      const glassBg = isLightBox ? 'rgba(255,255,255,0.34)' : 'rgba(16,18,30,0.22)';
      return `background:${dashEdgesBg}${glassBg} !important;backdrop-filter:blur(8px) !important;-webkit-backdrop-filter:blur(8px) !important;`;
    }
    if (bgPattern) {
      const gradCount = (bgPattern.background.match(/gradient\(/g) || []).length;
      const sz = bgPattern.backgroundSize
        ? useSafeDashed
          ? `background-size:${dashEdgeSizes},${Array(Math.max(1, gradCount)).fill(bgPattern.backgroundSize).join(',')} !important;`
          : `background-size:${bgPattern.backgroundSize} !important;`
        : '';
      return `background:${dashEdgesBg}${bgPattern.background} !important;${sz}`;
    }
    return `background:${dashEdgesBg}${defaultBg} !important;`;
  };

  const resolveBoxBorder = (defaultBorder: string): string => {
    if (effBorderWidth <= 0) return 'border:none !important;';
    if (borderKind === 'double') return `border:${Math.max(3, effBorderWidth)}px double ${effBorderColor} !important;`;
    if (borderKind === 'dotted') return `border:1px solid ${effBorderColor}38 !important;`;
    if (borderColor || borderWidth !== undefined || borderKind === 'glow') {
      return `border:${effBorderWidth}px solid ${effBorderColor} !important;`;
    }
    return `border:${defaultBorder} !important;`;
  };

  const resolveBoxShadow = (defaultShadow: string): string => {
    if (effGlowSize > 0) {
      const innerBlur = Math.max(4, Math.round(effGlowSize * 0.45));
      return `box-shadow:0 0 ${effGlowSize}px ${effGlowColor}99,0 6px 20px ${effGlowColor}44,inset 0 0 ${innerBlur}px ${effGlowColor}38${shadowImp};`;
    }
    return `box-shadow:${defaultShadow}${shadowImp};`;
  };

  const motionKeyframes =
    motionKind === 'float'
      ? `@keyframes ${p}-float{from{transform:translateY(0px)}to{transform:translateY(-5px)}}\n`
      : motionKind === 'jelly'
      ? `@keyframes ${p}-jelly-box{from{transform:scale(1,1)}to{transform:scale(1.022,0.982)}}\n@keyframes ${p}-jelly{from{transform:scale(1) rotate(0deg)}to{transform:scale(1.22) rotate(8deg)}}\n`
      : motionKind === 'pulse'
      ? `@keyframes ${p}-pulse{from{box-shadow:0 4px 12px ${accentColor}33;transform:scale(1)}to{box-shadow:0 0 26px ${accentColor}cc;transform:scale(1.012)}}\n`
      : motionKind === 'flicker'
      ? `@keyframes ${p}-flicker{from{opacity:1}to{opacity:0.56}}\n`
      : '';

  const cardAnimRule =
    motionKind === 'float'
      ? `animation:${p}-float ${motionSpeed}s ease-in-out infinite alternate !important;`
      : motionKind === 'jelly'
      ? `animation:${p}-jelly-box ${motionSpeed}s ease-in-out infinite alternate !important;`
      : motionKind === 'pulse'
      ? `animation:${p}-pulse ${motionSpeed}s ease-in-out infinite alternate !important;`
      : motionKind === 'flicker'
      ? `animation:${p}-flicker ${Math.max(0.5, Number((motionSpeed * 0.45).toFixed(2)))}s ease-in-out infinite alternate !important;`
      : '';

  const emAnimRule =
    motionKind === 'jelly'
      ? `display:inline-block !important;animation:${p}-jelly ${motionSpeed}s ease-in-out infinite alternate !important;`
      : 'display:inline-block !important;';

  const customFontCss = headingFontId
    ? generateFontCss(headingFontId, bodyFontId || headingFontId)
    : null;
  const fontImport = customFontCss
    ? (customFontCss.headCss ? `${customFontCss.headCss}\n` : '')
    : (fontPair.googleFontsUrl ? `@import url('${fontPair.googleFontsUrl}');\n` : '');
  const bodyFontRule = customFontCss
    ? `font-family:${customFontCss.bodyFontFamily};`
    : fontPair.bodyFont
    ? `font-family:${fontPair.bodyFont} !important;`
    : `font-family:'Kanit',Tahoma,sans-serif !important;`;
  const headFontRule = customFontCss
    ? `font-family:${customFontCss.headingFontFamily};`
    : fontPair.displayFont
    ? `font-family:${fontPair.displayFont} !important;`
    : bodyFontRule;

  // Build all enabled special parts (SP1–SP4)
  const specialMap = new Map<string, SpecialPartResult>();
  const specialCssLines: string[] = [];
  for (const s of specialStickers) {
    const built = buildSpecialStickerPart(s, p, accentColor, secondaryColor, headFontRule, isLightBox);
    if (built) {
      specialMap.set(s.id, built);
      specialCssLines.push(...built.cssLines);
    }
  }

  const tagDecorators: GeneratedTagDecorator[] = [];
  let baseCss = '';
  let barReplacement = '';

  // =========================================================
  // SHELL 1: DIARY NOTE (DN1 — Verified in Rubii)
  // =========================================================
  if (shell.id === 'diary') {
    tagDecorators.push({
      id: 'box',
      tagName: boxTagName,
      title: collapsibleBox ? 'กล่องไดอารี่หลัก (DN1 · พับได้)' : 'กล่องไดอารี่หลัก (DN1)',
      replacement: collapsibleBox
        ? `<div class="${p}-box"><details class="${p}-det"><summary class="${p}-tape ${p}-sum-bar"><span class="${p}-tape-txt">${escapeHtml(boxTitle)}</span><span class="${p}-tape-ic">${
            cornerEmoji ? `${escapeHtml(cornerEmoji)} ` : ''
          }▾</span></summary><div class="${p}-body">$1</div></details></div>`
        : `<div class="${p}-box"><div class="${p}-tape"><span class="${p}-tape-txt">${escapeHtml(boxTitle)}</span>${
            cornerEmoji ? `<span class="${p}-tape-ic">${escapeHtml(cornerEmoji)}</span>` : ''
          }</div><div class="${p}-body">$1</div></div>`,
    });

    for (const s of baseTagStickers) {
      const tName = tagNameOf(s);
      if (s.kind === 'inline') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<span class="${p}-pill"><span class="${p}-em">${escapeHtml(s.emoji)}</span> $1</span>`,
        });
      } else if (s.kind === 'thought') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-mind"><div class="${p}-mind-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</div><div class="${p}-mind-txt">“$1”</div></div>`,
        });
      } else {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-row"><div class="${p}-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</div><div class="${p}-val">$1</div></div>`,
        });
      }
    }

    barReplacement = barSticker
      ? `<div class="${p}-stat"><div class="${p}-bar-head"><span class="${p}-lbl">${escapeHtml(barSticker.emoji)} $1</span><span class="${p}-pct">$2%</span></div><div class="${p}-bar-bg"><div class="${p}-bar-fill" style="width:$2%;"><span class="${p}-ghost">·</span></div></div></div>`
      : '';

    baseCss = `${fontImport}.` + [
      `${p}-init{display:none !important;}`,
      `${p}-box{display:flex !important;flex-direction:column !important;width:100% !important;max-width:500px !important;margin:12px auto !important;padding:0 !important;box-sizing:border-box !important;${bodyFontRule}${resolveBoxBg('linear-gradient(180deg,#fffaf2 0%,#f9efe0 100%)')}${resolveBoxBorder('1.5px solid #e4cbb0')}border-radius:${borderRadius}px !important;overflow:hidden !important;${resolveBoxShadow('0 8px 22px rgba(92,58,33,0.16)')}color:#3d281c !important;-webkit-text-fill-color:#3d281c !important;${cardAnimRule}}`,
      `${p}-box br{display:none !important;}`,
      `${p}-box p{margin:0 !important;padding:0 !important;display:inline !important;}`,
      `${p}-ghost{font-size:1px !important;line-height:1px !important;color:transparent !important;-webkit-text-fill-color:transparent !important;user-select:none !important;}`,
      `${p}-tape{display:flex !important;align-items:center !important;justify-content:space-between !important;width:100% !important;padding:9px 14px !important;box-sizing:border-box !important;background:linear-gradient(90deg,${accentColor}30 0%,${secondaryColor}28 100%) !important;border-bottom:1.5px solid ${accentColor}55 !important;}`,
      `${p}-tape-txt{${headFontRule}font-size:13px !important;font-weight:700 !important;color:#5c213f !important;-webkit-text-fill-color:#5c213f !important;}`,
      `${p}-tape-ic{font-size:14px !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;${emAnimRule}}`,
      `${p}-body{display:flex !important;flex-direction:row !important;flex-wrap:wrap !important;align-items:center !important;gap:8px !important;width:100% !important;padding:12px 14px 14px 14px !important;box-sizing:border-box !important;}`,
      `${p}-pill{display:inline-flex !important;align-items:center !important;gap:5px !important;width:fit-content !important;flex:0 0 auto !important;padding:4px 10px !important;border-radius:999px !important;background:#fff4f8 !important;border:1px solid ${accentColor}66 !important;font-size:12px !important;font-weight:600 !important;color:#5c213f !important;-webkit-text-fill-color:#5c213f !important;box-sizing:border-box !important;}`,
      `${p}-em{${emAnimRule}}`,
      `${p}-row{flex:1 0 100% !important;width:100% !important;padding:7px 2px 8px 2px !important;border-bottom:1px solid #e7d5bc !important;box-sizing:border-box !important;}`,
      `${p}-lbl{display:block !important;font-size:11px !important;font-weight:700 !important;color:#9b6b53 !important;-webkit-text-fill-color:#9b6b53 !important;margin-bottom:2px !important;}`,
      `${p}-val{display:block !important;font-size:13px !important;line-height:1.45 !important;color:#3d281c !important;-webkit-text-fill-color:#3d281c !important;}`,
      `${p}-mind{flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:11px !important;background:#fffdf9 !important;border:1px solid #ead8c0 !important;border-left:3.5px solid ${accentColor} !important;box-sizing:border-box !important;}`,
      `${p}-mind-lbl{display:block !important;font-size:11px !important;font-weight:700 !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;margin-bottom:3px !important;}`,
      `${p}-mind-txt{display:block !important;font-size:13px !important;font-style:italic !important;line-height:1.5 !important;color:#4a2f24 !important;-webkit-text-fill-color:#4a2f24 !important;}`,
      `${p}-stat{flex:1 0 100% !important;width:100% !important;padding:8px 10px !important;border-radius:11px !important;background:#fff8f2 !important;border:1px solid #ecd5c5 !important;box-sizing:border-box !important;}`,
      `${p}-bar-head{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:6px !important;margin-bottom:5px !important;}`,
      `${p}-pct{font-size:12px !important;font-weight:700 !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;}`,
      `${p}-bar-bg{width:100% !important;height:8px !important;border-radius:999px !important;background:${accentColor}26 !important;overflow:hidden !important;}`,
      `${p}-bar-fill{height:100% !important;border-radius:999px !important;background:linear-gradient(90deg,${accentColor},${secondaryColor}) !important;}`,
    ].join('\n.');
  }
  // =========================================================
  // SHELL 2: iOS GLASS COLLAPSIBLE (IG2 — Verified in Rubii)
  // =========================================================
  else if (shell.id === 'ios-glass') {
    tagDecorators.push(
      {
        id: 'box',
        tagName: boxTagName,
        title: 'กล่อง iOS Glass หลัก (IG2)',
        replacement: `<div class="${p}-box"><div class="${p}-bar"><div class="${p}-dots"><span class="${p}-d1">·</span><span class="${p}-d2">·</span><span class="${p}-d3">·</span></div><span class="${p}-brand">${escapeHtml(boxTitle)}</span></div><details class="${p}-det">$1</details></div>`,
      },
      {
        id: 'sum',
        tagName: `${p}_sum`,
        title: 'ส่วนหัวที่โชว์ตลอด (แตะเพื่อเปิด/พับ)',
        replacement: `<summary class="${p}-sum"><div class="${p}-sum-in">$1</div><div class="${p}-hint">แตะเปิด/พับ ▾</div></summary>`,
      },
      {
        id: 'panel',
        tagName: `${p}_panel`,
        title: 'ส่วนพับด้านล่าง (ความคิดในใจ + เกจ + สติ๊กเกอร์เสริม)',
        replacement: `<div class="${p}-panel">$1</div>`,
      }
    );

    for (const s of baseTagStickers) {
      const tName = tagNameOf(s);
      if (s.kind === 'inline') {
        const cls = s.id === 'time' ? `${p}-chip ${p}-chip-hi` : `${p}-chip`;
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<span class="${cls}"><span class="${p}-ic">${escapeHtml(s.emoji)}</span> $1</span>`,
        });
      } else if (s.kind === 'thought') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-mind"><div class="${p}-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</div><div class="${p}-mind-txt">“$1”</div></div>`,
        });
      } else if (s.id === 'location') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-loc">${escapeHtml(s.emoji)} $1</div>`,
        });
      } else {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-mind"><div class="${p}-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</div><div class="${p}-mind-txt">$1</div></div>`,
        });
      }
    }

    barReplacement = barSticker
      ? `<div class="${p}-stat"><div class="${p}-bar-head"><span class="${p}-lbl">${escapeHtml(barSticker.emoji)} $1</span><span class="${p}-pct">$2%</span></div><div class="${p}-bar-bg"><div class="${p}-bar-fill" style="width:$2%;"><span class="${p}-ghost">·</span></div></div></div>`
      : '';

    baseCss = `${fontImport}.` + [
      `${p}-init{display:none !important;}`,
      `${p}-box{display:flex !important;flex-direction:column !important;width:100% !important;max-width:500px !important;margin:12px auto !important;padding:0 !important;box-sizing:border-box !important;${bodyFontRule}${resolveBoxBg('linear-gradient(155deg,rgba(24,29,46,0.96) 0%,rgba(16,20,34,0.97) 100%)')}${resolveBoxBorder('1px solid rgba(255,255,255,0.22)')}border-radius:${borderRadius}px !important;overflow:hidden !important;${resolveBoxShadow('inset 0 1px 0 rgba(255,255,255,0.24),0 12px 28px rgba(0,0,0,0.48)')}color:#f3f6ff !important;-webkit-text-fill-color:#f3f6ff !important;${cardAnimRule}}`,
      `${p}-box br{display:none !important;}`,
      `${p}-box p{margin:0 !important;padding:0 !important;display:inline !important;}`,
      `${p}-ghost{font-size:1px !important;line-height:1px !important;color:transparent !important;-webkit-text-fill-color:transparent !important;user-select:none !important;}`,
      `${p}-bar{display:flex !important;align-items:center !important;justify-content:space-between !important;width:100% !important;padding:8px 14px !important;box-sizing:border-box !important;background:rgba(255,255,255,0.06) !important;border-bottom:1px solid rgba(255,255,255,0.1) !important;}`,
      `${p}-dots{display:flex !important;align-items:center !important;gap:6px !important;width:fit-content !important;flex:0 0 auto !important;}`,
      `${p}-d1,.${p}-d2,.${p}-d3{display:inline-block !important;width:9px !important;height:9px !important;border-radius:999px !important;font-size:1px !important;color:transparent !important;-webkit-text-fill-color:transparent !important;}`,
      `${p}-d1{background:#ff5f57 !important;}.${p}-d2{background:#febc2e !important;}.${p}-d3{background:#28c840 !important;}`,
      `${p}-brand{${headFontRule}font-size:10.5px !important;font-weight:700 !important;letter-spacing:1.4px !important;color:rgba(226,236,255,0.78) !important;-webkit-text-fill-color:rgba(226,236,255,0.78) !important;}`,
      `${p}-det{width:100% !important;margin:0 !important;padding:0 !important;background:transparent !important;border:none !important;box-shadow:none !important;}`,
      `${p}-sum{display:flex !important;flex-direction:column !important;width:100% !important;padding:12px 14px 10px 14px !important;box-sizing:border-box !important;cursor:pointer !important;list-style:none !important;background:transparent !important;border:none !important;}`,
      `${p}-sum::-webkit-details-marker{display:none !important;}`,
      `${p}-sum-in{display:flex !important;flex-direction:row !important;flex-wrap:wrap !important;align-items:center !important;gap:7px !important;width:100% !important;box-sizing:border-box !important;}`,
      `${p}-chip{display:inline-flex !important;align-items:center !important;gap:5px !important;width:fit-content !important;flex:0 0 auto !important;padding:4px 10px !important;border-radius:999px !important;background:rgba(255,255,255,0.09) !important;border:1px solid rgba(255,255,255,0.16) !important;font-size:11.5px !important;font-weight:600 !important;color:#eef3ff !important;-webkit-text-fill-color:#eef3ff !important;}`,
      `${p}-chip-hi{background:${accentColor}30 !important;border:1px solid ${accentColor}75 !important;color:#e0e7ff !important;-webkit-text-fill-color:#e0e7ff !important;}`,
      `${p}-ic,.${p}-em{${emAnimRule}}`,
      `${p}-loc{flex:1 0 100% !important;width:100% !important;margin-top:2px !important;font-size:12.5px !important;color:rgba(226,236,255,0.88) !important;-webkit-text-fill-color:rgba(226,236,255,0.88) !important;}`,
      `${p}-hint{width:100% !important;text-align:right !important;margin-top:6px !important;font-size:10.5px !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;}`,
      `${p}-panel{display:flex !important;flex-direction:column !important;gap:8px !important;width:100% !important;padding:10px 14px 14px 14px !important;box-sizing:border-box !important;border-top:1px solid rgba(255,255,255,0.1) !important;}`,
      `${p}-mind{width:100% !important;padding:9px 11px !important;border-radius:13px !important;background:rgba(255,255,255,0.07) !important;border:1px solid rgba(255,255,255,0.13) !important;box-sizing:border-box !important;}`,
      `${p}-lbl{display:block !important;font-size:11px !important;font-weight:600 !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;margin-bottom:3px !important;}`,
      `${p}-mind-txt{display:block !important;font-size:12.5px !important;line-height:1.5 !important;color:#f3f6ff !important;-webkit-text-fill-color:#f3f6ff !important;}`,
      `${p}-stat{width:100% !important;padding:9px 11px !important;border-radius:13px !important;background:rgba(255,255,255,0.07) !important;border:1px solid rgba(255,255,255,0.13) !important;box-sizing:border-box !important;}`,
      `${p}-bar-head{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:6px !important;margin-bottom:6px !important;}`,
      `${p}-pct{font-size:12px !important;font-weight:700 !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;}`,
      `${p}-bar-bg{width:100% !important;height:8px !important;border-radius:999px !important;background:rgba(255,255,255,0.12) !important;overflow:hidden !important;}`,
      `${p}-bar-fill{height:100% !important;border-radius:999px !important;background:linear-gradient(90deg,${accentColor},${secondaryColor}) !important;}`,
    ].join('\n.');
  }
  // =========================================================
  // SHELL 3: TICKET PASS (TK3 — Verified in Rubii)
  // =========================================================
  else if (shell.id === 'ticket') {
    tagDecorators.push(
      {
        id: 'box',
        tagName: boxTagName,
        title: collapsibleBox ? 'กล่องตั๋วหลัก (TK3 · พับได้)' : 'กล่องตั๋วหลัก (TK3)',
        replacement: collapsibleBox
          ? `<div class="${p}-box"><details class="${p}-det"><summary class="${p}-hdr ${p}-sum-bar"><span class="${p}-hdr-l">${escapeHtml(boxTitle)}</span><span class="${p}-hdr-r">${escapeHtml(cornerEmoji || 'NO. 0214')} ▾</span></summary>$1</details></div>`
          : `<div class="${p}-box"><div class="${p}-hdr"><span class="${p}-hdr-l">${escapeHtml(boxTitle)}</span><span class="${p}-hdr-r">${escapeHtml(cornerEmoji || 'NO. 0214')}</span></div>$1</div>`,
      },
      {
        id: 'top',
        tagName: `${p}_top`,
        title: 'ส่วนตั๋วด้านบน (ก่อนเส้นปรุ)',
        replacement: `<div class="${p}-top">$1</div>`,
      },
      {
        id: 'stub',
        tagName: `${p}_stub`,
        title: 'หางตั๋วด้านล่าง (หลังเส้นปรุ)',
        replacement: `<div class="${p}-stub">$1</div>`,
      }
    );

    for (const s of baseTagStickers) {
      const tName = tagNameOf(s);
      if (s.id === 'date') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<span class="${p}-meta-d">$1</span>`,
        });
      } else if (s.kind === 'inline') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<span class="${p}-meta-t">$1</span>`,
        });
      } else if (s.id === 'location') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-loc">${escapeHtml(s.emoji)} $1</div>`,
        });
      } else if (s.kind === 'thought') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-mind"><div class="${p}-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</div><div class="${p}-mind-txt">“$1”</div></div>`,
        });
      } else {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-mind"><div class="${p}-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</div><div class="${p}-mind-txt">$1</div></div>`,
        });
      }
    }

    barReplacement = barSticker
      ? `<div class="${p}-stat"><div class="${p}-bar-head"><span class="${p}-lbl">${escapeHtml(barSticker.emoji)} $1</span><span class="${p}-pct">$2%</span></div><div class="${p}-bar-bg"><div class="${p}-bar-fill" style="width:$2%;"><span class="${p}-ghost">·</span></div></div></div>`
      : '';

    baseCss = `${fontImport}.` + [
      `${p}-init{display:none !important;}`,
      `${p}-box{display:flex !important;flex-direction:column !important;width:100% !important;max-width:500px !important;margin:12px auto !important;padding:0 !important;box-sizing:border-box !important;${bodyFontRule}${resolveBoxBg('linear-gradient(180deg,#181523 0%,#100e18 100%)')}${resolveBoxBorder(`1.5px solid ${accentColor}`)}border-radius:${borderRadius}px !important;overflow:hidden !important;${resolveBoxShadow('0 10px 24px rgba(0,0,0,0.55)')}color:#f7f2e8 !important;-webkit-text-fill-color:#f7f2e8 !important;${cardAnimRule}}`,
      `${p}-box br{display:none !important;}`,
      `${p}-box p{margin:0 !important;padding:0 !important;display:inline !important;}`,
      `${p}-ghost{font-size:1px !important;line-height:1px !important;color:transparent !important;-webkit-text-fill-color:transparent !important;user-select:none !important;}`,
      `${p}-em{${emAnimRule}}`,
      `${p}-hdr{display:flex !important;align-items:center !important;justify-content:space-between !important;width:100% !important;padding:8px 14px !important;box-sizing:border-box !important;background:linear-gradient(90deg,${accentColor} 0%,${secondaryColor} 100%) !important;}`,
      `${p}-hdr-l,.${p}-hdr-r{${headFontRule}font-size:11.5px !important;font-weight:700 !important;letter-spacing:1px !important;color:#1b1524 !important;-webkit-text-fill-color:#1b1524 !important;}`,
      `${p}-top{display:flex !important;flex-direction:row !important;flex-wrap:wrap !important;align-items:center !important;justify-content:space-between !important;gap:8px !important;width:100% !important;padding:12px 14px !important;box-sizing:border-box !important;border-bottom:2px dotted ${accentColor}77 !important;}`,
      `${p}-meta-d{display:inline-flex !important;align-items:center !important;width:fit-content !important;flex:0 0 auto !important;${headFontRule}font-size:13px !important;font-weight:700 !important;letter-spacing:1px !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;}`,
      `${p}-meta-t{display:inline-flex !important;align-items:center !important;width:fit-content !important;flex:0 0 auto !important;padding:2px 9px !important;border-radius:6px !important;background:${secondaryColor}2b !important;border:1px solid ${secondaryColor}88 !important;${headFontRule}font-size:13px !important;font-weight:700 !important;color:#fbcfe8 !important;-webkit-text-fill-color:#fbcfe8 !important;}`,
      `${p}-loc{flex:1 0 100% !important;width:100% !important;font-size:13px !important;color:#efe7da !important;-webkit-text-fill-color:#efe7da !important;}`,
      `${p}-stub{display:flex !important;flex-direction:column !important;gap:9px !important;width:100% !important;padding:12px 14px 14px 14px !important;box-sizing:border-box !important;background:rgba(255,255,255,0.025) !important;}`,
      `${p}-mind{width:100% !important;padding:8px 10px !important;border-radius:10px !important;background:rgba(255,255,255,0.04) !important;border-left:3px solid ${accentColor} !important;box-sizing:border-box !important;}`,
      `${p}-lbl{display:block !important;${headFontRule}font-size:10.5px !important;font-weight:700 !important;letter-spacing:0.8px !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;margin-bottom:3px !important;}`,
      `${p}-mind-txt{display:block !important;font-size:12.5px !important;line-height:1.5 !important;color:#f7f2e8 !important;-webkit-text-fill-color:#f7f2e8 !important;}`,
      `${p}-stat{width:100% !important;box-sizing:border-box !important;}`,
      `${p}-bar-head{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:6px !important;margin-bottom:5px !important;}`,
      `${p}-pct{${headFontRule}font-size:12px !important;font-weight:700 !important;color:${secondaryColor} !important;-webkit-text-fill-color:${secondaryColor} !important;}`,
      `${p}-bar-bg{width:100% !important;height:8px !important;border-radius:999px !important;background:rgba(255,255,255,0.12) !important;overflow:hidden !important;}`,
      `${p}-bar-fill{height:100% !important;border-radius:999px !important;background:linear-gradient(90deg,${accentColor},${secondaryColor}) !important;}`,
    ].join('\n.');
  }
  // =========================================================
  // SHELL 4: Y2K MATRIX (YM / Y2K9 — Verified in Rubii)
  // =========================================================
  else if (shell.id === 'matrix') {
    tagDecorators.push({
      id: 'box',
      tagName: boxTagName,
      title: collapsibleBox ? 'กล่องตารางเมทริกซ์ Y2K (Y2K9 · พับได้)' : 'กล่องตารางเมทริกซ์ Y2K (Y2K9)',
      replacement: collapsibleBox
        ? `<div class="${p}-box"><details class="${p}-det"><summary class="${p}-mhdr ${p}-sum-bar"><span class="${p}-mhdr-t">${escapeHtml(boxTitle)}</span><span class="${p}-mhdr-ic">${
            cornerEmoji ? `${escapeHtml(cornerEmoji)} ` : ''
          }▾</span></summary><div class="${p}-mgrid">$1</div></details></div>`
        : `<div class="${p}-box"><div class="${p}-mhdr"><span class="${p}-mhdr-t">${escapeHtml(boxTitle)}</span>${
            cornerEmoji ? `<span class="${p}-mhdr-ic">${escapeHtml(cornerEmoji)}</span>` : ''
          }</div>$1</div>`,
    });

    for (const s of baseTagStickers) {
      const tName = tagNameOf(s);
      if (s.id === 'date') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-cell-l"><span>${escapeHtml(s.emoji)} $1</span></div>`,
        });
      } else if (s.kind === 'inline') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-cell-r"><span>${escapeHtml(s.emoji)} $1</span></div>`,
        });
      } else if (s.kind === 'thought') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-mrow"><span class="${p}-mlbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</span><span class="${p}-mval">“$1”</span></div>`,
        });
      } else {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-mrow"><span class="${p}-mlbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</span><span class="${p}-mval">$1</span></div>`,
        });
      }
    }

    barReplacement = barSticker
      ? `<div class="${p}-stat"><div class="${p}-bar-head"><span class="${p}-mlbl">${escapeHtml(barSticker.emoji)} $1</span><span class="${p}-pct">$2%</span></div><div class="${p}-bar-bg"><div class="${p}-bar-fill" style="width:$2%;"><span class="${p}-ghost">·</span></div></div></div>`
      : '';

    baseCss = `${fontImport}.` + [
      `${p}-init{display:none !important;}`,
      `${p}-box{display:flex !important;flex-direction:row !important;flex-wrap:wrap !important;align-items:stretch !important;width:100% !important;max-width:520px !important;margin:12px auto !important;padding:8px !important;box-sizing:border-box !important;${bodyFontRule}${resolveBoxBg('#0f172a')}${resolveBoxBorder('2px solid #e2e8f0')}border-radius:${borderRadius}px !important;${resolveBoxShadow('0 8px 20px rgba(0,0,0,0.38)')}gap:6px !important;color:#f8fafc !important;-webkit-text-fill-color:#f8fafc !important;${cardAnimRule}}`,
      `${p}-box br{display:none !important;}`,
      `${p}-box p{margin:0 !important;padding:0 !important;display:inline !important;}`,
      `${p}-ghost{font-size:1px !important;line-height:1px !important;color:transparent !important;-webkit-text-fill-color:transparent !important;user-select:none !important;}`,
      `${p}-em{${emAnimRule}}`,
      `${p}-mhdr{display:flex !important;align-items:center !important;justify-content:space-between !important;width:100% !important;padding:6px 8px !important;border-bottom:1px solid #475569 !important;background:#1e293b !important;box-sizing:border-box !important;}`,
      `${p}-mhdr-t{${headFontRule}font-size:11.5px !important;font-weight:700 !important;color:${secondaryColor} !important;-webkit-text-fill-color:${secondaryColor} !important;}`,
      `${p}-mhdr-ic{font-size:13px !important;${emAnimRule}}`,
      `${p}-cell-l{display:flex !important;align-items:center !important;width:48% !important;flex:1 1 46% !important;box-sizing:border-box !important;padding:7px 8px !important;border:1px solid #475569 !important;font-size:12px !important;font-weight:700 !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;}`,
      `${p}-cell-r{display:flex !important;align-items:center !important;justify-content:flex-end !important;width:48% !important;flex:1 1 46% !important;box-sizing:border-box !important;padding:7px 8px !important;border:1px solid #475569 !important;${headFontRule}font-size:12px !important;font-weight:700 !important;color:#a3e635 !important;-webkit-text-fill-color:#a3e635 !important;}`,
      `${p}-mrow{display:flex !important;flex-direction:column !important;gap:2px !important;width:100% !important;box-sizing:border-box !important;padding:7px 8px !important;border-bottom:1px solid #475569 !important;}`,
      `${p}-mlbl{display:block !important;${headFontRule}font-size:10.5px !important;font-weight:700 !important;color:${secondaryColor} !important;-webkit-text-fill-color:${secondaryColor} !important;}`,
      `${p}-mval{display:block !important;font-size:13px !important;line-height:1.45 !important;color:#f8fafc !important;-webkit-text-fill-color:#f8fafc !important;}`,
      `${p}-stat{width:100% !important;padding:8px !important;box-sizing:border-box !important;background:#020617 !important;border:1px solid ${secondaryColor}88 !important;}`,
      `${p}-bar-head{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:6px !important;margin-bottom:5px !important;}`,
      `${p}-pct{${headFontRule}font-size:11px !important;font-weight:700 !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;}`,
      `${p}-bar-bg{width:100% !important;height:7px !important;background:#1e293b !important;overflow:hidden !important;}`,
      `${p}-bar-fill{height:100% !important;background:linear-gradient(90deg,${accentColor},${secondaryColor}) !important;}`,
    ].join('\n.');
  }
  // =========================================================
  // SHELL 5: STANDARD STICKER CARD (SC / v48 — Verified in Rubii)
  // =========================================================
  else {
    tagDecorators.push({
      id: 'box',
      tagName: boxTagName,
      title: collapsibleBox ? 'กล่องการ์ดสติ๊กเกอร์หลัก (v48 · พับได้)' : 'กล่องการ์ดสติ๊กเกอร์หลัก (v48)',
      replacement: collapsibleBox
        ? `<div class="${p}-box"><details class="${p}-det"><summary class="${p}-head ${p}-sum-bar"><span class="${p}-title">${escapeHtml(boxTitle)}</span><span class="${p}-corner">${
            cornerEmoji ? `${escapeHtml(cornerEmoji)} ` : ''
          }▾</span></summary><div class="${p}-body">$1</div></details></div>`
        : `<div class="${p}-box"><div class="${p}-head"><span class="${p}-title">${escapeHtml(boxTitle)}</span>${
            cornerEmoji ? `<span class="${p}-corner">${escapeHtml(cornerEmoji)}</span>` : ''
          }</div><div class="${p}-body">$1</div></div>`,
    });

    for (const s of baseTagStickers) {
      const tName = tagNameOf(s);
      if (s.kind === 'inline') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<span class="${p}-pill"><span class="${p}-em">${escapeHtml(s.emoji)}</span> $1</span>`,
        });
      } else if (s.kind === 'thought') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-thought"><div class="${p}-th-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</div><div class="${p}-th-txt">“$1”</div></div>`,
        });
      } else {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<div class="${p}-row"><div class="${p}-lbl">${escapeHtml(s.emoji)} ${escapeHtml(s.label)}</div><div class="${p}-val">$1</div></div>`,
        });
      }
    }

    barReplacement = barSticker
      ? `<div class="${p}-stat"><div class="${p}-bar-head"><span class="${p}-lbl">${escapeHtml(barSticker.emoji)} $1</span><span class="${p}-pct">$2%</span></div><div class="${p}-bar-bg"><div class="${p}-bar-fill" style="width:$2%;"><span class="${p}-ghost">·</span></div></div></div>`
      : '';

    const borderCss =
      borderKind === 'glow'
        ? `border:1.5px solid ${accentColor} !important;box-shadow:0 0 18px ${accentColor}55,inset 0 0 10px ${secondaryColor}28${shadowImp};`
        : borderKind === 'double'
        ? `border:3px double ${accentColor} !important;box-shadow:0 10px 24px -10px ${accentColor}44${shadowImp};`
        : borderKind === 'dotted'
        ? `border:2px dotted ${accentColor} !important;box-shadow:0 10px 24px -12px ${accentColor}40${shadowImp};`
        : `border:1.8px solid ${accentColor} !important;box-shadow:0 10px 24px -12px ${accentColor}40${shadowImp};`;

    baseCss = `${fontImport}.` + [
      `${p}-init{display:none !important;}`,
      `${p}-box{display:flex !important;flex-direction:column !important;width:100% !important;max-width:520px !important;margin:12px auto !important;padding:13px 14px !important;box-sizing:border-box !important;border-radius:${borderRadius}px !important;${resolveBoxBg(surface.bg)}${resolveBoxBorder(`1.8px solid ${accentColor}`)}${resolveBoxShadow(`0 10px 24px -12px ${accentColor}40`)}color:${surface.ink} !important;-webkit-text-fill-color:${surface.ink} !important;${bodyFontRule}${cardAnimRule}}`,
      `${p}-box br{display:none !important;}`,
      `${p}-box p{margin:0 !important;padding:0 !important;display:inline !important;}`,
      `${p}-ghost{font-size:1px !important;line-height:1px !important;color:transparent !important;-webkit-text-fill-color:transparent !important;user-select:none !important;}`,
      `${p}-head{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:8px !important;padding-bottom:8px !important;margin-bottom:9px !important;border-bottom:1.5px dotted ${accentColor}66 !important;}`,
      `${p}-title{font-size:13.5px !important;font-weight:800 !important;letter-spacing:0.02em !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;${headFontRule}}`,
      `${p}-corner{font-size:17px !important;line-height:1 !important;${emAnimRule}}`,
      `${p}-body{display:flex !important;flex-wrap:wrap !important;align-items:stretch !important;gap:7px !important;width:100% !important;box-sizing:border-box !important;}`,
      `${p}-pill{display:inline-flex !important;align-items:center !important;gap:5px !important;width:fit-content !important;flex:0 0 auto !important;padding:4px 10px !important;border-radius:999px !important;font-size:11.5px !important;font-weight:700 !important;background:${accentColor}22 !important;border:1px solid ${accentColor}55 !important;color:${surface.ink} !important;-webkit-text-fill-color:${surface.ink} !important;box-sizing:border-box !important;}`,
      `${p}-em{${emAnimRule}}`,
      `${p}-row{flex:1 0 100% !important;width:100% !important;padding:8px 10px !important;border-radius:${Math.max(8, borderRadius - 6)}px !important;background:${surface.cardBg} !important;border:1px solid ${secondaryColor}35 !important;box-sizing:border-box !important;}`,
      `${p}-lbl{display:block !important;font-size:11px !important;font-weight:700 !important;color:${surface.muted} !important;-webkit-text-fill-color:${surface.muted} !important;margin-bottom:2px !important;}`,
      `${p}-val{display:block !important;font-size:13px !important;line-height:1.45 !important;color:${surface.ink} !important;-webkit-text-fill-color:${surface.ink} !important;}`,
      `${p}-thought{flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:${Math.max(8, borderRadius - 6)}px !important;background:${surface.cardBg} !important;border-left:3px solid ${accentColor} !important;border-top:1px solid ${secondaryColor}28 !important;border-right:1px solid ${secondaryColor}28 !important;border-bottom:1px solid ${secondaryColor}28 !important;box-sizing:border-box !important;}`,
      `${p}-th-lbl{display:block !important;font-size:10.5px !important;font-weight:700 !important;letter-spacing:0.04em !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;margin-bottom:3px !important;}`,
      `${p}-th-txt{display:block !important;font-size:13px !important;font-style:italic !important;line-height:1.5 !important;color:${surface.ink} !important;-webkit-text-fill-color:${surface.ink} !important;}`,
      `${p}-stat{flex:1 0 100% !important;width:100% !important;padding:8px 10px !important;border-radius:${Math.max(8, borderRadius - 6)}px !important;background:${surface.cardBg} !important;border:1px solid ${secondaryColor}38 !important;box-sizing:border-box !important;}`,
      `${p}-bar-head{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:6px !important;margin-bottom:5px !important;}`,
      `${p}-pct{font-size:11.5px !important;font-weight:800 !important;color:${accentColor} !important;-webkit-text-fill-color:${accentColor} !important;}`,
      `${p}-bar-bg{width:100% !important;height:8px !important;border-radius:999px !important;background:${secondaryColor}2b !important;overflow:hidden !important;}`,
      `${p}-bar-fill{height:100% !important;border-radius:999px !important;background:linear-gradient(90deg,${accentColor},${secondaryColor}) !important;}`,
    ].join('\n.');
  }

  // V59: Auto-adjust inner text contrast when a 50-theme pattern flips the shell's default light/dark tone
  if (bgPattern && !cleanBgUrl && !transparentBox && isLightBox !== baseIsLight) {
    if (isLightBox) {
      baseCss += '\n.' + [
        `${p}-box{color:#2f1d3d !important;-webkit-text-fill-color:#2f1d3d !important;}`,
        `${p}-bar,.${p}-mhdr{background:rgba(255,255,255,0.72) !important;border-bottom:1px solid rgba(90,60,110,0.18) !important;}`,
        `${p}-brand,.${p}-loc,.${p}-val,.${p}-mval,.${p}-mind-txt,.${p}-th-txt{color:#2f1d3d !important;-webkit-text-fill-color:#2f1d3d !important;}`,
        `${p}-pill,.${p}-chip{background:rgba(255,255,255,0.82) !important;border:1px solid ${accentColor}66 !important;color:#351b49 !important;-webkit-text-fill-color:#351b49 !important;}`,
        `${p}-row,.${p}-mrow,.${p}-mind,.${p}-thought,.${p}-stat{background:rgba(255,255,255,0.78) !important;border-color:rgba(90,60,110,0.2) !important;}`,
        `${p}-stub{background:rgba(255,255,255,0.42) !important;}`,
        `${p}-lbl{color:#6d4c7d !important;-webkit-text-fill-color:#6d4c7d !important;}`,
      ].join('\n.');
    } else {
      baseCss += '\n.' + [
        `${p}-box{color:#f5f2ff !important;-webkit-text-fill-color:#f5f2ff !important;}`,
        `${p}-tape-txt,.${p}-val,.${p}-mind-txt,.${p}-th-txt{color:#f5f2ff !important;-webkit-text-fill-color:#f5f2ff !important;}`,
        `${p}-pill{background:rgba(16,14,30,0.72) !important;border:1px solid ${accentColor}88 !important;color:#f8f4ff !important;-webkit-text-fill-color:#f8f4ff !important;}`,
        `${p}-row,.${p}-mind,.${p}-thought,.${p}-stat{background:rgba(14,12,26,0.62) !important;border-color:rgba(255,255,255,0.14) !important;}`,
        `${p}-lbl{color:#d8b4fe !important;-webkit-text-fill-color:#d8b4fe !important;}`,
      ].join('\n.');
    }
  }

  // V60: Collapsible <details> CSS for any non-iOS shell
  if (collapsibleBox && shell.id !== 'ios-glass') {
    baseCss += '\n.' + [
      `${p}-det{width:100% !important;margin:0 !important;padding:0 !important;background:transparent !important;border:none !important;box-shadow:none !important;}`,
      `${p}-sum-bar{cursor:pointer !important;list-style:none !important;}`,
      `${p}-sum-bar::-webkit-details-marker{display:none !important;}`,
      `${p}-mgrid{display:flex !important;flex-direction:row !important;flex-wrap:wrap !important;align-items:stretch !important;gap:6px !important;width:100% !important;margin-top:6px !important;box-sizing:border-box !important;}`,
    ].join('\n.');
  }

  // Append special Tag Decorators & Regex Rules
  const regexRules: GeneratedRegexRule[] = [];
  if (barSticker && barReplacement) {
    regexRules.push({
      id: 'gauge-bar',
      name: `${p}-bar`,
      purpose: `แปลงโค้ดสั้น [${p}_bar:ชื่อ|ค่า] เป็นหลอดเกจเปอร์เซ็นต์ (ไม่กระทบแท็กอื่น)`,
      expression: `/\\[${p}_bar:([^\\[\\]<>&|\\r\\n]+)\\|(\\d{1,3})\\]/g`,
      replacement: barReplacement,
    });
  }

  for (const s of specialStickers) {
    const built = specialMap.get(s.id);
    if (!built) continue;
    if (built.tagDecorator) tagDecorators.push(built.tagDecorator);
    if (built.regexRule) regexRules.push(built.regexRule);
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

  const globalCss = [baseCss, ...specialCssLines, motionKeyframes.trim()]
    .filter(Boolean)
    .join('\n')
    .trim();

  // Helper to get sample line for any sticker
  const sampleLineOf = (s: StickerPartConfig): string => {
    const sp = specialMap.get(s.id);
    if (sp) return sp.sampleLine;
    if (s.kind === 'bar') return `[${p}_bar:${s.label}|${s.sampleValue}]`;
    return `<${tagNameOf(s)}>${s.sampleValue}</${tagNameOf(s)}>`;
  };

  let sampleLines: string[] = [];
  if (shell.id === 'ios-glass') {
    const sumItems = topStickers.length > 0 ? topStickers : activeStickers.slice(0, 1);
    const panItems = topStickers.length > 0 ? bottomStickers : activeStickers.slice(1);
    sampleLines = [
      `<${p}_sum>`,
      ...sumItems.map(sampleLineOf),
      `</${p}_sum>`,
      ...(panItems.length > 0 ? [`<${p}_panel>`, ...panItems.map(sampleLineOf), `</${p}_panel>`] : []),
    ];
  } else if (shell.id === 'ticket') {
    const tItems = topStickers.length > 0 ? topStickers : activeStickers.slice(0, 1);
    const sItems = topStickers.length > 0 ? bottomStickers : activeStickers.slice(1);
    sampleLines = [
      `<${p}_top>`,
      ...tItems.map(sampleLineOf),
      `</${p}_top>`,
      ...(sItems.length > 0 ? [`<${p}_stub>`, ...sItems.map(sampleLineOf), `</${p}_stub>`] : []),
    ];
  } else {
    sampleLines = activeStickers.map(sampleLineOf);
  }

  const allDecoratorsCopyText = `1. แท็กตกแต่ง (${tagDecorators.length} แท็ก — โครงสร้างหลัก · ทรง ${shell.name})\n(ใช้กับ: ข้อความตัวละคร ทุกแท็ก)\n\n${tagDecorators
    .map((d) => ` * ${d.tagName}\n${d.replacement}`)
    .join('\n\n')}`;

  const promptRuleLines = activeStickers.map((s) => {
    if (s.kind === 'bar') return `- [${p}_bar:${s.label}|ตัวเลข] : ${s.promptRule}`;
    if (s.kind === 'special_regex') {
      return `- [${p}_${s.shortKey}:${s.regexHint || 'ค่า'}] : ${s.promptRule}`;
    }
    return `- <${tagNameOf(s)}>...</${tagNameOf(s)}> : ${s.promptRule}`;
  });

  const rawSampleBlock = `<${boxTagName}>\n${sampleLines.join('\n')}\n</${boxTagName}>`;

  const systemPrompt = `${shell.name.toUpperCase()} · ${p.toUpperCase()}
1. ลำดับการตอบกลับ
- ส่งกล่องสถานะ <${boxTagName}>...</${boxTagName}> ไว้บนสุดของทุกข้อความตัวละครเสมอ
- เว้นบรรทัดว่าง 1 บรรทัดหลังปิดแท็ก </${boxTagName}> แล้วจึงเขียนเนื้อเรื่องตามปกติ

2. วิธีเขียนข้อมูลและข้อบังคับ
${promptRuleLines.join('\n')}

3. รูปแบบจริงที่ต้องส่งทุกครั้ง (ห้ามเปลี่ยนชื่อแท็ก)
${rawSampleBlock}

4. กฎเหล็ก
- ห้ามพิมพ์โค้ด HTML เช่น <div> หรือ <span> ออกมาเอง ให้ใช้เฉพาะแท็กตกแต่งและรหัสสั้นข้างต้นเท่านั้น
- ปิดแท็กทุกอันให้ครบทุกครั้งเพื่อไม่ให้กล่องสถานะเพี้ยน`;

  const testText = `${rawSampleBlock}\n\n“ยืนนิ่งทำไมตรงนั้นล่ะครับ... เข้ามาใกล้ๆ สิ เดี๋ยวเปียกฝนหมดนะ”`;

  // Live Preview rendering using exact same Tag Decorators + Regex expansion!
  const renderStickerHtml = (s: StickerPartConfig): string => {
    const sp = specialMap.get(s.id);
    if (sp) return sp.previewHtml;
    if (s.kind === 'bar' && barReplacement) {
      const pct = Math.min(100, Math.max(0, Number(s.sampleValue) || 75));
      return barReplacement
        .replace('$1', escapeHtml(s.label))
        .split('$2')
        .join(String(pct));
    }
    const dec = tagDecorators.find((d) => d.id === s.id);
    if (!dec) return '';
    return dec.replacement.replace('$1', escapeHtml(s.sampleValue));
  };

  let innerBoxHtml = '';
  if (shell.id === 'ios-glass') {
    const sumItems = topStickers.length > 0 ? topStickers : activeStickers.slice(0, 1);
    const panItems = topStickers.length > 0 ? bottomStickers : activeStickers.slice(1);
    const sumDec = tagDecorators.find((d) => d.id === 'sum');
    const panDec = tagDecorators.find((d) => d.id === 'panel');
    const sumHtml = sumDec ? sumDec.replacement.replace('$1', sumItems.map(renderStickerHtml).join('')) : '';
    const panHtml =
      panDec && panItems.length > 0
        ? panDec.replacement.replace('$1', panItems.map(renderStickerHtml).join(''))
        : '';
    innerBoxHtml = `${sumHtml}${panHtml}`;
  } else if (shell.id === 'ticket') {
    const topItems = topStickers.length > 0 ? topStickers : activeStickers.slice(0, 1);
    const stubItems = topStickers.length > 0 ? bottomStickers : activeStickers.slice(1);
    const topDec = tagDecorators.find((d) => d.id === 'top');
    const stubDec = tagDecorators.find((d) => d.id === 'stub');
    const topHtml = topDec ? topDec.replacement.replace('$1', topItems.map(renderStickerHtml).join('')) : '';
    const stubHtml =
      stubDec && stubItems.length > 0
        ? stubDec.replacement.replace('$1', stubItems.map(renderStickerHtml).join(''))
        : '';
    innerBoxHtml = `${topHtml}${stubHtml}`;
  } else {
    innerBoxHtml = activeStickers.map(renderStickerHtml).join('');
  }

  const boxDec = tagDecorators[0];
  let renderedBoxHtml = boxDec.replacement.replace('$1', innerBoxHtml);
  if (shell.hasCollapsible || collapsibleBox) {
    renderedBoxHtml = renderedBoxHtml.replace('<details class="', '<details open class="');
  }

  const singleBodyHtml = activeStickers
    .map(renderStickerHtml)
    .join('')
    .replace('<details class="', '<details open class="');

  const previewSrcDoc = singleStickerOnly
    ? `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="referrer" content="no-referrer" />
<style>
${globalCss}
</style>
<style>
  body { margin: 0; padding: 8px; background: ${isLightBox ? '#fff9f2' : shell.previewBg}; box-sizing: border-box; font-family: 'IBM Plex Sans Thai', system-ui, sans-serif; }
  .${p}-mini-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; width: 100%; box-sizing: border-box; ${bodyFontRule} color: ${isLightBox ? '#3d281c' : '#f3f6ff'}; }
</style>
</head>
<body>
  <div class="${p}-mini-wrap">${singleBodyHtml}</div>
</body>
</html>`
    : `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="referrer" content="no-referrer" />
<style>
${globalCss}
</style>
<style>
  body { margin: 0; padding: 14px 12px; background: ${
    previewBackdrop === 'dark'
      ? '#0d0f18'
      : previewBackdrop === 'light'
      ? '#f5f2f9'
      : previewBackdrop === 'wallpaper'
      ? 'radial-gradient(circle at 18% 22%,rgba(244,114,182,0.48),transparent 46%),radial-gradient(circle at 82% 76%,rgba(129,140,248,0.48),transparent 46%),linear-gradient(135deg,#1e1b4b 0%,#3b1d54 52%,#0f172a 100%)'
      : transparentBox
      ? isLightBox
        ? 'linear-gradient(135deg,#fce7f3 0%,#e0e7ff 50%,#fae8ff 100%)'
        : 'linear-gradient(135deg,#1e1b4b 0%,#311042 50%,#0f172a 100%)'
      : isLightBox
      ? '#faf5ff'
      : shell.previewBg
  }; min-height: 100vh; box-sizing: border-box; font-family: 'IBM Plex Sans Thai', system-ui, sans-serif; }
</style>
</head>
<body>
  ${renderedBoxHtml}
  <div style="margin-top:12px;padding:10px 12px;border-radius:14px;background:${
    previewBackdrop === 'light' || (previewBackdrop !== 'dark' && previewBackdrop !== 'wallpaper' && isLightBox)
      ? 'rgba(139,92,246,0.1)'
      : 'rgba(255,255,255,0.08)'
  };color:${
    previewBackdrop === 'light' || (previewBackdrop !== 'dark' && previewBackdrop !== 'wallpaper' && isLightBox)
      ? '#3c1e52'
      : '#e8dff5'
  };font-size:12.5px;line-height:1.55;">
    “ยืนนิ่งทำไมตรงนั้นล่ะครับ... เข้ามาใกล้ๆ สิ เดี๋ยวเปียกฝนหมดนะ”
  </div>
</body>
</html>`;

  return {
    boxTagName,
    tagDecorators,
    allDecoratorsCopyText,
    globalCss,
    regexRules,
    systemPrompt,
    testText,
    previewSrcDoc,
  };
}
