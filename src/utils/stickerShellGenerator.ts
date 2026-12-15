import {motion115} from './motion115'
import {validate116,instruction116,style116,lengths116,type Studio116} from './rules116'
import {borders101,stroke101,moves101,frames101,layout101} from '../data/status101';
import type { FontPairPreset } from './fontPairings';
import {build111} from './device111'
import {build110,entry110,continuity110} from './search110'
import {build109} from './gauge109'
import {album108,type Book} from './album108'
import {finish107,frame107,hide107,validate107,type Look} from './look107'
import {themes as colors107} from './design88'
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

export type BorderKind = `edge${number}` | 'solid' | 'dotted' | 'double' | 'glow';
export type MotionKind = `move${number}` | 'none' | 'float' | 'jelly' | 'pulse' | 'flicker';

export interface ShellGenInput {
  shell: VerifiedBoxShellMeta;
  prefix: string;
  studio116?:Studio116; book108?:Book; look107?:Look; form101?:number; showTitle?:boolean; showCorner?:boolean;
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
  enableFooterGuardRegex: boolean;
  density?: 'compact' | 'normal' | 'airy';
  collapsible?: boolean;
  room?: 'dark' | 'light' | 'wallpaper';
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

// User text can be pasted into Rubii even outside the preview.
function safeText(value: string) {
  return value.replace(/script|position\s*:\s*absolute|display\s*:\s*grid|border[^:;{}]*:\s*[^;{}]*(?:dotted|dashed)|var\s*\(|calc\s*\(|clip-path|drop-shadow|data:image\/svg\+xml|<\/?(?:b|strong|em)\b[^>]*>/gi, '');
}

function escapeHtml(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function generateVerifiedShellBundle(input: ShellGenInput): ShellGenOutput {
  const {
    shell,
    prefix: p,
    boxTitle: title,
    cornerEmoji: corner,
    activeStickers: selected,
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
    enableFooterGuardRegex,
    singleStickerOnly,
  } = input;

  const fold = input.collapsible ?? shell.hasCollapsible;
  const boxTitle = input.showTitle===false?'':safeText(title).trim();
  const cornerEmoji = input.showCorner===false?'':safeText(corner).trim();
  const look=input.look107||{}
  validate107(look)
  const finishes=look.items||{}
  const form=input.form101||0, free=form===1;
  const visible106 = selected.filter(s=>!s.hidden).map(s => ({...s, label:safeText(s.label), emoji:safeText(s.emoji), sampleValue:safeText(s.sampleValue)}));
  // Stable buckets keep each drawer and row intact at its first position.
  function collect106<T>(items:T[],key:(x:T)=>string){
    const bins=new Map<string|T,T[]>();
    for(const x of items){const k=key(x)||x;if(!bins.has(k))bins.set(k,[]);bins.get(k)!.push(x)}
    return Array.from(bins.values());
  }
  const activeStickers=collect106(visible106,x=>x.section?.trim()||'').flatMap(bucket=>
    bucket[0].section?.trim()?collect106(bucket,x=>String(x.line106||'')).flat():bucket);
  const seenRows=new Set<number>();
  const ordered=activeStickers.flatMap(x=>{
    if(x.section?.trim()||!x.line106)return [x];
    if(seenRows.has(x.line106))return [];
    seenRows.add(x.line106);
    return activeStickers.filter(y=>!y.section?.trim()&&y.line106===x.line106);
  });
  activeStickers.splice(0,activeStickers.length,...ordered);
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
  const url = (bgImageUrl || '').trim();
  const cleanBgUrl = /^https?:\/\/[^\s"'()<>\\{}]+$/i.test(url) && safeText(url) === url ? url : '';
  const baseIsLight =
    shell.id === 'diary' ||
    (shell.id === 'card' && (surface.id === 'pastel-cream' || surface.id === 'vintage-paper'));
  const isLightBox =
    bgPattern && !cleanBgUrl && !transparentBox ? bgPattern.tone === 'light' : baseIsLight;

  // Split stickers for 2-part shells (iOS Glass collapsible / Ticket top+stub)
  const isTopSticker = (s: StickerPartConfig) =>
    s.kind === 'inline' || (s.origin||s.id) === 'location' || (s.origin||s.id) === 'weather' || (s.origin||s.id) === 'phoneBar';
  // Split only at a boundary, never promote later items ahead of the chosen order.
  const boundary = activeStickers.findIndex(s => !!s.line106 || !!s.span106 || !!s.section?.trim() || !isTopSticker(s) || (fold && (s.origin||s.id) === 'phoneBar'));
  const topStickers = activeStickers.slice(0, boundary < 0 ? activeStickers.length : boundary);
  // iOS summary is restricted to phrasing content. Keep block items in the panel.
  const summaryItems = fold ? topStickers.filter(s => (s.origin||s.id) !== 'phoneBar') : topStickers;
  if (fold && summaryItems.length === activeStickers.length) summaryItems.pop();
  const panelItems = activeStickers.filter(s => !summaryItems.includes(s));
  const bottomStickers = activeStickers.slice(topStickers.length);

  // Rubii-safe keyframes using from/to + px (no % keyframes!)
  // Note: When pulse is active, omit !important on base box-shadow so @keyframes can animate it cleanly.
  const shadowImp = motionKind === 'pulse' ? '' : ' !important';

  // V58/V59: Background GIF/Photo, Clear Glass Transparent Box, 50 Pattern Themes, Custom Border & Glow
  const overlayAlpha = Math.min(0.85, Math.max(0, (bgOverlayOpacity ?? 45) / 100));
  const effBorderColor = borderColor || accentColor;
  const effBorderWidth = borderWidth ?? 1.5;
  const effGlowSize = glowSize ?? (borderKind === 'glow' ? 18 : 0);
  const effGlowColor = glowColor || accentColor;

  // Layer four edge strokes over the original background, including photo and glass.
  const edge=borders101.findIndex(b=>b.id===borderKind);
  const stitched = (edge>=0||borderKind === 'dotted') && effBorderWidth > 0;
  const stroke = (angle:number) => edge>=0?stroke101(edge,effBorderColor,secondaryColor,angle): `repeating-linear-gradient(${angle}deg,${effBorderColor} 0px 6px,transparent 6px 10px)`;
  const edges = stitched ? ['top','bottom','left','right'].map((edge,i) =>
    `${stroke(i<2?90:180)} ${edge}/${i<2?'100% '+effBorderWidth+'px':effBorderWidth+'px 100%'} no-repeat,`
  ).join('') : '';
  const resolveBoxBg = (defaultBg: string): string => {
    if(free)return 'background:transparent !important;';
    if (cleanBgUrl) {
      const scrim =
        isLightBox && !transparentBox
          ? `rgba(255,250,245,${overlayAlpha.toFixed(2)})`
          : `rgba(12,10,22,${overlayAlpha.toFixed(2)})`;
      return `background:${edges}linear-gradient(${scrim},${scrim}),url('${cleanBgUrl}') center/cover no-repeat !important;`;
    }
    if (transparentBox) {
      const glassBg = isLightBox ? 'rgba(255,255,255,0.34)' : 'rgba(16,18,30,0.22)';
      return `background:${edges}${glassBg} !important;backdrop-filter:blur(8px) !important;-webkit-backdrop-filter:blur(8px) !important;`;
    }
    if (bgPattern) {
      const sz = bgPattern.backgroundSize
        ? `background-size:${stitched ? `100% ${effBorderWidth}px,100% ${effBorderWidth}px,${effBorderWidth}px 100%,${effBorderWidth}px 100%,` : ''}${Array(bgPattern.background.split('gradient(').length-1).fill(bgPattern.backgroundSize).join(',')} !important;`
        : '';
      return `background:${edges}${bgPattern.background} !important;${sz}`;
    }
    return `background:${edges}${defaultBg} !important;`;
  };

  const resolveBoxBorder = (defaultBorder: string): string => {
    if (effBorderWidth <= 0) return 'border:none !important;';
    if (borderKind === 'double') return `border:${Math.max(3, effBorderWidth)}px double ${effBorderColor} !important;`;
    if (stitched) return 'border:none !important;';
    if (borderColor || borderWidth !== undefined || borderKind === 'glow') {
      return `border:${effBorderWidth}px solid ${effBorderColor} !important;`;
    }
    return `border:${defaultBorder} !important;`;
  };

  const resolveBoxShadow = (defaultShadow: string): string => {
    if(free)return 'box-shadow:none'+shadowImp+';';
    if (effGlowSize > 0) {
      const innerBlur = Math.max(4, Math.round(effGlowSize * 0.45));
      return `box-shadow:0 0 ${effGlowSize}px ${effGlowColor}99,0 6px 20px ${effGlowColor}44,inset 0 0 ${innerBlur}px ${effGlowColor}38${shadowImp};`;
    }
    return `box-shadow:${defaultShadow}${shadowImp};`;
  };

  const move=moves101.findIndex(m=>m.id===motionKind);
  const motionKeyframes = move>=0?frames101(p+'-sway',move):
    motionKind === 'float'
      ? `@keyframes ${p}-float{from{transform:translateY(0px)}to{transform:translateY(-5px)}}\n`
      : motionKind === 'jelly'
      ? `@keyframes ${p}-jelly-box{from{transform:scale(1,1)}to{transform:scale(1.022,0.982)}}\n@keyframes ${p}-jelly{from{transform:scale(1) translateY(0px)}to{transform:scale(1.22) translateY(-2px)}}\n`
      : motionKind === 'pulse'
      ? `@keyframes ${p}-pulse{from{box-shadow:0 4px 12px ${accentColor}33;transform:scale(1)}to{box-shadow:0 0 26px ${accentColor}cc;transform:scale(1.012)}}\n`
      : motionKind === 'flicker'
      ? `@keyframes ${p}-flicker{from{opacity:1}to{opacity:0.56}}\n`
      : '';

  const cardAnimRule = move>=0?`animation:${p}-sway ${motionSpeed}s ease-in-out infinite alternate !important;`:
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
    ? generateFontCss(headingFontId, bodyFontId || headingFontId,[...activeStickers.map(s=>s.face||""),...activeStickers.flatMap(s=>[finishes["s:"+s.id]?.font||"",finishes["g:"+s.section?.trim()]?.font||""])].filter(Boolean))
    : null;
  const fontImport = customFontCss
    ? (customFontCss.headCss ? `${customFontCss.headCss}\n` : '')
    : (fontPair.googleFontsUrl ? `@import url('${fontPair.googleFontsUrl}');\n` : '');
  const bodyFontRule = customFontCss
    ? `font-family:${customFontCss.bodyFontFamily.replace(/TFNopScript/gi,'TFNopFace')};`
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
  const phones=new Map<string,ReturnType<typeof build111>>()
  for (const s of specialStickers) {
    if(s.device111){
      const d=build111({...s.device111,title:s.label},p,s.shortKey)
      phones.set(s.id,d)
      specialMap.set(s.id,{tagDecorator:{id:s.id,tagName:d.base,title:s.label,replacement:d.template},sampleLine:d.sample,previewHtml:d.html,cssLines:[d.css]})
      specialCssLines.push(d.css)
      continue
    }
    const built = s.info110?build110(entry110(s),p,accentColor):buildSpecialStickerPart({...s,id:s.origin||s.id}, p, accentColor, secondaryColor, headFontRule, look.theme===undefined?isLightBox:parseInt(colors107[look.theme][1].slice(1,3),16)>128);
    if (built) {
      if(built.tagDecorator)built.tagDecorator.id=s.id;
      if(built.regexRule){
       built.regexRule.id=s.id;
       if(s.origin&&!s.info110){
        const token=p+'_'+s.shortKey+':';
        built.regexRule.name=p+'-'+s.shortKey;
        built.regexRule.expression=built.regexRule.expression.replace(p+'_'+s.shortKey.replace(/c\d+$/,'')+':',token);
        built.sampleLine=built.sampleLine.replace(/^\[[^:]+:/,'['+token);
       }
      }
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
      title: 'กล่องไดอารี่หลัก (DN1)',
      replacement: `<div class="${p}-box"><div class="${p}-tape"><span class="${p}-tape-txt">${escapeHtml(boxTitle)}</span>${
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
        replacement: `<div class="${p}-box"><div class="${p}-bar">${cornerEmoji?`<span class="${p}-dots">${escapeHtml(cornerEmoji)}</span>`:""}<span class="${p}-brand">${escapeHtml(boxTitle)}</span></div><details class="${p}-det">$1</details></div>`,
      },
      {
        id: 'sum',
        tagName: `${p}_sum`,
        title: fold ? 'ส่วนหัวที่โชว์ตลอด (แตะเพื่อเปิด/พับ)' : 'ส่วนหัวกล่อง',
        replacement: fold
          ? `<summary class="${p}-sum"><span class="${p}-sum-in">$1</span><span class="${p}-hint">แตะเปิด/พับ ▾</span></summary>`
          : `<div class="${p}-sum"><div class="${p}-sum-in">$1</div></div>`,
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
        const cls = (s.origin||s.id) === 'time' ? `${p}-chip ${p}-chip-hi` : `${p}-chip`;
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
      } else if ((s.origin||s.id) === 'location') {
        tagDecorators.push({
          id: s.id,
          tagName: tName,
          title: `${s.emoji} ${s.label}`,
          replacement: `<span class="${p}-loc">${escapeHtml(s.emoji)} $1</span>`,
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
        title: 'กล่องตั๋วหลัก (TK3)',
        replacement: `<div class="${p}-box"><div class="${p}-hdr"><span class="${p}-hdr-l">${escapeHtml(boxTitle)}</span><span class="${p}-hdr-r">${escapeHtml(cornerEmoji)}</span></div>$1</div>`,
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
      if ((s.origin||s.id) === 'date') {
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
      } else if ((s.origin||s.id) === 'location') {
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
      `${p}-top{display:flex !important;flex-direction:row !important;flex-wrap:wrap !important;align-items:center !important;justify-content:space-between !important;gap:8px !important;width:100% !important;padding:12px 14px !important;box-sizing:border-box !important;background:repeating-linear-gradient(90deg,${accentColor}77 0px 5px,transparent 5px 9px) bottom/100% 2px no-repeat !important;}`,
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
      title: 'กล่องตารางเมทริกซ์ Y2K (Y2K9)',
      replacement: `<div class="${p}-box"><div class="${p}-mhdr"><span class="${p}-mhdr-t">${escapeHtml(boxTitle)}</span>${
        cornerEmoji ? `<span class="${p}-mhdr-ic">${escapeHtml(cornerEmoji)}</span>` : ''
      }</div>$1</div>`,
    });

    for (const s of baseTagStickers) {
      const tName = tagNameOf(s);
      if ((s.origin||s.id) === 'date') {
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
      title: 'กล่องการ์ดสติ๊กเกอร์หลัก (v48)',
      replacement: `<div class="${p}-box"><div class="${p}-head"><span class="${p}-title">${escapeHtml(boxTitle)}</span>${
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

    baseCss = `${fontImport}.` + [
      `${p}-init{display:none !important;}`,
      `${p}-box{display:flex !important;flex-direction:column !important;width:100% !important;max-width:520px !important;margin:12px auto !important;padding:13px 14px !important;box-sizing:border-box !important;border-radius:${borderRadius}px !important;${resolveBoxBg(surface.bg)}${resolveBoxBorder(`1.8px solid ${accentColor}`)}${resolveBoxShadow(`0 10px 24px -12px ${accentColor}40`)}color:${surface.ink} !important;-webkit-text-fill-color:${surface.ink} !important;${bodyFontRule}${cardAnimRule}}`,
      `${p}-box br{display:none !important;}`,
      `${p}-box p{margin:0 !important;padding:0 !important;display:inline !important;}`,
      `${p}-ghost{font-size:1px !important;line-height:1px !important;color:transparent !important;-webkit-text-fill-color:transparent !important;user-select:none !important;}`,
      `${p}-head{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:8px !important;padding-bottom:8px !important;margin-bottom:9px !important;background:repeating-linear-gradient(90deg,${accentColor}66 0px 5px,transparent 5px 9px) bottom/100% 1.5px no-repeat !important;}`,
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

  // Append special Tag Decorators & Regex Rules
  const regexRules: GeneratedRegexRule[] = [];
  const meters109=new Map<string,ReturnType<typeof build109>>();
  for (const item of activeStickers.filter(s=>s.kind==='bar')) {
    if(item.meter109){
      const built=build109({...item.meter109,title:(item.emoji+' '+item.label).trim(),start:item.sampleValue},p,p+'_'+item.shortKey,p+'-'+item.shortKey,accentColor)
      meters109.set(item.id,built)
      specialCssLines.push(built.css)
      regexRules.push(...built.rules.map((r,i)=>({...r,id:item.id+'-meter109-'+i,purpose:built.prompt})))
      continue
    }
    regexRules.push({
      id: item.origin?item.id:'gauge-bar',
      name: `${p}-${item.shortKey}`,
      purpose: `แปลงโค้ดสั้น [${p}_${item.shortKey}:ชื่อ|ค่า] เป็นหลอดเกจเปอร์เซ็นต์ (ไม่กระทบแท็กอื่น)`,
      expression: `/\\[${p}_${item.shortKey}:([^\\[\\]<>&|\\r\\n]+)\\|(100|[1-9]?[0-9])\\]/g`,
      replacement: barReplacement.replace(escapeHtml(barSticker!.emoji)+' $1',()=>escapeHtml(item.emoji)+' $1'),
    });
  }

  for (const s of specialStickers) {
    const built = specialMap.get(s.id);
    if (!built) continue;
    const d=phones.get(s.id)
    if(d)regexRules.push(...d.rules.map((r,i)=>({...r,id:s.id+'-'+i,purpose:d.prompt.split('\n').find(line=>line.startsWith(d.base+r.name.split('-').at(-1)+' '))||r.name})))
    if (built.tagDecorator) tagDecorators.push(built.tagDecorator);
    if(d)for(const x of d.panels)tagDecorators.push({id:x.key,tagName:x.key,title:x.title,replacement:x.html});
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

  // Only phrasing content goes in summary. Keep nested drawers in the panel.
  const box = tagDecorators[0];
  if(!boxTitle&&!cornerEmoji){
    const header={card:'head',diary:'tape','ios-glass':'bar',ticket:'hdr',matrix:'mhdr'}[shell.id];
    const start=box.replacement.indexOf('<div class="'+p+'-'+header+'">');
    if(start>=0)box.replacement=box.replacement.slice(0,start)+box.replacement.slice(box.replacement.indexOf('</div>',start)+6);
  }else box.replacement=box.replacement.replace(/<span class="[^"]+"><\/span>/g,'');
  const hint = '<span class="'+p+'-hint">แตะเปิด/พับ ▾</span>';
  if (shell.id === 'ios-glass') {
    if (!fold) {
      box.replacement = box.replacement.replace(/<details [^>]+>\$1<\/details>/, () => '$1');
      baseCss += `\n.${p}-sum{cursor:default !important;}`;
    }
  } else if (fold) {
    const panel = shell.id === 'matrix' ? `<div class="${p}-fold-body">$1</div>` : '$1';
    box.replacement = box.replacement.replace('$1', () =>
      `<details class="${p}-det"><summary class="${p}-sum">${hint}</summary>${panel}</details>`);
    baseCss += `\n.${p}-det{width:100% !important;min-width:0 !important;}
.${p}-sum{display:flex !important;justify-content:center !important;padding:9px !important;font-size:12px !important;cursor:pointer !important;list-style:none !important;}
.${p}-sum::-webkit-details-marker{display:none !important;}
.${p}-fold-body{display:flex !important;flex-wrap:wrap !important;width:100% !important;}`;
  }
  if (isLightBox && bgPattern && !transparentBox && !cleanBgUrl) {
    if (shell.id === 'ticket') baseCss += `\n.${p}-hdr-l,.${p}-hdr-r{color:#fff !important;-webkit-text-fill-color:#fff !important;}`;
    baseCss += `\n.${p}-meta-t,.${p}-cell-r,.${p}-mhdr-t{color:#38294c !important;-webkit-text-fill-color:#38294c !important;}`;
  }
  baseCss += `\n.${p}-box{overflow-wrap:anywhere !important;}\n.${p}-box *{min-width:0 !important;max-width:100% !important;}`;
  const density = input.density ?? 'normal';
  const resize = (css:string) => density === 'normal' ? css : css.replace(
    /(?:font-size|padding(?:-\w+)?|gap):[\d. px]+(?= !important;)/g,
    rule => rule.replace(/([\d.]+)px/g, (part,n) => {
      const compact = density === 'compact';
      if (rule.startsWith('font-size')) return +n <= 10 ? part : Math.max(10,+n+(compact?-1:1))+'px';
      return Math.round(+n*(compact?0.6:1.3))+'px';
    })
  );
  // Alias the local face and URL without changing the linked font file.
  const sectionTags=new Map<string,GeneratedTagDecorator>();
  const studio=input.studio116
  if(studio)validate116(studio)
  const fx=studio&&!studio.paused?studio.fx:{}
  if(fx.box)specialCssLines.push(motion115('.'+p+'-box.'+p+'-box',p+'-outer115',fx.box))
  if(fx.open)specialCssLines.push(motion115('.'+p+'-box details[open] > :not(summary)',p+'-show115',fx.open,false,true))
  if(input.book108&&fx.album115)specialCssLines.push(motion115('.'+p+'-pair108 img',p+'-chibi115',fx.album115))
  if(studio?.paused)specialCssLines.push('.'+p+'-box.'+p+'-box,.'+p+'-box.'+p+'-box *{animation-play-state:paused !important;}')
  for(const [i,s] of activeStickers.entries()){
    const section=s.section?.trim();
    if(section&&!sectionTags.has(section)){
      const key='group'+(sectionTags.size+1);
      const d={id:key,tagName:p+'_'+key,title:section,replacement:'<details '+(s.expanded106?'open ':'')+'class="'+p+'-group"><summary>'+escapeHtml(safeText(section))+'</summary><div class="'+p+'-fields">$1</div></details>'};
      const finish=finishes['g:'+section]
      if(finish){
        const cls=p+'-fold'+i,sel='.'+cls+'.'+cls
        d.replacement=d.replacement.replace('class="','class="'+cls+' ')
        if(finish.hide)d.replacement=d.replacement.replace(/<summary>.*?<\/summary>/,'<summary>•••</summary>')
        specialCssLines.push(finish107(sel,finish))
      }
      sectionTags.set(section,d);tagDecorators.push(d);
    }
    const finish=finishes["s:"+s.id]
    if(!fx[s.id]&&!fx["detail:"+s.id]&&!finish&&!s.span106&&!s.line106&&!s.face&&!s.ink&&!s.clear&&!s.place&&!s.gapY&&!s.inset&&s.dance===undefined&&!free)continue;
    const cls=p+'-part'+i;
    const attach=(html:string)=>html.replace('class="','class="'+cls+' ');
    const dec=tagDecorators.find(d=>d.id===s.id);
    if(dec)dec.replacement=attach(dec.replacement);
    for(const r of regexRules.filter(r=>s.meter109?r.id.startsWith(s.id+'-meter109-'):r.id===(s.kind==='bar'&&!s.origin?'gauge-bar':s.id)))r.replacement=attach(r.replacement);
    const sp=specialMap.get(s.id);
    if(sp)sp.previewHtml=attach(sp.previewHtml);
    const color=s.ink?'color:'+s.ink+' !important;-webkit-text-fill-color:'+s.ink+' !important;':'';
    const font=s.face?'font-family:'+generateFontCss(s.face).headingFontFamily+';':'';
    const sel='.'+cls+'.'+cls+'.'+cls;
    if(color||font)specialCssLines.push(sel+','+sel+' *{'+color+font+'}');
    if(finish)specialCssLines.push(finish107(sel+'.'+cls,finish)+(finish.hide?hide107(sel,p):''))
    const place=s.place||0;
    const width=place===1?'100%':place===2?'46%':place?'fit-content':'';
    const margin=['','','','margin-right:auto !important;','margin-left:auto !important;margin-right:auto !important;','margin-left:auto !important;',''][place];
    const reset=s.clear||free?'background:transparent !important;box-shadow:none !important;border:none !important;backdrop-filter:none !important;':'';
    const size=s.span106?'width:'+s.span106+'% !important;flex:0 0 '+s.span106+'% !important;margin-left:0 !important;margin-right:0 !important;':width?'width:'+width+' !important;flex:0 1 '+(place===2?'46%':'auto')+' !important;':'';
    const offset=(s.gapY?'margin-top:'+s.gapY+'px !important;':'')+(s.inset?'padding-left:'+s.inset+'px !important;':'');
    let anim='';
    if(s.category==='jiggle'&&s.dance!==undefined&&!s.still){
      const name=p+'-dance'+i;
      specialCssLines.push(frames101(name,s.dance));
      anim='animation:'+name+' '+(s.dance===10?0.32:1.4)+'s ease-in-out infinite alternate !important;';
    }
    specialCssLines.push(sel+'{min-width:0 !important;max-width:100% !important;box-sizing:border-box !important;overflow-wrap:anywhere;'+reset+size+margin+offset+anim+'}');

  }
    // New effects follow the legacy motion rules.
  activeStickers.forEach((s,i)=>{
   const sel=('.'+p+'-part'+i).repeat(5)
   const target=s.meter109&&fx[s.id]?.id===6?sel+' .'+p+'-score109-body > span:nth-child(2) > span':sel
   if(fx[s.id])specialCssLines.push(motion115(target,p+'-item115x'+i,fx[s.id]))
   if(fx['detail:'+s.id])specialCssLines.push(motion115(sel,p+'-detail115x'+i,fx['detail:'+s.id],true))
  })
  if(sectionTags.size)specialCssLines.push('.'+p+'-group{flex:1 0 100%;width:100%;margin:4px 0;padding:6px;box-sizing:border-box;border:1px solid '+accentColor+'77;border-radius:12px}.'+p+'-group summary{cursor:pointer;font-weight:700}.'+p+'-fields{display:flex;flex-wrap:wrap;gap:6px;padding:6px 0}');
  const lineTag=p+'_line106';
  if(activeStickers.some(x=>x.line106||x.span106)){
    tagDecorators.push({id:'line106',tagName:lineTag,title:'แถวอิสระ',replacement:'<div class="'+p+'-line106">$1</div>'});
    specialCssLines.push('.'+p+'-line106{display:flex !important;flex-wrap:wrap !important;align-items:center;width:100% !important;box-sizing:border-box;min-width:0;gap:4px 0 !important;flex:0 0 100%;margin:3px 0;}');
  }
  const album=album108(input.book108,p)
  const anchor=activeStickers.find(s=>s.id===input.book108?.anchor)||activeStickers.find(s=>s.id==='mindinner'||s.kind==='thought')||activeStickers[0]
  const pairTag=p+'_pair108',node=fold&&shell.id==='ios-glass'&&summaryItems.includes(anchor)?'span':'div'
  const pairHtml='<'+node+' class="'+p+'-pair108">$1</'+node+'>'
  if(album.sample&&anchor){
    tagDecorators.push({id:'pair108',tagName:pairTag,title:'จิบิและข้อมูล',replacement:pairHtml})
    specialCssLines.push(album.css)
    if(anchor.span106){
      const width=anchor.span106+'%'
      const cls='.'+p+'-part'+activeStickers.indexOf(anchor)
      specialCssLines.push('.'+p+'-pair108{width:'+width+' !important;flex:0 0 '+width+' !important;}.'+p+'-pair108 > '+cls.repeat(3)+'{width:auto !important;flex:1 1 90px !important;}')
    }
    regexRules.unshift(...album.rules.map(r=>({...r,purpose:'จิบิตามอารมณ์ · '+r.name})))
  }
  function grouped(items:StickerPartConfig[],render:(s:StickerPartConfig)=>string,html=false){
    const wrap=(name:string,template:string,body:string)=>html?template.replace('$1',()=>body):'<'+name+'>\n'+body+'\n</'+name+'>';
    const sep=html?'':'\n';
    const paired=(s:StickerPartConfig)=>s===anchor&&album.sample?wrap(pairTag,pairHtml,(html?album.html:album.sample)+render(s)):render(s)
    const out:string[]=[];
    for(let i=0;i<items.length;){
      const section=items[i].section?.trim()||'',d=section&&sectionTags.get(section);
      const chunk:string[]=[];
      do{
        const first=items[i++],row=[paired(first)];
        while(first.line106&&i<items.length&&items[i].line106===first.line106&&(items[i].section?.trim()||'')===section)row.push(paired(items[i++]));
        chunk.push(first.line106||first.span106?wrap(lineTag,'<div class="'+p+'-line106">$1</div>',row.join(sep)):row[0]);
      }while(i<items.length&&(items[i].section?.trim()||'')===section);
      if(d)out.push(wrap(d.tagName,d.replacement,chunk.join(sep)));else out.push(...chunk);
    }
    return out;
  }
  if(form)specialCssLines.push(layout101(p,form,accentColor,borderRadius));
  if(look.theme!==undefined){
    const [,bg,accent,ink]=colors107[look.theme]
    const box='.'+p+'-box'
    const within=(names:string)=>names.split(' ').map(n=>box+' .'+p+'-'+n).join(',')
    specialCssLines.push(within('row stat thought mind pill mrow chip chip-hi')+'{background:'+accent+'12 !important;}'+within('val th-txt mind-txt mval pill row stat mrow brand loc chip chip-hi')+'{color:'+ink+' !important;-webkit-text-fill-color:'+ink+' !important;}'+within('lbl mlbl th-lbl title pct')+'{color:'+accent+' !important;-webkit-text-fill-color:'+accent+' !important;}')
    specialCssLines.push('.'+p+'-box.'+p+'-box{background:'+bg+' !important;color:'+ink+' !important;-webkit-text-fill-color:'+ink+' !important;}')
  }
  if(look.shape!==undefined)specialCssLines.push(frame107(p,look.shape,accentColor))
  const globalCss = [resize(baseCss), ...new Set(specialCssLines.map(resize)), motionKeyframes.trim()]
    .filter(Boolean)
    .join('\n')
    .replace(/NopScript(?=\.ttf)/gi, 'Nop%53cript')
    .replace(/TFNopScript/gi, 'TFNopFace')
    .trim();

  // Helper to get sample line for any sticker
  const sampleLineOf = (s: StickerPartConfig): string => {
    const sp = specialMap.get(s.id);
    if (sp) return sp.sampleLine;
    if(meters109.has(s.id))return meters109.get(s.id)!.sample
    if (s.kind === 'bar') return `[${p}_${s.shortKey}:${s.label}|${s.sampleValue}]`;
    return `<${tagNameOf(s)}>${s.sampleValue}</${tagNameOf(s)}>`;
  };

  let sampleLines: string[] = [];
  if (shell.id === 'ios-glass') {
    const sumItems = summaryItems;
    const panItems = panelItems;
    sampleLines = [
      `<${p}_sum>`,
      ...(sumItems.length ? grouped(sumItems,sampleLineOf) : ['✦']),
      `</${p}_sum>`,
      ...(panItems.length > 0 ? [`<${p}_panel>`, ...grouped(panItems,sampleLineOf), `</${p}_panel>`] : []),
    ];
  } else if (shell.id === 'ticket') {
    const tItems = activeStickers[0]?.section?.trim()?[]:topStickers.length > 0 ? topStickers : activeStickers.slice(0, 1);
    const sItems = activeStickers[0]?.section?.trim()?activeStickers:topStickers.length > 0 ? bottomStickers : activeStickers.slice(1);
    sampleLines = [
      `<${p}_top>`,
      ...(tItems.length?grouped(tItems,sampleLineOf):['✦']),
      `</${p}_top>`,
      ...(sItems.length > 0 ? [`<${p}_stub>`, ...grouped(sItems,sampleLineOf), `</${p}_stub>`] : []),
    ];
  } else {
    sampleLines = grouped(activeStickers,sampleLineOf);
  }

  const allDecoratorsCopyText = `1. แท็กตกแต่ง (${tagDecorators.length} แท็ก — โครงสร้างหลัก · ทรง ${shell.name})\n(ใช้กับ: ข้อความตัวละคร ทุกแท็ก)\n\n${tagDecorators
    .map((d) => ` * ${d.tagName}\n${d.replacement}`)
    .join('\n\n')}`;

  const promptRuleLines = activeStickers.map((s) => {
    const rule=s.label&&s.label!==s.defaultLabel&&['block','inline','thought'].includes(s.kind)
      ?'ระบุข้อมูลตามหัวข้อ '+s.label+' ให้ตรงกับฉากปัจจุบัน'
      :(s.origin||s.label!==s.defaultLabel?'หัวข้อ '+s.label+' · ':'')+s.promptRule;
    if(s.device111)return phones.get(s.id)!.prompt
    if(s.info110)return specialMap.get(s.id)!.regexRule!.purpose
    if(meters109.has(s.id))return meters109.get(s.id)!.prompt
    if (s.kind === 'bar') return `- [${p}_${s.shortKey}:${s.label}|ตัวเลข] : ${rule}`;
    if (s.kind === 'special_regex') {
      return `- [${p}_${s.shortKey}:${s.regexHint || 'ค่า'}] : ${rule}`;
    }
    return `- <${tagNameOf(s)}>...</${tagNameOf(s)}> : ${rule}`;
  });

  if(activeStickers.some(x=>x.line106||x.span106))promptRuleLines.push('- คงแถว <'+lineTag+'> และปิดแต่ละแถวตามตัวอย่าง ห้ามรวมแถวข้ามหมวด');
  for(const d of sectionTags.values())promptRuleLines.push('- คงหมวด <'+d.tagName+'> ของ '+d.title+' ตามตัวอย่าง');
  if(activeStickers.some(s=>s.info110))promptRuleLines.push(continuity110)
  if(album.sample)promptRuleLines.push(album.prompt,'- คงแท็ก '+pairTag+' รอบจิบิและข้อมูลตามตัวอย่าง')
  if(studio){
    promptRuleLines.push(lengths116[studio.length]+' · '+style116[studio.length])
    for(const s of activeStickers){
      const rule=studio.rules[s.id]
      if(rule)promptRuleLines.push('- '+tagNameOf(s)+' · '+s.label+' · '+instruction116(rule))
    }
  }
  const rawSampleBlock = `<${boxTagName}>\n${sampleLines.join('\n')}\n</${boxTagName}>`;

  let systemPrompt = `${shell.name.toUpperCase()} · ${p.toUpperCase()}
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

  let testText = `${rawSampleBlock}\n\n“ยืนนิ่งทำไมตรงนั้นล่ะครับ... เข้ามาใกล้ๆ สิ เดี๋ยวเปียกฝนหมดนะ”`;

  if(studio?.footer){
    systemPrompt=systemPrompt.replace(/1\. ลำดับการตอบกลับ[\s\S]*?2\. วิธีเขียนข้อมูล/,()=> '1. ลำดับการตอบกลับ\nเขียนเนื้อเรื่องก่อน จากนั้นเว้นบรรทัดแล้วส่งกล่อง <'+boxTagName+'>...</'+boxTagName+'> หนึ่งชุด หากมีสมุดสรุปให้วางสมุดหลังกล่อง\n\n2. วิธีเขียนข้อมูล')
    testText='“คืนนี้จะไปต่อกันไหม”\n\n'+rawSampleBlock
  }
  // Live Preview rendering using exact same Tag Decorators + Regex expansion!
  const renderStickerContent = (s: StickerPartConfig): string => {
    const sp = specialMap.get(s.id);
    if (sp) return sp.previewHtml;
    if(meters109.has(s.id)){
      let text=meters109.get(s.id)!.sample
      for(const r of regexRules.filter(x=>x.id.startsWith(s.id+"-meter109-")))text=text.replace(new RegExp(r.expression.slice(1,-2)),r.replacement)
      return text
    }
    if (s.kind === 'bar' && barReplacement) {
      const pct = Math.min(100, Math.max(0, Number(s.sampleValue || 0)));
      return regexRules.find(r=>r.name===p+"-"+s.shortKey)!.replacement
        .replace('$1', escapeHtml(s.label))
        .split('$2')
        .join(String(pct));
    }
    const dec = tagDecorators.find((d) => d.id === s.id);
    if (!dec) return '';
    return dec.replacement.replace('$1', escapeHtml(s.sampleValue));
  };

  // Used only inside previewSrcDoc, never in copied replacements.
  const renderStickerHtml = (s: StickerPartConfig) =>
    renderStickerContent(s).replace(/^([\s]*<[a-z]+)\b/i, (_, start) => start + ' data-ju-part="' + escapeHtml(s.id) + '"');
  let innerBoxHtml = '';
  if (shell.id === 'ios-glass') {
    const sumItems = summaryItems;
    const panItems = panelItems;
    const sumDec = tagDecorators.find((d) => d.id === 'sum');
    const panDec = tagDecorators.find((d) => d.id === 'panel');
    const sumHtml = sumDec ? sumDec.replacement.replace('$1', grouped(sumItems,renderStickerHtml,true).join('') || '✦') : '';
    const panHtml =
      panDec && panItems.length > 0
        ? panDec.replacement.replace('$1', grouped(panItems,renderStickerHtml,true).join(''))
        : '';
    innerBoxHtml = `${sumHtml}${panHtml}`;
  } else if (shell.id === 'ticket') {
    const topItems = activeStickers[0]?.section?.trim()?[]:topStickers.length > 0 ? topStickers : activeStickers.slice(0, 1);
    const stubItems = activeStickers[0]?.section?.trim()?activeStickers:topStickers.length > 0 ? bottomStickers : activeStickers.slice(1);
    const topDec = tagDecorators.find((d) => d.id === 'top');
    const stubDec = tagDecorators.find((d) => d.id === 'stub');
    const topHtml = topDec ? topDec.replacement.replace('$1', grouped(topItems,renderStickerHtml,true).join('')||'✦') : '';
    const stubHtml =
      stubDec && stubItems.length > 0
        ? stubDec.replacement.replace('$1', grouped(stubItems,renderStickerHtml,true).join(''))
        : '';
    innerBoxHtml = `${topHtml}${stubHtml}`;
  } else {
    innerBoxHtml = grouped(activeStickers,renderStickerHtml,true).join('');
  }

  const boxDec = tagDecorators[0];
  let renderedBoxHtml = boxDec.replacement.replace('$1', innerBoxHtml);
  if (fold) {
    renderedBoxHtml = renderedBoxHtml.replace('<details class="', '<details open class="');
  }

  const singleBodyHtml = activeStickers
    .map(renderStickerContent)
    .join('')
    .replace('<details class="', '<details open class="');

  const lightRoom = input.room ? input.room === 'light' : isLightBox;
  const backdrop = input.room === 'wallpaper'
    ? 'radial-gradient(ellipse at 15% 16%,#ffc7d9,transparent 40%),radial-gradient(ellipse at 85% 72%,#80bddf,transparent 50%),linear-gradient(145deg,#473873,#18182e)'
    : lightRoom ? '#fff8f4' : '#161525';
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
  body { margin: 0; padding: 14px 12px; background: ${backdrop}; min-height: 100vh; box-sizing: border-box; font-family: 'IBM Plex Sans Thai', system-ui, sans-serif; }
</style>
</head>
<body>
  ${renderedBoxHtml}
  <div style="margin-top:12px;padding:10px 12px;border-radius:14px;background:${lightRoom ? '#f2e7fa' : '#312849'};color:${lightRoom ? '#4a2160' : '#d8c8eb'};font-size:12.5px;line-height:1.55;">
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
