import { defineMiddleware } from 'astro:middleware';
import { createSupabaseServer } from './lib/supabase-server';

const NO_AUTH = [/^\/og\//, /^\/fonts\//, /^\/_astro\//];

export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname;
  ctx.locals.supabase = createSupabaseServer(ctx.request, ctx.cookies);
  ctx.locals.user = null;
  ctx.locals.profile = null;
  if (NO_AUTH.some((r) => r.test(path))) return next();

  try {
    const {
      data: { user },
    } = await ctx.locals.supabase.auth.getUser();
    ctx.locals.user = user;
    if (user) {
      const { data } = await ctx.locals.supabase
        .from('profiles')
        .select('id,display_name,avatar_url,badge,role,handle,bio,accent,emoji,rules,contacts')
        .eq('id', user.id)
        .maybeSingle();
      ctx.locals.profile = data ?? null;
    }
  } catch {
    // Fallback gracefully if env/session is unavailable
  }

  return next();
});

