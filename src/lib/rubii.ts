import { TAG_SLOTS } from '../config';

export type Tag = { name: string; apply_to: string; template: string };
export type Rule = { name: string; apply_to: string; matches_in: string; expression: string; replacement: string };
export type CodeData = { global_css: string; tags: Tag[]; regex_rules: Rule[]; prompt: string };
export type Custom = { urls: Record<string, string>; colors: Record<string, string>; texts: Record<string, string> };

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function parseRegex(expr = ''): RegExp | null {
  const m = expr.trim().match(/^\/([\s\S]+)\/([a-z]*)$/);
  if (!m) return null;
  try { return new RegExp(m[1], [...new Set(m[2].replace(/[^gimsuy]/g, ''))].join('')); } catch { return null; }
}

function fillSlot(tpl: string, inner: string) {
  for (const s of TAG_SLOTS) if (tpl.includes(s)) return tpl.split(s).join(inner);
  return tpl + inner;
}

/** จำลองลำดับของ Rubii: Regex (raw) → แท็กตกแต่ง → แทน {{user}}/{{char}} */
export function renderMessage(input: string, code: CodeData, vars: { user: string; char: string }) {
  let out = input ?? '';
  for (const r of code.regex_rules ?? []) {
    const re = parseRegex(r.expression);
    if (re) out = out.replace(re, r.replacement ?? '');
  }
  for (const t of code.tags ?? []) {
    const name = t.name?.trim();
    if (!name) continue;
    const re = new RegExp(`<${escRe(name)}>([\\s\\S]*?)<\\/${escRe(name)}>`, 'g');
    out = out.replace(re, (_m, inner) => fillSlot(t.template ?? '', inner));
  }
  return out.split('{{user}}').join(vars.user).split('{{char}}').join(vars.char);
}

