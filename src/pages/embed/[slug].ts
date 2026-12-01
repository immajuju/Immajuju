import type { APIRoute } from 'astro';
import { previewDoc, renderMessage } from '../../lib/rubii';

export const GET: APIRoute = async ({ params, locals }) => {
  const { data: c } = await locals.supabase
    .from('codes').select('global_css,tags,regex_rules,prompt,sample_input').eq('slug', params.slug!).maybeSingle();
  if (!c) return new Response('Not found', { status: 404 });
  const html = previewDoc(c.global_css, renderMessage(c.sample_input || '', c, { user: 'User', char: 'Char' }), 'transparent');
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; img-src * data: blob:; style-src 'unsafe-inline' *; font-src * data:; media-src *; sandbox",
      'Cache-Control': 'public, max-age=60, s-maxage=300',
    },
  });
};
