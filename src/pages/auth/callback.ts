import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ url, locals, redirect }) => {
  const code = url.searchParams.get('code');
  let next = url.searchParams.get('next') || '/';
  if (!next.startsWith('/') || next.startsWith('//')) next = '/';
  if (code) {
    const { error } = await locals.supabase.auth.exchangeCodeForSession(code);
    if (error) return redirect('/#/contact?error=' + encodeURIComponent(error.message));
  }
  return redirect(next);
};

