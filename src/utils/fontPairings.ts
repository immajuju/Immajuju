import { CodeEntry } from '../data/seedData';

export interface FontPairPreset {
  id: string;
  label: string;
  icon: string;
  vibe: string;
  googleFontsUrl: string;
  displayFont: string;
  bodyFont: string;
}

export const FONT_PAIR_PRESETS: FontPairPreset[] = [
  {
    id: 'original',
    label: 'เดิมของการ์ด',
    icon: '✨',
    vibe: 'ใช้ฟอนต์ต้นฉบับ',
    googleFontsUrl: '',
    displayFont: '',
    bodyFont: '',
  },
  {
    id: 'editorial-lux',
    label: 'หรู Editorial',
    icon: '🏛️',
    vibe: 'นิตยสารหรู · คมแพง',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=Noto+Serif+Thai:wght@500;700&display=swap',
    displayFont: "'Cormorant Garamond', 'Noto Serif Thai', serif",
    bodyFont: "'IBM Plex Sans Thai', sans-serif",
  },
  {
    id: 'sweet-coquette',
    label: 'หวาน Coquette',
    icon: '🎀',
    vibe: 'ละมุนคุณหนู · หวานฟุ้ง',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Mali:wght@400;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap',
    displayFont: "'Playfair Display', 'Mali', serif",
    bodyFont: "'Mali', sans-serif",
  },
  {
    id: 'y2k-pixel',
    label: 'Y2K พิกเซล',
    icon: '👾',
    vibe: 'ไซเบอร์ 2000s · เกมเรโทร',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;600;700&family=Silkscreen:wght@400;700&display=swap',
    displayFont: "'Silkscreen', 'Chakra Petch', monospace",
    bodyFont: "'Chakra Petch', sans-serif",
  },
  {
    id: 'clean-modern',
    label: 'คลีนโมเดิร์น',
    icon: '🫧',
    vibe: 'อ่านง่าย · มินิมอล',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&family=Prompt:wght@500;600;700&display=swap',
    displayFont: "'Plus Jakarta Sans', 'Prompt', sans-serif",
    bodyFont: "'Noto Sans Thai', sans-serif",
  },
  {
    id: 'cute-handwrite',
    label: 'ลายมือน่ารัก',
    icon: '✏️',
    vibe: 'ไดอารี่ · สมุดโน้ต',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Itim&family=Sriracha&display=swap',
    displayFont: "'Fredoka', 'Sriracha', cursive",
    bodyFont: "'Itim', sans-serif",
  },
  {
    id: 'dark-gothic',
    label: 'ดาร์กโกธิก',
    icon: '🥀',
    vibe: 'แฟนตาซี · ลึกลับ',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Athiti:wght@400;500;600;700&family=Charm:wght@700&family=Cinzel:wght@600;700&display=swap',
    displayFont: "'Cinzel', 'Charm', serif",
    bodyFont: "'Athiti', serif",
  },
];

export function getFontPairPreset(pairId: string): FontPairPreset {
  return FONT_PAIR_PRESETS.find((p) => p.id === pairId) || FONT_PAIR_PRESETS[0];
}

export function buildFontRulesOnlyCss(pairId: string): string {
  const pair = getFontPairPreset(pairId);
  if (!pair || pair.id === 'original' || !pair.bodyFont) return '';
  return `/* Immajuju Live Font Pair: ${pair.label} */
body, p, span, div, li, td, th, a, button, input, textarea {
  font-family: ${pair.bodyFont} !important;
}
h1, h2, h3, h4, .title, [class*="title"], [class*="name"], [class*="head"], [class*="hero"] {
  font-family: ${pair.displayFont} !important;
}
code, pre, [class*="mono"], [class*="icon"], .fa, .fas, .far, .fab {
  font-family: inherit;
}`;
}

export function buildFontFullCssBlock(pairId: string): string {
  const pair = getFontPairPreset(pairId);
  if (!pair || pair.id === 'original' || !pair.googleFontsUrl) return '';
  return `@import url('${pair.googleFontsUrl}');\n${buildFontRulesOnlyCss(pairId)}`;
}

/**
 * Returns a copy of `code` with the chosen Thai–English Google Font pair
 * cleanly embedded in `codeCss` and/or `codeHtml` so Copy Code works out-of-the-box in Rubii AI.
 */
export function applyFontPairingToCode(code: CodeEntry, pairId: string): CodeEntry {
  if (!pairId || pairId === 'original') return code;
  const fullCss = buildFontFullCssBlock(pairId);
  if (!fullCss) return code;

  const next: CodeEntry = { ...code };

  if (typeof next.codeCss === 'string' && next.codeCss.trim()) {
    next.codeCss = `${fullCss}\n\n${next.codeCss}`;
  }

  if (typeof next.codeHtml === 'string' && next.codeHtml.trim()) {
    const styleTag = `<style id="ju-font-pair">\n${fullCss}\n</style>`;
    if (/<\/head>/i.test(next.codeHtml)) {
      next.codeHtml = next.codeHtml.replace(/<\/head>/i, `${styleTag}\n</head>`);
    } else {
      next.codeHtml = `${styleTag}\n${next.codeHtml}`;
    }
  }

  return next;
}
