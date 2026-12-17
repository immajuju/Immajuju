import {readPack} from './vaultPack';
import type {
  CodeCategoryType,
  RegexRuleItem,
  RubiiMessageTarget,
  RubiiRegexSearchScope,
  TagItem,
} from '../data/seedData';
import { parseSingleBoxRegex } from './rubiiHelpers';

export interface ImportedCodeDraft {
  id: string;
  title: string;
  slug: string;
  group?: string;
  desc: string;
  type: CodeCategoryType;
  html: string;
  css: string;
  prompt: string;
  sample: string;
  tags: TagItem[];
  rules: RegexRuleItem[];
  helps: string[];
}

export interface HtmlImportResult {
  sourceTitle: string;
  items: ImportedCodeDraft[];
  mode: 'catalog' | 'single';
}

function mapApplyTo(val?: string): RubiiMessageTarget {
  const s = (val || '').trim();
  if (s === 'user' || s.includes('ผู้ใช้')) return 'user';
  if (s === 'both' || s === 'all' || s.includes('ทั้งหมด') || s.includes('ทุกข้อความ')) return 'all';
  return 'char';
}

function mapFindIn(val?: string): RubiiRegexSearchScope {
  const s = (val || '').trim();
  if (s === 'display' || s === 'display_text' || s.includes('ข้อความที่แสดง')) return 'display_text';
  return 'raw_html';
}

function parseCatalogJson(rawJson: string, fallbackTitle: string): HtmlImportResult | null {
  try {
    const data = JSON.parse(rawJson);
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.codes)
      ? data.codes
      : data && typeof data === 'object' && (data.format === 'rubii-style-pack' || Array.isArray(data.tags) || Array.isArray(data.regex_rules))
      ? [data]
      : null;
    if (!list || list.length === 0) return null;

    const items: ImportedCodeDraft[] = list.map((item: any, idx: number) => {
      const idStr = String(item.id || `item-${idx + 1}`).trim();
      const titleStr = String(item.title || item.name || idStr).trim();
      const groupStr = item.group ? String(item.group).trim() : '';

      const tags: TagItem[] = [];
      if (item.decorativeTag && item.decorativeTag.name) {
        tags.push({
          name: String(item.decorativeTag.name).trim(),
          target: mapApplyTo(item.decorativeTag.applyTo || item.decorativeTag.target),
          html: String(item.decorativeTag.htmlTemplate || item.decorativeTag.html || ''),
        });
      } else if (Array.isArray(item.tags)) {
        for (const tg of item.tags) {
          if (!tg?.name) continue;
          tags.push({
            name: String(tg.name).trim(),
            target: mapApplyTo(tg.applyTo || tg.target),
            html: String(tg.htmlTemplate || tg.html || ''),
          });
        }
      }

      const rules: RegexRuleItem[] = [];
      const rawRules = Array.isArray(item.regex_rules) ? item.regex_rules : Array.isArray(item.regex) ? item.regex : Array.isArray(item.rules) ? item.rules : [];
      for (const r of rawRules) {
        const expr = String(r.expression || '').trim();
        const parsed = expr ? parseSingleBoxRegex(expr) : { valid: true, find: r.find || '', flags: r.flags || 'g', expression: '' };
        rules.push({
          name: String(r.name || 'กฎ Regex').trim(),
          enabled: r.enabled !== false,
          target: mapApplyTo(r.applyTo || r.target),
          searchIn: mapFindIn(r.findIn || r.searchIn || r.scope),
          expression: expr || parsed.expression,
          find: parsed.find || String(r.find || ''),
          flags: parsed.flags || String(r.flags || 'g'),
          replace: String(r.replacement ?? r.replace ?? ''),
        });
      }

      const css = String(item.globalCss || item.css || '').replace(/<\/?style[^>]*>/gi, '').trim();
      const prompt = String(item.replyInstructions || item.prompt || '').trim();
      const sample = String(item.testMessage || item.sample || '').trim();
      const html = String(item.html || '').trim();

      const hasTagOrRegex = tags.length > 0 || rules.length > 0;
      const detectedType: CodeCategoryType = hasTagOrRegex
        ? 'tag_regex'
        : html && css
        ? 'card'
        : 'status_single';

      const desc =
        String(item.description || item.desc || item.intro || '').trim() ||
        (groupStr
          ? `ชุด Header หมวด ${groupStr} (${idStr}) พร้อมแท็กตกแต่ง CSS ส่วนกลาง Regex และคำสั่งหลังบ้านครบชุด`
          : `โค้ดตกแต่ง Rubii AI (${idStr}) พร้อมพรีวิวและวิธีติดตั้งครบชุด`);

      return {
        id: idStr,
        title: groupStr ? `${titleStr} (${groupStr})` : titleStr,
        slug: `header-${idStr.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`,
        group: groupStr || undefined,
        desc,
        type: detectedType,
        html,
        css,
        prompt,
        sample,
        tags,
        rules,
        helps: ['custom', 'mobile'],
      };
    });

    return {
      sourceTitle: String(data?.title || fallbackTitle || 'Rubii Studio Catalog'),
      items,
      mode: 'catalog',
    };
  } catch {
    return null;
  }
}


