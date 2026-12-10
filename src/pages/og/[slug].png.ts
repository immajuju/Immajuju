import type { APIRoute } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { CODE_TYPES, INITIAL_CODES } from '../../data/seedData';

let font: ArrayBuffer | null = null;
const h = (style: Record<string, unknown>, children: unknown) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

export const GET: APIRoute = async ({ params, locals, url }) => {
  const slug = params.slug || '_site';
  let title = 'immajuju · Rubii Code Hub';
  let desc = 'ห้องสมุดเวทมนตร์ของจู — คลังโค้ดตกแต่ง Rubii AI พร้อมพรีวิวและวิธีติดตั้งทีละขั้น';
  let cat = 'Bratty Fairy · Dark Coquette';
  let author = 'จู (immajuju)';

  if (slug !== '_site') {
    const { data } = await locals.supabase
      .from('code_cards')
      .select('title,description,category,author_name')
      .eq('slug', slug)
      .maybeSingle();

    if (data) {
      title = data.title;
      desc = data.description || '';
      const catMeta = (CODE_TYPES as Record<string, { label: string }>)[data.category];
      cat = catMeta?.label ?? data.category ?? 'Rubii Code';
      author = data.author_name ?? 'immajuju';
    } else {
      const seed = INITIAL_CODES.find((c) => c.slug === slug);
      if (seed) {
        title = seed.title;
        desc = seed.desc;
        cat = CODE_TYPES[seed.type]?.label ?? seed.type;
      }
    }
  }

  font ??= await fetch(new URL('/fonts/NotoSansThai-Bold.ttf', url.origin)).then((r) =>
    r.arrayBuffer()
  );

  const tree = h(
    {
      width: '100%',
      height: '100%',
      padding: 52,
      fontFamily: 'Thai',
      background: 'linear-gradient(135deg, #1b0f27 0%, #3a1d4a 52%, #6d3a6d 100%)',
    },
    [
      h(
        {
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 46,
          borderRadius: 36,
          color: '#fdf6fa',
          background: 'rgba(26, 14, 38, 0.78)',
          border: '2px solid rgba(244, 184, 212, 0.48)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.45)',
        },
        [
          h({ fontSize: 26, color: '#f4b8d4' }, '✦ immajuju · Rubii Code Hub'),
          h({ flexDirection: 'column' }, [
            h({ fontSize: 24, color: '#d7c3f0', marginBottom: 12 }, cat),
            h({ fontSize: 56, lineHeight: 1.24, wordBreak: 'break-all' }, title.slice(0, 80)),
            h(
              { fontSize: 26, color: '#e6d7e6', marginTop: 16, lineHeight: 1.4, wordBreak: 'break-all' },
              desc.slice(0, 120)
            ),
          ]),
          h({ fontSize: 23, color: '#f4b8d4' }, `โดย ${author} · กดดูพรีวิวและคัดลอกโค้ดได้เลย`),
        ]
      ),
    ]
  );

  const svg = await satori(tree as any, {
    width: 1200,
    height: 630,
    fonts: [{ name: 'Thai', data: font, weight: 700, style: 'normal' }],
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();

  return new Response(png as unknown as BodyInit, {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
};

