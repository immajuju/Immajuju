import { createServerClient, parseCookieHeader } from '@supabase/ssr';

export interface AstroCookiesLike {
  set: (name: string, value: string, options?: Record<string, unknown>) => void;
}

export function createSupabaseServer(request: Request, cookies: AstroCookiesLike) {
  return createServerClient(
    import.meta.env.PUBLIC_SUPABASE_URL,
    import.meta.env.PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return parseCookieHeader(request.headers.get('Cookie') ?? '').map((c) => ({
            name: c.name,
            value: c.value ?? '',
          }));
        },
        setAll(list) {
          list.forEach(({ name, value, options }) => cookies.set(name, value, options));
        },
      },
    }
  );
}