function decodeBasicHtmlEntities(s: string): string {
  return s
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function convertRegexFieldsToRules(fields: any[]): any[] {
  if (!Array.isArray(fields) || fields.length === 0) return [];
  const rules: any[] = [];
  let cur: any = {};
  const flush = () => {
    if (cur.expression || cur.find || cur.replacement !== undefined) {
      rules.push(cur);
    }
    cur = {};
  };
  for (const f of fields) {
    if (!f || typeof f !== 'object') continue;
    const lbl = String(f.label || f.key || '').toLowerCase();
    const val = String(f.value ?? '');
    if (lbl.includes('ชื่อ') || lbl.includes('name')) {
      if (cur.expression || cur.name) flush();
      cur.name = val;
    } else if (lbl.includes('ใช้กับ') || lbl.includes('apply') || lbl.includes('target')) {
      cur.applyTo = val;
    } else if (lbl.includes('ค้นหา') || lbl.includes('search') || lbl.includes('find')) {
      cur.findIn = val;
    } else if (
      lbl.includes('นิพจน์') ||
      lbl.includes('นิพนธ์') ||
      lbl.includes('pattern') ||
      lbl.includes('expression') ||
      lbl.includes('regex')
    ) {
      cur.expression = val;
    } else if (lbl.includes('แทนที่') || lbl.includes('replace')) {
      cur.replacement = val;
    }
  }
  flush();
  return rules;
}

function parseJsStudioHelperHtml(raw: string, baseName: string): HtmlImportResult | null {
  const scriptMatches = Array.from(
    raw.matchAll(/<script(?![^>]*type=["']application\/json["'])(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)
  ).map((m) => m[1] || '');

  const scriptBody = scriptMatches.find(
    (s) =>
      /\b(DECORATIVE_TAGS|DECORATION_TAGS|REGEX_RULES|REGEX_FIELDS|DECORATIVE_TAG|generateGlobalCSS)\b/.test(s) ||
      (/\bGLOBAL_CSS\b/.test(s) && /\b(htmlTemplate|template|expression|replacement)\b/.test(s))
  );
  if (!scriptBody) return null;

  try {
    // Pre-read initial <input id="..." value="..."> and <pre id="...">...</pre> from raw HTML
    const domValues: Record<string, string> = {};
    const domTexts: Record<string, string> = {};
    for (const m of raw.matchAll(/<(?:input|textarea)\b([^>]*)>/gi)) {
      const attrs = m[1] || '';
      const idM = attrs.match(/\bid=["'](%5B%5E%22%27%5D%2B)["']/i);
      const valM = attrs.match(/\bvalue=["'](%5B%5E%22%27%5D*)["']/i);
      if (idM?.[1]) domValues[idM[1]] = valM ? decodeBasicHtmlEntities(valM[1]) : '';
    }
    for (const m of raw.matchAll(/<pre\b[^>]*\bid=["'](%5B%5E%22%27%5D%2B)["'][^>]*>([\s\S]*?)<\/pre>/gi)) {
      if (m[1]) domTexts[m[1]] = decodeBasicHtmlEntities((m[2] || '').replace(/<[^>]+>/g, '')).trim();
    }

    const noop = () => {};
    const elCache: Record<string, any> = {};
    const makeElStub = (id?: string): any => {
      if (id && elCache[id]) return elCache[id];
      const state = {
        value: (id && domValues[id]) || '',
        textContent: (id && domTexts[id]) || '',
        innerHTML: '',
        style: {},
        dataset: {},
      };
      const fn = function () {
        return stub;
      };
      const stub: any = new Proxy(fn, {
        get(_target, prop) {
          if (prop === Symbol.toPrimitive) return () => state.value || state.textContent || '';
          if (prop === Symbol.iterator) return function* () {};
          if (prop === 'value') return state.value;
          if (prop === 'textContent') return state.textContent;
          if (prop === 'innerHTML') return state.innerHTML;
          if (prop === 'style') return state.style;
          if (prop === 'dataset') return state.dataset;
          if (prop === 'length') return 0;
          if (prop === 'forEach' || prop === 'map' || prop === 'filter') return () => [];
          if (prop === 'getElementById') return (eid: string) => makeElStub(eid);
          if (prop === 'querySelector' || prop === 'querySelectorAll') return () => makeElStub('');
          if (prop === 'createElement' || prop === 'createDocumentFragment') return () => makeElStub('');
          if (prop === 'classList') {
            return { add: noop, remove: noop, toggle: () => false, contains: () => false };
          }
          if (
            prop === 'addEventListener' ||
            prop === 'removeEventListener' ||
            prop === 'setAttribute' ||
            prop === 'append' ||
            prop === 'replaceChildren' ||
            prop === 'remove' ||
            prop === 'add' ||
            prop === 'focus' ||
            prop === 'select' ||
            prop === 'setSelectionRange'
          ) {
            return noop;
          }
          return stub;
        },
        set(_target, prop, val) {
          if (prop === 'value') {
            state.value = String(val ?? '');
            if (id) domValues[id] = state.value;
          } else if (prop === 'textContent') {
            state.textContent = String(val ?? '');
            if (id) domTexts[id] = state.textContent;
          } else if (prop === 'innerHTML') {
            state.innerHTML = String(val ?? '');
          }
          return true;
        },
      });
      if (id) elCache[id] = stub;
      return stub;
    };

    const cleanedBody = scriptBody.replace(/^\s*['"]use strict['"]\s*;?/, '');
    const runner = new Function(
      '__stub',
      `
      "use strict";
      const document = __stub, window = __stub, navigator = __stub, localStorage = __stub, sessionStorage = __stub, location = __stub;
      const alert = () => {}, confirm = () => false, prompt = () => '', fetch = () => Promise.resolve(), setTimeout = () => 0, setInterval = () => 0, clearTimeout = () => {}, clearInterval = () => {};
      class Option { constructor(t, v) { this.text = t; this.value = v; } }
      ${cleanedBody}
      try { if (typeof updatePreview === 'function') updatePreview(); } catch {}
      try { if (typeof updateBgUrl === 'function') updateBgUrl(); } catch {}
      const __tags =
        typeof DECORATIVE_TAGS !== 'undefined' ? DECORATIVE_TAGS :
        typeof DECORATION_TAGS !== 'undefined' ? DECORATION_TAGS :
        typeof TAG_LIST !== 'undefined' ? TAG_LIST :
        typeof TAGS !== 'undefined' ? TAGS :
        (typeof DECORATIVE_TAG !== 'undefined' && DECORATIVE_TAG ? [DECORATIVE_TAG] : []);
      const __rules =
        typeof REGEX_RULES !== 'undefined' ? REGEX_RULES :
        typeof RULES !== 'undefined' ? RULES :
        typeof REGEX_LIST !== 'undefined' ? REGEX_LIST : [];
      const __regexFields = typeof REGEX_FIELDS !== 'undefined' ? REGEX_FIELDS : [];
      const __css =
        typeof GLOBAL_CSS !== 'undefined' ? GLOBAL_CSS :
        typeof generateGlobalCSS === 'function' ? generateGlobalCSS(typeof DEFAULT_BG_URL !== 'undefined' ? DEFAULT_BG_URL : '') :
        typeof CSS_CODE !== 'undefined' ? CSS_CODE :
        typeof STYLE_CSS !== 'undefined' ? STYLE_CSS : '';
      const __prompt = typeof buildReplyInstructions === 'function'
        ? buildReplyInstructions()
        : (typeof REPLY_INSTRUCTIONS !== 'undefined' ? REPLY_INSTRUCTIONS : (typeof PROMPT !== 'undefined' ? PROMPT : (typeof SYSTEM_PROMPT !== 'undefined' ? SYSTEM_PROMPT : '')));
      const __sample = (typeof buildRawMessage === 'function' && typeof SAMPLE !== 'undefined')
        ? buildRawMessage(SAMPLE, false)
        : (typeof TEST_MESSAGE !== 'undefined' ? TEST_MESSAGE : (typeof SAMPLE_MESSAGE !== 'undefined' ? SAMPLE_MESSAGE : ''));
      return { tags: __tags, rules: __rules, regexFields: __regexFields, css: __css, prompt: __prompt, sample: __sample };
      `
    );

    const extracted = runner(makeElStub('__doc__'));
    if (!extracted) return null;

    const rawTags = Array.isArray(extracted.tags) ? extracted.tags : [];
    const rawRules = Array.isArray(extracted.rules) && extracted.rules.length > 0
      ? extracted.rules
      : convertRegexFieldsToRules(extracted.regexFields || []);

    let css = String(extracted.css || '').replace(/<\/?style[^>]*>/gi, '').trim();
    let prompt = String(extracted.prompt || '').trim();
    let sample = String(extracted.sample || '').trim();

    if (!prompt) {
      const pKey = Object.keys(domTexts).find((k) => /prompt|reply/i.test(k) && domTexts[k]);
      if (pKey) prompt = domTexts[pKey];
    }
    if (!sample) {
      const sKey = Object.keys(domTexts).find((k) => /test|sample/i.test(k) && domTexts[k]);
      if (sKey) sample = domTexts[sKey];
    }
    if (!css) {
      const cKey = Object.keys(domTexts).find((k) => /css/i.test(k) && domTexts[k]);
      if (cKey) css = domTexts[cKey].replace(/<\/?style[^>]*>/gi, '').trim();
    }

    if (rawTags.length === 0 && rawRules.length === 0) return null;

    const tags: TagItem[] = rawTags
      .filter((tg: any) => tg && tg.name)
      .map((tg: any) => ({
        name: String(tg.name).trim(),
        target: mapApplyTo(tg.applyTo || tg.target),
        html: String(tg.htmlTemplate || tg.template || tg.html || ''),
      }));

    const rules: RegexRuleItem[] = rawRules
      .filter((r: any) => r && (r.expression || r.find))
      .map((r: any) => {
        const expr = String(r.expression || '').trim();
        const parsed = expr
          ? parseSingleBoxRegex(expr)
          : { valid: true, find: r.find || '', flags: r.flags || 'g', expression: '' };
        return {
          name: String(r.name || 'กฎ Regex').trim(),
          enabled: r.enabled !== false,
          target: mapApplyTo(r.applyTo || r.target),
          searchIn: mapFindIn(r.findIn || r.searchIn),
          expression: expr || parsed.expression,
          find: parsed.find || String(r.find || ''),
          flags: parsed.flags || String(r.flags || 'g'),
          replace: String(r.replacement ?? r.replace ?? ''),
        };
      });

    const titleMatch =
      raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ||
      raw.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const title = decodeBasicHtmlEntities(
      (titleMatch?.[1] || baseName || 'ชุดโค้ด Tag & Regex').replace(/<[^>]+>/g, '').trim()
    );

    const descMatch = raw.match(/<p[^>]*class=["']instructions["'][^>]*>([\s\S]*?)<\/p>/i);
    const desc =
      (descMatch?.[1] ? decodeBasicHtmlEntities(descMatch[1].replace(/<[^>]+>/g, '').trim()) : '') ||
      `ชุด Tag & Regex (${tags.length} แท็กตกแต่ง · ${rules.length} กฎ Regex) พร้อม CSS ส่วนกลางและคำสั่งหลังบ้านครบชุด`;

    const slug =
      (baseName || title)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '') || 'rubii-tag-regex';

    return {
      sourceTitle: title,
      mode: 'single',
      items: [
        {
          id: slug,
          title,
          slug,
          desc,
          type: 'tag_regex',
          html: '',
          css,
          prompt,
          sample,
          tags,
          rules,
          helps: ['custom', 'mobile'],
        },
      ],
    };
  } catch {
    return null;
  }
}


function stripCodeFences(s: string): string {
  const t = s.trim();
  const m = t.match(/^```[a-zA-Z0-9_-]*\r?\n([\s\S]*?)\r?\n?```$/);
  return m ? m[1].trim() : t;
}

function stripMdLine(line: string): string {
  return line
    .replace(/^\s*(?:[-*•]+|#+\s*)\s*/, '')
    .replace(/\*\*/g, '')
    .trim();
}

function parseSingleStructuredTextBlock(raw: string, baseName = '', seqIdx = 1): ImportedCodeDraft | null {
  const text = raw.replace(/\r\n/g, '\n').trim();
  // Require at least 2 of the structured Thai/Rubii share-sheet markers
  const hasTagSec = /(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?(?:1\.\s*)?แท็กตกแต่ง/i.test(text);
  const hasCssSec = /(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?(?:2\.\s*)?CSS\s*ส่วนกลาง/i.test(text);
  const hasRegexSec = /(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?(?:3\.\s*)?Regex/i.test(text);
  const hasPromptSec = /(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?(?:4\.\s*)?(?:คำสั่งหลังบ้าน|System\s*Prompt|คำสั่งตอบกลับ)/i.test(text);
  const hasTestSec = /(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?(?:5\.\s*)?(?:ข้อความเทสต์|ข้อความทดสอบ|Test\s*Text)/i.test(text);
  const markerCount = [hasTagSec, hasCssSec, hasRegexSec, hasPromptSec, hasTestSec].filter(Boolean).length;
  if (markerCount < 2) return null;

  const lines = text.split('\n');
  type SecKey = 'meta' | 'tags' | 'css' | 'regex' | 'prompt' | 'sample' | 'html';
  const sections: Record<SecKey, string[]> = {
    meta: [],
    tags: [],
    css: [],
    regex: [],
    prompt: [],
    sample: [],
    html: [],
  };

  let cur: SecKey = 'meta';
  for (const line of lines) {
    const clean = stripMdLine(line);
    if (/^(?:\d+\.\s*)?แท็กตกแต่ง(?:\s|\(|[:：-]|$)/i.test(clean)) {
      cur = 'tags';
      continue;
    }
    if (/^(?:\d+\.\s*)?(?:CSS\s*ส่วนกลาง|Global\s*CSS)(?:\s|\(|[:：-]|$)/i.test(clean)) {
      cur = 'css';
      continue;
    }
    if (/^(?:\d+\.\s*)?(?:Regex|กฎ\s*Regex)(?:\s|\(|[:：-]|$)/i.test(clean)) {
      cur = 'regex';
      continue;
    }
    if (/^(?:\d+\.\s*)?(?:คำสั่งหลังบ้าน|System\s*Prompt|คำสั่งตอบกลับ)(?:\s|\(|[:：-]|$)/i.test(clean)) {
      cur = 'prompt';
      continue;
    }
    if (/^(?:\d+\.\s*)?(?:ข้อความเทสต์|ข้อความทดสอบ|ข้อความตัวอย่าง|Test\s*Text|Sample\s*Text)(?:\s|\(|[:：-]|$)/i.test(clean)) {
      cur = 'sample';
      continue;
    }
    if (/^(?:\d+\.\s*)?(?:โค้ดสถานะก้อนเดียว|โค้ดก้อนเดียว|HTML\s*สถานะก้อนเดียว|โค้ด\s*HTML|Single\s*HTML)(?:\s|\(|[:：-]|$)/i.test(clean)) {
      cur = 'html';
      continue;
    }
    sections[cur].push(line);
  }

  // 1) Parse Metadata (ชื่อการ์ด, ชื่อลิงก์ (Slug), คำอธิบายสั้นๆ)
  let title = '';
  let slug = '';
  let desc = '';
  let metaMode: '' | 'title' | 'slug' | 'desc' = '';
  const descLines: string[] = [];

  for (const rawLine of sections.meta) {
    const clean = stripMdLine(rawLine);
    if (!clean) continue;
    if (/^ข้อมูลสำหรับลงหน้าเว็บ/i.test(clean)) continue;

    const titleM = clean.match(/^(?:ชื่อการ์ด|ชื่อโค้ด|ชื่อผลงาน)(?:\s*[:：]\s*(.*))?$/i);
    if (titleM) {
      metaMode = 'title';
      if (titleM[1]?.trim()) {
        title = titleM[1].trim();
        metaMode = '';
      }
      continue;
    }
    const slugM = clean.match(/^(?:ชื่อลิงก์\s*(?:\(Slug\))?|Slug)(?:\s*[:：]\s*(.*))?$/i);
    if (slugM) {
      metaMode = 'slug';
      if (slugM[1]?.trim()) {
        slug = slugM[1].trim();
        metaMode = '';
      }
      continue;
    }
    const descM = clean.match(/^(?:คำอธิบายสั้น\s*ๆ|คำอธิบายสั้นๆ|คำอธิบาย)(?:\s*[:：]\s*(.*))?$/i);
    if (descM) {
      metaMode = 'desc';
      if (descM[1]?.trim()) descLines.push(descM[1].trim());
      continue;
    }

    if (metaMode === 'title' && !title) {
      title = clean;
      metaMode = '';
    } else if (metaMode === 'slug' && !slug) {
      slug = clean;
      metaMode = '';
    } else if (metaMode === 'desc') {
      descLines.push(clean);
    }
  }
  desc = descLines.join(' ').trim();

  // 2) Parse Tags
  const tags: TagItem[] = [];
  const tagText = sections.tags.join('\n').trim();
  if (tagText) {
    const tagBlocks = tagText
      .split(/(?=(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?แท็กที่\s*\d+)/i)
      .map((b) => b.trim())
      .filter(Boolean);

    for (const blk of tagBlocks) {
      const bLines = blk.split('\n');
      let target: RubiiMessageTarget = 'char';
      let name = '';
      const htmlLines: string[] = [];
      let fieldMode: '' | 'target' | 'name' | 'html' = '';

      for (const rl of bLines) {
        const cl = stripMdLine(rl);
        if (/^แท็กที่\s*\d+/i.test(cl)) continue;

        const mTarget = cl.match(/^(?:ใช้กับ|Apply\s*To)\s*[:：]\s*(.*)$/i);
        if (mTarget) {
          fieldMode = 'target';
          if (mTarget[1]?.trim()) {
            target = mapApplyTo(mTarget[1].trim());
            fieldMode = '';
          }
          continue;
        }
        const mName = cl.match(/^(?:ชื่อแท็ก|Tag\s*Name)\s*[:：]\s*(.*)$/i);
        if (mName) {
          fieldMode = 'name';
          if (mName[1]?.trim()) {
            name = mName[1].trim().replace(/^[<`]+|[>`]+$/g, '');
            fieldMode = '';
          }
          continue;
        }
        const mHtml = cl.match(/^(?:Template\s*HTML|HTML\s*Template|Template)\s*[:：]\s*(.*)$/i);
        if (mHtml) {
          fieldMode = 'html';
          if (mHtml[1]?.trim()) htmlLines.push(mHtml[1].trim());
          continue;
        }

        if (fieldMode === 'target' && cl) {
          target = mapApplyTo(cl);
          fieldMode = '';
        } else if (fieldMode === 'name' && cl && !name) {
          name = cl.replace(/^[<`]+|[>`]+$/g, '');
          fieldMode = '';
        } else if (fieldMode === 'html') {
          htmlLines.push(rl);
        }
      }

      const html = stripCodeFences(htmlLines.join('\n'));
      if (name || html) {
        tags.push({ name: name.trim(), target, html });
      }
    }
  }

  // 3) Parse Global CSS
  const css = stripCodeFences(sections.css.join('\n')).replace(/<\/?style[^>]*>/gi, '').trim();

  // 4) Parse Regex Rules (supports 1 or multiple rules)
  const rules: RegexRuleItem[] = [];
  const regexText = sections.regex.join('\n').trim();
  if (regexText) {
    const ruleBlocks = regexText
      .split(/(?=(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?(?:กฎที่|Regex\s*ที่)\s*\d+)/i)
      .map((b) => b.trim())
      .filter(Boolean);

    for (const blk of ruleBlocks) {
      const bLines = blk.split('\n');
      let target: RubiiMessageTarget = 'char';
      let searchIn: RubiiRegexSearchScope = 'raw_html';
      let name = '';
      let expression = '';
      const replaceLines: string[] = [];
      let fieldMode: '' | 'target' | 'searchIn' | 'name' | 'expr' | 'replace' = '';

      for (const rl of bLines) {
        const cl = stripMdLine(rl);
        if (/^(?:กฎที่|Regex\s*ที่)\s*\d+/i.test(cl)) continue;

        const mTarget = cl.match(/^(?:ใช้กับ|Apply\s*To)\s*[:：]\s*(.*)$/i);
        if (mTarget) {
          fieldMode = 'target';
          if (mTarget[1]?.trim()) {
            target = mapApplyTo(mTarget[1].trim());
            fieldMode = '';
          }
          continue;
        }
        const mSearch = cl.match(/^(?:ค้นหาใน|Search\s*In|Find\s*In)\s*[:：]\s*(.*)$/i);
        if (mSearch) {
          fieldMode = 'searchIn';
          if (mSearch[1]?.trim()) {
            searchIn = mapFindIn(mSearch[1].trim());
            fieldMode = '';
          }
          continue;
        }
        const mName = cl.match(/^(?:ชื่อกฎ|ชื่อ(?:\s*\(Name\))?|Name)\s*[:：]\s*(.*)$/i);
        if (mName) {
          fieldMode = 'name';
          if (mName[1]?.trim()) {
            name = mName[1].trim();
            fieldMode = '';
          }
          continue;
        }
        const mExpr = cl.match(/^(?:นิพจน์|นิพนธ์|Expression|Pattern)(?:\s*\([^)]*\))?\s*[:：]\s*(.*)$/i);
        if (mExpr) {
          fieldMode = 'expr';
          if (mExpr[1]?.trim()) {
            expression = mExpr[1].trim().replace(/^`|`$/g, '');
            fieldMode = '';
          }
          continue;
        }
        const mRep = cl.match(/^(?:ข้อความแทนที่|Replace(?:\s*With)?|Replacement)\s*[:：]\s*(.*)$/i);
        if (mRep) {
          fieldMode = 'replace';
          if (mRep[1]?.trim()) replaceLines.push(mRep[1].trim());
          continue;
        }

        if (fieldMode === 'target' && cl) {
          target = mapApplyTo(cl);
          fieldMode = '';
        } else if (fieldMode === 'searchIn' && cl) {
          searchIn = mapFindIn(cl);
          fieldMode = '';
        } else if (fieldMode === 'name' && cl && !name) {
          name = cl;
          fieldMode = '';
        } else if (fieldMode === 'expr' && cl && !expression) {
          expression = cl.replace(/^`|`$/g, '');
          fieldMode = '';
        } else if (fieldMode === 'replace') {
          replaceLines.push(rl);
        }
      }

      const replace = stripCodeFences(replaceLines.join('\n'));
      if (expression || name || replace) {
        const parsed = expression
          ? parseSingleBoxRegex(expression)
          : { valid: true, find: '', flags: 'g', expression: '' };
        rules.push({
          name: name || 'กฎ Regex',
          target,
          searchIn,
          expression: expression || parsed.expression,
          find: parsed.find || '',
          flags: parsed.flags || 'g',
          replace,
        });
      }
    }
  }

  // 5) Parse Prompt, Sample & Single-Block HTML
  const prompt = stripCodeFences(sections.prompt.join('\n'));
  const sample = stripCodeFences(sections.sample.join('\n'));
  const singleHtml = stripCodeFences(sections.html.join('\n'));

  if (tags.length === 0 && rules.length === 0 && !css && !prompt && !singleHtml) return null;

  const isSingleStatus = Boolean(singleHtml) && tags.length === 0 && rules.length === 0 && !css;
  const finalTitle = title || baseName || (isSingleStatus ? `โค้ดสถานะก้อนเดียว #${seqIdx}` : 'ชุดโค้ด Tag & Regex');
  const finalSlug =
    (slug || finalTitle)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '') || (isSingleStatus ? `status-single-${seqIdx}` : 'rubii-tag-regex');
  const finalDesc =
    desc ||
    (isSingleStatus
      ? 'โค้ดสถานะก้อนเดียวสำหรับมือใหม่ วางทีเดียวจบ ไม่ต้องตั้ง Tag หรือ Regex'
      : `ชุด Tag & Regex (${tags.length} แท็กตกแต่ง · ${rules.length} กฎ Regex) พร้อม CSS ส่วนกลางและคำสั่งหลังบ้านครบชุด`);

  return {
    id: `${finalSlug}-${seqIdx}`,
    title: finalTitle,
    slug: finalSlug,
    desc: finalDesc,
    type: isSingleStatus ? 'status_single' : 'tag_regex',
    html: singleHtml,
    css,
    prompt,
    sample,
    tags,
    rules,
    helps: isSingleStatus ? ['beginner', 'custom', 'mobile'] : ['custom', 'mobile'],
  };
}


function splitStackedCodeBlocks(raw: string): string[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const chunks: string[][] = [];
  let cur: string[] = [];
  let hasSeenBodySection = false;

  const isHeaderStart = (clean: string) =>
    /^ข้อมูลสำหรับลงหน้าเว็บ/i.test(clean) ||
    /^(?:ชื่อการ์ด|ชื่อโค้ด|ชื่อผลงาน)(?:\s*[:：]|$)/i.test(clean);

  const isBodySection = (clean: string) =>
    /^(?:\d+\.\s*)?แท็กตกแต่ง(?:\s|\(|[:：-]|$)/i.test(clean) ||
    /^(?:\d+\.\s*)?(?:CSS\s*ส่วนกลาง|Global\s*CSS)(?:\s|\(|[:：-]|$)/i.test(clean) ||
    /^(?:\d+\.\s*)?(?:Regex|กฎ\s*Regex)(?:\s|\(|[:：-]|$)/i.test(clean) ||
    /^(?:\d+\.\s*)?(?:คำสั่งหลังบ้าน|System\s*Prompt|คำสั่งตอบกลับ)(?:\s|\(|[:：-]|$)/i.test(clean) ||
    /^(?:\d+\.\s*)?(?:ข้อความเทสต์|ข้อความทดสอบ|ข้อความตัวอย่าง|Test\s*Text|Sample\s*Text)(?:\s|\(|[:：-]|$)/i.test(clean) ||
    /^(?:\d+\.\s*)?(?:โค้ดสถานะก้อนเดียว|โค้ดก้อนเดียว|HTML\s*สถานะก้อนเดียว|โค้ด\s*HTML|Single\s*HTML)(?:\s|\(|[:：-]|$)/i.test(clean);

  for (const line of lines) {
    const clean = stripMdLine(line);
    if (hasSeenBodySection && isHeaderStart(clean)) {
      chunks.push(cur);
      cur = [line];
      hasSeenBodySection = false;
      continue;
    }
    if (isBodySection(clean)) {
      hasSeenBodySection = true;
    }
    cur.push(line);
  }
  if (cur.length > 0) chunks.push(cur);
  return chunks.map((c) => c.join('\n').trim()).filter(Boolean);
}

function parseStructuredTextDraft(raw: string, baseName = ''): HtmlImportResult | null {
  const blocks = splitStackedCodeBlocks(raw);
  if (blocks.length === 0) return null;

  const items: ImportedCodeDraft[] = [];
  const usedSlugs = new Set<string>();

  blocks.forEach((blk, idx) => {
    const parsed = parseSingleStructuredTextBlock(blk, baseName, idx + 1);
    if (!parsed) return;
    let uniqueSlug = parsed.slug;
    if (usedSlugs.has(uniqueSlug)) {
      uniqueSlug = `${uniqueSlug}-${idx + 1}`;
    }
    usedSlugs.add(uniqueSlug);
    items.push({ ...parsed, slug: uniqueSlug, id: `${uniqueSlug}-${idx + 1}` });
  });

  if (items.length === 0) return null;

  return {
    sourceTitle:
      items.length === 1
        ? items[0].title
        : `ชุดข้อความที่วางพร้อมกัน (${items.length} โค้ด)`,
    mode: items.length > 1 ? 'catalog' : 'single',
    items,
  };
}


// Splits raw pasted single-block status codes stacked one after another (supports ===/--- dividers, numbered/comment headings, or multiple top-level HTML containers)
function parseStackedRawSingleBlocks(raw: string, baseName = ''): HtmlImportResult | null {
  // Don't hijack full HTML documents with <head>/<body>/<style> (those belong to Character Bio Card)
  if (/<(!doctype|html|head|body)\b/i.test(raw) || /<style\b/i.test(raw)) return null;
  if (!/<(div|details|section|table|article|header|footer|aside)\b/i.test(raw)) return null;

  const text = raw.replace(/\r\n/g, '\n').trim();
  let chunks: string[] = [];

  // Strategy A: Explicit horizontal dividers (===, ---, ***)
  if (/\n\s*(?:={3,}|-{3,}|\*{3,})\s*\n/.test(text)) {
    chunks = text
      .split(/\n\s*(?:={3,}|-{3,}|\*{3,})\s*\n/)
      .map((c) => c.trim())
      .filter((c) => /<[a-z]/i.test(c));
  }

  // Strategy B: Explicit numbered / labeled code headings (โค้ดที่ 1 / แบบที่ 1 / สไตล์ที่ 1 / ### ชื่อ)
  if (chunks.length < 2) {
    const byHead = text
      .split(/(?=(?:^|\n)\s*(?:#{1,3}\s+|(?:โค้ดที่|แบบที่|สไตล์ที่|การ์ดที่|สถานะที่)\s*\d+))/i)
      .map((c) => c.trim())
      .filter((c) => /<[a-z]/i.test(c));
    if (byHead.length >= 2) chunks = byHead;
  }

  // Strategy C: Top-level balanced HTML blocks stacked directly (with optional title/prompt lines above each block)
  if (chunks.length < 2) {
    const extracted: string[] = [];
    const tagRe = /<(\/?)(div|details|section|table|article|header|footer|aside)\b[^>]*>/gi;
    let depth = 0;
    let cursor = 0;
    let m: RegExpExecArray | null;
    while ((m = tagRe.exec(text)) !== null) {
      const isClose = m[1] === '/';
      const isSelfClose = m[0].endsWith('/>');
      if (!isClose && !isSelfClose) {
        depth += 1;
      } else if (isClose) {
        depth = Math.max(0, depth - 1);
        if (depth === 0) {
          const endIdx = m.index + m[0].length;
          const seg = text.slice(cursor, endIdx).trim();
          if (seg) extracted.push(seg);
          cursor = endIdx;
        }
      }
    }
    if (extracted.length >= 2) chunks = extracted;
  }

  if (chunks.length < 2) return null;

  const items: ImportedCodeDraft[] = chunks.map((chunk, idx) => {
    const firstHtmlIdx = chunk.search(/<(?:div|details|section|table|article|header|footer|aside)\b/i);
    let leadText = firstHtmlIdx > 0 ? chunk.slice(0, firstHtmlIdx).trim() : '';
    const htmlPart = firstHtmlIdx >= 0 ? chunk.slice(firstHtmlIdx).trim() : chunk;

    // Extract title from HTML comment or first heading line above the HTML
    let title = '';
    const commentM = leadText.match(/<!--\s*([^-\n]{2,80}?)\s*-->/) || htmlPart.match(/^<!--\s*([^-\n]{2,80}?)\s*-->/);
    if (commentM?.[1]) {
      title = commentM[1].trim();
      leadText = leadText.replace(commentM[0], '').trim();
    }
    const leadLines = leadText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!title && leadLines.length > 0) {
      const firstLine = leadLines[0]
        .replace(/^#+\s*/, '')
        .replace(/^\*\*|\*\*$/g, '')
        .replace(/^(?:ชื่อการ์ด|ชื่อโค้ด|ชื่อ)\s*[:：]\s*/i, '')
        .trim();
      if (firstLine.length >= 2 && firstLine.length <= 80 && !firstLine.startsWith('[')) {
        title = firstLine;
        leadLines.shift();
      }
    }
    const promptPart = leadLines.join('\n').trim();
    const finalTitle = title || `${baseName && baseName !== 'pasted-code' ? baseName + ' ' : 'โค้ดสถานะก้อนเดียว '}#${idx + 1}`;
    const slugBase =
      finalTitle
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '') || `status-single-${idx + 1}`;

    return {
      id: `${slugBase}-${idx + 1}`,
      title: finalTitle,
      slug: `${slugBase}-${idx + 1}`,
      desc: 'โค้ดสถานะก้อนเดียวสำหรับมือใหม่ วางทีเดียวจบ ไม่ต้องตั้ง Tag หรือ Regex',
      type: 'status_single',
      html: htmlPart,
      css: '',
      prompt: promptPart,
      sample: '',
      tags: [],
      rules: [],
      helps: ['beginner', 'custom', 'mobile'],
    };
  });

  return {
    sourceTitle: `โค้ดสถานะก้อนเดียวที่วางพร้อมกัน (${items.length} โค้ด)`,
    mode: 'catalog',
    items,
  };
}

export function parseUploadJson(text:string, filename:string):HtmlImportResult {
  let raw;
  try {raw=JSON.parse(text.trim())} catch {throw Error('JSON ไม่สมบูรณ์ ลองส่งออกไฟล์ใหม่')}
  const list=Array.isArray(raw)?raw: Array.isArray(raw?.codes)?raw.codes:[raw];
  if(!list.length)throw Error('ไฟล์นี้ไม่มีผลงาน');
  const items:ImportedCodeDraft[]=list.map((entry,index)=>{
    if(entry?.format!=='rubii-style-pack'){
      if(entry?.format||!(entry?.decorativeTag?.name||entry?.tags?.length||entry?.regex_rules?.length||entry?.rules?.length||entry?.regex?.length||entry?.html))
        throw Error('ไม่พบ Rubii Style Pack หรือชุดโค้ดที่รองรับ');
      const old=parseCatalogJson(JSON.stringify([entry]),filename)?.items[0];
      if(!old||!(old.tags.length||old.rules.length||old.html))throw Error('อ่านชุดโค้ดไม่ได้');
      return {...old,id:String(index)};
    }
    const p=readPack(entry);
    const slug=(entry.sid&&typeof entry.sid==='string'?entry.sid:p.name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'rubii';
    return {id:String(index),title:p.name,slug,desc:p.intro,type:'tag_regex',html:'',css:p.css,
      prompt:p.prompt,sample:p.sample,helps:['custom','mobile'],
      tags:p.tags.map(t=>({name:t.name,target:mapApplyTo(t.target),html:t.html})),
      rules:p.regex_rules.map(r=>({name:r.name,target:mapApplyTo(r.target),searchIn:mapFindIn(r.scope),
        enabled:r.enabled,expression:r.expression,find:r.expression.slice(1,r.expression.lastIndexOf('/')),
        flags:r.expression.slice(r.expression.lastIndexOf('/')+1),replace:r.replacement}))};
  });
  return {items,sourceTitle:filename,mode:items.length===1?'single':'catalog'};
}

export function parseRubiiHelperHtml(htmlText: string, filename = ''): HtmlImportResult {
  const raw = htmlText.trim();
  const baseName = filename.replace(/\.(html?|txt|json)$/i, '').trim();

  // 1) Try direct JSON paste
  if (raw.startsWith('{') || raw.startsWith('[')) {
    const jsonRes = parseCatalogJson(raw, baseName);
    if (jsonRes) return jsonRes;
  }

  // 2) Try <script id="catalog" type="application/json"> (Rubii Header Studio format)
  const catalogScriptMatch = raw.match(
    /<script[^>]*type=["']application\/json["'][^>]*>([\s\S]*?)<\/script>/i
  );
  if (catalogScriptMatch?.[1]) {
    const catRes = parseCatalogJson(catalogScriptMatch[1].trim(), baseName);
    if (catRes) return catRes;
  }

  // 2c) Try Structured Share-Sheet Text (ชื่อการ์ด / 1. แท็กตกแต่ง / 2. CSS ส่วนกลาง / 3. Regex / 4. คำสั่งหลังบ้าน / 5. ข้อความเทสต์)
  const textDraftRes = parseStructuredTextDraft(raw, baseName);
  if (textDraftRes) return textDraftRes;

  // 2b) Try JS-driven Rubii Tag & Regex Studio Helper HTML (e.g. Footer iOS Glass studio with DECORATIVE_TAGS / REGEX_RULES / GLOBAL_CSS)
  const jsStudioRes = parseJsStudioHelperHtml(raw, baseName);
  if (jsStudioRes) return jsStudioRes;

  // 2d) Try Stacked Raw Single-Block Status Codes (วางโค้ดดิบหลายๆ โค้ดเรียงกันลงมาพร้อมกัน)
  const rawStackedRes = parseStackedRawSingleBlocks(raw, baseName);
  if (rawStackedRes) return rawStackedRes;

  // 3) Fallback: Single HTML Card / Status file — extract <title>, <style>, and body HTML+JS
  const titleMatch =
    raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ||
    raw.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (titleMatch?.[1] || baseName || 'โค้ดใหม่จากไฟล์ HTML')
    .replace(/<[^>]+>/g, '')
    .trim();

  const cssBlocks: string[] = [];
  let stripped = raw.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_, cssBody) => {
    if (cssBody && cssBody.trim()) cssBlocks.push(cssBody.trim());
    return '';
  });

  const fontLinks = (raw.match(/<link[^>]*fonts\.googleapis\.com[^>]*>/gi) || []).join('\n');
  const bodyMatch = stripped.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch?.[1]) {
    stripped = (fontLinks ? fontLinks + '\n' : '') + bodyMatch[1].trim();
  } else {
    stripped = stripped
      .replace(/<!doctype[^>]*>/gi, '')
      .replace(/<\/?html[^>]*>/gi, '')
      .replace(/<head[^>]*>[\s\S]*?<\/head>/gi, '')
      .trim();
  }

  const combinedCss = cssBlocks.join('\n\n');
  const isCard = Boolean(combinedCss);

  return {
    sourceTitle: title,
    mode: 'single',
    items: [
      {
        id: 'single-1',
        title,
        slug: (baseName || 'custom-code')
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'custom-code',
        desc: isCard
          ? 'การ์ดแนะนำตัวละครแยก 2 ช่อง (HTML+JS คำโปรย / CSS ส่วนกลาง) นำเข้าจากไฟล์ HTML'
          : 'โค้ดตกแต่ง Rubii AI นำเข้าจากไฟล์ HTML',
        type: isCard ? 'card' : 'status_single',
        html: stripped,
        css: combinedCss,
        prompt: '',
        sample: '',
        tags: [],
        rules: [],
        helps: ['beginner', 'custom', 'mobile'],
      },
    ],
  };
}

