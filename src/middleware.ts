import { defineMiddleware } from 'astro:middleware';
import { createSupabaseServer } from './lib/supabase-server';

const PROTECTED = [/^\/submit\/?$/, /^\/me\/?$/, /^\/code\/[^/]+\/edit\/?$/];
const NO_AUTH = [/^\/embed\//, /^\/og\//];

export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname;
  ctx.locals.supabase = createSupabaseServer(ctx.request, ctx.cookies);
  ctx.locals.user = null;
  ctx.locals.profile = null;
  if (NO_AUTH.some(r => r.test(path))) return next();

  const { data: { user } } = await ctx.locals.supabase.auth.getUser();
  ctx.locals.user = user;
  if (user) {
    const { data } = await ctx.locals.supabase
      .from('profiles').select('id,display_name,avatar_url,badge,role').eq('id', user.id).maybeSingle();
    ctx.locals.profile = data;
  }
  if (!user && PROTECTED.some(r => r.test(path))) return ctx.redirect(`/login?next=${encodeURIComponent(path)}`);
  return next();
});
