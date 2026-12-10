/// <reference types="astro/client" />
declare namespace App {
  interface Locals {
    supabase: import('@supabase/supabase-js').SupabaseClient;
    user: import('@supabase/supabase-js').User | null;
    profile: {
      id: string;
      display_name: string | null;
      avatar_url: string | null;
      badge: string | null;
      role: 'creator' | 'admin';
      handle?: string | null;
      bio?: string | null;
      accent?: string | null;
      emoji?: string | null;
      rules?: string[] | null;
      contacts?: Array<{ id: string; label: string; url: string }> | null;
    } | null;
  }
}

interface ImportMetaEnv {
  readonly PUBLIC_SUPABASE_URL: string;
  readonly PUBLIC_SUPABASE_ANON_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

