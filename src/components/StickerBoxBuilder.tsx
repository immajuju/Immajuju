import {createPortal} from 'react-dom'
import {Clock153,samples153} from './Clock153'
import '../styles/atelier124.css';
import {Link119} from './Link119'
import {Studio118,Starter118} from './Studio118'
import {blank116} from '../utils/rules116'
import {radius101,forms,layouts,borders101,moves101,positions} from '../data/status101'
import {MeterEditor109,Presets109} from './Gauge109'
import {validate109,integer109,defaults109,type Gauge109} from '../utils/gauge109'
import {rule as gaugeBase} from '../utils/profile79'
import {Phone111} from './Phone111'
import {validate111,device111} from '../utils/device111'
import {Search110} from './Search110'
import {check110,entry110,inventory110,type Entry110} from '../utils/search110'
import {Album108} from './Album108'
import {album108,blank108,type Book} from '../utils/album108'
import {Look107} from './Look107'
import type {Look} from '../utils/look107'
import {themes as colors107} from '../utils/design88'
import {Layout106} from './Layout106'
import {Grip,ImageNotice} from './StatusTools101'
import {BoxDesk} from './BoxDesk';
import {generateFontCss} from '../data/fonts';
import {HslControls} from './HslControls';
import {PearlIcon} from './Conservatory';
import {EditDesk,StickerFrame} from './EditDesk';
import { DNA, DesignShelf } from './DesignShelf';
import { imageLink, type DesignKit } from '../utils/designKit';
import { STICKER_LOOKS } from '../data/stickerLooks';
import { encodeRecipe, decodeRecipe } from '../utils/stickerRecipes';
import React, { useEffect, useMemo, useState } from 'react';
import { getFontPairPreset } from '../utils/fontPairings';
import {
  FONTS,
  FONT_CATEGORIES,
  filterFonts,
  getFontById,
  type FontCategory,
  type FontLang,
} from '../data/fonts';
import {
  buildRubiiStylePackV1,
  downloadRubiiStylePackJson,
  sanitizeJsonFilename,
} from '../utils/rubiiStylePack';
import {
  VERIFIED_BOX_SHELLS,
  getVerifiedBoxShell,
  type VerifiedBoxShellId,
} from '../data/stickerBoxShells';
import {
  INITIAL_VERIFIED_STICKERS,
  STICKER_CATEGORIES,
  type StickerPartCategory,
  type StickerPartConfig,
  type StickerPartId,
} from '../data/stickerPartsCatalog';
import {
  BG_PATTERN_CATEGORIES,
  BG_PATTERN_THEMES,
  getBgPatternById,
  type BgPatternCategory,
} from '../data/bgPatternThemes';
import {
  SYMBOL_CATEGORIES,
  SYMBOL_KAOMOJI_CATALOG,
  type SymbolCategoryId,
} from '../data/symbolKaomojiCatalog';
import {
  generateVerifiedShellBundle,
  type BorderKind,
  type MotionKind,
  type SurfaceThemeConfig,
} from '../utils/stickerShellGenerator';

type InstallMethod = 'none' | 'manual' | 'json';

const SURFACE_THEMES: SurfaceThemeConfig[] = [
  {
    id: 'dark-glass',
    code: 'dg',
    label: '🌙 ดาร์กกลาส',
    bg: 'linear-gradient(155deg, rgba(24,16,36,0.96), rgba(38,22,56,0.95))',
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
  { id: 'dotted', code: 't', label: 'เส้นประ' },
  { id: 'double', code: 'b', label: 'กรอบคู่หรู' },
  { id: 'glow', code: 'g', label: 'เรืองแสงนีออน' },...borders101,
];

const MOTION_OPTIONS: Array<{ id: MotionKind; label: string }> = [
  { id: 'none', label: '🚫 ปิดการขยับกล่อง' },
  { id: 'float', label: '🫧 ลอยเบาๆ' },
  { id: 'jelly', label: '🍡 เด้งดึ๋ง' },
  { id: 'pulse', label: '💓 ชีพจร' },
  { id: 'flicker', label: '⚡ กระพริบเบาๆ' },...moves101,
];

export interface StickerBoxBuilderProps {
  vault?:import('../lib/vault').Vault;
  go?:(path:string)=>void;
  uid?:string|null;
  onVault:(pack:ReturnType<typeof buildRubiiStylePackV1>)=>void;
  openVault:()=>void;
  onBackHome: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'info' | 'err') => void;
}

