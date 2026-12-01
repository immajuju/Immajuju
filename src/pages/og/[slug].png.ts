import type { APIRoute } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { SITE, CATEGORIES } from '../../config';

let font: ArrayBuffer | null = null;
const h = (style: Record<string, unknown>, children: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

export const GET: APIRoute = async ({ params, locals, url }) => {
  let title = `${SITE.name}/${SITE.repo}`, desc = SITE.description, cat = 'Rubii AI Code Hub', author = SITE.name;
  if (params.slug !== '_site') {
    const { data } = await locals.supabase.from('code_cards').select('title,description,category,author_name').eq('slug', params.slug!).maybeSingle();
    if (!data) return new Response('Not found', { status: 404 });
    title = data.title; desc = data.description || '';
    cat = CATEGORIES.find(c => c.id === data.category)?.label ?? data.category;
    author = data.author_name ?? '';
  }
  font ??= await fetch(new URL('/fonts/NotoSansThai-Bold.ttf', url.origin)).then(r => r.arrayBuffer());

  const tree = h({ width: '100%', height: '100%', padding: 56, fontFamily: 'Thai', background: 'linear-gradient(135deg,#ffe4ef 0%,#e6efff 55%,#eafbe3 100%)' }, [
    h({ flex: 1, flexDirection: 'column', justifyContent: 'space-between', padding: 48, borderRadius: 40, color: '#1c1c1e',
        background: 'rgba(255,255,255,0.62)', border: '2px solid rgba(255,255,255,0.9)', boxShadow: '0 20px 60px rgba(30,40,90,0.15)' }, [
      h({ fontSize: 28, color: '#ff3b7f' }, `${SITE.name}/${SITE.repo}`),
      h({ flexDirection: 'column' }, [
        h({ fontSize: 26, color: '#6e6e73', marginBottom: 14 }, cat),
        h({ fontSize: 60, lineHeight: 1.25, wordBreak: 'break-all' }, title.slice(0, 80)),
        h({ fontSize: 28, color: '#48484a', marginTop: 18, lineHeight: 1.4, wordBreak: 'break-all' }, desc.slice(0, 120)),
      ]),
      h({ fontSize: 24, color: '#6e6e73' }, `โดย ${author} · คัดลอกพร้อมวิธีติดตั้งทีละขั้น`),
    ]),
  ]);

  const svg = await satori(tree as any, { width: 1200, height: 630, fonts: [{ name: 'Thai', data: font, weight: 700, style: 'normal' }] });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(png as unknown as BodyInit, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600, s-maxage=86400' },
  });
};
