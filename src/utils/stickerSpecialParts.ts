import type { StickerPartConfig } from '../data/stickerPartsCatalog';
import type { GeneratedRegexRule, GeneratedTagDecorator } from './stickerShellGenerator';

export interface SpecialPartResult {
  tagDecorator?: GeneratedTagDecorator;
  regexRule?: GeneratedRegexRule;
  cssLines: string[];
  sampleLine: string;
  previewHtml: string;
}

function escapeHtml(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function splitPipes(raw: string, expected: number, defaults: string[]): string[] {
  const parts = raw.split('|').map((x) => x.trim());
  const out: string[] = [];
  for (let i = 0; i < expected; i++) {
    out.push(parts[i] !== undefined && parts[i] !== '' ? parts[i] : defaults[i] || '');
  }
  return out;
}

function clampPct(raw: string, fallback = 75): string {
  const n = Number(String(raw).replace(/[^\d]/g, ''));
  if (!Number.isFinite(n)) return String(fallback);
  return String(Math.min(100, Math.max(0, n)));
}

/**
 * Generates exact Rubii-verified Tag Decorator / Regex Rule + lean CSS + Live Preview HTML
 * for each of the 22 verified sticker parts from SP1, SP2, SP3, and SP4.
 */
export function buildSpecialStickerPart(
  s: StickerPartConfig,
  p: string,
  accent: string,
  secondary: string,
  headFontRule: string,
  isLightBox: boolean
): SpecialPartResult | null {
  const tName = `${p}_${s.shortKey}`;
  const em = escapeHtml(s.emoji);
  const lbl = escapeHtml(s.label);
  const cardBg = isLightBox ? 'rgba(255,255,255,0.82)' : 'rgba(255,255,255,0.06)';
  const cardBorder = isLightBox ? 'rgba(130,90,70,0.22)' : 'rgba(255,255,255,0.14)';
  const ink = isLightBox ? '#3d281c' : '#f8f5ff';
  const muted = isLightBox ? '#7c5a46' : '#cbd5e1';

  switch (s.id) {
    // ================= SP1 =================
    case 'weather': {
      const html = `<span class="${p}-wth"><span class="${p}-em">${em}</span> $1</span>`;
      return {
        tagDecorator: { id: s.id, tagName: tName, title: `${s.emoji} ${s.label}`, replacement: html },
        cssLines: [
          `.${p}-wth{display:inline-flex !important;align-items:center !important;gap:5px !important;width:fit-content !important;flex:0 0 auto !important;padding:4px 10px !important;border-radius:999px !important;background:${isLightBox ? '#e0f2fe' : 'rgba(56,189,248,0.16)'} !important;border:1px solid ${isLightBox ? '#7dd3fc' : 'rgba(125,211,252,0.45)'} !important;font-size:11.5px !important;font-weight:600 !important;color:${isLightBox ? '#0369a1' : '#e0f2fe'} !important;-webkit-text-fill-color:${isLightBox ? '#0369a1' : '#e0f2fe'} !important;box-sizing:border-box !important;}`,
        ],
        sampleLine: `<${tName}>${s.sampleValue}</${tName}>`,
        previewHtml: html.replace('$1', escapeHtml(s.sampleValue)),
      };
    }

    case 'encore':
    case 'bgm': {
      const html = `<div class="${p}-bgm"><div class="${p}-bgm-ic">${em}</div><div class="${p}-bgm-info"><div class="${p}-bgm-lbl">${s.id === 'encore' ? 'UP NEXT' : 'NOW PLAYING'} // ${lbl}</div><div class="${p}-bgm-txt">$1</div></div><div class="${p}-bgm-eq">▮▯▮</div></div>`;
      return {
        tagDecorator: { id: s.id, tagName: tName, title: `${s.emoji} ${s.label}`, replacement: html },
        cssLines: [
          `.${p}-bgm{display:flex !important;flex-direction:row !important;align-items:center !important;justify-content:space-between !important;gap:10px !important;flex:1 0 100% !important;width:100% !important;padding:8px 11px !important;border-radius:12px !important;background:linear-gradient(90deg,${secondary}28,${accent}20) !important;border:1px solid ${secondary}66 !important;box-sizing:border-box !important;}`,
          `.${p}-bgm-ic{display:flex !important;align-items:center !important;justify-content:center !important;width:30px !important;height:30px !important;flex:0 0 30px !important;border-radius:999px !important;background:${accent}38 !important;font-size:14px !important;}`,
          `.${p}-bgm-info{display:flex !important;flex-direction:column !important;flex:1 1 auto !important;gap:1px !important;}`,
          `.${p}-bgm-lbl{${headFontRule}font-size:9.5px !important;font-weight:800 !important;letter-spacing:0.8px !important;color:${accent} !important;-webkit-text-fill-color:${accent} !important;}`,
          `.${p}-bgm-txt{font-size:12.5px !important;font-weight:600 !important;color:${ink} !important;-webkit-text-fill-color:${ink} !important;}`,
          `.${p}-bgm-eq{width:fit-content !important;flex:0 0 auto !important;font-size:13px !important;letter-spacing:2px !important;color:${accent} !important;-webkit-text-fill-color:${accent} !important;}`,
        ],
        sampleLine: `<${tName}>${s.sampleValue}</${tName}>`,
        previewHtml: html.replace('$1', escapeHtml(s.sampleValue)),
      };
    }

    case 'chibi': {
      const [u, txt] = splitPipes(s.sampleValue, 2, [
        'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&h=200&fit=crop',
        'กำลังแอบมองคุณอยู่เงียบๆ นะ',
      ]);
      const rep = `<div class="${p}-chibi"><div class="${p}-chibi-av"><img class="${p}-chibi-img" src="$1" alt="chibi" /></div><div class="${p}-chibi-bubble"><div class="${p}-chibi-lbl">${em} ${lbl}</div><div class="${p}-chibi-txt">“$2”</div></div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-chibi`,
          purpose: 'แสดงรูป Chibi จิ๋ว 48x48px คู่คำพูดสั้นๆ (ไม่โดน Rubii ยืดรูป)',
          expression: `/\\[${p}_chibi:([^|\\[\\]<>\\r\\n]+)\\|([^|\\[\\]<>\\r\\n]+)\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-chibi{display:flex !important;flex-direction:row !important;align-items:center !important;gap:10px !important;flex:1 0 100% !important;width:100% !important;padding:8px 10px !important;border-radius:14px !important;background:${cardBg} !important;border:1px solid ${cardBorder} !important;box-sizing:border-box !important;}`,
          `.${p}-chibi-av{width:48px !important;height:48px !important;min-width:48px !important;max-width:48px !important;flex:0 0 48px !important;border-radius:12px !important;overflow:hidden !important;border:1.5px solid ${accent} !important;box-sizing:border-box !important;}`,
          `.${p}-chibi-img{width:48px !important;height:48px !important;min-width:48px !important;max-width:48px !important;object-fit:cover !important;display:block !important;margin:0 !important;padding:0 !important;border:none !important;}`,
          `.${p}-chibi-bubble{display:flex !important;flex-direction:column !important;gap:2px !important;flex:1 1 auto !important;}`,
          `.${p}-chibi-lbl{${headFontRule}font-size:9.5px !important;font-weight:800 !important;letter-spacing:0.7px !important;color:${accent} !important;-webkit-text-fill-color:${accent} !important;}`,
          `.${p}-chibi-txt{font-size:12.5px !important;line-height:1.45 !important;color:${ink} !important;-webkit-text-fill-color:${ink} !important;}`,
        ],
        sampleLine: `[${p}_chibi:${u}|${txt}]`,
        previewHtml: rep.replace('$1', escapeHtml(u)).replace('$2', escapeHtml(txt)),
      };
    }

    case 'dualGauge': {
      const [n1, v1, n2, v2] = splitPipes(s.sampleValue, 4, ['ความหวั่นไหว', '84', 'ความไว้ใจ', '68']);
      const p1 = clampPct(v1, 84);
      const p2 = clampPct(v2, 68);
      const rep = `<div class="${p}-dual"><div class="${p}-dg-g"><div class="${p}-dg-head"><span class="${p}-dg-lbl">${em} $1</span><span class="${p}-dg-p1">$2%</span></div><div class="${p}-dg-bg"><div class="${p}-dg-f1" style="width:$2%;"><span class="${p}-ghost">·</span></div></div></div><div class="${p}-dg-g"><div class="${p}-dg-head"><span class="${p}-dg-lbl">✨ $3</span><span class="${p}-dg-p2">$4%</span></div><div class="${p}-dg-bg"><div class="${p}-dg-f2" style="width:$4%;"><span class="${p}-ghost">·</span></div></div></div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-dual`,
          purpose: 'แสดงเกจคู่ 2 หลอดคนละสีในกล่องเดียว',
          expression: `/\\[${p}_dual:([^|\\[\\]<>\\r\\n]+)\\|(\\d{1,3})\\|([^|\\[\\]<>\\r\\n]+)\\|(\\d{1,3})\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-dual{display:flex !important;flex-direction:column !important;gap:8px !important;flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:13px !important;background:${cardBg} !important;border:1px solid ${secondary}44 !important;box-sizing:border-box !important;}`,
          `.${p}-dg-g{display:flex !important;flex-direction:column !important;gap:4px !important;width:100% !important;}`,
          `.${p}-dg-head{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:6px !important;width:100% !important;}`,
          `.${p}-dg-lbl{font-size:11.5px !important;font-weight:600 !important;color:${ink} !important;-webkit-text-fill-color:${ink} !important;}`,
          `.${p}-dg-p1{font-size:11.5px !important;font-weight:700 !important;color:${accent} !important;-webkit-text-fill-color:${accent} !important;}`,
          `.${p}-dg-p2{font-size:11.5px !important;font-weight:700 !important;color:${secondary} !important;-webkit-text-fill-color:${secondary} !important;}`,
          `.${p}-dg-bg{width:100% !important;height:8px !important;border-radius:999px !important;background:${isLightBox ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)'} !important;overflow:hidden !important;}`,
          `.${p}-dg-f1{height:100% !important;border-radius:999px !important;background:linear-gradient(90deg,${accent},${secondary}) !important;}`,
          `.${p}-dg-f2{height:100% !important;border-radius:999px !important;background:linear-gradient(90deg,${secondary},#38bdf8) !important;}`,
        ],
        sampleLine: `[${p}_dual:${n1}|${p1}|${n2}|${p2}]`,
        previewHtml: rep
          .replace('$1', escapeHtml(n1))
          .split('$2')
          .join(p1)
          .replace('$3', escapeHtml(n2))
          .split('$4')
          .join(p2),
      };
    }

    // ================= SP2 =================
    case 'relation': {
      const html = `<div class="${p}-rel"><span class="${p}-rel-lbl">${em} ${lbl}</span><span class="${p}-rel-val">$1</span></div>`;
      return {
        tagDecorator: { id: s.id, tagName: tName, title: `${s.emoji} ${s.label}`, replacement: html },
        cssLines: [
          `.${p}-rel{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:8px !important;flex:1 0 100% !important;width:100% !important;padding:8px 11px !important;border-radius:12px !important;background:linear-gradient(90deg,${accent}24,${secondary}1e) !important;border:1px solid ${accent}66 !important;box-sizing:border-box !important;}`,
          `.${p}-rel-lbl{font-size:11.5px !important;font-weight:600 !important;color:${accent} !important;-webkit-text-fill-color:${accent} !important;white-space:nowrap !important;}`,
          `.${p}-rel-val{font-size:12.5px !important;font-weight:600 !important;color:${ink} !important;-webkit-text-fill-color:${ink} !important;text-align:right !important;}`,
        ],
        sampleLine: `<${tName}>${s.sampleValue}</${tName}>`,
        previewHtml: html.replace('$1', escapeHtml(s.sampleValue)),
      };
    }

    case 'pocket':
    case 'inventory': {
      const html = `<div class="${p}-inv"><div class="${p}-inv-lbl">${em} ${lbl}</div><div class="${p}-inv-val">$1</div></div>`;
      return {
        tagDecorator: { id: s.id, tagName: tName, title: `${s.emoji} ${s.label}`, replacement: html },
        cssLines: [
          `.${p}-inv{flex:1 0 100% !important;width:100% !important;padding:8px 11px !important;border-radius:12px !important;background:${cardBg} !important;border:1px solid ${cardBorder} !important;box-sizing:border-box !important;}`,
          `.${p}-inv-lbl{display:block !important;font-size:10.5px !important;font-weight:700 !important;color:${muted} !important;-webkit-text-fill-color:${muted} !important;margin-bottom:2px !important;}`,
          `.${p}-inv-val{display:block !important;font-size:12.5px !important;line-height:1.45 !important;color:${ink} !important;-webkit-text-fill-color:${ink} !important;}`,
        ],
        sampleLine: `<${tName}>${s.sampleValue}</${tName}>`,
        previewHtml: html.replace('$1', escapeHtml(s.sampleValue)),
      };
    }

    case 'promise':
    case 'quest': {
      const html = `<div class="${p}-quest"><span class="${p}-q-box">☐</span><div class="${p}-q-col"><div class="${p}-q-lbl">${em} ${lbl}</div><div class="${p}-q-txt">$1</div></div></div>`;
      return {
        tagDecorator: { id: s.id, tagName: tName, title: `${s.emoji} ${s.label}`, replacement: html },
        cssLines: [
          `.${p}-quest{display:flex !important;flex-direction:row !important;align-items:flex-start !important;gap:9px !important;flex:1 0 100% !important;width:100% !important;padding:8px 11px !important;border-radius:12px !important;background:${isLightBox ? '#ecfdf5' : 'rgba(52,211,153,0.1)'} !important;border:1px solid ${isLightBox ? '#6ee7b7' : 'rgba(52,211,153,0.38)'} !important;box-sizing:border-box !important;}`,
          `.${p}-q-box{width:fit-content !important;flex:0 0 auto !important;font-size:16px !important;line-height:1.2 !important;color:${isLightBox ? '#047857' : '#6ee7b7'} !important;-webkit-text-fill-color:${isLightBox ? '#047857' : '#6ee7b7'} !important;}`,
          `.${p}-q-col{display:flex !important;flex-direction:column !important;flex:1 1 auto !important;}`,
          `.${p}-q-lbl{font-size:10.5px !important;font-weight:700 !important;color:${isLightBox ? '#047857' : '#6ee7b7'} !important;-webkit-text-fill-color:${isLightBox ? '#047857' : '#6ee7b7'} !important;}`,
          `.${p}-q-txt{font-size:12.5px !important;line-height:1.45 !important;color:${isLightBox ? '#064e3b' : '#ecfdf5'} !important;-webkit-text-fill-color:${isLightBox ? '#064e3b' : '#ecfdf5'} !important;}`,
        ],
        sampleLine: `<${tName}>${s.sampleValue}</${tName}>`,
        previewHtml: html.replace('$1', escapeHtml(s.sampleValue)),
      };
    }

    case 'mask': {
      const [outward, inward] = splitPipes(s.sampleValue, 2, ['นิ่งเฉย', 'ใจเต้นแรง']);
      const rep = `<div class="${p}-mask"><div class="${p}-mask-top"><span class="${p}-mask-app">${em} ${lbl}</span></div><div class="${p}-mask-msg">ภายนอก · $1</div><div class="${p}-mask-msg">ในใจ · $2</div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-mask`,
          purpose: 'ท่าทีและความรู้สึกจริง',
          expression: `/\\[${p}_mask:([^|\\[\\]<>\\r\\n]+)\\|([^|\\[\\]<>\\r\\n]+)\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-mask{display:flex !important;flex-direction:column !important;gap:3px !important;flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:14px !important;background:${isLightBox ? '#f1f5f9' : 'rgba(30,41,59,0.92)'} !important;border:1px solid ${isLightBox ? '#cbd5e1' : 'rgba(148,163,184,0.34)'} !important;box-sizing:border-box !important;}`,
          `.${p}-mask-top{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:6px !important;width:100% !important;}`,
          `.${p}-mask-app{font-size:11px !important;font-weight:600 !important;color:${isLightBox ? '#1d4ed8' : '#93c5fd'} !important;-webkit-text-fill-color:${isLightBox ? '#1d4ed8' : '#93c5fd'} !important;}`,
          `.${p}-mask-msg{font-size:12.5px !important;line-height:1.45 !important;color:${isLightBox ? '#0f172a' : '#f8fafc'} !important;-webkit-text-fill-color:${isLightBox ? '#0f172a' : '#f8fafc'} !important;}`,
        ],
        sampleLine: `[${p}_mask:${outward}|${inward}]`,
        previewHtml: rep.replace('$1', escapeHtml(outward)).replace('$2', escapeHtml(inward)),
      };
    }

    case 'notif': {
      const [sender, msg] = splitPipes(s.sampleValue, 2, ['พี่เจ', 'เฮ้ย สรุปคืนนี้มาปาร์ตี้ปะ?']);
      const rep = `<div class="${p}-notif"><div class="${p}-n-top"><span class="${p}-n-app">💬 ข้อความเข้า · $1</span><span class="${p}-n-now">เมื่อสักครู่</span></div><div class="${p}-n-msg">$2</div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-notif`,
          purpose: 'แสดงแบนเนอร์แจ้งเตือนแชต/ข้อความเข้าในกล่องสถานะ',
          expression: `/\\[${p}_notif:([^|\\[\\]<>\\r\\n]+)\\|([^|\\[\\]<>\\r\\n]+)\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-notif{display:flex !important;flex-direction:column !important;gap:3px !important;flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:14px !important;background:${isLightBox ? '#f1f5f9' : 'rgba(30,41,59,0.92)'} !important;border:1px solid ${isLightBox ? '#cbd5e1' : 'rgba(148,163,184,0.34)'} !important;box-sizing:border-box !important;}`,
          `.${p}-n-top{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:6px !important;width:100% !important;}`,
          `.${p}-n-app{font-size:11px !important;font-weight:600 !important;color:${isLightBox ? '#1d4ed8' : '#93c5fd'} !important;-webkit-text-fill-color:${isLightBox ? '#1d4ed8' : '#93c5fd'} !important;}`,
          `.${p}-n-now{font-size:10px !important;color:${isLightBox ? '#64748b' : '#94a3b8'} !important;-webkit-text-fill-color:${isLightBox ? '#64748b' : '#94a3b8'} !important;white-space:nowrap !important;}`,
          `.${p}-n-msg{font-size:12.5px !important;line-height:1.45 !important;color:${isLightBox ? '#0f172a' : '#f8fafc'} !important;-webkit-text-fill-color:${isLightBox ? '#0f172a' : '#f8fafc'} !important;}`,
        ],
        sampleLine: `[${p}_notif:${sender}|${msg}]`,
        previewHtml: rep.replace('$1', escapeHtml(sender)).replace('$2', escapeHtml(msg)),
      };
    }

    case 'triStats': {
      const [k1, v1, k2, v2, k3, v3] = splitPipes(s.sampleValue, 6, [
        'ความหึง',
        '95',
        'ความอ่อนโยน',
        '78',
        'ความอดทน',
        '32',
      ]);
      const p1 = clampPct(v1, 95);
      const p2 = clampPct(v2, 78);
      const p3 = clampPct(v3, 32);
      const rep = `<div class="${p}-tri"><div class="${p}-tcard"><div class="${p}-tlbl">$1</div><div class="${p}-tv1">$2%</div></div><div class="${p}-tcard"><div class="${p}-tlbl">$3</div><div class="${p}-tv2">$4%</div></div><div class="${p}-tcard"><div class="${p}-tlbl">$5</div><div class="${p}-tv3">$6%</div></div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-tri`,
          purpose: 'แสดงค่าพลัง 3 ช่องเรียงแนวนอน 3 คอลัมน์',
          expression: `/\\[${p}_tri:([^|\\[\\]<>\\r\\n]+)\\|(\\d{1,3})\\|([^|\\[\\]<>\\r\\n]+)\\|(\\d{1,3})\\|([^|\\[\\]<>\\r\\n]+)\\|(\\d{1,3})\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-tri{display:flex !important;flex-direction:row !important;align-items:stretch !important;justify-content:space-between !important;gap:6px !important;flex:1 0 100% !important;width:100% !important;box-sizing:border-box !important;}`,
          `.${p}-tcard{display:flex !important;flex-direction:column !important;align-items:center !important;justify-content:center !important;width:32% !important;flex:1 1 31% !important;padding:8px 6px !important;border-radius:11px !important;background:${cardBg} !important;border:1px solid ${cardBorder} !important;box-sizing:border-box !important;text-align:center !important;}`,
          `.${p}-tlbl{font-size:10.5px !important;color:${muted} !important;-webkit-text-fill-color:${muted} !important;margin-bottom:2px !important;}`,
          `.${p}-tv1{${headFontRule}font-size:16px !important;font-weight:800 !important;color:${accent} !important;-webkit-text-fill-color:${accent} !important;}`,
          `.${p}-tv2{${headFontRule}font-size:16px !important;font-weight:800 !important;color:${secondary} !important;-webkit-text-fill-color:${secondary} !important;}`,
          `.${p}-tv3{${headFontRule}font-size:16px !important;font-weight:800 !important;color:#f59e0b !important;-webkit-text-fill-color:#f59e0b !important;}`,
        ],
        sampleLine: `[${p}_tri:${k1}|${p1}|${k2}|${p2}|${k3}|${p3}]`,
        previewHtml: rep
          .replace('$1', escapeHtml(k1))
          .replace('$2', p1)
          .replace('$3', escapeHtml(k2))
          .replace('$4', p2)
          .replace('$5', escapeHtml(k3))
          .replace('$6', p3),
      };
    }

    case 'spoiler':
    case 'secretDrawer': {
      const html = `<details class="${p}-sdet"><summary class="${p}-ssum"><span class="${p}-ssum-l">${em} แตะเปิดอ่าน${lbl}</span><span class="${p}-ssum-r">OPEN ▾</span></summary><div class="${p}-sbody">$1</div></details>`;
      return {
        tagDecorator: { id: s.id, tagName: tName, title: `${s.emoji} ${s.label}`, replacement: html },
        cssLines: [
          `.${p}-sdet{flex:1 0 100% !important;width:100% !important;margin:0 !important;padding:0 !important;background:transparent !important;border:none !important;box-shadow:none !important;}`,
          `.${p}-ssum{display:flex !important;align-items:center !important;justify-content:space-between !important;width:100% !important;padding:8px 11px !important;border-radius:11px !important;background:${accent}22 !important;border:1px solid ${accent}66 !important;box-sizing:border-box !important;cursor:pointer !important;list-style:none !important;}`,
          `.${p}-ssum::-webkit-details-marker{display:none !important;}`,
          `.${p}-ssum-l{font-size:11.5px !important;font-weight:600 !important;color:${ink} !important;-webkit-text-fill-color:${ink} !important;}`,
          `.${p}-ssum-r{${headFontRule}font-size:10px !important;font-weight:800 !important;color:${accent} !important;-webkit-text-fill-color:${accent} !important;white-space:nowrap !important;}`,
          `.${p}-sbody{margin-top:6px !important;padding:9px 11px !important;border-radius:11px !important;background:${cardBg} !important;border-left:3px solid ${accent} !important;font-size:12.5px !important;line-height:1.5 !important;color:${ink} !important;-webkit-text-fill-color:${ink} !important;box-sizing:border-box !important;}`,
        ],
        sampleLine: `<${tName}>${s.sampleValue}</${tName}>`,
        previewHtml: html.replace('<details class="', '<details open class="').replace('$1', escapeHtml(s.sampleValue)),
      };
    }

    // ================= SP3 =================
    case 'phoneBar': {
      const [net, bat] = splitPipes(s.sampleValue, 2, ['5G · BANGKOK', '87']);
      const bp = clampPct(bat, 87);
      const rep = `<div class="${p}-phone"><span class="${p}-ph-l">📶 $1</span><span class="${p}-ph-r">🔋 $2%</span></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-phone`,
          purpose: 'แสดงแถบสัญญาณและแบตเตอรี่มือถือ',
          expression: `/\\[${p}_phone:([^|\\[\\]<>\\r\\n]+)\\|(\\d{1,3})\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-phone{display:flex !important;align-items:center !important;justify-content:space-between !important;flex:1 0 100% !important;width:100% !important;padding:6px 11px !important;border-radius:999px !important;background:${cardBg} !important;border:1px solid ${cardBorder} !important;box-sizing:border-box !important;}`,
          `.${p}-ph-l{${headFontRule}font-size:11px !important;font-weight:700 !important;color:${ink} !important;-webkit-text-fill-color:${ink} !important;}`,
          `.${p}-ph-r{${headFontRule}font-size:11px !important;font-weight:700 !important;color:${isLightBox ? '#15803d' : '#4ade80'} !important;-webkit-text-fill-color:${isLightBox ? '#15803d' : '#4ade80'} !important;}`,
        ],
        sampleLine: `[${p}_phone:${net}|${bp}]`,
        previewHtml: rep.replace('$1', escapeHtml(net)).replace('$2', bp),
      };
    }

    case 'polaroid': {
      const [u, cap] = splitPipes(s.sampleValue, 2, [
        'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&h=360&fit=crop',
        'คืนฝนพรำใต้แสงไฟถนน · 23:42',
      ]);
      const rep = `<div class="${p}-pol"><div class="${p}-pol-frame"><img class="${p}-pol-img" src="$1" alt="memory" /></div><div class="${p}-pol-cap">${em} $2</div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-polaroid`,
          purpose: 'แสดงการ์ดภาพโพลารอยด์พร้อมแคปชันใต้ภาพ (ล็อกสัดส่วนภาพ 148px)',
          expression: `/\\[${p}_polaroid:([^|\\[\\]<>\\r\\n]+)\\|([^|\\[\\]<>\\r\\n]+)\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-pol{display:flex !important;flex-direction:column !important;flex:1 0 100% !important;width:100% !important;padding:8px 8px 10px 8px !important;border-radius:12px !important;background:#fffdf9 !important;border:1px solid #e2d9cc !important;box-sizing:border-box !important;box-shadow:0 6px 14px rgba(0,0,0,0.22) !important;}`,
          `.${p}-pol-frame{width:100% !important;height:148px !important;border-radius:8px !important;overflow:hidden !important;background:#1e293b !important;}`,
          `.${p}-pol-img{width:100% !important;height:148px !important;object-fit:cover !important;display:block !important;margin:0 !important;padding:0 !important;border:none !important;}`,
          `.${p}-pol-cap{width:100% !important;margin-top:7px !important;text-align:center !important;font-size:12px !important;font-weight:600 !important;color:#3d2b24 !important;-webkit-text-fill-color:#3d2b24 !important;}`,
        ],
        sampleLine: `[${p}_polaroid:${u}|${cap}]`,
        previewHtml: rep.replace('$1', escapeHtml(u)).replace('$2', escapeHtml(cap)),
      };
    }

    case 'pulseBpm': {
      const [bpm, desc] = splitPipes(s.sampleValue, 2, ['118', 'หัวใจเต้นแรงขึ้นทันทีตอนคุณขยับเข้ามาใกล้']);
      const bnum = String(Number(bpm.replace(/[^\d]/g, '')) || 118);
      const rep = `<div class="${p}-pulse"><div class="${p}-p-bpm"><span class="${p}-p-num">$1</span><span class="${p}-p-unit">BPM</span></div><div class="${p}-p-col"><div class="${p}-p-lbl">${em} ${lbl}</div><div class="${p}-p-txt">$2</div></div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-pulse`,
          purpose: 'แสดงมาตรวัดชีพจร BPM คู่คำอธิบายอาการ',
          expression: `/\\[${p}_pulse:(\\d{2,3})\\|([^|\\[\\]<>\\r\\n]+)\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-pulse{display:flex !important;flex-direction:row !important;align-items:center !important;gap:10px !important;flex:1 0 100% !important;width:100% !important;padding:8px 11px !important;border-radius:12px !important;background:${isLightBox ? '#fff1f2' : 'rgba(244,63,94,0.14)'} !important;border:1px solid ${isLightBox ? '#fda4af' : 'rgba(251,113,133,0.44)'} !important;box-sizing:border-box !important;}`,
          `.${p}-p-bpm{display:flex !important;flex-direction:column !important;align-items:center !important;justify-content:center !important;width:54px !important;height:48px !important;flex:0 0 54px !important;border-radius:10px !important;background:${isLightBox ? '#ffe4e6' : 'rgba(244,63,94,0.24)'} !important;border:1px solid ${isLightBox ? '#fb7185' : 'rgba(251,113,133,0.5)'} !important;box-sizing:border-box !important;}`,
          `.${p}-p-num{${headFontRule}font-size:18px !important;font-weight:700 !important;line-height:1 !important;color:${isLightBox ? '#be123c' : '#fda4af'} !important;-webkit-text-fill-color:${isLightBox ? '#be123c' : '#fda4af'} !important;}`,
          `.${p}-p-unit{${headFontRule}font-size:9px !important;font-weight:700 !important;color:${isLightBox ? '#e11d48' : '#fecdd3'} !important;-webkit-text-fill-color:${isLightBox ? '#e11d48' : '#fecdd3'} !important;}`,
          `.${p}-p-col{display:flex !important;flex-direction:column !important;flex:1 1 auto !important;gap:2px !important;}`,
          `.${p}-p-lbl{font-size:10.5px !important;font-weight:700 !important;color:${isLightBox ? '#be123c' : '#fda4af'} !important;-webkit-text-fill-color:${isLightBox ? '#be123c' : '#fda4af'} !important;}`,
          `.${p}-p-txt{font-size:12.5px !important;line-height:1.45 !important;color:${isLightBox ? '#4c0519' : '#fff1f2'} !important;-webkit-text-fill-color:${isLightBox ? '#4c0519' : '#fff1f2'} !important;}`,
        ],
        sampleLine: `[${p}_pulse:${bnum}|${desc}]`,
        previewHtml: rep.replace('$1', bnum).replace('$2', escapeHtml(desc)),
      };
    }

    case 'rpgStatus': {
      const [hp, mp, gold] = splitPipes(s.sampleValue, 3, ['92', '65', '1,480 G']);
      const hpN = clampPct(hp, 92);
      const mpN = clampPct(mp, 65);
      const rep = `<div class="${p}-rpg"><div class="${p}-rpg-top"><span class="${p}-rpg-ttl">${em} RPG STATUS</span><span class="${p}-rpg-gold">🪙 $3</span></div><div class="${p}-rpg-row"><span class="${p}-rpg-k1">HP</span><div class="${p}-rpg-bg"><div class="${p}-rpg-hp" style="width:$1%;"><span class="${p}-ghost">·</span></div></div><span class="${p}-rpg-v">$1%</span></div><div class="${p}-rpg-row"><span class="${p}-rpg-k2">MP</span><div class="${p}-rpg-bg"><div class="${p}-rpg-mp" style="width:$2%;"><span class="${p}-ghost">·</span></div></div><span class="${p}-rpg-v">$2%</span></div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-rpg`,
          purpose: 'แสดงแถบพลัง RPG (หลอดเลือด HP + มานา MP + เหรียญทอง)',
          expression: `/\\[${p}_rpg:(\\d{1,3})\\|(\\d{1,3})\\|([^|\\[\\]<>\\r\\n]+)\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-rpg{display:flex !important;flex-direction:column !important;gap:6px !important;flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:12px !important;background:rgba(15,23,42,0.92) !important;border:1px solid rgba(250,204,21,0.44) !important;box-sizing:border-box !important;}`,
          `.${p}-rpg-top{display:flex !important;align-items:center !important;justify-content:space-between !important;width:100% !important;}`,
          `.${p}-rpg-ttl{${headFontRule}font-size:11px !important;font-weight:700 !important;color:#fde047 !important;-webkit-text-fill-color:#fde047 !important;}`,
          `.${p}-rpg-gold{${headFontRule}font-size:11.5px !important;font-weight:700 !important;color:#fef08a !important;-webkit-text-fill-color:#fef08a !important;}`,
          `.${p}-rpg-row{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:8px !important;width:100% !important;}`,
          `.${p}-rpg-k1{width:26px !important;flex:0 0 26px !important;${headFontRule}font-size:11px !important;font-weight:700 !important;color:#fb7185 !important;-webkit-text-fill-color:#fb7185 !important;}`,
          `.${p}-rpg-k2{width:26px !important;flex:0 0 26px !important;${headFontRule}font-size:11px !important;font-weight:700 !important;color:#60a5fa !important;-webkit-text-fill-color:#60a5fa !important;}`,
          `.${p}-rpg-bg{flex:1 1 auto !important;height:8px !important;border-radius:999px !important;background:rgba(255,255,255,0.14) !important;overflow:hidden !important;}`,
          `.${p}-rpg-hp{height:100% !important;border-radius:999px !important;background:linear-gradient(90deg,#e11d48,#fb7185) !important;}`,
          `.${p}-rpg-mp{height:100% !important;border-radius:999px !important;background:linear-gradient(90deg,#2563eb,#38bdf8) !important;}`,
          `.${p}-rpg-v{width:34px !important;flex:0 0 34px !important;text-align:right !important;${headFontRule}font-size:11px !important;font-weight:700 !important;color:#e2e8f0 !important;-webkit-text-fill-color:#e2e8f0 !important;}`,
        ],
        sampleLine: `[${p}_rpg:${hpN}|${mpN}|${gold}]`,
        previewHtml: rep.split('$1').join(hpN).split('$2').join(mpN).replace('$3', escapeHtml(gold)),
      };
    }

    case 'wallet': {
      const html = `<div class="${p}-wallet"><span class="${p}-w-lbl">${em} ${lbl}</span><span class="${p}-w-val">$1</span></div>`;
      return {
        tagDecorator: { id: s.id, tagName: tName, title: `${s.emoji} ${s.label}`, replacement: html },
        cssLines: [
          `.${p}-wallet{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:8px !important;flex:1 0 100% !important;width:100% !important;padding:8px 11px !important;border-radius:12px !important;background:${isLightBox ? '#fefce8' : 'rgba(250,204,21,0.11)'} !important;border:1px solid ${isLightBox ? '#fde047' : 'rgba(250,204,21,0.36)'} !important;box-sizing:border-box !important;}`,
          `.${p}-w-lbl{font-size:11.5px !important;font-weight:600 !important;color:${isLightBox ? '#a16207' : '#fde68a'} !important;-webkit-text-fill-color:${isLightBox ? '#a16207' : '#fde68a'} !important;white-space:nowrap !important;}`,
          `.${p}-w-val{font-size:12px !important;font-weight:600 !important;color:${isLightBox ? '#713f12' : '#fefce8'} !important;-webkit-text-fill-color:${isLightBox ? '#713f12' : '#fefce8'} !important;text-align:right !important;}`,
        ],
        sampleLine: `<${tName}>${s.sampleValue}</${tName}>`,
        previewHtml: html.replace('$1', escapeHtml(s.sampleValue)),
      };
    }

    case 'sceneHint': {
      const html = `<div class="${p}-shint"><div class="${p}-sh-lbl">${em} ${lbl}</div><div class="${p}-sh-txt">$1</div></div>`;
      return {
        tagDecorator: { id: s.id, tagName: tName, title: `${s.emoji} ${s.label}`, replacement: html },
        cssLines: [
          `.${p}-shint{flex:1 0 100% !important;width:100% !important;padding:8px 11px !important;border-radius:12px !important;background:${isLightBox ? '#f0f9ff' : 'rgba(56,189,248,0.11)'} !important;border-left:3px solid #38bdf8 !important;box-sizing:border-box !important;}`,
          `.${p}-sh-lbl{display:block !important;font-size:10.5px !important;font-weight:700 !important;color:${isLightBox ? '#0284c7' : '#7dd3fc'} !important;-webkit-text-fill-color:${isLightBox ? '#0284c7' : '#7dd3fc'} !important;margin-bottom:2px !important;}`,
          `.${p}-sh-txt{display:block !important;font-size:12.5px !important;line-height:1.45 !important;color:${isLightBox ? '#0c4a6e' : '#f0f9ff'} !important;-webkit-text-fill-color:${isLightBox ? '#0c4a6e' : '#f0f9ff'} !important;}`,
        ],
        sampleLine: `<${tName}>${s.sampleValue}</${tName}>`,
        previewHtml: html.replace('$1', escapeHtml(s.sampleValue)),
      };
    }

    // ================= SP4 =================
    case 'voiceNote': {
      const [dur, txt] = splitPipes(s.sampleValue, 2, [
        '0:14',
        'อย่าเพิ่งนอนนะ... เดี๋ยวฉันแวะซื้อนมอุ่นๆ ขึ้นไปให้ที่ห้อง',
      ]);
      const rep = `<div class="${p}-vc"><div class="${p}-vc-row"><span class="${p}-vc-play">▶</span><span class="${p}-vc-wave">▁▃▆▄▇▃▅▂▆▄▂</span><span class="${p}-vc-dur">$1</span></div><div class="${p}-vc-txt">${em} “$2”</div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-voice`,
          purpose: 'แสดงบับเบิลข้อความเสียง Voice Note พร้อมคลื่นเสียงและคำถอดเสียง',
          expression: `/\\[${p}_voice:([^|\\[\\]<>\\r\\n]+)\\|([^|\\[\\]<>\\r\\n]+)\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-vc{display:flex !important;flex-direction:column !important;gap:6px !important;flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:14px !important;background:linear-gradient(90deg,${secondary}28,${accent}22) !important;border:1px solid ${secondary}55 !important;box-sizing:border-box !important;}`,
          `.${p}-vc-row{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:8px !important;width:100% !important;}`,
          `.${p}-vc-play{display:inline-flex !important;align-items:center !important;justify-content:center !important;width:24px !important;height:24px !important;flex:0 0 24px !important;border-radius:999px !important;background:${accent} !important;font-size:10px !important;color:#ffffff !important;-webkit-text-fill-color:#ffffff !important;}`,
          `.${p}-vc-wave{flex:1 1 auto !important;font-size:13px !important;letter-spacing:2px !important;color:${accent} !important;-webkit-text-fill-color:${accent} !important;}`,
          `.${p}-vc-dur{width:fit-content !important;flex:0 0 auto !important;${headFontRule}font-size:11px !important;font-weight:700 !important;color:${muted} !important;-webkit-text-fill-color:${muted} !important;}`,
          `.${p}-vc-txt{font-size:12px !important;font-style:italic !important;line-height:1.45 !important;color:${ink} !important;-webkit-text-fill-color:${ink} !important;}`,
        ],
        sampleLine: `[${p}_voice:${dur}|${txt}]`,
        previewHtml: rep.replace('$1', escapeHtml(dur)).replace('$2', escapeHtml(txt)),
      };
    }

    case 'receipt': {
      const [items, total] = splitPipes(s.sampleValue, 2, ['ลาเต้เย็น x2 · เค้กสตรอว์เบอร์รี x1', '฿345']);
      const rep = `<div class="${p}-rc"><div class="${p}-rc-top"><span class="${p}-rc-ttl">${em} RECEIPT // ${lbl}</span><span class="${p}-rc-ok">PAID</span></div><div class="${p}-rc-item">$1</div><div class="${p}-rc-tot"><span class="${p}-rc-tlbl">TOTAL</span><span class="${p}-rc-tval">$2</span></div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-receipt`,
          purpose: 'แสดงใบเสร็จ/บิลคาเฟ่กระดาษครีมพร้อมยอดรวม',
          expression: `/\\[${p}_receipt:([^|\\[\\]<>\\r\\n]+)\\|([^|\\[\\]<>\\r\\n]+)\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-rc{display:flex !important;flex-direction:column !important;gap:5px !important;flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:8px !important;background:#faf7f0 !important;border:1px solid #d6cbb8 !important;box-sizing:border-box !important;color:#2b231d !important;-webkit-text-fill-color:#2b231d !important;}`,
          `.${p}-rc-top{display:flex !important;align-items:center !important;justify-content:space-between !important;width:100% !important;padding-bottom:5px !important;background:repeating-linear-gradient(90deg,#b8aa96 0px 4px,transparent 4px 8px) bottom / 100% 1.5px no-repeat !important;}`,
          `.${p}-rc-ttl{${headFontRule}font-size:11px !important;font-weight:700 !important;color:#57483c !important;-webkit-text-fill-color:#57483c !important;}`,
          `.${p}-rc-ok{${headFontRule}font-size:10px !important;font-weight:700 !important;padding:1px 6px !important;border-radius:4px !important;background:#dcfce7 !important;color:#166534 !important;-webkit-text-fill-color:#166534 !important;}`,
          `.${p}-rc-item{font-size:12px !important;line-height:1.45 !important;color:#2b231d !important;-webkit-text-fill-color:#2b231d !important;}`,
          `.${p}-rc-tot{display:flex !important;align-items:center !important;justify-content:space-between !important;width:100% !important;padding-top:5px !important;background:repeating-linear-gradient(90deg,#b8aa96 0px 4px,transparent 4px 8px) top / 100% 1.5px no-repeat !important;}`,
          `.${p}-rc-tlbl{${headFontRule}font-size:11px !important;font-weight:700 !important;color:#6b5b4e !important;-webkit-text-fill-color:#6b5b4e !important;}`,
          `.${p}-rc-tval{${headFontRule}font-size:13.5px !important;font-weight:700 !important;color:#9f1239 !important;-webkit-text-fill-color:#9f1239 !important;}`,
        ],
        sampleLine: `[${p}_receipt:${items}|${total}]`,
        previewHtml: rep.replace('$1', escapeHtml(items)).replace('$2', escapeHtml(total)),
      };
    }

    case 'clue': {
      const html = `<div class="${p}-clue"><div class="${p}-cl-lbl">${em} CASE EVIDENCE // ${lbl}</div><div class="${p}-cl-txt">$1</div></div>`;
      return {
        tagDecorator: { id: s.id, tagName: tName, title: `${s.emoji} ${s.label}`, replacement: html },
        cssLines: [
          `.${p}-clue{flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:11px !important;background:${isLightBox ? '#fffbeb' : 'rgba(245,158,11,0.12)'} !important;border:1px solid ${isLightBox ? '#fcd34d' : 'rgba(251,191,36,0.4)'} !important;border-left:3.5px solid #f59e0b !important;box-sizing:border-box !important;}`,
          `.${p}-cl-lbl{display:block !important;${headFontRule}font-size:10.5px !important;font-weight:700 !important;color:${isLightBox ? '#b45309' : '#fcd34d'} !important;-webkit-text-fill-color:${isLightBox ? '#b45309' : '#fcd34d'} !important;margin-bottom:2px !important;}`,
          `.${p}-cl-txt{display:block !important;font-size:12.5px !important;line-height:1.45 !important;color:${isLightBox ? '#78350f' : '#fef3c7'} !important;-webkit-text-fill-color:${isLightBox ? '#78350f' : '#fef3c7'} !important;}`,
        ],
        sampleLine: `<${tName}>${s.sampleValue}</${tName}>`,
        previewHtml: html.replace('$1', escapeHtml(s.sampleValue)),
      };
    }

    case 'dangerAlert': {
      const [lvl, desc] = splitPipes(s.sampleValue, 2, [
        'HIGH · 88%',
        'สายตาเขาจ้องคุณนิ่งผิดปกติและเริ่มขยับเข้ามาปิดทางออก',
      ]);
      const rep = `<div class="${p}-dg"><div class="${p}-dg-top"><span class="${p}-dg-lbl">${em} TENSION ALERT</span><span class="${p}-dg-lvl">$1</span></div><div class="${p}-dg-txt">$2</div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-danger`,
          purpose: 'แสดงแถบเตือนระดับความตึงเครียด/อันตราย/เรดแฟลก',
          expression: `/\\[${p}_danger:([^|\\[\\]<>\\r\\n]+)\\|([^|\\[\\]<>\\r\\n]+)\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-dg{display:flex !important;flex-direction:column !important;gap:4px !important;flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:11px !important;background:${isLightBox ? '#fff1f2' : 'rgba(225,29,72,0.16)'} !important;border:1px solid ${isLightBox ? '#fb7185' : 'rgba(251,113,133,0.48)'} !important;box-sizing:border-box !important;}`,
          `.${p}-dg-top{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:6px !important;width:100% !important;}`,
          `.${p}-dg-lbl{${headFontRule}font-size:10.5px !important;font-weight:700 !important;color:${isLightBox ? '#be123c' : '#fda4af'} !important;-webkit-text-fill-color:${isLightBox ? '#be123c' : '#fda4af'} !important;}`,
          `.${p}-dg-lvl{${headFontRule}font-size:10.5px !important;font-weight:700 !important;padding:2px 8px !important;border-radius:999px !important;background:#e11d48 !important;color:#ffffff !important;-webkit-text-fill-color:#ffffff !important;white-space:nowrap !important;}`,
          `.${p}-dg-txt{font-size:12.5px !important;line-height:1.45 !important;color:${isLightBox ? '#881337' : '#ffe4e6'} !important;-webkit-text-fill-color:${isLightBox ? '#881337' : '#ffe4e6'} !important;}`,
        ],
        sampleLine: `[${p}_danger:${lvl}|${desc}]`,
        previewHtml: rep.replace('$1', escapeHtml(lvl)).replace('$2', escapeHtml(desc)),
      };
    }

    case 'socialNote': {
      const [user, post] = splitPipes(s.sampleValue, 2, [
        '@immajuju.bot',
        'ฝนตกแบบนี้ไม่น่าออกไปไหนเลย คิดถึงคนข้างห้องจัง',
      ]);
      const rep = `<div class="${p}-soc"><div class="${p}-soc-top"><span class="${p}-soc-user">${em} $1</span><span class="${p}-soc-tag">NOTE</span></div><div class="${p}-soc-txt">$2</div></div>`;
      return {
        regexRule: {
          id: s.id,
          name: `${p}-social`,
          purpose: 'แสดงสเตตัสโซเชียลหรือ IG Note จิ๋วของตัวละคร',
          expression: `/\\[${p}_social:([^|\\[\\]<>\\r\\n]+)\\|([^|\\[\\]<>\\r\\n]+)\\]/g`,
          replacement: rep,
        },
        cssLines: [
          `.${p}-soc{display:flex !important;flex-direction:column !important;gap:4px !important;flex:1 0 100% !important;width:100% !important;padding:9px 11px !important;border-radius:13px !important;background:${cardBg} !important;border:1px solid ${cardBorder} !important;box-sizing:border-box !important;}`,
          `.${p}-soc-top{display:flex !important;align-items:center !important;justify-content:space-between !important;width:100% !important;}`,
          `.${p}-soc-user{font-size:11.5px !important;font-weight:600 !important;color:${isLightBox ? '#1d4ed8' : '#93c5fd'} !important;-webkit-text-fill-color:${isLightBox ? '#1d4ed8' : '#93c5fd'} !important;}`,
          `.${p}-soc-tag{${headFontRule}font-size:9.5px !important;font-weight:700 !important;padding:1px 6px !important;border-radius:999px !important;background:${isLightBox ? '#dbeafe' : 'rgba(56,189,248,0.2)'} !important;color:${isLightBox ? '#1e40af' : '#bae6fd'} !important;-webkit-text-fill-color:${isLightBox ? '#1e40af' : '#bae6fd'} !important;}`,
          `.${p}-soc-txt{font-size:12.5px !important;line-height:1.45 !important;color:${ink} !important;-webkit-text-fill-color:${ink} !important;}`,
        ],
        sampleLine: `[${p}_social:${user}|${post}]`,
        previewHtml: rep.replace('$1', escapeHtml(user)).replace('$2', escapeHtml(post)),
      };
    }

    case 'sealedLetter': {
      const html = `<div class="${p}-let"><div class="${p}-let-top"><span class="${p}-let-lbl">${em} SEALED LETTER</span><span class="${p}-let-seal">Wax Seal</span></div><div class="${p}-let-txt">“$1”</div></div>`;
      return {
        tagDecorator: { id: s.id, tagName: tName, title: `${s.emoji} ${s.label}`, replacement: html },
        cssLines: [
          `.${p}-let{display:flex !important;flex-direction:column !important;gap:5px !important;flex:1 0 100% !important;width:100% !important;padding:10px 12px !important;border-radius:11px !important;background:linear-gradient(180deg,#23171d 0%,#1a1116 100%) !important;border:1px solid #9f6b7c !important;box-sizing:border-box !important;}`,
          `.${p}-let-top{display:flex !important;align-items:center !important;justify-content:space-between !important;width:100% !important;}`,
          `.${p}-let-lbl{${headFontRule}font-size:11px !important;font-weight:600 !important;letter-spacing:0.8px !important;color:#e5b3c4 !important;-webkit-text-fill-color:#e5b3c4 !important;}`,
          `.${p}-let-seal{font-size:10px !important;font-weight:600 !important;padding:1px 7px !important;border-radius:999px !important;background:#881337 !important;color:#ffe4e6 !important;-webkit-text-fill-color:#ffe4e6 !important;}`,
          `.${p}-let-txt{font-size:12.5px !important;font-style:italic !important;line-height:1.5 !important;color:#fce7f3 !important;-webkit-text-fill-color:#fce7f3 !important;}`,
        ],
        sampleLine: `<${tName}>${s.sampleValue}</${tName}>`,
        previewHtml: html.replace('$1', escapeHtml(s.sampleValue)),
      };
    }

    default:
      return null;
  }
}
