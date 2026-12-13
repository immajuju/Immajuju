import type { APIRoute } from 'astro';
import {
  generateSmartCharacterForSlots,
  parseAndMatchRawInfo,
  type TargetSlot,
} from '../../utils/rawInfoParser';

export const prerender = false;

interface AiCardFillBody {
  codeTitle?: string;
  mode?: 'organize' | 'generate';
  rawText?: string;
  themeId?: string;
  slots?: TargetSlot[];
  imageCount?: number;
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as AiCardFillBody;
    const codeTitle = String(body.codeTitle || 'Character Card');
    const mode = body.mode === 'organize' ? 'organize' : 'generate';
    const rawText = String(body.rawText || '').trim();
    const themeId = String(body.themeId || 'dark-romance');
    const slots: TargetSlot[] = Array.isArray(body.slots) ? body.slots : [];

    if (slots.length === 0) {
      return new Response(
        JSON.stringify({
          ok: true,
          source: 'smart-engine',
          textMatches: {},
          imageUrls: [],
          rawSheet: rawText,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Extract any direct image URLs and Key:Value pairs first
    const localParsed = parseAndMatchRawInfo(rawText, slots);

    const apiKey =
      (typeof import.meta !== 'undefined' && (import.meta as any).env?.GEMINI_API_KEY) ||
      (globalThis as typeof globalThis & { process?: { env: Record<string, string> } }).process?.env.GEMINI_API_KEY ||
      '';

    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        const slotSpecLines = slots.map((s, idx) => {
          const cleanLbl = s.label.replace(/^📝\s*ช่องกรอก\s*/, '').trim();
          return `${idx + 1}. key=${JSON.stringify(s.key)} | label=${JSON.stringify(cleanLbl)} | placeholder=${JSON.stringify(s.original)}`;
        });

        const systemInstruction = [
          'คุณคือผู้ช่วยสร้างและจัดระเบียบข้อมูลตัวละคร (OC / Bot) สำหรับเว็บ Immajuju Rubii Code Hub',
          'หน้าที่ของคุณคือเติมข้อความภาษาไทย (หรืออังกฤษตามบริบทช่อง) ลงในช่องสล็อตของการ์ดตัวละครให้ครบทุก key ที่กำหนด',
          'ห้ามส่งโค้ด HTML หรือ Markdown ครอบ ให้ส่งกลับเป็น JSON Object ที่มีโครงสร้าง {"items":[{"key":"...","value":"..."}],"rawSheet":"..."} เท่านั้น',
        ].join('\n');

        const userPrompt =
          mode === 'organize' && rawText
            ? `จัดระเบียบข้อมูลดิบด้านล่างนี้ให้เข้ากับช่องสล็อตของการ์ด "${codeTitle}" ให้ครบทุกช่อง (หากช่องไหนไม่มีในข้อมูลดิบ ให้แต่งต่อให้เข้ากับคาร์แรคเตอร์อย่างเป็นธรรมชาติ):\n\n[ข้อมูลดิบ]\n${rawText}\n\n[รายการช่องสล็อตที่ต้องเติม]\n${slotSpecLines.join('\n')}`
            : `ช่วยคิดและสร้างข้อมูลตัวละครใหม่สำหรับการ์ด "${codeTitle}" แนว "${themeId}" ${
                rawText ? `(คอนเซ็ปต์เพิ่มเติม: ${rawText})` : ''
              } ให้ครบทุกช่องสล็อตด้านล่างนี้:\n\n[รายการช่องสล็อตที่ต้องเติม]\n${slotSpecLines.join('\n')}`;

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey
        )}`;

        const geminiRes = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: 0.7,
              responseMimeType: 'application/json',
            },
          }),
        });

        if (geminiRes.ok) {
          const geminiJson = await geminiRes.json();
          const rawJsonText =
            geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          if (rawJsonText) {
            const parsedObj = JSON.parse(rawJsonText);
            const aiMatches: Record<string, string> = {};
            if (Array.isArray(parsedObj?.items)) {
              for (const item of parsedObj.items) {
                if (item && typeof item.key === 'string' && typeof item.value === 'string' && item.value.trim()) {
                  aiMatches[item.key] = item.value.trim();
                }
              }
            } else if (parsedObj?.textMatches && typeof parsedObj.textMatches === 'object') {
              Object.assign(aiMatches, parsedObj.textMatches);
            }
            if (Object.keys(aiMatches).length > 0) {
              const merged = { ...aiMatches, ...localParsed.textMatches };
              return new Response(
                JSON.stringify({
                  ok: true,
                  source: 'gemini-api',
                  textMatches: merged,
                  imageUrls: localParsed.imageUrls,
                  rawSheet: parsedObj.rawSheet || rawText,
                }),
                { status: 200, headers: { 'Content-Type': 'application/json' } }
              );
            }
          }
        }
      } catch {
        // Fall through to deterministic in-app Smart Generator below
      }
    }

    // Deterministic Smart Filler + Character Generator (works 100% without external keys)
    const generated = generateSmartCharacterForSlots(
      codeTitle,
      slots,
      rawText || themeId || 'dark-romance'
    );
    const finalMatches =
      mode === 'organize'
        ? { ...generated.textMatches, ...localParsed.textMatches }
        : generated.textMatches;

    return new Response(
      JSON.stringify({
        ok: true,
        source: 'smart-engine',
        textMatches: finalMatches,
        imageUrls: localParsed.imageUrls,
        rawSheet: mode === 'organize' && rawText ? rawText : generated.rawSheet,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: err?.message || 'Internal Server Error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
