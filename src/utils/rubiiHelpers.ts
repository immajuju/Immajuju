/**
 * Pure helper utilities for immajuju Rubii Code Hub:
 * - ImageKit WebP eager transformation
 * - Master Profile Auto-Parser (extracts Name, Age, Race/Role, MBTI, Likes, Dislikes, Secret, Bio, Extra Tags)
 * - 2-Channel Character Card Code Generator (1: HTML+JS for Blurb/คำโปรย, 2: Global CSS without <style>)
 * - Shareable Deep-Link URL builder with auto-scroll/highlight slug support
 * - Variable template substitution & Regex preview engine
 * - Code Doctor & Link Inspector (detects <style> tags in CSS, unsafe page links, unclosed HTML tags, CSS collisions)
 * - CSS Bundler & Merger (combines multiple Rubii codes into a single clean Global CSS + Tag/Regex install pack)
 * - Magic Color Palette Presets for instant restyling
 */

export interface CharacterImageItem {
  id: string;
  url: string;
  caption?: string;
}

export interface ContactLinkItem {
  id: string;
  label: string;
  url: string;
}

export interface ParsedMasterProfile {
  name: string;
  subtitle: string;
  age: string;
  speciesOrRole: string;
  mbti: string;
  heightOrBirthday: string;
  likes: string;
  dislikes: string;
  secret: string;
  personality: string;
  extraTags: string[];
}

export interface CardGeneratorConfig {
  prefix: string;
  accentColor: string;
  accentGlow: string;
  cardTheme: 'dark-coquette' | 'ivory-lace';
  images: CharacterImageItem[];
  profile: ParsedMasterProfile;
  creatorNote: string;
  contacts: ContactLinkItem[];
}

export interface MagicPalettePreset {
  id: string;
  name: string;
  label: string;
  emoji: string;
  subtitle: string;
  accent: string;
  accent2: string;
  glow: string;
  bg: string;
  cardTheme: 'dark-coquette' | 'ivory-lace';
  theme: 'dark-coquette' | 'ivory-lace';
  swatchGrad: string;
}

export const MAGIC_PALETTE_PRESETS: MagicPalettePreset[] = [
  {
    id: 'bratty-fairy',
    name: 'Bratty Fairy',
    label: 'Bratty Fairy',
    emoji: '🧚',
    subtitle: 'ชมพูมุก × ม่วงลาเวนเดอร์',
    accent: '#f4b8d4',
    accent2: '#b9a5dc',
    glow: '#b9a5dc',
    bg: '#2a1638',
    cardTheme: 'dark-coquette',
    theme: 'dark-coquette',
    swatchGrad: 'linear-gradient(135deg, #f4b8d4, #b9a5dc, #46235c)',
  },
  {
    id: 'midnight-plum',
    name: 'Midnight Plum',
    label: 'Midnight Plum',
    emoji: '🔮',
    subtitle: 'ม่วงพลัมรัตติกาล × กุหลาบหม่น',
    accent: '#e58fb6',
    accent2: '#8a6bc9',
    glow: '#8a6bc9',
    bg: '#1b0e26',
    cardTheme: 'dark-coquette',
    theme: 'dark-coquette',
    swatchGrad: 'linear-gradient(135deg, #e58fb6, #6e45a3, #1b0e26)',
  },
  {
    id: 'ivory-lace',
    name: 'Ivory Swan Lace',
    label: 'Ivory Swan Lace',
    emoji: '🦢',
    subtitle: 'ครีมงาช้าง × ลูกไม้ชมพูตุ่น',
    accent: '#c58bd0',
    accent2: '#e58fb6',
    glow: '#e58fb6',
    bg: '#fffaf5',
    cardTheme: 'ivory-lace',
    theme: 'ivory-lace',
    swatchGrad: 'linear-gradient(135deg, #fffaf5, #f4c2da, #c58bd0)',
  },
  {
    id: 'crimson-vampire',
    name: 'Velvet Vampire',
    label: 'Velvet Vampire',
    emoji: '🥀',
    subtitle: 'แดงทับทิม × กุหลาบดำ',
    accent: '#f48ca4',
    accent2: '#b5385c',
    glow: '#b5385c',
    bg: '#2b0b18',
    cardTheme: 'dark-coquette',
    theme: 'dark-coquette',
    swatchGrad: 'linear-gradient(135deg, #ffd4de, #d4486e, #2b0b18)',
  },
  {
    id: 'moon-glass',
    name: 'Celestial Moon',
    label: 'Celestial Moon',
    emoji: '🌙',
    subtitle: 'ฟ้าเงินจันทรา × ม่วงอเมทิสต์',
    accent: '#b8d4f8',
    accent2: '#b698f0',
    glow: '#b698f0',
    bg: '#1c1538',
    cardTheme: 'dark-coquette',
    theme: 'dark-coquette',
    swatchGrad: 'linear-gradient(135deg, #dff0ff, #b698f0, #1c1538)',
  },
];

/**
 * Converts ImageKit URLs to WebP format with eager optimization so they load fast without layout shift.
 */
