import type { CodeEntry } from '../data/seedData';

export type RubiiPackTarget = 'character' | 'user' | 'both';
export type RubiiPackScope = 'source' | 'display';

export interface RubiiStylePackTag {
  id: string;
  name: string;
  html: string;
  target: RubiiPackTarget;
}

export interface RubiiStylePackRegexRule {
  id: string;
  name: string;
  expression: string;
  replacement: string;
  enabled: boolean;
  scope: RubiiPackScope;
  target: RubiiPackTarget;
}

export interface RubiiStylePackV1 {
  format: 'rubii-style-pack';
  version: 1;
  name: string;
  intro: string;
  by: string;
  sample: string;
  prompt: string;
  tags: RubiiStylePackTag[];
  css: string;
  regex_rules: RubiiStylePackRegexRule[];
}

const ID_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';

/**
 * Generates a 21-character URL-safe ID matching Rubii Style Pack format.
 */
export function makeRubiiPackId(length = 21): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    let out = '';
    for (let i = 0; i < length; i++) {
      out += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
    }
    return out;
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ID_ALPHABET[Math.floor(Math.random() * ID_ALPHABET.length)];
  }
  return out;
}

function normalizeTarget(raw?: string): RubiiPackTarget {
  const s = (raw || '').toLowerCase();
  if (s === 'user' || s.includes('ผู้ใช้') || s.includes('ผู้เล่น')) return 'user';
  if (s === 'both' || s === 'all' || s.includes('ทั้งสอง') || s.includes('ทั้งหมด')) return 'both';
  return 'character';
}

function normalizeScope(raw?: string): RubiiPackScope {
  const s = (raw || '').toLowerCase();
  if (s === 'display' || s === 'display_text' || s.includes('ข้อความที่แสดง')) return 'display';
  return 'source';
}

function normalizeRegexExpression(expression?: string, find?: string, flags?: string): string {
  const expr = (expression || '').trim();
  if (expr) {
    if (expr.startsWith('/') && /\/[gimsuy]*$/.test(expr)) return expr;
    return `/${expr}/${(flags || 'g').trim() || 'g'}`;
  }
  const f = (find || '').trim();
  if (!f) return '//g';
  const fl = (flags || 'g').trim() || 'g';
  return `/${f}/${fl}`;
}

export interface BuildRubiiPackInput {
  name: string;
  intro: string;
  by?: string;
  sample: string;
  prompt: string;
  css: string;
  tags: Array<{
    id?: string;
    name: string;
    html: string;
    target?: string;
  }>;
  regexRules: Array<{
    id?: string;
    name: string;
    expression?: string;
    find?: string;
    flags?: string;
    replacement: string;
    enabled?: boolean;
    scope?: string;
    target?: string;
  }>;
}

export function buildRubiiStylePackV1(input: BuildRubiiPackInput): RubiiStylePackV1 {
  return {
    format: 'rubii-style-pack',
    version: 1,
    name: input.name.trim() || 'Immajuju Style Pack',
    intro: input.intro.trim() || 'ชุดแท็กตกแต่ง & CSS โดย immajuju',
    by: (input.by || 'immajuju').trim() || 'immajuju',
    sample: input.sample.trim(),
    prompt: input.prompt.trim(),
    tags: input.tags
      .filter((t) => t.name.trim().length > 0)
      .map((t) => ({
        id: t.id || makeRubiiPackId(),
        name: t.name.trim(),
        html: t.html,
        target: normalizeTarget(t.target),
      })),
    css: input.css.trim(),
    regex_rules: input.regexRules
      .filter((r) => (r.expression || r.find || '').trim().length > 0)
      .map((r) => ({
        id: r.id || makeRubiiPackId(),
        name: r.name.trim() || 'rule',
        expression: normalizeRegexExpression(r.expression, r.find, r.flags),
        replacement: r.replacement,
        enabled: r.enabled !== false,
        scope: normalizeScope(r.scope),
        target: normalizeTarget(r.target),
      })),
  };
}

export function buildRubiiStylePackFromCodeEntry(
  code: CodeEntry,
  authorOverride?: string
): RubiiStylePackV1 {
  const tags = (code.tags || []).map((t) => ({
    name: t.name,
    html: t.html,
    target: t.target || t.applyTo || 'character',
  }));

  const regexRules = (code.rules || []).map((r) => ({
    name: r.name,
    expression: r.expression,
    find: r.find,
    flags: r.flags || 'g',
    replacement: r.replace,
    enabled: r.enabled !== false,
    scope: r.searchIn || 'source',
    target: r.target || r.applyTo || 'character',
  }));

  return buildRubiiStylePackV1({
    name: code.title,
    intro: code.desc || code.title,
    by: authorOverride || code.author || 'immajuju',
    sample: code.sample || '',
    prompt: code.prompt || '',
    css: code.css || '',
    tags,
    regexRules,
  });
}

export function sanitizeJsonFilename(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9ก-๙_-]+/gi, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return (cleaned || 'rubii-style-pack') + '.json';
}

export function downloadRubiiStylePackJson(pack: RubiiStylePackV1, filenameBase: string): string {
  const jsonText = JSON.stringify(pack, null, 2);
  const filename = filenameBase.endsWith('.json')
    ? filenameBase
    : sanitizeJsonFilename(filenameBase);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return filename;
}