export const StickerBoxBuilder: React.FC<StickerBoxBuilderProps> = ({
  vault,go,uid,onBackHome,onVault,openVault,
  onNotify,
}) => {
  const [shellId, setShellId] = useState<VerifiedBoxShellId>('diary');
  const [shellPickerOpen, setShellPickerOpen] = useState<boolean>(false);
  const [symbolBoxOpen, setSymbolBoxOpen] = useState<boolean>(false);
  const [symbolCat, setSymbolCat] = useState<'all' | SymbolCategoryId>('coquette');
  const [symbolSearch, setSymbolSearch] = useState<string>('');
  const [symbolLimit, setSymbolLimit] = useState<number>(24);
  const [comboMode, setComboMode] = useState<boolean>(false);
  const [comboBuffer, setComboBuffer] = useState<string>('');
  const [addStickerOpen, setAddStickerOpen] = useState<boolean>(false);
  const [catalogPreviewId, setCatalogPreviewId] = useState<StickerPartId | null>(null);
  const [expandedStickerId, setExpandedStickerId] = useState<StickerPartId | null>(null);
  const [movedId,setMovedId]=useState<StickerPartId|null>(null);
  const [real,showReal]=useState(false)
  const [tool,setTool]=useState(0);
  const [styleTab,setStyleTab]=useState(0);
  const appearanceOpen=tool===3 && styleTab===2;
  const [installMethod, setInstallMethod] = useState<InstallMethod>('none');

  const [boxTitle, setBoxTitle] = useState<string>('คชา · คืนฝนตก');
  const [cornerEmoji, setCornerEmoji] = useState<string>('✿');
  const [stickers, setStickers] = useState<StickerPartConfig[]>(()=>INITIAL_VERIFIED_STICKERS.map(st=>({...st,enabled:!!samples153[st.id],sampleValue:samples153[st.id]??st.sampleValue,label:st.id==='moodBar'?'ความสัมพันธ์':st.label})));
  const [stickerCategory, setStickerCategory] = useState<'all' | StickerPartCategory>('all');
  const [surfaceId, setSurfaceId] = useState<SurfaceThemeConfig['id']>('pastel-cream');
  const [accentColor, setAccentColor] = useState<string>('#aa305a');
  const [secondaryColor, setSecondaryColor] = useState<string>('#973e80');
  const [borderKind, setBorderKind] = useState<BorderKind>('solid');
  const [borderWidth, setBorderWidth] = useState<number>(1.5);
  const [borderColor, setBorderColor] = useState<string>('#eb87ad');
  const [glowSize, setGlowSize] = useState<number>(0);
  const [glowColor, setGlowColor] = useState<string>('#eb87ad');
  const [transparentBox, setTransparentBox] = useState<boolean>(false);
  const [bgPatternId, setBgPatternId] = useState<string>('coq-strawberry-milk');
  const [patternPickerOpen, setPatternPickerOpen] = useState<boolean>(false);
  const [patternQuery,findPattern]=useState("")
  const [patternCat, setPatternCat] = useState<'all' | BgPatternCategory>('all');
  const [patternLimit, setPatternLimit] = useState<number>(18);
  const [bgImageUrl, setBgImageUrl] = useState<string>('');
  const [bgOverlayOpacity, setBgOverlayOpacity] = useState<number>(45);
  const [borderRadius, setBorderRadius] = useState<number>(16);
  const [motionKind, setMotionKind] = useState<MotionKind>('none');
  const [motionSpeed, setMotionSpeed] = useState<number>(2.0);
  const [fontPairId, setFontPairId] = useState<string>('sweet-coquette');
  const [headingFontId, setHeadingFontId] = useState<string>('mali');
  const [bodyFontId, setBodyFontId] = useState<string>('mali');
  const [splitFontMode, setSplitFontMode] = useState<boolean>(false);
  const [fontTarget, setFontTarget] = useState<'heading' | 'body'>('heading');
  const [fontLangFilter, setFontLangFilter] = useState<'all' | FontLang>('all');
  const [fontCatFilter, setFontCatFilter] = useState<'all' | FontCategory>('all');
  const [fontSearch, setFontSearch] = useState<string>('');
  const [fontLimit, setFontLimit] = useState<number>(24);
  const [enableFooterGuardRegex, setEnableFooterGuardRegex] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [packNameCustom, setPackNameCustom] = useState<string>('');
  const [packIntroCustom, setPackIntroCustom] = useState<string>('');
  const [packAuthor, setPackAuthor] = useState<string>('immajuju');

  const [density,setDensity] = useState<'compact'|'normal'|'airy'>('normal');
  const [collapsible,setCollapsible] = useState(false);
  const [room,setRoom] = useState<'dark'|'light'|'wallpaper'>('light');
  const [recipeName,setRecipeName] = useState('');
  const [recipeCode,setRecipeCode] = useState('');
  const [saved,setSaved] = useState<{name:string;code:string}[]>([]);
  const storageKey = 'immajuju.sticker.v60';
  useEffect(()=>{
    try {
      const rows = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if(Array.isArray(rows)) setSaved(rows.filter(x=>typeof x?.code==='string' && typeof x.name==='string'));
    } catch { onNotify('อ่านสูตรในเครื่องไม่ได้ ลองใช้รหัสสูตรแทนนะ','err'); }
  },[]);
  const [form101,setForm]=useState(0), [showTitle,titleOn]=useState(true), [showCorner,cornerOn]=useState(true)
  const [family,showFamily]=useState(-1)
  const [look107,setLook107]=useState<Look>({})
  const [book108,setBook108]=useState<Book>(blank108)
  const [studio116,setStudio116]=useState(blank116)
  const recipe = {studio116,book108,look107,form101,showTitle,showCorner,shellId, boxTitle, cornerEmoji, stickers, surfaceId, accentColor, secondaryColor, borderKind, borderWidth, borderColor, glowSize, glowColor, transparentBox, bgPatternId, bgImageUrl, bgOverlayOpacity, borderRadius, motionKind, motionSpeed, fontPairId, headingFontId, bodyFontId, splitFontMode, enableFooterGuardRegex, packNameCustom, packIntroCustom, packAuthor, density, collapsible, room};

  const [before,pin]=useState(''),[compare,toggle]=useState(false);
  let snapshot='';
  try{const code=encodeRecipe(recipe);decodeRecipe(code,recipe);snapshot=code}catch{}
  function restore(code:string) {
    try {
      const r = decodeRecipe(code.trim(),recipe);
      toggle(false);setStudio116(r.studio116);setBook108(r.book108);setLook107(r.look107);setShellId(r.shellId);setForm(r.form101);titleOn(r.showTitle);cornerOn(r.showCorner);
      setBoxTitle(r.boxTitle);
      setCornerEmoji(r.cornerEmoji);
      setStickers(r.stickers);
      setSurfaceId(r.surfaceId);
      setAccentColor(r.accentColor);
      setSecondaryColor(r.secondaryColor);
      setBorderKind(r.borderKind);
      setBorderWidth(r.borderWidth);
      setBorderColor(r.borderColor);
      setGlowSize(r.glowSize);
      setGlowColor(r.glowColor);
      setTransparentBox(r.transparentBox);
      setBgPatternId(r.bgPatternId);
      setBgImageUrl(r.bgImageUrl);
      setBgOverlayOpacity(r.bgOverlayOpacity);
      setBorderRadius(r.borderRadius);
      setMotionKind(r.motionKind);
      setMotionSpeed(r.motionSpeed);
      setFontPairId(r.fontPairId);
      setHeadingFontId(r.headingFontId);
      setBodyFontId(r.bodyFontId);
      setSplitFontMode(r.splitFontMode);
      setEnableFooterGuardRegex(r.enableFooterGuardRegex);
      setPackNameCustom(r.packNameCustom);
      setPackIntroCustom(r.packIntroCustom);
      setPackAuthor(r.packAuthor);
      setDensity(r.density);
      setCollapsible(r.collapsible);
      setRoom(r.room);
      setExpandedStickerId(null);
      setCatalogPreviewId(null);setMovedId(null);
      setRecipeCode('');
      onNotify('เปิดสูตรแล้ว แต่งต่อได้เลย','ok');
    } catch { onNotify('รหัสสูตรไม่ถูกต้อง ลองคัดลอกใหม่ให้ครบนะ','err'); }
  }
  function persist(next:typeof saved) {
    try {
      localStorage.setItem(storageKey,JSON.stringify(next));
      setSaved(next);
      setRecipeName('');
      onNotify('อัปเดตสูตรในเครื่องแล้ว','ok');
    } catch { onNotify('บันทึกไม่ได้ ลองตรวจพื้นที่ว่างหรือคัดลอกรหัสสูตร','err'); }
  }
  function useRecipe(action:'save'|'copy') {
    try {
      const code = encodeRecipe(recipe);
      decodeRecipe(code,recipe);
      if(action==='save') persist([{name:recipeName.trim() || boxTitle || shellId,code},...saved]);
      else { setRecipeCode(code); void copyText('recipe',code,'รหัสสูตร'); }
    } catch { onNotify('ตรวจลิงก์รูปและความยาวข้อความก่อนบันทึกสูตร','err'); }
  }
  function applyLook([,id,a,b,c,h,font]:typeof STICKER_LOOKS[number]) {
    setLook107(v=>({...v,theme:undefined}));if(form101===1)setForm(0);setTransparentBox(false); setBgImageUrl(''); setBgPatternId(id);
    setAccentColor(a); setSecondaryColor(b); setBorderColor(c); setGlowColor(c);
    setBorderWidth(1.5); setBorderKind('solid'); setGlowSize(0);
    setSurfaceId(getBgPatternById(id)?.tone==='light'?'pastel-cream':'dark-glass');
    setHeadingFontId(h); setBodyFontId(font); setSplitFontMode(h!==font);

  }
  function shuffleLook() {
    const shells=VERIFIED_BOX_SHELLS.filter(x=>x.id!==shellId);
    const looks=STICKER_LOOKS.filter(x=>x[1]!==bgPatternId);
    const next = shells[Math.floor(Math.random()*shells.length)];
    setLook107(v=>({items:v.items}));setShellId(next.id);setForm(0);
    if (boxTitle === shell.defaultTitle) setBoxTitle(next.defaultTitle);
    if (cornerEmoji === shell.defaultCorner) setCornerEmoji(next.defaultCorner);
    applyLook(looks[Math.floor(Math.random()*looks.length)]);
  }

  const sharedKit:DesignKit={
    palette:[accentColor,secondaryColor,borderColor],heading:headingFontId,body:splitFontMode?bodyFontId:headingFontId,
    artwork:bgImageUrl,seconds:motionSpeed,motion:moves101.some(x=>x.id===motionKind)?'original':motionKind as DesignKit["motion"],glow:glowSize,radius:borderRadius,opacity:100
  };
  function useSharedKit(k:Partial<DesignKit>){
    const [a,b,c]=k.palette||[];
    if(a){setAccentColor(a);setGlowColor(a);setBorderColor(c||a)}
    if(b)setSecondaryColor(b);
    if(k.heading||k.body){
      setHeadingFontId(k.heading||k.body);setBodyFontId(k.body||k.heading);
      setSplitFontMode(!!(k.body&&k.heading&&k.heading!==k.body));
    }
    if(k.motion&&k.motion!=='original')setMotionKind(k.motion);
    if(k.seconds)setMotionSpeed(k.seconds);
    if(k.radius!=null)setBorderRadius(k.radius);
    if(k.glow!=null)setGlowSize(k.glow);
    if(k.artwork){setLook107(v=>({...v,theme:undefined}));if(form101===1)setForm(0);setBgImageUrl(k.artwork);setTransparentBox(false);setBgPatternId('')}
    onNotify('ใช้ธีมกับตู้สติ๊กเกอร์แล้ว','ok');
  }

  const activeStickers = useMemo(() => stickers.filter((s) => s.enabled), [stickers]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, { total: number; active: number }> = {
      all: { total: stickers.length, active: activeStickers.length },
    };
    for (const s of stickers) {
      if (!counts[s.category]) counts[s.category] = { total: 0, active: 0 };
      counts[s.category].total += 1;
      if (s.enabled) counts[s.category].active += 1;
    }
    return counts;
  }, [stickers, activeStickers.length]);

  const [query101,search101]=useState("")
  const catalogStickers = useMemo(() => {
    const ordered = new Map(stickers.map(s=>[s.id,s]));
    return INITIAL_VERIFIED_STICKERS.flatMap(s=>ordered.get(s.id) ?? []).filter((s) => stickerCategory === 'all' || s.category === stickerCategory).filter(s=>
      [s.label,s.defaultLabel,s.emoji,s.sampleValue].join(' ').toLowerCase().includes(query101.trim().toLowerCase()));
  }, [stickers, stickerCategory,query101]);

  const filteredSymbols = useMemo(() => {
    const q = symbolSearch.trim().toLowerCase();
    return SYMBOL_KAOMOJI_CATALOG.filter((item) => {
      if (symbolCat !== 'all' && item.category !== symbolCat) return false;
      if (!q) return true;
      return item.text.toLowerCase().includes(q) || item.tags.toLowerCase().includes(q);
    });
  }, [symbolCat, symbolSearch]);

  const activeBgPattern = useMemo(() => getBgPatternById(bgPatternId), [bgPatternId]);
  const filteredBgPatterns = useMemo(
    () =>
      (patternCat === 'all'
        ? BG_PATTERN_THEMES
        : BG_PATTERN_THEMES.filter((pat) => pat.category === patternCat)).filter(p=>p.name.toLowerCase().includes(patternQuery.trim().toLowerCase())),
    [patternCat,patternQuery]
  );

  const handleSymbolTap = (text: string) => {
    if (comboMode) {
      setComboBuffer((prev) => (prev ? `${prev} ${text}` : text));
      return;
    }
    void copyText(`sym-${text}`, text, `"${text}"`);
  };

  const shell = useMemo(() => {
    const base=getVerifiedBoxShell(shellId),f=forms[form101-1]
    return f?{...base,icon:f.icon,name:f.name,vibe:form101===1?'เลือกชิ้นแล้วปรับแถว ระยะ และตำแหน่งได้เลย':'ปรับสีและรัศมีมุมได้',verifiedLabel:'ใหม่ · V101'}:base
  }, [shellId,form101]);
  const surface = useMemo(
    () => SURFACE_THEMES.find((t) => t.id === surfaceId) || SURFACE_THEMES[0],
    [surfaceId]
  );
  const borderObj = useMemo(
    () => BORDER_OPTIONS.find((b) => b.id === borderKind) || BORDER_OPTIONS[0],
    [borderKind]
  );
  const fontPair = useMemo(() => getFontPairPreset(fontPairId), [fontPairId]);
  const headingFontObj = useMemo(() => getFontById(headingFontId) || FONTS[0], [headingFontId]);
  const bodyFontObj = useMemo(
    () => getFontById(splitFontMode ? bodyFontId : headingFontId) || headingFontObj,
    [splitFontMode, bodyFontId, headingFontId, headingFontObj]
  );
  const filteredFonts = useMemo(
    () => filterFonts({ lang: fontLangFilter, category: fontCatFilter, search: fontSearch }),
    [fontLangFilter, fontCatFilter, fontSearch]
  );
  const visibleFonts = useMemo(
    () => filteredFonts.slice(0, fontLimit),
    [filteredFonts, fontLimit]
  );

  // Dynamically load visible fonts into document <head> so each font row renders in its own real typeface
  useEffect(() => {
    if (!appearanceOpen || typeof document === 'undefined') return;

    const googleParams: string[] = [];
    const jsdelivrUrls = new Set<string>();
    const fontFaceRules: string[] = [];

    for (const f of visibleFonts) {
      if (f.source === 'google' && f.googleParam) {
        googleParams.push(`family=${f.googleParam}`);
      } else if (f.source === 'jsdelivr-css' && f.cssUrl) {
        jsdelivrUrls.add(f.cssUrl);
      } else if (f.source === 'font-face' && f.fontFaces?.length) {
        for (const v of f.fontFaces) {
          const w = v.weight ? ` font-weight: ${v.weight};` : '';
          const st = v.style ? ` font-style: ${v.style};` : '';
          fontFaceRules.push(
            `@font-face { font-family: '${f.family}'; src: url('${v.url}') format('${v.format}');${w}${st} font-display: swap; }`
          );
        }
      }
    }

    // 1. Batched Google Fonts <link>
    const linkId = 'ju-sb-font-preview-google';
    let linkEl = document.getElementById(linkId) as HTMLLinkElement | null;
    if (googleParams.length > 0) {
      const href = `https://fonts.googleapis.com/css2?${googleParams.join('&')}&display=swap`;
      if (!linkEl) {
        linkEl = document.createElement('link');
        linkEl.id = linkId;
        linkEl.rel = 'stylesheet';
        document.head.appendChild(linkEl);
      }
      if (linkEl.href !== href) linkEl.href = href;
    }

    // 2. jsDelivr @import + @font-face <style> (always @import first!)
    const styleId = 'ju-sb-font-preview-custom';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    const cssParts = [
      ...Array.from(jsdelivrUrls).map((u) => `@import url('${u}');`),
      ...fontFaceRules,
    ];
    if (cssParts.length > 0) {
      const nextCss = cssParts.join('\n');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }
      if (styleEl.textContent !== nextCss) styleEl.textContent = nextCss;
    }
  }, [appearanceOpen, visibleFonts]);

  const pickFont = (id: string) => {
    if (!splitFontMode) {
      setHeadingFontId(id);
      setBodyFontId(id);
    } else if (fontTarget === 'heading') {
      setHeadingFontId(id);
    } else {
      setBodyFontId(id);
    }
  };

  const stylePrefix =
    shell.id === 'card'
      ? `${surface.code}${borderObj.code}`
      : `${shell.code}${borderObj.code}`;

  const selectBoxShell = (nextId: VerifiedBoxShellId,form=0) => {
    setLook107(v=>({items:v.items}));setForm(form);titleOn(form!==1);cornerOn(form!==1);
    if(form){setBorderRadius(16);setBgImageUrl('');setBgPatternId('');setTransparentBox(false);setBorderWidth(1.5);setGlowSize(0)}
    const meta = getVerifiedBoxShell(nextId);
    setShellId(nextId);
    setCollapsible(meta.hasCollapsible);
    setBoxTitle(meta.defaultTitle);
    setCornerEmoji(forms[form-1]?.icon||meta.defaultCorner);
    setAccentColor(meta.defaultAccent);
    setSecondaryColor(meta.defaultSecondary);
    setBorderColor(meta.defaultAccent);
    setGlowColor(meta.defaultAccent);
    setFontPairId(meta.defaultFontPairId);
    const shellDefaultFonts: Record<VerifiedBoxShellId, { h: string; b: string; split: boolean }> = {
      diary: { h: 'mali', b: 'mali', split: false },
      'ios-glass': { h: 'anuphan', b: 'anuphan', split: false },
      ticket: { h: 'cinzel', b: 'ibm-plex-sans-thai', split: true },
      matrix: { h: 'chakra-petch', b: 'chakra-petch', split: false },
      card: { h: 'playpen-sans-thai', b: 'playpen-sans-thai', split: false },
    };
    const df = shellDefaultFonts[nextId];
    if (df) {
      setHeadingFontId(df.h);
      setBodyFontId(df.b);
      setSplitFontMode(df.split);
    }
    setSurfaceId(form===1&&room==='light'?'pastel-cream':meta.defaultSurfaceId);
    setPackNameCustom('');
    setPackIntroCustom('');
    setShellPickerOpen(false);
    onNotify(`${meta.icon} เปลี่ยนเป็นทรง "${meta.name}" แล้ว!`, 'ok');
  };

  function patchItem(st:StickerPartConfig,change:Partial<StickerPartConfig>){
   if(change.hidden&&!st.hidden&&activeStickers.filter(x=>!x.hidden).length<=1)return onNotify('เหลือชิ้นที่แสดงไว้อย่างน้อย 1 ชิ้น','err');
   setStickers(prev=>prev.map(s=>s.id===st.id?{...s,...change}:s));
  }
  function cloneItem(st:StickerPartConfig){
   const origin=st.origin||st.id,base=INITIAL_VERIFIED_STICKERS.find(x=>x.id===origin)!;
   let n=1;while(stickers.some(x=>x.id===origin+'_copy'+n))n++;
   const id=(origin+'_copy'+n) as StickerPartId;
   const copy={...st,origin,id,shortKey:base.shortKey+'c'+n,hidden:false,label:st.label+' '+(n+1)};
   const i=stickers.indexOf(st)+1;
   setStudio116(v=>{
    const fx={...v.fx},rules={...v.rules}
    for(const prefix of ['','detail:'])if(fx[prefix+st.id])fx[prefix+id]=fx[prefix+st.id]
    if(rules[st.id])rules[id]=rules[st.id]
    return {...v,fx,rules}
   })
   setStickers([...stickers.slice(0,i),copy,...stickers.slice(i)]);setExpandedStickerId(id);setMovedId(id)
  }
  const toggleSticker = (id: StickerPartId) => {
    const item=stickers.find(x=>x.id===id);
    if(item?.enabled&&!item.hidden&&activeStickers.filter(x=>!x.hidden).length<=1)return onNotify('ต้องเหลืออย่างน้อย 1 ชิ้นที่แสดง','err');
    if(item?.origin&&item.enabled){
      setStudio116(v=>{
       const fx={...v.fx},rules={...v.rules}
       delete fx[id];delete fx['detail:'+id];delete rules[id]
       return {...v,fx,rules}
      })
      setStickers(stickers.filter(x=>x.id!==id));setExpandedStickerId(null);return}
    setMovedId(null);
    setStickers((prev) => {
      const enabledCount = prev.filter((s) => s.enabled).length;
      return prev.map((s) => {
        if (s.id !== id) return s;
        if (s.enabled && enabledCount <= 1) {
          onNotify('ต้องเปิดไว้อย่างน้อย 1 สติ๊กเกอร์นะครับ 🎀', 'err');
          return s;
        }
        if (s.enabled && expandedStickerId === id) {
          setExpandedStickerId(null);
        }
        if (!s.enabled) {
          setCatalogPreviewId(id);
        }
        return { ...s, enabled: !s.enabled };
      });
    });
  };

  const resetDefaultStickers = () => {
    setMovedId(null);
    setStudio116(blank116());setStickers(INITIAL_VERIFIED_STICKERS);
    setStickerCategory('all');
    setExpandedStickerId(null);
    onNotify('🔄 รีเซ็ตกลับเป็น 5 สติ๊กเกอร์พื้นฐานแล้ว', 'info');
  };

  const updateStickerField = (
    id: StickerPartId,
    field: 'label' | 'emoji' | 'sampleValue',
    val: string
  ) => {
    setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: val } : s)));
  };

  const sortButtons=(st:StickerPartConfig,idx:number)=>(
    <div className="ju-sort" role="group" aria-label={'ลำดับ '+st.label}>
      {([-1,1] as const).map(dir=><button type="button" key={dir}
        aria-label={(dir<0?'เลื่อนขึ้น ':'เลื่อนลง ')+st.label}
        disabled={dir<0?idx===0:idx===activeStickers.length-1}
        onClick={e=>{
          const row=e.currentTarget.closest('.ju-sb-active-row');
          setMovedId(st.id);
          moveSticker(st.id,dir);
          if(row)requestAnimationFrame(()=>row.scrollIntoView({block:'nearest'}));
        }}>{dir<0?'↑':'↓'}</button>)}
    </div>
  );

  const moveSticker = (id: StickerPartId, dir: -1 | 1) => {
    setStickers((prev) => {
      const activeIds = prev.filter((s) => s.enabled).map((s) => s.id);
      const activePos = activeIds.indexOf(id);
      const targetActivePos = activePos + dir;
      if (activePos < 0 || targetActivePos < 0 || targetActivePos >= activeIds.length) {
        return prev;
      }
      const swapId = activeIds[targetActivePos];
      const idxA = prev.findIndex((s) => s.id === id);
      const idxB = prev.findIndex((s) => s.id === swapId);
      if (idxA < 0 || idxB < 0) return prev;
      const copy = [...prev];
      const temp = copy[idxA];
      copy[idxA] = copy[idxB];
      copy[idxB] = temp;
      return copy;
    });
  };

  const fontCount=generateFontCss(headingFontId,splitFontMode?bodyFontId:headingFontId,activeStickers.filter(s=>!s.hidden).flatMap(s=>[s.face,look107.items?.["s:"+s.id]?.font,look107.items?.["g:"+s.section?.trim()]?.font].filter(Boolean) as string[])).ruleCount;
  function add109(g:Gauge109){
    const base=stickers.find(x=>x.id==='moodBar')!
    let n=1;while(stickers.some(x=>x.id==='moodBar_copy'+n))n++
    const id=('moodBar_copy'+n) as StickerPartId
    const label=stickers.some(s=>s.enabled&&s.label===g.title)?g.title+' '+n:g.title
    setStickers([...stickers,{...base,id,origin:'moodBar',shortKey:base.shortKey+'c'+n,label,sampleValue:g.start,meter109:{...g,title:label},enabled:true,hidden:false,line106:0,span106:0,section:'',expanded106:false}])
    setExpandedStickerId(id);setMovedId(id)
  }
  function check109(st:StickerPartConfig){
   if(st.device111){try{validate111({...st.device111,title:st.label});return ''}catch(e){return (e as Error).message}}
   if(st.info110){try{check110(entry110(st));return ''}catch(e){return (e as Error).message}}
   if(st.kind!=='bar')return ''
   try{
    if(!integer109(st.sampleValue))return st.label+' · ใส่คะแนน 0–100'
    if(st.meter109)validate109({...st.meter109,title:st.emoji+' '+st.label,start:st.sampleValue})
    return ''
   }catch(e){return (e as Error).message}
  }
  const error109=activeStickers.filter(x=>!x.hidden).map(check109).find(Boolean)
  function safe109(s:StickerPartConfig){
    if(!check109(s))return s
    if(s.device111)return {...s,label:"ตรวจข้อมูลโทรศัพท์",device111:{...device111(),apps:[]}}
    if(s.info110){
      const base=inventory110.find(r=>r.id===(s.origin||s.id))!
      return {...s,info110:base.info110,label:base.label,emoji:base.emoji,sampleValue:base.sampleValue,section:base.section}
    }
    return {...s,meter109:undefined,sampleValue:'0'}
  }
  const scans=activeStickers.filter(s=>s.info110&&!s.hidden)
  function setScans(rows:Entry110[]){
    if(!rows.length&&activeStickers.every(s=>s.hidden||s.info110))return onNotify('เหลือชิ้นที่แสดงไว้อย่างน้อยหนึ่งชิ้น','err')
    const visible=new Set(scans.map(s=>s.id))
    const updated=rows.map(r=>{
      const key=r.id.split('_')[0] as StickerPartId
      const original=stickers.find(t=>t.id===r.id)||stickers.find(t=>t.id===key)!
      return {...original,...r,id:r.id as StickerPartId,origin:r.id===key?undefined:key,enabled:true,hidden:false}
    })
    let cursor=0
    const next:StickerPartConfig[]=[]
    for(const s of stickers){
      if(!s.info110){next.push(s);continue}
      if(visible.has(s.id)&&cursor<updated.length)next.push(updated[cursor++])
      if(updated.some(x=>x.id===s.id))continue
      if(!visible.has(s.id))next.push(s)
      else if(!s.origin)next.push({...INITIAL_VERIFIED_STICKERS.find(t=>t.id===s.id)!,enabled:false})
    }
    setStickers([...next,...updated.slice(cursor)])
  }
  const error108=useMemo(()=>{try{album108(book108,stylePrefix);return ''}catch(e){return (e as Error).message}},[book108,stylePrefix])
  const generated = useMemo(() => {
    const bundle = generateVerifiedShellBundle({
      shell,
      prefix: stylePrefix,studio116,book108:error108?undefined:book108,look107,form101,showTitle,showCorner,
      density, collapsible, room,
      boxTitle,
      cornerEmoji,
      activeStickers:activeStickers.map(safe109),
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
      bodyFontId: splitFontMode ? bodyFontId : headingFontId,
      enableFooterGuardRegex,
    });

    const resolvedPackName =
      packNameCustom.trim() || `${shell.name} · ${stylePrefix.toUpperCase()}`;
    const resolvedPackIntro =
      packIntroCustom.trim() ||
      `${shell.vibe} (${bundle.tagDecorators.length} แท็ก${
        bundle.regexRules.length > 0 ? ` · ${bundle.regexRules.length} Regex` : ''
      })`;

    const rubiiPack = buildRubiiStylePackV1({
      name: resolvedPackName,
      intro: resolvedPackIntro,
      by: packAuthor.trim() || 'immajuju',
      sample: bundle.testText,
      prompt: bundle.systemPrompt,
      css: bundle.globalCss,
      tags: bundle.tagDecorators.map((d) => ({
        name: d.tagName,
        html: d.replacement,
        target: 'character',
      })),
      regexRules: bundle.regexRules.map((r) => ({
        name: r.name.replace(/\s*\(วางล่างสุด\)\s*$/, ''),
        expression: r.expression,
        replacement: r.replacement,
        enabled: true,
        scope: 'source',
        target: 'character',
      })),
    });

    const rubiiPackJsonText = JSON.stringify(rubiiPack, null, 2);
    const rubiiPackFilename = sanitizeJsonFilename(`${shell.id}-${stylePrefix}`);

    return {
      ...bundle,
      rubiiPack,
      rubiiPackJsonText,
      rubiiPackFilename,
      resolvedPackName,
      resolvedPackIntro,
    };
  }, [
    shell,
    stylePrefix, studio116,book108,error108,look107,form101,showTitle,showCorner,density, collapsible, room,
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
    splitFontMode,
    enableFooterGuardRegex,
    packNameCustom,
    packIntroCustom,
    packAuthor,
  ]);

  const catalogPreviewDoc = useMemo(() => {
    if (!addStickerOpen || !catalogPreviewId) return '';
    const target = stickers.find((s) => s.id === catalogPreviewId);
    if (!target) return '';
    return generateVerifiedShellBundle({
      shell,
      prefix: stylePrefix,studio116,book108:error108?undefined:book108,look107,form101,showTitle,showCorner,
      density, collapsible, room,
      boxTitle,
      cornerEmoji,
      activeStickers: [{...safe109(target),hidden:false}],
      surface,
      accentColor,
      secondaryColor,
      borderKind, borderWidth, borderColor, transparentBox, bgImageUrl, bgOverlayOpacity,
      bgPatternId,
      borderRadius,
      motionKind: 'none',
      motionSpeed,
      fontPair,
      headingFontId,
      bodyFontId: splitFontMode ? bodyFontId : headingFontId,
      enableFooterGuardRegex: false,
      singleStickerOnly: true,
    }).previewSrcDoc;
  }, [
    addStickerOpen,
    catalogPreviewId,
    stickers,
    shell,
    stylePrefix, studio116,book108,error108,look107,form101,showTitle,showCorner,density, collapsible, room,
    boxTitle,
    cornerEmoji,
    surface,
    accentColor,
    secondaryColor,
    borderKind, borderWidth, borderColor, transparentBox, bgImageUrl, bgOverlayOpacity,
    bgPatternId,
    borderRadius,
    motionSpeed,
    fontPair,
    headingFontId,
    bodyFontId,
    splitFontMode,
  ]);

  const getMiniPreviewHeight = (id: StickerPartId): number => {
    if (id === 'polaroid') return 215;
    if (id === 'dualGauge' || id === 'triStats' || id === 'rpgStatus' || id === 'receipt' || id === 'sealedLetter') return 145;
    if (id === 'chibi' || id === 'voiceNote' || id === 'socialNote' || id === 'dangerAlert' || id === 'secretDrawer' || id === 'notif') return 125;
    return 96;
  };

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(`✓ คัดลอก ${label} แล้ว!`, 'ok');
      setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      onNotify('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณากดค้างเพื่อคัดลอก', 'err');
    }
  };

  return createPortal(
    <div className="ju-sb-page clock153" data-art={tool===0&&!compare&&!real} data-room={room}>
      <BoxDesk back={onBackHome} name={packNameCustom} rename={setPackNameCustom} uid={uid} code={snapshot} restore={restore} title={packNameCustom||boxTitle} pack={generated.rubiiPack}
       blocked={!!error109||!!error108||fontCount>8} colors={[accentColor,secondaryColor]} fonts={[headingFontId,splitFontMode?bodyFontId:headingFontId]}
       theme={(a,b,f)=>{setAccentColor(a);setSecondaryColor(b);setBorderColor(a);setHeadingFontId(f);setBodyFontId(f);setSplitFontMode(false)}}
       pin={()=>{pin(generated.previewSrcDoc);toggle(false);onNotify('จำภาพแล้ว · กดดูก่อนแต่งเพื่อเปรียบเทียบ','ok')}} compare={compare} hasBefore={!!before} toggle={()=>toggle(!compare)}/>
      {error109&&<p role="alert">{error109} · แก้ข้อมูลก่อนส่งออก</p>}
      {error108&&<p role="alert">{error108} · พรีวิวพักการแสดงจิบิไว้ชั่วคราว</p>}
      {fontCount>8&&<p role="alert">ใช้ {fontCount}/8 กฎฟอนต์ กรุณาลดฟอนต์ก่อนส่งออก</p>}
      <EditDesk title="ตู้สติ๊กเกอร์" kind="sticker" active={tool} onTab={setTool}
        icons={['M12 3a9 9 0 1 0 0 18c5 0-2-6 4-6 8 0 6-12-4-12Z M7 11h.5M10 7h.5M15 8h.5','M4 5h16v14H4z M4 10h16M10 10v9','M14 21H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v6l-7 7V17a3 3 0 0 1 3-3h4 M8 9h.2M14 9h.2M9 13q2 2 4 0','M4 7h4m4 0h8M4 17h8m4 0h4M8 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0','M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16']}
        tabs={['ลุค','ทรง / ชื่อ','สติ๊กเกอร์','แต่งเพิ่ม','รับโค้ด']}
        bar={<div className="ed-options" role="group" aria-label="พื้นหลังห้องจำลอง">
          {(['light','dark','wallpaper'] as const).map((id,i)=><button type="button" key={id}
            aria-pressed={room===id} onClick={()=>setRoom(id)}>{['☀ สว่าง','☾ มืด','▧ วอลเปเปอร์'][i]}</button>)}
        </div>}
        preview={<>
        {tool===0&&!compare&&<button className="actual153" onClick={()=>showReal(!real)}>{real?'ดูนาฬิกา':'ดูผลจริง'}</button>}
        <Clock153 items={activeStickers} room={room} dark={activeBgPattern?.tone==="dark"} size={density} theme={bgPatternId} ink={accentColor}
         pattern={{background:activeBgPattern?.background||'#fff1ec',backgroundSize:activeBgPattern?.backgroundSize}}
         portrait={error108?undefined:book108.albums.filter(a=>a.on).map(a=>a.rows.find(r=>r.on&&r.code===a.preview&&r.url)||a.rows.find(r=>r.on&&r.url)).find(Boolean)?.url}
         change={(st,v)=>patchItem(st,{sampleValue:v})}
         album={()=>{setTool(2);requestAnimationFrame(()=>{const d=document.querySelector<HTMLDetailsElement>('.ed-sticker details.alb108');if(d){d.open=true;d.scrollIntoView({block:'start'})}})}}
        />
        <StickerFrame onPick={id=>{
          if(compare){toggle(false);return}
          const part=activeStickers.find(s=>s.id===id);
          if(!part)return;
          setTool(2);setMovedId(null);setAddStickerOpen(false);setExpandedStickerId(part.id);
          requestAnimationFrame(()=>{
            const input=document.querySelector<HTMLInputElement>('.ed-sticker .is-expanded .ju-sb-mini-field-full input');
            input?.focus({preventScroll:true});
            input?.scrollIntoView({block:'nearest'});
          });
        }} focusId={tool===2?(movedId ?? (addStickerOpen?catalogPreviewId:expandedStickerId)):null} key={shellId} doc={compare?before:generated.previewSrcDoc}/></>}>
          <section className="ju-sb-soft-panel ju-studio">

            <div className="ju-tools">
              <h2 className="cute ju-sb-sec-title">เลือกธีมที่ชอบ</h2>
              <button type="button" className="jelly sm" onClick={shuffleLook}>✧ สุ่มธีม</button>
            </div>
            {activeBgPattern && !transparentBox && !bgImageUrl && <small aria-live="polite">ลายที่ใช้ · {activeBgPattern.name}</small>}
            <section className="palette124">
              <div className="swatches153" aria-label="ธีมสำเร็จรูป">
                {[0,8,4,6,1,2,3,5,7,9,10,11].map(index=>{const look=STICKER_LOOKS[index];
                  const [name,id,a,b,c]=look;
                  const pat=getBgPatternById(id)!;
                  return <button type="button" key={id} onClick={()=>applyLook(look)}
                    aria-pressed={bgPatternId===id && !bgImageUrl && !transparentBox}>
                    <span style={{background:pat.background,backgroundSize:pat.backgroundSize,borderColor:c}}><img alt="" src="/juju-v138/02-brand/bow.webp"/>
                      <i style={{background:a}}/><i style={{background:b}}/><i style={{background:c}}/>
                    </span><b>{name}</b>
                  </button>
                })}
              </div>
            </section>
            <Starter118 restore={restore} snapshot={snapshot}/>
            <strong className="density124">ระยะห่างในกล่อง</strong>
            <div className="ju-choices" aria-label="ขนาดกล่อง" role="group">
              {(['compact','normal','airy'] as const).map((id,i)=><button type="button" key={id}
                aria-pressed={density===id} onClick={()=>setDensity(id)}>{['กระชับ','ปกติ','โปร่ง'][i]}</button>)}
            </div>
            <div className="ju-tools">
              <label className="switch124"><input type="checkbox" checked={collapsible} onChange={e=>setCollapsible(e.target.checked)}/> พับ/กางกล่องได้</label>

            </div>
            <details>
              <summary>✦ ดูดสีจากรูปและใช้สูตรกลาง</summary>
              <DNA apply={useSharedKit}/>
              <h3>สูตรกลางของฉัน</h3>
              <DesignShelf invalid={!!bgImageUrl&&!imageLink(bgImageUrl)} current={{source:'sticker-box',kit:sharedKit}} load={r=>useSharedKit(r.kit)}/>
            </details>
            <details>
              <summary>♡ สูตรของฉัน ({saved.length}) · บันทึกและส่งเพื่อน</summary>
              <div className="ju-recipes">
                <input className="field" aria-label="ชื่อสูตร" placeholder="ตั้งชื่อสูตร เช่น ชา · คืนฝนตก" value={recipeName} onChange={e=>setRecipeName(e.target.value)} />
                <div className="ju-tools">
                  <button type="button" className="jelly sm" onClick={()=>useRecipe('save')}>เซฟในเครื่อง</button>
                  <button type="button" className="btn-glass sm" onClick={()=>useRecipe('copy')}>คัดลอกรหัสสูตร</button>
                </div>
                <small>เก็บไว้ในเบราว์เซอร์นี้ รหัสรวมข้อความตัวอย่างและลิงก์รูปด้วย เช็กก่อนแชร์นะ</small>
                <textarea className="field" aria-label="รหัสสูตร" rows={2} placeholder="วางรหัส JU60. จากเพื่อนที่นี่" value={recipeCode} onChange={e=>setRecipeCode(e.target.value)} />
                <button type="button" className="btn-glass sm" disabled={!recipeCode.trim()} onClick={()=>restore(recipeCode)}>เปิดสูตรจากรหัส</button>
                {saved.map(({name,code},i)=><div className="ju-tools" key={i}>
                  <button type="button" className="btn-glass sm" onClick={()=>restore(code)}>เปิด · {name}</button>
                  <button type="button" className="btn-glass sm" onClick={()=>{if(confirm('ลบสูตร '+name+' จากเครื่องนี้?'))persist(saved.filter((_,j)=>i!==j))}}>ลบ</button>
                </div>)}
              </div>
            </details>
          </section>
        <div className="ju-sb-controls">
          {/* 1. BOX SHELL (Compact selected card + เปลี่ยนทรง toggle) */}
          <section className="ju-sb-soft-panel">
            <div className="ju-sb-panel-head">
              <div className="ju-sb-shell-current">
                <span className="ju-sb-shell-ic">{shell.icon}</span>
                <div style={{ minWidth: 0 }}>
                  <div className="ju-sb-shell-title-row">
                    <b>{shell.name}</b>
                    <span className="ju-sb-batch-pill">{!form101&&'✅ '}{shell.verifiedLabel}</span>
                  </div>
                  <small className="muted">{shell.vibe}</small>
                </div>
              </div>
              <button
                type="button"
                className={shellPickerOpen ? 'jelly sm' : 'btn-glass sm'}
                onClick={() => {showFamily(forms[form101-1]?.mode??-1);setShellPickerOpen(v=>!v)}}
                aria-expanded={shellPickerOpen}
              >
                {shellPickerOpen ? 'ซ่อนทรง ▴' : 'เปลี่ยนทรง ▾'}
              </button>
            </div>

            {shellPickerOpen && (
              <div>
              <div className="ju-font-pills">{['เดิม + อิสระ',...layouts].map((n,i)=><button type="button" className={'ju-font-pill '+(family===i-1?'is-active':'')} aria-pressed={family===i-1} key={n} onClick={()=>showFamily(i-1)}>{n} · {i?11:6}</button>)}</div>
              <div className="ju-sb-shell-grid ju-sb-shell-grid-resp">
                {family===-1&&VERIFIED_BOX_SHELLS.map((sh) => {
                  const isActive = !form101&&sh.id === shellId;
                  return (
                    <button
                      key={sh.id}
                      type="button"
                      className={`ju-sb-shell-card ${isActive ? 'is-active' : ''}`}
                      onClick={() => selectBoxShell(sh.id)}
                    >
                      <div className="ju-sb-shell-top">
                        <span className="ju-sb-shell-ic">{sh.icon}</span>
                        <span className="ju-sb-shell-badge">{sh.verifiedLabel}</span>
                      </div>
                      <b className="ju-sb-shell-name">{sh.name}</b>
                      <small className="ju-sb-shell-vibe">{sh.vibe}</small>
                    </button>
                  );
                })}
                {forms.map((x,i)=>x.mode===family&&<button key={x.name} type="button" aria-pressed={form101===i+1} className={'ju-sb-shell-card '+(form101===i+1?'is-active':'')} onClick={()=>selectBoxShell('card',i+1)}>
                 <span className="form101" aria-hidden="true" style={{borderRadius:i?radius101(x.shape,9):0,flexDirection:(['column','column-reverse','row','column'] as const)[x.mode],background:i?'#fff8fc':'transparent',border:i?'1px solid #c98aa4':'none'}}><i style={{alignSelf:x.mode===3?'flex-end':'center',width:x.mode===2?10:28,height:x.mode===2?30:7}}/><span>{x.icon}</span></span><b className="ju-sb-shell-name">{x.name}</b><small>{i?'การ์ด · '+layouts[x.mode]:'ไม่มีกรอบหรือพื้นหลัง'}</small></button>)}
              </div>
              </div>
            )}
          </section>

          <section className="ju-sb-soft-panel ju-sb-form-grid">
                <label className="ju-sb-field">
                  <span><input type="checkbox" checked={showTitle} onChange={e=>titleOn(e.target.checked)}/> แสดงชื่อหัวกล่อง</span></label><label className="ju-sb-field" hidden={!showTitle}>
                  <input
                    className="field sm"
                    aria-label="ชื่อหัวกล่อง" disabled={!showTitle} value={boxTitle}
                    onChange={(e) => setBoxTitle(e.target.value)}
                  />
                </label>

                <label className="ju-sb-field">
                  <span><input type="checkbox" checked={showCorner} onChange={e=>cornerOn(e.target.checked)}/> แสดงของประดับ</span></label><label className="ju-sb-field" hidden={!showCorner}>
                  <input
                    className="field sm"
                    aria-label="ของประดับ" disabled={!showCorner} value={cornerEmoji}
                    onChange={(e) => setCornerEmoji(e.target.value)}
                    placeholder="เช่น ✿ · NO.0214 · 🎀 · @immajuju (ปล่อยว่างได้)"
                  />
                </label>

          </section>
          {/* COLLAPSIBLE SYMBOL & KAOMOJI STUDIO (220+ items, 7 categories, progressive load & combo mode) */}
          <section className="ju-sb-soft-panel ju-sb-symbol-panel">
            <button
              type="button"
              className="ju-sb-accordion-head"
              onClick={() => setSymbolBoxOpen((v) => !v)}
              aria-expanded={symbolBoxOpen}
            >
              <div style={{ textAlign: 'left', minWidth: 0 }}>
                <b className="cute" style={{ fontSize: '14.5px', display: 'block' }}>
                  ✦ คลัง Symbol / Kaomoji ({SYMBOL_KAOMOJI_CATALOG.length} ชิ้น)
                </b>
                <small className="muted">
                  แตะก๊อปแต่งชื่อสติ๊กเกอร์ หรือเปิดโหมดสะสมต่อคอมโบได้เลย
                </small>
              </div>
              <span className="btn-glass sm">{symbolBoxOpen ? 'ซ่อน ▴' : 'เปิดคลัง ▾'}</span>
            </button>

            {symbolBoxOpen && (
              <div className="ju-sb-symbol-body">
                {/* Search + Combo Mode Toggle */}
                <div className="ju-sb-symbol-toolbar">
                  <input
                    className="field sm"
                    style={{ flex: '1 1 150px' }}
                    value={symbolSearch}
                    onChange={(e) => {
                      setSymbolSearch(e.target.value);
                      setSymbolLimit(24);
                    }}
                    placeholder="ค้นหา เช่น โบว์, หัวใจ, เส้นคั่น, แมว, เขิน..."
                  />
                  <button
                    type="button"
                    className={comboMode ? 'jelly sm' : 'btn-glass sm'}
                    style={{ fontSize: '11.5px', whiteSpace: 'nowrap' }}
                    onClick={() => setComboMode((v) => !v)}
                  >
                    {comboMode ? '✨ โหมดสะสม: เปิด' : '✨ สะสมคอมโบ'}
                  </button>
                </div>

                {/* Combo Collector Tray */}
                {comboMode && (
                  <div className="ju-sb-combo-tray">
                    <input
                      className="field sm"
                      value={comboBuffer}
                      onChange={(e) => setComboBuffer(e.target.value)}
                      placeholder="แตะสัญลักษณ์ด้านล่างเพื่อต่อเป็นคอมโบ..."
                    />
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="jelly sm"
                        disabled={!comboBuffer.trim()}
                        onClick={() => void copyText('sym-combo', comboBuffer, 'คอมโบสัญลักษณ์')}
                      >
                        {copiedKey === 'sym-combo' ? '✓ ก๊อปแล้ว' : '📋 ก๊อปคอมโบ'}
                      </button>
                      <button
                        type="button"
                        className="btn-glass sm"
                        disabled={!comboBuffer}
                        onClick={() => setComboBuffer('')}
                      >
                        ล้าง
                      </button>
                    </div>
                  </div>
                )}

                {/* Horizontal Scroll Category Pills */}
                <div className="ju-sb-symbol-cats" role="tablist" aria-label="หมวดหมู่สัญลักษณ์">
                  {SYMBOL_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={symbolCat === cat.id}
                      className={`ju-font-pill ${symbolCat === cat.id ? 'is-active' : ''}`}
                      onClick={() => {
                        setSymbolCat(cat.id);
                        setSymbolLimit(24);
                      }}
                    >
                      {cat.icon} {cat.label}
                    </button>
                  ))}
                </div>

                {/* Scrollable Symbol Cards Grid */}
                {filteredSymbols.length === 0 ? (
                  <div className="muted small" style={{ padding: '12px', textAlign: 'center' }}>
                    ไม่พบสัญลักษณ์ที่ตรงกับ "{symbolSearch}"
                  </div>
                ) : (
                  <>
                    <div className="ju-sb-symbol-grid ju-sb-symbol-scroll">
                      {filteredSymbols.slice(0, symbolLimit).map((item, idx) => {
                        const isCopied = copiedKey === `sym-${item.text}`;
                        return (
                          <button
                            key={`${item.category}-${idx}`}
                            type="button"
                            className={`ju-sb-symbol-card ${isCopied ? 'is-copied' : ''}`}
                            onClick={() => handleSymbolTap(item.text)}
                            title={comboMode ? 'แตะเพื่อเพิ่มลงคอมโบ' : 'แตะเพื่อคัดลอก'}
                          >
                            {isCopied ? '✓ ก๊อปแล้ว' : item.text}
                          </button>
                        );
                      })}
                    </div>

                    {filteredSymbols.length > symbolLimit && (
                      <div style={{ textAlign: 'center', marginTop: '8px' }}>
                        <button
                          type="button"
                          className="btn-glass sm"
                          style={{ fontSize: '12px' }}
                          onClick={() => setSymbolLimit((n) => n + 24)}
                        >
                          ดูเพิ่มอีก (+{Math.min(24, filteredSymbols.length - symbolLimit)} · เหลือ {filteredSymbols.length - symbolLimit} ชิ้น) ▾
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </section>

        </div>
          {/* 2. ACTIVE STICKERS + ADD STICKER PICKER */}
          <section className="ju-sb-soft-panel">
            <Studio118 studio={studio116} update={setStudio116} items={activeStickers} pack={generated.rubiiPack}/>
            {stickers.filter(st=>st.device111).map(st=><Phone111 key={st.id} device={{...st.device111!,title:st.label}} on={st.enabled&&!st.hidden} prefix={stylePrefix} id={st.shortKey}
             set={device=>patchItem(st,{label:device.title,device111:device})}
             toggle={v=>{if(!v&&activeStickers.filter(x=>!x.hidden).length<=1)return onNotify('เหลือชิ้นที่แสดงอย่างน้อยหนึ่งชิ้น','err');patchItem(st,{enabled:v,hidden:false})}}/>)}
            <Search110 prefix={stylePrefix} rows={scans.map(entry110)} set={setScans}/>
            <details className="alb108"><summary>♡ เกจและความสัมพันธ์</summary>
            <Presets109 add={add109}/>
            <button type="button" onClick={()=>add109({...gaugeBase('เกจใหม่'),detail:defaults109})}>＋ สร้างเกจเอง</button>
            <small>ปรับตำแหน่งและหมวดพับในจัดวางอิสระได้เหมือนสติ๊กเกอร์อื่น</small>
            {activeStickers.filter(st=>st.kind==='bar').map(st=><details key={st.id} open={expandedStickerId===st.id}><summary>{st.emoji} {st.label} · {st.sampleValue}%</summary>
             <label>ชื่อเกจ<input type="text" maxLength={32} value={st.label} onChange={e=>patchItem(st,{label:e.target.value})}/></label>
             <MeterEditor109 g={{...(st.meter109||gaugeBase(st.label,st.sampleValue)),title:st.label,start:st.sampleValue}} token={stylePrefix+'_'+st.shortKey} set={v=>patchItem(st,{sampleValue:v.start,meter109:v.detail?v:undefined})}/>
             <button type="button" onClick={()=>cloneItem(st)}>ทำสำเนา</button>
             <button type="button" onClick={()=>toggleSticker(st.id)}>เอาเกจออก</button>
            </details>)}</details>
            <Album108 ruleCount={generated.regexRules.length} book={book108} owner={boxTitle} prefix={stylePrefix} targets={activeStickers.filter(s=>!s.hidden).map(s=>[s.id,s.emoji+' '+s.label])} set={setBook108}/>
            <details><summary>🎨 ธีมและรูปทรงรายชิ้น</summary>
            <button type="button" className="btn-glass" onClick={()=>setLook107(v=>({items:v.items}))}>กลับไปใช้พื้นหลังและกรอบของกล่อง</button>
            <Look107 look={look107} update={setLook107} shape={look107.shape} theme={look107.theme}
             targets={[...Array.from(new Set(activeStickers.map(s=>s.section?.trim()).filter(Boolean))).map(n=>['g:'+n,'หมวด · '+n] as [string,string]),...activeStickers.filter(s=>!s.hidden).map(s=>['s:'+s.id,s.emoji+' '+s.label] as [string,string])]}
             choose={n=>{const t=colors107[n];setLook107({...look107,theme:n,shape:t[5]});setAccentColor(t[2]);setBorderColor(t[2]);setHeadingFontId(t[4]);setBodyFontId(t[4]);setSplitFontMode(false);setTransparentBox(false);setForm(0)}}
             frame={shape=>{setForm(0);setLook107({...look107,shape})}}/></details>
            <Layout106 onRename={(a,b)=>setLook107(v=>{const items={...v.items};if(items['g:'+a])items['g:'+b]=items['g:'+a];delete items['g:'+a];return {...v,items}})} items={stickers} set={setStickers} glass={()=>{setLook107({});setForm(0);setShellId('ios-glass');setCornerEmoji('✧');setCollapsible(false);setTransparentBox(true);setBgImageUrl('');setBgPatternId('');setAccentColor('#d2eaff');setBorderColor('#c4dbef');setSecondaryColor('#eee7ff');setRoom('dark')}}/>
            <div className="ju-sb-panel-head ed-parts-head">
              <div>
                <h2 className="cute ju-sb-sec-title" style={{ margin: 0 }}>
                  เลือกแล้ว {activeStickers.length} จาก {stickers.length}
                </h2>
                <small className="muted">แตะชื่อเพื่อแก้ · กด ⠿ ค้างแล้วลาก หรือใช้ ↑ ↓</small>
              </div>
              <div className="ju-sb-head-actions">
                <button
                  type="button"
                  className={addStickerOpen ? 'btn-glass sm' : 'jelly sm'}
                  onClick={() => setAddStickerOpen((v) => !v)}
                  aria-expanded={addStickerOpen}
                >
                  {addStickerOpen ? '✕ ปิดคลัง' : '+ เพิ่มสติ๊กเกอร์'}
                </button>
              </div>
            </div>

            {/* ACTIVE STICKERS COMPACT LIST */}
            <div className="ju-sb-active-list" hidden={addStickerOpen}>
              {activeStickers.map((st, idx) => {
                const isExpanded = expandedStickerId === st.id;
                const isRegexKind = st.kind === 'bar' || st.kind === 'special_regex';
                return (
                  <div
                    key={st.id} data-part77={st.id}
                    className={`ju-sb-active-row ${isExpanded ? 'is-expanded' : ''}`}
                  >
                    <div className="ju-sort-line">
                    <Grip label={st.label} drop={id=>{
                      const next=stickers.slice(),i=next.indexOf(st),j=next.findIndex(x=>x.id===id);
                      if(i>=0&&j>=0&&i!==j){next.splice(i,1);next.splice(j,0,st);setStickers(next);setMovedId(st.id)}
                    }}/>
                    <button
                      type="button"
                      className="ju-sb-active-trigger"
                      onClick={e=>{
                        setMovedId(null);
                        const item=e.currentTarget;
                        setExpandedStickerId(isExpanded ? null : st.id);
                        if(!isExpanded)requestAnimationFrame(()=>{
                          const sheet=item.closest('.ed-sheet');
                          if(sheet)sheet.scrollTop+=item.getBoundingClientRect().top-sheet.getBoundingClientRect().top-(sheet.querySelector('.ed-parts-head')?.clientHeight||0)-12;
                        });
                      }}
                      aria-expanded={isExpanded}
                    >
                      <span className="ju-sb-active-main">
                        <span className="ju-sb-sticker-em">{st.emoji}</span>
                        <b className="ju-sb-active-label">{st.hidden?'ซ่อน · ':''}{st.section?st.section+' / ':''}{st.label}</b>
                        {isRegexKind && <span className="ju-sb-kind-pill">Regex</span>}
                      </span>
                      <span className="ju-sb-active-chevron">{isExpanded ? '▴' : 'แก้ ▾'}</span>
                    </button>

                    {sortButtons(st,idx)}
                    </div>
                    {isExpanded && (
                      <div className="ju-sb-active-drawer">
                        <div className="ju-sb-drawer-meta">
                          <code className="ju-sb-tag-chip">
                            {isRegexKind
                              ? `[${stylePrefix}_${st.shortKey}:${st.regexHint || 'ค่า'}]`
                              : `${stylePrefix}_${st.shortKey}`}
                          </code>
                          <span className="ju-sb-batch-pill">{st.verifiedBatch==='V101'?'ใหม่ · V101':st.verifiedBatch === 'SP5' ? 'ใหม่ · SP5' : '✅ ' + st.verifiedBatch}</span>
                        </div>

                        <div className="part77">
 <div className="jd-pills"><button onClick={()=>cloneItem(st)}>＋ สำเนา</button><button onClick={()=>patchItem(st,{hidden:!st.hidden})}>{st.hidden?'แสดงชิ้นนี้':'ซ่อนชิ้นนี้'}</button>
 <label>สี <input type="color" value={st.ink||accentColor} onChange={e=>patchItem(st,{ink:e.target.value})}/></label>
 <button onClick={()=>patchItem(st,{ink:'',face:''})}>คืนสีและฟอนต์</button></div>
 <label>จัดวาง<select className="field" value={st.place||0} onChange={e=>patchItem(st,{place:+e.target.value})}>{positions.map((n,i)=><option key={n} value={i}>{n}</option>)}</select></label>
 <label>ระยะด้านบน {st.gapY||0} px<input type="range" min={0} max={48} value={st.gapY||0} onChange={e=>patchItem(st,{gapY:+e.target.value})}/></label>
 <label>เยื้องเนื้อหา {st.inset||0} px<input type="range" min={0} max={64} value={st.inset||0} onChange={e=>patchItem(st,{inset:+e.target.value})}/></label>
 <label><input type="checkbox" disabled={form101===1} checked={form101===1||!!st.clear} onChange={e=>patchItem(st,{clear:e.target.checked})}/> พื้นชิ้นใส</label>
 {st.category==='jiggle'&&<label><input type="checkbox" checked={!st.still} onChange={e=>patchItem(st,{still:!e.target.checked})}/> ดุ๊กดิ๊กชิ้นนี้</label>}
 <select aria-label="ฟอนต์เฉพาะชิ้น"  className="field" value={st.face||''} onChange={e=>patchItem(st,{face:e.target.value})}><option value="">ตามฟอนต์กล่อง · {fontCount}/8 กฎ</option>{FONTS.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select>
 <label>หมวดพับได้<input className="field" maxLength={40} list="groups77" placeholder="เช่น ความรู้สึก" value={st.section||''} onChange={e=>patchItem(st,{section:e.target.value})}/></label>
 <datalist id="groups77">{Array.from(new Set(activeStickers.map(x=>x.section).filter(Boolean))).map(x=><option key={x} value={x}/>)}</datalist>
 <small>หมวดชื่อเดียวกันจะรวมที่ชิ้นแรกโดยอัตโนมัติ</small>
 </div>
 <div className="ju-sb-sticker-edit-stack">
                          <label className="ju-sb-mini-field">
                            <span>อิโมจิ / สัญลักษณ์</span>
                            <input
                              className="field sm"
                              value={st.emoji}
                              onChange={(e) => updateStickerField(st.id, 'emoji', e.target.value)}
                              placeholder="เช่น ✦ หรือ 🎀"
                            />
                          </label>
                          <label className="ju-sb-mini-field">
                            <span>หัวข้อบนกล่อง</span>
                            <input
                              className="field sm"
                              value={st.label}
                              onChange={(e) => updateStickerField(st.id, 'label', e.target.value)}
                              placeholder="ชื่อป้ายหัวข้อ"
                            />
                          </label>
                          <label className="ju-sb-mini-field ju-sb-mini-field-full">
                            <span>ค่าตัวอย่างพรีวิว</span>
                            <input
                              className="field sm"
                              value={st.sampleValue}
                              onChange={(e) => updateStickerField(st.id, 'sampleValue', e.target.value)}
                              placeholder="ตัวอย่างข้อความพรีวิว"
                            />
                          </label>
                        </div>

                        <div className="ju-sb-drawer-actions">

                          <button
                            type="button"
                            className="btn-glass sm"
                            onClick={() => toggleSticker(st.id)}
                          >
                            ✕ นำออก
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* ADD STICKER DRAWER (Opens categories + full catalog) */}
            {addStickerOpen && (
              <div className="ju-sb-add-drawer">
                <div className="ju-sb-panel-head" style={{ marginBottom: '8px' }}>
                  <b style={{ fontSize: '13.5px' }}>คลังสติ๊กเกอร์ ({INITIAL_VERIFIED_STICKERS.length} ชิ้น)</b>
                  <button
                    type="button"
                    className="btn-glass sm"
                    style={{ fontSize: '11px', padding: '4px 9px' }}
                    onClick={resetDefaultStickers}
                  >
                    🔄 รีเซ็ต 5 ชิ้นพื้นฐาน
                  </button>
                </div>

                <div className="ju-font-pills" style={{ marginBottom: '10px' }}>
                  {STICKER_CATEGORIES.map((cat) => {
                    const stat = categoryCounts[cat.id] || { total: 0, active: 0 };
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        className={`ju-font-pill ${stickerCategory === cat.id ? 'is-active' : ''}`}
                        onClick={() => setStickerCategory(cat.id)}
                      >
                        {cat.icon} {cat.label} ({stat.total})
                        {stat.active > 0 && cat.id !== 'all' ? ` · ✓${stat.active}` : ''}
                      </button>
                    );
                  })}
                </div>

                <input type="search" className="field" aria-label="ค้นหาสติกเกอร์" placeholder="ค้นชื่อ อิโมจิ หรือตัวอย่าง" value={query101} onChange={e=>search101(e.target.value)}/>
                {!catalogStickers.length&&<button className="btn-glass" onClick={()=>{search101('');setStickerCategory('all')}}>ไม่พบในหมวดนี้ · ดูทั้งหมด</button>}
                <div className="ju-sb-catalog-list">
                  {catalogStickers.map((st) => {
                    const isRegexKind = st.kind === 'bar' || st.kind === 'special_regex';
                    const isPreviewing = catalogPreviewId === st.id;
                    return (
                      <div key={st.id} className={`ju-sb-catalog-item ${st.enabled ? 'is-on' : ''}`}>
                        <div className="ju-sb-catalog-row-bar">
                          <label className="ju-sb-catalog-check">
                            <input
                              type="checkbox"
                              checked={st.enabled}
                              onChange={() => toggleSticker(st.id)}
                            />
                            <span className="ju-sb-sticker-em">{st.emoji}</span>
                            <span className="ju-sb-catalog-name">{st.enabled && (activeStickers.indexOf(st)+1)+'. '}{st.label}</span>
                          </label>
                          <div className="ju-sb-catalog-badges">
                            {st.enabled ? sortButtons(st,activeStickers.indexOf(st)) : isRegexKind && <span className="ju-sb-kind-pill">Regex</span>}
                            <button
                              type="button"
                              className={`ju-sb-eye-btn ${isPreviewing ? 'is-open' : ''}`}
                              onClick={() => {setMovedId(null);setCatalogPreviewId(isPreviewing ? null : st.id)}}
                              title="ดูหน้าตาตัวอย่างของสติ๊กเกอร์นี้"
                            >
                              {isPreviewing ? 'ซ่อน ▴' : '👀 ดูหน้าตา'}
                            </button>
                          </div>
                        </div>

                        {isPreviewing && catalogPreviewDoc && (
                          <div className="ju-sb-mini-preview-box">
                            <iframe
                              srcDoc={catalogPreviewDoc}
                              sandbox=""
                              title={`ตัวอย่าง ${st.label}`}
                              style={{
                                width: '100%',
                                height: `${getMiniPreviewHeight(st.id)}px`,
                                border: 0,
                                borderRadius: '10px',
                                display: 'block',
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

        <section className="ju-sb-soft-panel ed-style">
          <div className="ed-tabs ed-sub" role="group" aria-label="หมวดแต่งเพิ่ม">
            {['พื้นหลัง','สี / กรอบ','ฟอนต์','ขยับ'].map((label,i)=><button type="button" key={label} aria-pressed={styleTab===i} onClick={e=>{
              setStyleTab(i);
              e.currentTarget.closest('.ed-sheet')?.scrollTo(0,0);
            }}>{label}</button>)}
          </div>
          {form101===1&&styleTab<2&&<small>โหมดอิสระไม่มีพื้นหลังและกรอบ หากเลือกพื้นหรือกรอบจะกลับสู่ทรงการ์ด</small>}
          <div className="ju-sb-form-grid" hidden={styleTab!==0}>
                {/* พื้นหลังกล่อง: ทรงเดิม / กล่องใส / แพทเทิร์น 170 ธีม / GIF-รูปภาพ */}
                <div className="ju-sb-field">
                  <span>🧊 พื้นหลังกล่อง · {BG_PATTERN_THEMES.length} ลาย</span>
                  <div className="ju-font-pills">
                    <button
                      type="button"
                      className={`ju-font-pill ${form101!==1 && !transparentBox && !bgImageUrl.trim() && !bgPatternId ? 'is-active' : ''}`}
                      onClick={() => {
                        setLook107(v=>({...v,theme:undefined}));if(form101===1)setForm(0);setTransparentBox(false);
                        setBgPatternId('');
                        setBgImageUrl('');
                      }}
                    >
                      🎨 พื้นหลังตามทรงเดิม
                    </button>
                    <button
                      type="button"
                      className={`ju-font-pill ${transparentBox ? 'is-active' : ''}`}
                      onClick={() => {
                        setBgImageUrl('');
                        setLook107(v=>({...v,theme:undefined}));if(form101===1)setForm(0);setTransparentBox((v) => {
                          if (!v) setBgPatternId('');
                          return !v;
                        });
                      }}
                    >
                      🧊 กล่องใสตั้งต้น {transparentBox ? '✓' : ''}
                    </button>
                    <button
                      type="button"
                      className={`ju-font-pill ${bgPatternId || patternPickerOpen ? 'is-active' : ''}`}
                      onClick={() => setPatternPickerOpen((v) => !v)}
                    >
                      ✨ แพทเทิร์น {BG_PATTERN_THEMES.length} ธีม {patternPickerOpen ? '▴' : '▾'}
                    </button>
                  </div>

                  {activeBgPattern && (
                    <div className="ju-sb-pattern-active-bar">
                      <span
                        className="ju-sb-pattern-mini-dot"
                        style={{
                          background: activeBgPattern.background,
                          backgroundSize: activeBgPattern.backgroundSize,
                        }}
                      />
                      <span className="ju-sb-pattern-active-txt">
                        กำลังใช้: <b>{activeBgPattern.name}</b>
                      </span>
                      <button
                        type="button"
                        className="btn-glass sm"
                        style={{ fontSize: '11px', padding: '3px 8px' }}
                        onClick={() => setBgPatternId('')}
                      >
                        ✕ ล้างลาย
                      </button>
                    </div>
                  )}

                  {patternPickerOpen && (
                    <div className="ju-sb-pattern-drawer">
                      <div className="ju-sb-symbol-cats" role="tablist" aria-label="หมวดแพทเทิร์นพื้นหลัง">
                        {BG_PATTERN_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            role="tab"
                            aria-selected={patternCat === cat.id}
                            className={`ju-font-pill ${patternCat === cat.id ? 'is-active' : ''}`}
                            onClick={() => {
                              setPatternCat(cat.id);
                              setPatternLimit(18);
                            }}
                          >
                            {cat.icon} {cat.label}
                          </button>
                        ))}
                      </div>

                      <input type="search" className="field" aria-label="ค้นลาย" value={patternQuery} placeholder="ค้นลายหรือโทนสี เช่น กุหลาบ" onChange={e=>{findPattern(e.target.value);setPatternLimit(18)}}/>
                      {!filteredBgPatterns.length&&<button className="btn-glass" onClick={()=>{findPattern('');setPatternCat('all')}}>ไม่พบลาย · ดูทั้งหมด</button>}
                      <div className="ju-sb-pattern-grid">
                        {filteredBgPatterns.slice(0, patternLimit).map((pat) => {
                          const isSelected = bgPatternId === pat.id;
                          return (
                            <button
                              key={pat.id}
                              type="button"
                              className={`ju-sb-pattern-card ${isSelected ? 'is-active' : ''}`}
                              onClick={() => {
                                setBgPatternId(pat.id);
                                setLook107(v=>({...v,theme:undefined}));if(form101===1)setForm(0);setTransparentBox(false);
                                setBgImageUrl('');
                                onNotify(`✨ เปลี่ยนพื้นหลังเป็น "${pat.name}" แล้ว!`, 'ok');
                              }}
                            >
                              <span
                                className="ju-sb-pattern-swatch"
                                style={{
                                  background: pat.background,
                                  backgroundSize: pat.backgroundSize,
                                }}
                              >
                                <span className="ju-sb-pattern-tone">
                                  {pat.tone === 'light' ? '☀️' : '🌙'}
                                </span>
                                {isSelected && <span className="ju-sb-pattern-check">✓</span>}
                              </span>
                              <span className="ju-sb-pattern-name">{pat.name}</span>
                            </button>
                          );
                        })}
                      </div>

                      {filteredBgPatterns.length > patternLimit && (
                        <div style={{ textAlign: 'center', marginTop: '8px' }}>
                          <button
                            type="button"
                            className="btn-glass sm"
                            style={{ fontSize: '12px' }}
                            onClick={() => setPatternLimit((n) => n + 18)}
                          >
                            ดูแพทเทิร์นเพิ่ม (+{Math.min(18, filteredBgPatterns.length - patternLimit)} · เหลือ {filteredBgPatterns.length - patternLimit} ธีม) ▾
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {shell.id === 'card' && !transparentBox && !bgPatternId && (
                  <div className="ju-sb-field">
                    <span>โทนพื้นหลังการ์ดมาตรฐาน</span>
                    <div className="ju-font-pills">
                      {SURFACE_THEMES.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          className={`ju-font-pill ${surfaceId === t.id ? 'is-active' : ''}`}
                          onClick={() => {setLook107(v=>({...v,theme:undefined}));if(form101===1)setForm(0);setSurfaceId(t.id)}}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <label className="ju-sb-field">
                  <span>🖼️ ลิงก์ภาพ หรือ GIF พื้นหลังกล่อง (เว้นว่างถ้าไม่ใช้)</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      className="field sm"
                      style={{ flex: 1, minWidth: 0 }}
                      value={bgImageUrl}
                      onChange={(e) => {setLook107(v=>({...v,theme:undefined}));if(form101===1&&e.target.value)setForm(0);setBgImageUrl(e.target.value); if(e.target.value) setTransparentBox(false);}}
                      placeholder="วางลิงก์ https://... (.gif / .png / .jpg / .webp)"
                    />
                    {bgImageUrl && (
                      <button
                        type="button"
                        className="btn-glass sm"
                        onClick={() => setBgImageUrl('')}
                        title="ล้างภาพพื้นหลัง"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </label>

                <ImageNotice value={bgImageUrl}/>{bgImageUrl.trim() && (
                  <label className="ju-sb-field">
                    <span>ความเข้มแผ่นรองข้อความบนภาพ/GIF ({bgOverlayOpacity}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={85}
                      step={5}
                      value={bgOverlayOpacity}
                      onChange={(e) => setBgOverlayOpacity(Number(e.target.value))}
                    />
                  </label>
                )}

          </div>
          <div className="ju-sb-form-grid" hidden={styleTab!==1}>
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

                <HslControls name="สีหลัก" color={accentColor} change={setAccentColor}/>
                <HslControls name="สีรอง" color={secondaryColor} change={setSecondaryColor}/>
                {/* เส้นกรอบ & สีฟุ้งเรืองแสง (ใช้ได้ทุกทรงกล่อง) */}
                <div className="ju-sb-field">
                  <span>🖼️ เส้นกรอบกล่อง · {BORDER_OPTIONS.length} แบบ</span>
                  <div className="ju-font-pills">
                    <button
                      type="button"
                      className={`ju-font-pill ${form101===1 || borderWidth === 0 ? 'is-active' : ''}`}
                      onClick={() => setBorderWidth(0)}
                    >
                      🚫 ไม่มีเส้นกรอบ
                    </button>
                    {BORDER_OPTIONS.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        className={`ju-font-pill ${form101!==1 && borderWidth > 0 && borderKind === b.id ? 'is-active' : ''}`}
                        onClick={() => {
                          setLook107(v=>({...v,theme:undefined}));if(form101===1)setForm(0);setBorderKind(b.id);
                          if (borderWidth === 0) setBorderWidth(1.5);
                          if (b.id === 'glow' && glowSize === 0) setGlowSize(18);
                        }}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>

                {borderWidth > 0 && (
                  <div className="ju-sb-color-row">
                    <label className="ju-sb-color-pick">
                      <span>🖍️ สีเส้นกรอบ</span>
                      <input
                        type="color"
                        value={borderColor}
                        onChange={(e) => setBorderColor(e.target.value)}
                      />
                      <code>{borderColor}</code>
                    </label>
                    <label className="ju-sb-field" style={{ flex: '1 1 120px' }}>
                      <span>ความหนาเส้น ({borderWidth}px)</span>
                      <input
                        type="range"
                        min={1}
                        max={4}
                        step={0.5}
                        value={borderWidth}
                        onChange={(e) => setBorderWidth(Number(e.target.value))}
                      />
                    </label>
                  </div>
                )}

                <div className="ju-sb-color-row">
                  <label className="ju-sb-color-pick">
                    <span>✨ สีฟุ้งเรืองแสง</span>
                    <input
                      type="color"
                      value={glowColor}
                      onChange={(e) => {
                        setGlowColor(e.target.value);
                        if (glowSize === 0) setGlowSize(16);
                      }}
                    />
                    <code>{glowColor}</code>
                  </label>
                  <label className="ju-sb-field" style={{ flex: '1 1 130px' }}>
                    <span>ความฟุ้ง ({glowSize === 0 ? 'ปิด' : `${glowSize}px`})</span>
                    <input
                      type="range"
                      min={0}
                      max={36}
                      step={2}
                      value={glowSize}
                      onChange={(e) => setGlowSize(Number(e.target.value))}
                    />
                  </label>
                </div>

                {/* มุมเหลี่ยม - โค้งอิสระ 0px - 32px */}
                <div className="ju-sb-field">
                  <span>📐 มุมกล่องเหลี่ยม–โค้ง ({borderRadius === 0 ? '0px เหลี่ยมเป๊ะ' : `${borderRadius}px`})</span>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    step={1}
                    value={borderRadius}
                    onChange={(e) => setBorderRadius(Number(e.target.value))}
                  />
                  <div className="ju-font-pills" style={{ marginTop: '4px' }}>
                    {[
                      { r: 0, lbl: '⬜ เหลี่ยม 0px' },
                      { r: 8, lbl: '8px' },
                      { r: 16, lbl: '16px' },
                      { r: 24, lbl: '24px' },
                      { r: 32, lbl: '🫧 โค้งสุด 32px' },
                    ].map((opt) => (
                      <button
                        key={opt.r}
                        type="button"
                        className={`ju-font-pill ${borderRadius === opt.r ? 'is-active' : ''}`}
                        onClick={() => setBorderRadius(opt.r)}
                      >
                        {opt.lbl}
                      </button>
                    ))}
                  </div>
                </div>

          </div>
          <div className="ju-sb-form-grid" hidden={styleTab!==3}>
                <div className="ju-sb-field">
                  <span>แอนิเมชันกล่อง · 15 แบบ</span>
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
                    <span>ความเร็วแอนิเมชัน ({motionSpeed.toFixed(1)} วินาที)</span>
                    <input
                      type="range"
                      min={0.8}
                      max={4.0}
                      step={0.2}
                      value={motionSpeed}
                      onChange={(e) => setMotionSpeed(Number(e.target.value))}
                    />
                  </label>
                )}

          </div>
          <div className="ju-sb-form-grid" hidden={styleTab!==2}>
                <div className="ju-sb-field ju-sb-font-picker">
                  <div className="ju-sb-panel-head" style={{ gap: '6px' }}>
                    <span>🔤 คลังฟอนต์ ({FONTS.length} ฟอนต์ · เทสใน Rubii แล้ว)</span>
                    <button
                      type="button"
                      className={splitFontMode ? 'jelly sm' : 'btn-glass sm'}
                      style={{ fontSize: '11px', padding: '3px 9px' }}
                      onClick={() => {
                        setSplitFontMode((v) => !v);
                        setFontTarget('heading');
                      }}
                    >
                      {splitFontMode ? '✨ แยกหัวข้อ + เนื้อหา' : '1 ฟอนต์ทั้งกล่อง (กดแยกได้)'}
                    </button>
                  </div>

                  {splitFontMode && (
                    <div className="ju-sb-font-target-tabs">
                      <button
                        type="button"
                        className={`ju-font-pill ${fontTarget === 'heading' ? 'is-active' : ''}`}
                        onClick={() => setFontTarget('heading')}
                      >
                        หัวข้อ: <b>{headingFontObj.family}</b>
                      </button>
                      <button
                        type="button"
                        className={`ju-font-pill ${fontTarget === 'body' ? 'is-active' : ''}`}
                        onClick={() => setFontTarget('body')}
                      >
                        เนื้อหา: <b>{bodyFontObj.family}</b>
                      </button>
                    </div>
                  )}

                  <input
                    className="field sm"
                    value={fontSearch}
                    onChange={(e) => {
                      setFontSearch(e.target.value);
                      setFontLimit(24);
                    }}
                    placeholder="ค้นหาชื่อฟอนต์ เช่น Mali, LINE Seed, Cinzel, SIPA..."
                  />

                  <div className="ju-font-pills">
                    {([
                      { id: 'all', label: `ทั้งหมด (${FONTS.length})` },
                      { id: 'th', label: '🇹🇭 ไทย / สองภาษา' },
                      { id: 'en', label: '🇬🇧 อังกฤษล้วน' },
                    ] as const).map((lf) => (
                      <button
                        key={lf.id}
                        type="button"
                        className={`ju-font-pill ${fontLangFilter === lf.id ? 'is-active' : ''}`}
                        onClick={() => {
                          setFontLangFilter(lf.id);
                          setFontLimit(24);
                        }}
                      >
                        {lf.label}
                      </button>
                    ))}
                  </div>

                  <div className="ju-sb-symbol-cats">
                    {FONT_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        className={`ju-font-pill ${fontCatFilter === cat.id ? 'is-active' : ''}`}
                        onClick={() => {
                          setFontCatFilter(cat.id);
                          setFontLimit(24);
                        }}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="ju-sb-font-list">
                    {filteredFonts.length === 0 ? (
                      <div className="muted small" style={{ padding: '10px', textAlign: 'center' }}>
                        ไม่พบฟอนต์ที่ตรงกับ "{fontSearch}"
                      </div>
                    ) : (
                      visibleFonts.map((f) => {
                        const activeId = !splitFontMode
                          ? headingFontId
                          : fontTarget === 'heading'
                          ? headingFontId
                          : bodyFontId;
                        const isSelected = f.id === activeId;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            className={`ju-sb-font-row ${isSelected ? 'is-active' : ''}`}
                            onClick={() => pickFont(f.id)}
                          >
                            <span
                              className="ju-sb-font-name"
                              style={{
                                fontFamily: `'${f.family}', ${f.fallback}`,
                                fontSize: f.sizeBoost ? `${13 + f.sizeBoost}px` : '14px',
                                fontWeight: 400,
                              }}
                            >
                              {f.label}
                            </span>
                            <span className="ju-sb-catalog-badges">
                              <span className="ju-sb-tag-chip">
                                {f.lang === 'en' ? 'EN' : f.lang === 'th' ? 'TH' : 'TH+EN'}
                              </span>
                              {isSelected && <span className="ju-sb-batch-pill">✓ ใช้อยู่</span>}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {filteredFonts.length > fontLimit && (
                    <div style={{ textAlign: 'center', marginTop: '4px' }}>
                      <button
                        type="button"
                        className="btn-glass sm"
                        style={{ fontSize: '11.5px' }}
                        onClick={() => setFontLimit((n) => n + 24)}
                      >
                        ดูฟอนต์เพิ่ม (+{Math.min(24, filteredFonts.length - fontLimit)} · เหลือ {filteredFonts.length - fontLimit}) ▾
                      </button>
                    </div>
                  )}
                </div>

          </div>
        </section>
        <section className="ju-sb-soft-panel">
          <Link119 vault={vault} go={go} pack={generated.rubiiPack} code={snapshot} restore={restore} blocked={!!error109||!!error108||fontCount>8}/>
          <div className="jv-actions">
            <button type="button" className="jelly sm" disabled={!!error109||!!error108||fontCount>8} onClick={()=>onVault(generated.rubiiPack)}>💾 เก็บเข้าตู้ของฉัน</button>
            <button type="button" className="btn-glass sm" onClick={openVault}>เปิดตู้ →</button>
          </div>
          <small>{shell.icon} {shell.name} · {stylePrefix.toUpperCase()}</small>
                <label className="ju-sb-check" style={{ paddingTop: '2px' }}>
                  <input
                    type="checkbox"
                    checked={enableFooterGuardRegex}
                    onChange={(e) => setEnableFooterGuardRegex(e.target.checked)}
                  />
                  <span>🛡️ เพิ่มกฎ Regex กันแท็กหลุด ({stylePrefix}-cleanup)</span>
                </label>
            {/* APPLY TO RUBII — 2 CLEAN PATHS WITH BEGINNER-FRIENDLY EXPLANATION */}
            <div hidden={!!error109||!!error108||fontCount>8} className="ju-sb-apply-box" style={error109||error108||fontCount>8?{display:"none"}:undefined}>
              <div className="ju-sb-apply-label">
                <b>นำไปใช้ใน Rubii (เลือกวิธีที่ถนัด)</b>
                <small className="muted">
                  {generated.tagDecorators.length} แท็ก · CSS · {generated.regexRules.length} Regex
                </small>
              </div>

              <div className="ju-sb-apply-cards" role="tablist" aria-label="เลือกวิธีนำไปใช้ใน Rubii">
                <button
                  type="button"
                  role="tab"
                  aria-selected={installMethod === 'json'}
                  className={`ju-sb-apply-card ${installMethod === 'json' ? 'is-active' : ''}`}
                  onClick={() => setInstallMethod((m) => (m === 'json' ? 'none' : 'json'))}
                >
                  <div className="ju-sb-apply-card-top">
                    <b>📦 ดาวน์โหลด .json</b>
                    <span className="ju-sb-batch-pill">แนะนำมือใหม่</span>
                  </div>
                  <small className="muted">
                    โหลดไฟล์เดียวจบ แล้วกด "นำเข้า" ในหน้าตกแต่งของ Rubii ทีเดียวครบทุกช่อง ไม่ต้องก๊อปเอง
                  </small>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={installMethod === 'manual'}
                  className={`ju-sb-apply-card ${installMethod === 'manual' ? 'is-active' : ''}`}
                  onClick={() => setInstallMethod((m) => (m === 'manual' ? 'none' : 'manual'))}
                >
                  <div className="ju-sb-apply-card-top">
                    <b>📋 ก๊อปวางทีละช่อง</b>
                  </div>
                  <small className="muted">
                    แยกโค้ดแท็ก / CSS / Regex / พรอมต์ให้ก๊อปไปวางเองทีละช่อง เหมาะสำหรับเอาไปผสมกับโค้ดเดิมที่มีอยู่แล้ว
                  </small>
                </button>
              </div>
            </div>

            {installMethod === 'json' && (
              <div className="ju-sb-json-soon">
                <p className="muted small" style={{ margin: '0 0 10px', lineHeight: 1.55 }}>
                  แพ็คครบทั้ง <b>แท็กตกแต่ง + CSS + Regex + พรอมต์ + ข้อความเทสต์</b> (<code>rubii-style-pack</code> v1) อัปโหลดเข้า Rubii ทีเดียวได้เลย
                </p>

                <div className="ju-sb-form-grid" style={{ marginBottom: '12px' }}>
                  <label className="ju-sb-field">
                    <span>ชื่อแพ็ก (name)</span>
                    <input
                      className="field sm"
                      value={packNameCustom}
                      onChange={(e) => setPackNameCustom(e.target.value)}
                      placeholder={generated.resolvedPackName}
                    />
                  </label>
                  <label className="ju-sb-field">
                    <span>แนะนำสั้นๆ (intro)</span>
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
                    📦 ดาวน์โหลด .json
                  </button>
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() =>
                      void copyText('json-pack', generated.rubiiPackJsonText, 'โค้ด .json')
                    }
                  >
                    {copiedKey === 'json-pack' ? '✓ คัดลอกแล้ว' : '📋 คัดลอกโค้ด .json'}
                  </button>
                </div>

                <details style={{ marginTop: '6px' }}>
                  <summary style={{ cursor: 'pointer', fontSize: '12px', fontWeight: 700 }}>
                    👀 ดูตัวอย่างไฟล์ .json
                  </summary>
                  <pre className="ju-sb-pre" style={{ marginTop: '8px', maxHeight: '240px' }}>
                    {generated.rubiiPackJsonText}
                  </pre>
                </details>
              </div>
            )}

            {installMethod === 'manual' && (
              <div style={{ display: 'grid', gap: '12px', marginTop: '10px', minWidth: 0 }}>
                {/* 1. แท็กตกแต่ง */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>1. แท็กตกแต่ง ({generated.tagDecorators.length} แท็ก)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() =>
                        void copyText('all-dec', generated.allDecoratorsCopyText, 'โพยแท็กตกแต่งทั้งหมด')
                      }
                    >
                      {copiedKey === 'all-dec' ? '✓ คัดลอกแล้ว' : '📋 ก๊อปทั้งหมด'}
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
                          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn-glass sm"
                              style={{ padding: '3px 8px', fontSize: '11px' }}
                              onClick={() =>
                                void copyText(`tname-${dec.id}`, dec.tagName, `ชื่อแท็ก ${dec.tagName}`)
                              }
                            >
                              {copiedKey === `tname-${dec.id}` ? '✓ ชื่อแท็ก' : 'ชื่อแท็ก'}
                            </button>
                            <button
                              type="button"
                              className="btn-glass sm"
                              style={{ padding: '3px 8px', fontSize: '11px' }}
                              onClick={() =>
                                void copyText(`trep-${dec.id}`, dec.replacement, `โค้ดแทนที่ ${dec.tagName}`)
                              }
                            >
                              {copiedKey === `trep-${dec.id}` ? '✓ โค้ด' : 'โค้ดแทนที่'}
                            </button>
                          </div>
                        </div>
                        <pre className="ju-sb-dec-html">{dec.replacement}</pre>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. CSS ส่วนกลาง */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>2. CSS ส่วนกลาง (Global CSS)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('css', generated.globalCss, 'CSS ส่วนกลาง')}
                    >
                      {copiedKey === 'css' ? '✓ คัดลอกแล้ว' : '📋 ก๊อป CSS'}
                    </button>
                  </div>
                  <pre className="ju-sb-pre">{generated.globalCss}</pre>
                </div>

                {/* 3. Regex เสริม */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>3. Regex เสริม ({generated.regexRules.length} กฎ)</b>
                  </div>
                  <div className="ju-sb-sub-note">
                    (ใช้กับ: ข้อความตัวละคร · ค้นหาใน: เนื้อหาต้นฉบับรวมแท็กHTML)
                  </div>

                  {generated.regexRules.length === 0 ? (
                    <div className="ju-sb-no-regex-pill">
                      ✨ ชุดนี้ <b>ไม่ต้องตั้งกฎ Regex เลย!</b> วางข้อ 1 และ 2 ก็ใช้ได้ทันที
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gap: '8px', minWidth: 0 }}>
                      {generated.regexRules.map((rule) => (
                        <div key={rule.id} className="ju-sb-regex-card">
                          <div className="ju-sb-code-head">
                            <span style={{ fontSize: '11.5px', fontWeight: 700 }}>
                              ⚙️ <code>{rule.name}</code>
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
                                {copiedKey === `re-exp-${rule.id}` ? '✓ นิพจน์' : 'นิพจน์'}
                              </button>
                              <button
                                type="button"
                                className="btn-glass sm"
                                style={{ padding: '3px 8px', fontSize: '11px' }}
                                onClick={() =>
                                  void copyText(`re-rep-${rule.id}`, rule.replacement, `ข้อความแทนที่ (${rule.name})`)
                                }
                              >
                                {copiedKey === `re-rep-${rule.id}` ? '✓ แทนที่' : 'แทนที่'}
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

                {/* 4. พรอมต์ที่ใช้คู่กัน */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>4. พรอมต์ (System Prompt)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('prompt', generated.systemPrompt, 'พรอมต์ที่ใช้คู่กัน')}
                    >
                      {copiedKey === 'prompt' ? '✓ คัดลอกแล้ว' : '📋 ก๊อปพรอมต์'}
                    </button>
                  </div>
                  <pre className="ju-sb-pre">{generated.systemPrompt}</pre>
                </div>

                {/* 5. ข้อความเทสต์ */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>5. ข้อความเทสต์</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('test', generated.testText, 'ข้อความเทสต์')}
                    >
                      {copiedKey === 'test' ? '✓ คัดลอกแล้ว' : '📋 ก๊อปเทสต์'}
                    </button>
                  </div>
                  <pre className="ju-sb-pre">{generated.testText}</pre>
                </div>
              </div>
            )}
        </section>
      </EditDesk>
      <footer className="foot153">
       <button disabled={!!error109||!!error108||fontCount>8} onClick={()=>onVault(generated.rubiiPack)}><img alt="" src="/juju-v138/01-menu/vault.webp"/> เก็บเข้าตู้</button>
       <button className="ruby153" disabled={!!error109||!!error108||fontCount>8} onClick={()=>{const file=downloadRubiiStylePackJson(generated.rubiiPack,generated.rubiiPackFilename);onNotify('ดาวน์โหลด '+file,'ok')}}>⤓ ส่งออก JSON</button>
      </footer>
    </div>,document.body
  );
};
