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
  if (s === 'all' || s.includes('ทั้งหมด') || s.includes('ทุกข้อความ')) return 'all';
  return 'char';
}

function mapFindIn(val?: string): RubiiRegexSearchScope {
  const s = (val || '').trim();
  if (s === 'display_text' || s.includes('ข้อความที่แสดง')) return 'display_text';
  return 'raw_html';
}

function parseCatalogJson(rawJson: string, fallbackTitle: string): HtmlImportResult | null {
  try {
    const data = JSON.parse(rawJson);
    const list = Array.isArray(data) ? data : Array.isArray(data?.codes) ? data.codes : null;
    if (!list || list.length === 0) return null;

    const items: ImportedCodeDraft[] = list.map((item: any, idx: number) => {
      const idStr = String(item.id || `item-${idx + 1}`).trim();
      const titleStr = String(item.title || idStr).trim();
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
      const rawRules = Array.isArray(item.regex) ? item.regex : Array.isArray(item.rules) ? item.rules : [];
      for (const r of rawRules) {
        const expr = String(r.expression || '').trim();
        const parsed = expr ? parseSingleBoxRegex(expr) : { valid: true, find: r.find || '', flags: r.flags || 'g', expression: '' };
        rules.push({
          name: String(r.name || 'กฎ Regex').trim(),
          target: mapApplyTo(r.applyTo || r.target),
          searchIn: mapFindIn(r.findIn || r.searchIn),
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
        String(item.description || item.desc || '').trim() ||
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
      const idM = attrs.match(/\bid=["']([^"']+)["']/i);
      const valM = attrs.match(/\bvalue=["']([^"']*)["']/i);
      if (idM?.[1]) domValues[idM[1]] = valM ? decodeBasicHtmlEntities(valM[1]) : '';
    }
    for (const m of raw.matchAll(/<pre\b[^>]*\bid=["']([^"']+)["'][^>]*>([\s\S]*?)<\/pre>/gi)) {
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

  // 2b) Try JS-driven Rubii Tag & Regex Studio Helper HTML (e.g. Footer iOS Glass studio with DECORATIVE_TAGS / REGEX_RULES / GLOBAL_CSS)
  const jsStudioRes = parseJsStudioHelperHtml(raw, baseName);
  if (jsStudioRes) return jsStudioRes;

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