export function toFastWebp(url: string): string {
  const clean = (url || '').trim();
  if (!clean) return '';
  if (/\.(mov|mp4|webm|m4v)(\?|$)/i.test(clean)) {
    return clean;
  }
  if (clean.includes('ik.imagekit.io')) {
    if (clean.includes('tr=')) return clean;
    const sep = clean.includes('?') ? '&' : '?';
    return `${clean}${sep}tr=f-webp,q-85`;
  }
  return clean;
}

/**
 * Automatically parses raw Master Profile text (Thai or English key-value lines, bullets, or freeform text)
 * into structured character profile fields immediately.
 */
export function parseMasterProfileText(rawText: string): ParsedMasterProfile {
  const result: ParsedMasterProfile = {
    name: 'Kael Noctis',
    subtitle: '♱ เจ้าชายรัตติกาลผู้เฝ้าห้องสมุดต้องมนตร์',
    age: '24 ปี',
    speciesOrRole: 'Vampire Noble',
    mbti: 'INFJ-A',
    heightOrBirthday: '186 cm · 31 Oct',
    likes: 'ชาเอิร์ลเกรย์ร้อน, กลิ่นหนังสือเก่า, คืนเดือนมืด',
    dislikes: 'แสงแดดจัด, เสียงดังโวยวาย, คนผิดสัญญา',
    secret: 'แอบเก็บกุหลาบดำและจดหมายที่ไม่เคยส่งไว้ในลิ้นชักชั้นในสุด… เพื่อรอคุณคนเดียว',
    personality: 'ภายนอกดูเย็นชาและพูดน้อย แต่จริง ๆ ขี้หวงและจำทุกรายละเอียดของคุณได้แม่น',
    extraTags: ['เย็นชาแต่คลั่งรัก', 'สายเปย์เงียบๆ', 'ห้องสมุดรัตติกาล'],
  };

  const lines = (rawText || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^[\s•\-✦★♡❖*]+/, '').trim())
    .filter(Boolean);

  if (lines.length === 0) return result;

  const extra: string[] = [];
  const unmatchedLines: string[] = [];

  for (const line of lines) {
    const kvMatch = line.match(/^([^:：\-—]{1,32})\s*[:：\-—]\s*(.+)$/);
    if (kvMatch) {
      const key = kvMatch[1].trim().toLowerCase();
      const val = kvMatch[2].trim();
      if (!val) continue;

      if (/^(ชื่อ|name|ตัวละคร|char|character)/i.test(key)) {
        result.name = val;
      } else if (/^(ฉายา|คำโปรย|title|subtitle|quote|สโลแกน)/i.test(key)) {
        result.subtitle = val;
      } else if (/^(อายุ|age)/i.test(key)) {
        result.age = val;
      } else if (/^(เผ่า|เผ่าพันธุ์|อาชีพ|สถานะ|บทบาท|species|race|role|class|occupation)/i.test(key)) {
        result.speciesOrRole = val;
      } else if (/^(mbti|ไทป์|บุคลิกภาพ)/i.test(key)) {
        result.mbti = val.toUpperCase();
      } else if (/^(ส่วนสูง|วันเกิด|สูง|height|birthday|bday|dob)/i.test(key)) {
        result.heightOrBirthday = val;
      } else if (/^(ชอบ|สิ่งที่ชอบ|ของชอบ|likes?|favorite)/i.test(key)) {
        result.likes = val;
      } else if (/^(ไม่ชอบ|สิ่งที่ไม่ชอบ|เกลียด|สิ่งที่เกลียด|dislikes?|hate)/i.test(key)) {
        result.dislikes = val;
      } else if (/^(ความลับ|จุดอ่อน|ลับ|secret|hidden)/i.test(key)) {
        result.secret = val;
      } else if (/^(นิสัย|บุคลิก|ข้อมูล|ประวัติ|personality|bio|about)/i.test(key)) {
        result.personality = val;
      } else if (/^(แท็ก|tags?|แนว|หมวด)/i.test(key)) {
        const splitTags = val
          .split(/[,/#·|]+/)
          .map((t) => t.trim())
          .filter(Boolean);
        extra.push(...splitTags);
      } else {
        extra.push(`${kvMatch[1].trim()}: ${val}`);
      }
    } else {
      const mbtiInline = line.match(/\b([IE][NS][FT][JP](?:-[AT])?)\b/i);
      if (mbtiInline) {
        result.mbti = mbtiInline[1].toUpperCase();
      }
      const hashtags = line.match(/#([^\s#]+)/g);
      if (hashtags) {
        extra.push(...hashtags.map((h) => h.slice(1)));
      } else {
        unmatchedLines.push(line);
      }
    }
  }

  if (unmatchedLines.length > 0 && !rawText.includes(':')) {
    result.name = unmatchedLines[0] || result.name;
    if (unmatchedLines[1]) result.subtitle = unmatchedLines[1];
    if (unmatchedLines[2]) result.personality = unmatchedLines.slice(2).join(' ');
  }

  if (extra.length > 0) {
    result.extraTags = Array.from(new Set(extra)).slice(0, 6);
  }

  return result;
}

/**
 * Generates strictly 2 code outputs for Character Recommendation Cards:
 * 1. htmlJs: HTML + inline JS for placing in the Character Blurb (ช่องคำโปรย)
 * 2. globalCss: Pure CSS without <style></style> tags for placing in Global CSS (CSS ส่วนกลาง)
 */
export function generateTwoChannelCardCode(cfg: CardGeneratorConfig): {
  htmlJs: string;
  globalCss: string;
} {
  const p = cfg.profile;
  const cls = (cfg.prefix || 'ju-card').replace(/[^a-z0-9_-]/gi, '') || 'ju-card';
  const imgs =
    cfg.images.filter((i) => i.url.trim().length > 0).length > 0
      ? cfg.images.filter((i) => i.url.trim().length > 0)
      : [
          {
            id: 'default-1',
            url: toFastWebp('https://ik.imagekit.io/q3xhbnnn4/2AF7979E-8843-41F1-B088-F47CE7ECA323.png'),
            caption: p.name,
          },
        ];

  const isLight = cfg.cardTheme === 'ivory-lace';
  const bgGrad = isLight
    ? 'linear-gradient(160deg, #fffaf5 0%, #f7e6f0 55%, #edd9f7 100%)'
    : 'linear-gradient(160deg, #1b0e26 0%, #2f1842 55%, #46235c 100%)';
  const textCol = isLight ? '#34183f' : '#fdf4fa';
  const subCol = isLight ? '#6e5179' : '#d8c2e3';
  const boxBg = isLight ? 'rgba(255, 255, 255, 0.76)' : 'rgba(255, 235, 248, 0.08)';
  const boxBorder = isLight ? 'rgba(197, 139, 208, 0.45)' : 'rgba(255, 255, 255, 0.2)';

  const gallerySlidesHtml = imgs
    .map(
      (img, idx) =>
        `    <div class="${cls}-slide${idx === 0 ? ' is-active' : ''}" data-idx="${idx}">
      <img src="${toFastWebp(img.url)}" alt="${escapeAttr(img.caption || p.name)}" loading="eager" decoding="async">
      ${img.caption ? `<span class="${cls}-cap">${escapeHtml(img.caption)}</span>` : ''}
    </div>`
    )
    .join('\n');

  const galleryDotsHtml =
    imgs.length > 1
      ? `\n  <div class="${cls}-nav">
    <button type="button" class="${cls}-arrow" onclick="(function(btn){var r=btn.closest('.${cls}');var s=r.querySelectorAll('.${cls}-slide');var d=r.querySelectorAll('.${cls}-dot');var c=0;s.forEach(function(el,i){if(el.classList.contains('is-active'))c=i;el.classList.remove('is-active');if(d[i])d[i].classList.remove('is-active')});var n=(c-1+s.length)%s.length;s[n].classList.add('is-active');if(d[n])d[n].classList.add('is-active')})(this)">‹</button>
    <div class="${cls}-dots">${imgs
      .map(
        (_, idx) =>
          `<button type="button" class="${cls}-dot${idx === 0 ? ' is-active' : ''}" onclick="(function(dot,n){var r=dot.closest('.${cls}');r.querySelectorAll('.${cls}-slide').forEach(function(el,i){el.classList.toggle('is-active',i===n)});r.querySelectorAll('.${cls}-dot').forEach(function(el,i){el.classList.toggle('is-active',i===n)})})(this,${idx})"></button>`
      )
      .join('')}</div>
    <button type="button" class="${cls}-arrow" onclick="(function(btn){var r=btn.closest('.${cls}');var s=r.querySelectorAll('.${cls}-slide');var d=r.querySelectorAll('.${cls}-dot');var c=0;s.forEach(function(el,i){if(el.classList.contains('is-active'))c=i;el.classList.remove('is-active');if(d[i])d[i].classList.remove('is-active')});var n=(c+1)%s.length;s[n].classList.add('is-active');if(d[n])d[n].classList.add('is-active')})(this)">›</button>
  </div>`
      : '';

  const tagsHtml = [p.age, p.speciesOrRole, p.mbti, p.heightOrBirthday, ...(p.extraTags || [])]
    .filter(Boolean)
    .map((t) => `<span class="${cls}-tag">✦ ${escapeHtml(t)}</span>`)
    .join('');

  const contactsHtml = (cfg.contacts || [])
    .filter((c) => c.label.trim() || c.url.trim())
    .map(
      (c) =>
        `<a class="${cls}-link" href="${escapeAttr(c.url || '#')}" target="_blank" rel="noopener noreferrer">♡ ${escapeHtml(
          c.label || 'ติดต่อครีเอเตอร์'
        )} ↗</a>`
    )
    .join('\n      ');

  const htmlJs = `<div class="${cls}">
  <div class="${cls}-lace"></div>
  <div class="${cls}-gallery">
${gallerySlidesHtml}
  </div>${galleryDotsHtml}
  <div class="${cls}-head">
    <h2 class="${cls}-title">${escapeHtml(p.name)}</h2>
    <p class="${cls}-sub">${escapeHtml(p.subtitle)}</p>
    <div class="${cls}-tags">${tagsHtml}</div>
  </div>
  <div class="${cls}-body">
    <div class="${cls}-bio">${escapeHtml(p.personality)}</div>
    <div class="${cls}-grid">
      <div class="${cls}-item"><b>♡ สิ่งที่ชอบ</b><span>${escapeHtml(p.likes)}</span></div>
      <div class="${cls}-item"><b>✕ สิ่งที่ไม่ชอบ</b><span>${escapeHtml(p.dislikes)}</span></div>
    </div>
    <button type="button" class="${cls}-secret-btn" onclick="this.nextElementSibling.classList.toggle('is-open');this.classList.toggle('is-open')">
      🗝️ แตะเพื่อเปิดแฟ้มความลับของ ${escapeHtml(p.name)}
    </button>
    <div class="${cls}-secret-box">
      <p>${escapeHtml(p.secret)}</p>
    </div>
  </div>
  <div class="${cls}-foot">
    <div class="${cls}-note">
      <b>💌 โน้ตจากครีเอเตอร์</b>
      <p>${escapeHtml(cfg.creatorNote)}</p>
    </div>
    <div class="${cls}-links">
      ${contactsHtml}
    </div>
  </div>
</div>`;

  const globalCss = `@keyframes ${cls}Float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-4px); }
}
@keyframes ${cls}Pulse {
  0%, 100% { box-shadow: 0 12px 32px -10px ${cfg.accentColor}66, inset 0 1px 0 rgba(255,255,255,0.45); }
  50% { box-shadow: 0 16px 38px -8px ${cfg.accentGlow}88, inset 0 1px 0 rgba(255,255,255,0.75); }
}
.${cls}, .${cls} * {
  box-sizing: border-box;
}
.${cls} {
  position: relative;
  width: 100%;
  max-width: 390px;
  margin: 12px auto;
  padding: 18px 16px 16px;
  border-radius: 26px;
  background: ${bgGrad};
  color: ${textCol};
  font-family: 'IBM Plex Sans Thai', -apple-system, BlinkMacSystemFont, sans-serif;
  border: 1.5px solid ${cfg.accentColor};
  animation: ${cls}Pulse 5s ease-in-out infinite;
  overflow: hidden;
}
.${cls}-lace {
  position: absolute;
  left: 16px;
  right: 16px;
  top: 0;
  height: 7px;
  background: radial-gradient(circle at 50% 0, ${cfg.accentColor} 4px, transparent 5px) 0 0 / 12px 7px repeat-x;
  opacity: 0.75;
  pointer-events: none;
}
.${cls}-gallery {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 20px;
  overflow: hidden;
  border: 1.5px solid ${boxBorder};
  background: rgba(0, 0, 0, 0.2);
}
.${cls}-slide {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: scale(0.97);
  transition: opacity 0.35s ease, transform 0.35s ease;
  pointer-events: none;
}
.${cls}-slide.is-active {
  opacity: 1;
  transform: scale(1);
  pointer-events: auto;
}
.${cls}-slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
  display: block;
}
.${cls}-cap {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background: rgba(20, 11, 29, 0.72);
  color: #ffe6f1;
  backdrop-filter: blur(8px);
}
.${cls}-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 8px;
}
.${cls}-arrow {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid ${cfg.accentColor};
  background: ${boxBg};
  color: ${textCol};
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease;
}
.${cls}-arrow:active {
  transform: scale(0.9);
}
.${cls}-dots {
  display: flex;
  gap: 6px;
}
.${cls}-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  border: 0;
  background: ${subCol};
  opacity: 0.45;
  cursor: pointer;
  transition: all 0.25s ease;
}
.${cls}-dot.is-active {
  width: 20px;
  background: ${cfg.accentColor};
  opacity: 1;
}
.${cls}-head {
  text-align: center;
  margin-top: 12px;
}
.${cls}-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: ${cfg.accentColor};
  letter-spacing: 0.01em;
}
.${cls}-sub {
  margin: 3px 0 10px;
  font-size: 12.5px;
  color: ${subCol};
}
.${cls}-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: center;
}
.${cls}-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  background: ${boxBg};
  border: 1px solid ${boxBorder};
}
.${cls}-body {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.${cls}-bio {
  padding: 10px 12px;
  border-radius: 16px;
  background: ${boxBg};
  border: 1px solid ${boxBorder};
  font-size: 13px;
  line-height: 1.65;
}
.${cls}-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.${cls}-item {
  padding: 9px 11px;
  border-radius: 14px;
  background: ${boxBg};
  border: 1px solid ${boxBorder};
  font-size: 12px;
  line-height: 1.5;
}
.${cls}-item b {
  display: block;
  color: ${cfg.accentColor};
  margin-bottom: 2px;
}
.${cls}-secret-btn {
  width: 100%;
  padding: 10px 14px;
  border-radius: 999px;
  border: 1px solid #fff;
  background: linear-gradient(180deg, #ffe6f1, ${cfg.accentColor});
  color: #34183f;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
  box-shadow: inset 0 -3px 6px rgba(140, 45, 95, 0.28), 0 6px 14px -6px ${cfg.accentColor};
  transition: transform 0.22s ease;
}
.${cls}-secret-btn:active {
  transform: scale(0.95);
}
.${cls}-secret-box {
  max-height: 0;
  opacity: 0;
  overflow: hidden;
  padding: 0 12px;
  border-radius: 14px;
  background: ${boxBg};
  border: 1px dashed transparent;
  font-size: 12.5px;
  transition: all 0.35s ease;
}
.${cls}-secret-box.is-open {
  max-height: 160px;
  opacity: 1;
  padding: 10px 12px;
  border-color: ${cfg.accentColor};
}
.${cls}-secret-box p {
  margin: 0;
}
.${cls}-foot {
  margin-top: 12px;
  padding-top: 11px;
  border-top: 1px dashed ${boxBorder};
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.${cls}-note {
  font-size: 12px;
  color: ${subCol};
  line-height: 1.55;
}
.${cls}-note b {
  color: ${textCol};
  display: block;
  margin-bottom: 2px;
}
.${cls}-note p {
  margin: 0;
}
.${cls}-links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.${cls}-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  text-decoration: none;
  background: ${boxBg};
  border: 1px solid ${cfg.accentColor};
  color: ${textCol};
  transition: transform 0.2s ease;
}
.${cls}-link:active {
  transform: scale(0.94);
}`;

  return { htmlJs, globalCss };
}

/**
 * Builds a direct share link for a specific code slug so clicking or opening the link jumps straight to that code
 * without having to scroll through the catalog.
 */
export function buildDirectCodeShareLink(origin: string, slug: string): string {
  const cleanOrigin = (origin || 'https://immajuju-rubii.app').replace(/\/$/, '');
  const cleanSlug = (slug || '').trim().toLowerCase().replace(/[^a-z0-9ก-๙_-]+/g, '-');
  return `${cleanOrigin}/?jump=${encodeURIComponent(cleanSlug)}#/code/${encodeURIComponent(cleanSlug)}`;
}

export interface CodeDiagnosticItem {
  id?: string;
  level: 'ok' | 'warn' | 'err';
  severity?: 'warn' | 'info';
  title: string;
  detail: string;
  canAutoFix?: boolean;
  autoFixable?: boolean;
}

export interface CodeDoctorReport {
  score: number;
  isHealthy: boolean;
  items: CodeDiagnosticItem[];
  issues: CodeDiagnosticItem[];
  fixedHtml: string;
  fixedCss: string;
}

/**
 * Inspects HTML/JS + Global CSS for common Rubii issues:
 * 1. <style></style> tags left inside Global CSS or mixed inside HTML Blurb
 * 2. Non-direct image URLs (Pinterest pin pages, Tenor view pages, Giphy page links)
 * 3. Markdown code fences ``` left in code
 * 4. ImageKit URLs that can be upgraded to fast WebP
 */
export function diagnoseAndFixRubiiCode(htmlInput: string, cssInput: string): CodeDoctorReport {
  let fixedHtml = (htmlInput || '').trim();
  let fixedCss = (cssInput || '').trim();
  const items: CodeDiagnosticItem[] = [];
  let score = 100;

  // 1. Check markdown fences ```
  if (/```(?:html|css|js)?/i.test(fixedHtml) || /```(?:html|css|js)?/i.test(fixedCss)) {
    score -= 20;
    items.push({
      id: 'markdown-fence',
      level: 'err',
      severity: 'warn',
      title: 'พบเครื่องหมาย ``` (Markdown Code Fence) ติดอยู่ในโค้ด',
      detail: 'ใน Rubii ห้ามมี ``` ครอบโค้ด เพราะจะทำให้ HTML/CSS ไม่แสดงผล ระบบสามารถลบออกให้อัตโนมัติได้',
      canAutoFix: true,
      autoFixable: true,
    });
    fixedHtml = fixedHtml.replace(/```(?:html|css|js)?\n?/gi, '').replace(/```/g, '').trim();
    fixedCss = fixedCss.replace(/```(?:html|css|js)?\n?/gi, '').replace(/```/g, '').trim();
  }

  // 2. Check <style> tags inside CSS or HTML
  if (/<\/?style[^>]*>/i.test(fixedCss)) {
    score -= 25;
    items.push({
      id: 'css-style-tag',
      level: 'err',
      severity: 'warn',
      title: 'พบแท็ก <style></style> ในช่อง CSS ส่วนกลาง',
      detail: 'ช่อง CSS ส่วนกลางของ Rubii ห้ามมีแท็ก <style> ครอบ ระบบสามารถตัดแท็กออกให้เหลือแต่ CSS ล้วนได้ทันที',
      canAutoFix: true,
      autoFixable: true,
    });
    fixedCss = fixedCss.replace(/<\/?style[^>]*>/gi, '').trim();
  }

  const styleInHtmlMatch = fixedHtml.match(/<style[^>]*>([\s\S]*?)<\/style>/gi);
  if (styleInHtmlMatch) {
    score -= 15;
    items.push({
      id: 'html-style-tag',
      level: 'warn',
      severity: 'warn',
      title: 'พบ <style> ปะปนอยู่ในช่องที่ 1 (HTML+JS คำโปรย)',
      detail: 'ควรแยก CSS ไปไว้ในช่องที่ 2 (CSS ส่วนกลาง) เพื่อให้โค้ดคำโปรยสะอาดและแก้ไขง่าย',
      canAutoFix: true,
      autoFixable: true,
    });
    fixedHtml = fixedHtml
      .replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_m, inner) => {
        fixedCss = (fixedCss + '\n\n' + inner.trim()).trim();
        return '';
      })
      .trim();
  }

  // 3. Check webpage image URLs (Pinterest / Tenor / Giphy webpage instead of direct file)
  const allCombined = `${fixedHtml}\n${fixedCss}`;
  if (
    /tenor\.com\/(\w{2}\/)?view\//i.test(allCombined) ||
    /giphy\.com\/gifs\//i.test(allCombined) ||
    /pinterest\.\w+\/pin\//i.test(allCombined)
  ) {
    score -= 25;
    items.push({
      id: 'bad-image-link',
      level: 'err',
      severity: 'warn',
      title: 'พบลิงก์หน้าเว็บ Pinterest / Tenor / Giphy ที่ไม่ใช่ไฟล์รูปโดยตรง',
      detail: 'รูปจะไม่ขึ้นในแอป ให้กดค้างที่รูปแล้วเลือก “คัดลอกที่อยู่รูปภาพ” (ให้ลงท้ายด้วย .gif / .webp / .png)',
      canAutoFix: false,
      autoFixable: false,
    });
  }

  // 4. Check ImageKit URLs without tr=f-webp
  const rawIkRegex = /https:\/\/ik\.imagekit\.io\/[^\s"'<>)]+/g;
  const ikMatches = allCombined.match(rawIkRegex) || [];
  const unoptimizedIk = ikMatches.filter((u) => !u.includes('tr=f-webp'));
  if (unoptimizedIk.length > 0) {
    score -= 10;
    items.push({
      id: 'imagekit-webp',
      level: 'warn',
      severity: 'info',
      title: `พบลิงก์รูป ImageKit ${unoptimizedIk.length} รูปที่ยังไม่ได้แปลงเป็น WebP ความเร็วสูง`,
      detail: 'สามารถอัปเกรดเป็น ?tr=f-webp,q-85 เพื่อโหลดภาพทันทีโดยไม่ต้องรอโหลด',
      canAutoFix: true,
      autoFixable: true,
    });
    fixedHtml = fixedHtml.replace(rawIkRegex, (m) => toFastWebp(m));
    fixedCss = fixedCss.replace(rawIkRegex, (m) => toFastWebp(m));
  }

  const issuesOnly = [...items];

  if (items.length === 0) {
    items.push({
      id: 'all-clean',
      level: 'ok',
      severity: 'info',
      title: 'โค้ดทั้ง 2 ช่องสะอาดและพร้อมใช้งาน 100% ✦',
      detail: 'ไม่พบ <style> เกิน ไม่พบ ``` ค้าง และลิงก์รูปภาพทั้งหมดเป็น WebP/ลิงก์ตรงเรียบร้อย',
    });
  }

  return {
    score: Math.max(0, score),
    isHealthy: issuesOnly.length === 0,
    items,
    issues: issuesOnly,
    fixedHtml,
    fixedCss,
  };
}

export interface BundleSourceItem {
  slug?: string;
  title: string;
  type?: 'card' | 'status_single' | 'tag_regex';
  typeLabel?: string;
  html?: string;
  css?: string;
  prompt?: string;
}

/**
 * Merges multiple selected codes from the user's Magic Basket into a single unified installation bundle:
 * - Combined Global CSS (with clean section headers and zero <style> tags)
 * - Combined Prompt instructions
 * - Combined HTML / Blurb snippets
 */
export function buildCombinedCodeBundle(items: BundleSourceItem[]): {
  combinedCss: string;
  combinedHtml: string;
  combinedPrompt: string;
  mergedCss: string;
  mergedHtml: string;
  mergedPrompts: string;
  fullTextReport: string;
} {
  const cssParts: string[] = [];
  const htmlParts: string[] = [];
  const promptParts: string[] = [];

  items.forEach((item, idx) => {
    const cleanCss = (item.css || '').replace(/<\/?style[^>]*>/gi, '').trim();
    if (cleanCss) {
      cssParts.push(`/* ===== [${idx + 1}] ${item.title} ===== */\n${cleanCss}`);
    }
    const cleanHtml = (item.html || '').trim();
    if (cleanHtml) {
      htmlParts.push(`<!-- ===== [${idx + 1}] ${item.title} ===== -->\n${cleanHtml}`);
    }
    const cleanPrompt = (item.prompt || '').trim();
    if (cleanPrompt) {
      promptParts.push(`# [${idx + 1}] ${item.title}\n${cleanPrompt}`);
    }
  });

  // Hoist shared font sources from every piece before the first selector.
  const imports = new Set<string>(), faces = new Set<string>();
  const rest = cssParts.join('\n\n')
    .replace(/@import\s+(?:url\([^)]*\)|"[^"]*"|'[^']*')[^;]*;/gi,m=>{imports.add(m);return ''})
    .replace(/@font-face\s*\{[^}]*\}/gi,m=>{faces.add(m);return ''});
  const combinedCss = [...imports,...faces,rest].join('\n');
  const combinedHtml = htmlParts.join('\n\n');
  const combinedPrompt = promptParts.join('\n\n');
  const fullTextReport = [
    `==================================================`,
    `✦ แพ็กรวมโค้ดเวทมนตร์จาก immajuju · Rubii Code Hub (${items.length} รายการ)`,
    `==================================================`,
    combinedCss ? `\n[1] CSS ส่วนกลางรวม (ไม่มี <style> วางต่อท้ายได้เลย)\n${combinedCss}` : '',
    combinedHtml ? `\n[2] HTML + JS รวม (สำหรับช่องคำโปรย / โค้ดสถานะ)\n${combinedHtml}` : '',
    combinedPrompt ? `\n[3] คำสั่งหลังบ้าน (Prompt รวม)\n${combinedPrompt}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  return {
    combinedCss,
    combinedHtml,
    combinedPrompt,
    mergedCss: combinedCss,
    mergedHtml: combinedHtml,
    mergedPrompts: combinedPrompt,
    fullTextReport,
  };
}

export function escapeHtml(str: string): string {
  return String(str ?? '').replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[c] || c;
  });
}

export function escapeAttr(str: string): string {
  return escapeHtml(str);
}

export interface TagValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates Rubii Decorative Tag Template HTML:
 * "$1 ต้องอยู่ในเนื้อหาปกติ ห้ามอยู่ในแอตทริบิวต์ <pre>/<code> <style>/<script> หรือ โครงสร้างตาราง"
 */
export function validateDecorativeTagHtml(htmlInput: string): TagValidationResult {
  const html = (htmlInput || '').trim();
  const errors: string[] = [];

  if (!html) {
    errors.push('กรุณาใส่ Template HTML สำหรับแท็กตกแต่ง');
    return { valid: false, errors };
  }

  // 1. Check forbidden <pre> or <code>
  if (/<\/?(?:pre|code)\b/i.test(html)) {
    errors.push('ห้ามใช้แท็ก <pre> หรือ <code> ใน Template HTML ของแท็กตกแต่ง');
  }

  // 2. Check forbidden <style> or <script>
  if (/<\/?(?:style|script)\b/i.test(html)) {
    errors.push('ห้ามใช้แท็ก <style> หรือ <script> ใน Template HTML (ให้ใส่ CSS ในช่อง CSS ส่วนกลางแทน)');
  }

  // 3. Check forbidden table structure tags
  if (/<\/?(?:table|thead|tbody|tfoot|tr|td|th|caption|colgroup|col)\b/i.test(html)) {
    errors.push('ห้ามใช้โครงสร้างตาราง (<table>, <tr>, <td>, <th>) ใน Template HTML (แนะนำให้ใช้ <div> หรือ <span>)');
  }

  // 4. Check if $1 is inside an HTML opening tag attribute (<...$1...>)
  if (/<[^>]*\$1[^>]*>/.test(html)) {
    errors.push('ห้ามวาง $1 ไว้ในแอตทริบิวต์ของแท็ก HTML ($1 ต้องอยู่ในเนื้อหาปกติระหว่างแท็กเท่านั้น)');
  }

  // 5. Check that $1 exists in normal content outside HTML tags
  const contentWithoutTags = html.replace(/<[^>]*>/g, '');
  if (!contentWithoutTags.includes('$1')) {
    errors.push('ต้องมี $1 อยู่ในเนื้อหาปกติของ Template HTML (เช่น <div class="box">$1</div>)');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export interface ParsedSingleBoxRegex {
  expression: string;
  find: string;
  flags: string;
  valid: boolean;
  error?: string;
}

/**
 * Formats a pattern and flags into a single-box `/pattern/flags` string.
 */
export function formatSingleBoxRegex(find: string, flags = 'g'): string {
  const cleanFind = (find || '').trim();
  const cleanFlags = (flags || 'g').trim().replace(/[^gimsuy]/g, '') || 'g';
  if (!cleanFind) return '';
  if (/^\/(.+)\/([gimsuy]*)$/.test(cleanFind)) {
    return cleanFind;
  }
  return `/${cleanFind}/${cleanFlags}`;
}

/**
 * Parses a single-box `/pattern/flags` string into pattern (`find`), `flags`, and validates RegExp compilation.
 */
export function parseSingleBoxRegex(input: string): ParsedSingleBoxRegex {
  const raw = (input || '').trim();
  if (!raw) {
    return {
      expression: '',
      find: '',
      flags: 'g',
      valid: false,
      error: 'กรุณากรอกนิพจน์ /pattern/flags',
    };
  }

  let find = raw;
  let flags = 'g';

  // Match /pattern/flags (supports multiline or escaped slashes inside pattern)
  const slashMatch = raw.match(/^\/([\s\S]+)\/([a-zA-Z]*)$/);
  if (slashMatch) {
    find = slashMatch[1];
    flags = slashMatch[2] || 'g';
  }

  // Validate flags and RegExp compilation
  try {
    // eslint-disable-next-line no-new
    new RegExp(find, flags);
    return {
      expression: `/${find}/${flags}`,
      find,
      flags,
      valid: true,
    };
  } catch (err) {
    return {
      expression: raw,
      find,
      flags,
      valid: false,
      error: `รูปแบบนิพจน์ Regex ไม่ถูกต้อง: ${(err as Error).message}`,
    };
  }
}

/**
 * Formats Global CSS with clear part-separated comments for each Decorative Tag and Regex rule,
 * stripping any accidental <style></style> tags.
 */
export function formatPartCommentedGlobalCss(
  currentCss: string,
  tags: { name: string }[],
  rules: { name: string }[]
): string {
  const cleaned = (currentCss || '').replace(/<\/?style[^>]*>/gi, '').trim();
  const sections: string[] = [];

  tags.forEach((tg, i) => {
    const tagName = (tg.name || `tag${i + 1}`).trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!tagName) return;
    const header = `/* ===== [พาร์ทแท็กตกแต่ง ${i + 1}] <${tagName}> ===== */`;
    const classRule = `.${tagName} {\n  display: inline-block;\n  padding: 10px 16px;\n  border-radius: 18px;\n  background: linear-gradient(135deg, {{accent}}, {{accent2}});\n  color: #3a1d4a;\n  font-weight: 600;\n}`;
    if (!cleaned.includes(`.${tagName}`)) {
      sections.push(`${header}\n${classRule}`);
    }
  });

  rules.forEach((r, i) => {
    const rName = (r.name || `Regex ที่ ${i + 1}`).trim();
    const header = `/* ===== [พาร์ท Regex ${i + 1}] ${rName} ===== */`;
    if (!cleaned.includes(rName) && sections.length === 0 && i === 0 && !cleaned) {
      sections.push(`${header}\n.regex-box {\n  padding: 10px 14px;\n  border-radius: 16px;\n}`);
    }
  });

  if (!cleaned) {
    return sections.join('\n\n');
  }

  // If existing CSS has no part comment header yet, add a top part comment and append any missing tag classes
  const hasPartComment = /\/\*\s*=====/i.test(cleaned);
  const baseBlock = hasPartComment
    ? cleaned
    : `/* ===== [พาร์ทที่ 1] CSS ส่วนกลางหลัก ===== */\n${cleaned}`;

  return [baseBlock, ...sections].filter(Boolean).join('\n\n');
}