/** หน้า HTML สำหรับ iframe sandbox (ไม่มีสคริปต์รันได้) */
export function previewDoc(css: string, body: string, bg = '#ffffff') {
  const safeCss = (css ?? '').replace(/<\/style/gi, '<\\/style');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src * data: blob:; style-src 'unsafe-inline' *; font-src * data:; media-src *">
<style>html,body{margin:0;background:${bg}}body{padding:14px;font-family:-apple-system,'Noto Sans Thai',sans-serif;color:#222}</style>
<style>${safeCss}</style></head><body>${body || '<p style="opacity:.5;text-align:center">ยังไม่มีข้อความจำลอง</p>'}</body></html>`;
}

/* ---------- Customizer ---------- */
const hx = (n: number) => n.toString(16).padStart(2, '0');
const rgbHex = (r: number, g: number, b: number) => '#' + hx(r) + hx(g) + hx(b);
const hexRgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

export const sourceText = (c: CodeData) =>
  [c.global_css, ...(c.tags ?? []).map(t => t.template), ...(c.regex_rules ?? []).map(r => r.replacement), c.prompt].join('\n');

export function extractUrls(text: string) {
  const s = new Set<string>(); let m: RegExpExecArray | null;
  const r1 = /url\(\s*['"]?([^'")\s]+)['"]?\s*\)/gi; while ((m = r1.exec(text))) s.add(m[1]);
  const r2 = /\bsrc\s*=\s*["']([^"']+)["']/gi;      while ((m = r2.exec(text))) s.add(m[1]);
  return [...s].filter(u => /^https?:\/\//i.test(u));
}

export function extractPalette(text: string, n = 8) {
  const c: Record<string, number> = {};
  text.replace(/#[0-9a-f]{6}\b/gi, m => { m = m.toLowerCase(); c[m] = (c[m] || 0) + 1; return m; });
  text.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/gi, (m, r, g, b) => { const h = rgbHex(+r, +g, +b); c[h] = (c[h] || 0) + 1; return m; });
  return Object.entries(c).filter(([h]) => h !== '#ffffff' && h !== '#000000').sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
}

export function customizeText(t = '', c: Custom) {
  for (const [o, n] of Object.entries(c.urls)) if (n && n !== o) t = t.split(o).join(n);
  t = t.replace(/#[0-9a-f]{6}\b/gi, m => c.colors[m.toLowerCase()] ?? m);
  t = t.replace(/(rgba?)\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*([,)])/gi, (m, fn, r, g, b, end) => {
    const n = c.colors[rgbHex(+r, +g, +b)]; if (!n) return m;
    const [R, G, B] = hexRgb(n); return `${fn}(${R},${G},${B}${end}`;
  });
  for (const [o, n] of Object.entries(c.texts)) if (n && n !== o) t = t.split(o).join(n);
  return t;
}

export function customizeCode<T extends CodeData>(code: T, c: Custom): T {
  return {
    ...code,
    global_css: customizeText(code.global_css, c),
    prompt: customizeText(code.prompt, c),
    tags: (code.tags ?? []).map(t => ({ ...t, template: customizeText(t.template, c) })),
    regex_rules: (code.regex_rules ?? []).map(r => ({ ...r, replacement: customizeText(r.replacement, c) })),
  };
}

export function checkImageUrl(u = '') {
  u = u.trim();
  if (!u) return { level: 'warn', msg: 'ยังไม่ได้ใส่ลิงก์' };
  if (/tenor\.com\/(\w{2}\/)?view\//i.test(u) || /giphy\.com\/gifs\//i.test(u) || /pinterest\.\w+\/pin\//i.test(u))
    return { level: 'err', msg: '✗ นี่คือลิงก์หน้าเว็บ ไม่ใช่ไฟล์รูป — กดค้างที่รูป → คัดลอกที่อยู่รูปภาพ' };
  if (!/^https:\/\//i.test(u)) return { level: 'warn', msg: '⚠ ควรขึ้นต้นด้วย https://' };
  if (!/\.(gif|png|webp|jpe?g)$/i.test(u.split(/[?#]/)[0])) return { level: 'warn', msg: '⚠ ไม่ได้ลงท้าย .gif / .png / .webp — อาจไม่ใช่ไฟล์รูปตรง' };
  return { level: 'ok', msg: '✓ ลิงก์ไฟล์รูปถูกต้อง' };
}

export function buildAllText(c: CodeData, title = '') {
  const L: string[] = [`# ${title}`, ''];
  if (c.tags?.length) {
    L.push('== 1) แท็กตกแต่ง ==');
    c.tags.forEach((t, i) => L.push(`#${i + 1} ชื่อแท็ก: ${t.name}`, `ใช้กับ: ${t.apply_to}`, 'เทมเพลต HTML:', t.template, ''));
  }
  if (c.global_css?.trim()) L.push('== 2) CSS ส่วนกลาง ==', c.global_css, '');
  if (c.regex_rules?.length) {
    L.push('== 3) Regex ==');
    c.regex_rules.forEach((r, i) => L.push(`#${i + 1} Name: ${r.name}`, `Apply to: ${r.apply_to}`, `Matches in: ${r.matches_in}`, `Expression: ${r.expression}`, `Replacement: ${r.replacement}`, ''));
  }
  if (c.prompt?.trim()) L.push('== 4) คำสั่งหลังบ้าน ==', c.prompt);
  return L.join('\n');
}

/* ---------- เบ็ดเตล็ด ---------- */
export const isNew = (d: string) => Date.now() - new Date(d).getTime() < 7 * 864e5;
export const fmtK = (n = 0) => (n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n));
export const randomSlug = () => 'code-' + Math.random().toString(36).slice(2, 8);
export function timeAgo(d: string) {
  const s = (new Date(d).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat('th', { numeric: 'auto' });
  const U: [Intl.RelativeTimeFormatUnit, number][] = [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [u, sec] of U) if (Math.abs(s) >= sec) return rtf.format(Math.round(s / sec), u);
  return 'เมื่อสักครู่';
}