/**
 * Generates a backend prompt instruction (คำสั่งหลังบ้าน) paired with the configured Decorative Tags and Regex rules.
 */
export function generateTagRegexBackendPrompt(
  tags: { name: string; applyTo?: 'char' | 'user' | 'all' }[],
  rules: { name: string; applyTo?: 'char' | 'user' | 'all'; expression?: string; find?: string }[]
): string {
  const lines: string[] = ['[คำสั่งควบคุมแท็กตกแต่งและรูปแบบข้อความ (Tag & Regex)]'];

  tags.forEach((t) => {
    const cleanName = (t.name || '').trim();
    if (!cleanName) return;
    const who =
      t.applyTo === 'user'
        ? 'เมื่อแสดงข้อความหรือบทพูดของ {{user}}'
        : t.applyTo === 'all'
          ? 'ทั้งข้อความของ {{char}} และ {{user}}'
          : 'เมื่อ {{char}} พูดหรือแสดงข้อความสำคัญ';
    lines.push(`- ${who} ให้ครอบเนื้อหาด้วยแท็ก <${cleanName}>เนื้อหาข้างใน</${cleanName}> เสมอ`);
  });

  rules.forEach((r) => {
    const rName = (r.name || '').trim();
    if (!rName) return;
    const who =
      r.applyTo === 'user'
        ? 'ข้อความผู้ใช้'
        : r.applyTo === 'all'
          ? 'ข้อความทั้งหมด'
          : 'ข้อความตัวละคร';
    lines.push(`- กฎ "${rName}" (${who}): รักษารูปแบบข้อความให้ตรงตามแพตเทิร์น ${r.expression || `/${r.find || ''}/g`}`);
  });

  lines.push('- ห้ามใส่ ``` (Markdown Code Fence) ครอบแท็กเด็ดขาด และต้องปิดแท็กให้ครบทุกครั้ง');
  return lines.join('\n');
}

