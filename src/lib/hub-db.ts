import { supabaseBrowser } from './supabase-browser';
import type {
  CodeCategoryType,
  CodeEntry,
  CommentItem,
  CreatorUser,
  NotificationItem,
  RequestBoardItem,
  RequestStatusType,
} from '../data/seedData';
import { ASSETS, INITIAL_USERS } from '../data/seedData';

export interface HydratedHubData {
  users: Record<string, CreatorUser>;
  codes: CodeEntry[];
  codeIdBySlug: Record<string, string>;
  comments: Record<string, CommentItem[]>;
  requests: RequestBoardItem[];
  notifs: NotificationItem[];
  likedSlugs: string[];
  savedSlugs: string[];
  firedSlugs: string[];
  votedReqIds: string[];
}

const VALID_TYPES = new Set<CodeCategoryType>(['card', 'status_single', 'tag_regex']);

function normalizeCodeType(cat: string | null | undefined): CodeCategoryType {
  if (cat && VALID_TYPES.has(cat as CodeCategoryType)) return cat as CodeCategoryType;
  if (cat === 'profile' || cat === 'character') return 'card';
  if (cat === 'status') return 'status_single';
  return 'tag_regex';
}

/** Matches Supabase constraint: check (slug ~ '^[a-z0-9][a-z0-9-]{1,60}$') */
export function sanitizeDbSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 52);
  if (cleaned.length >= 2 && /^[a-z0-9]/.test(cleaned)) {
    return cleaned;
  }
  const suffix = Math.random().toString(36).slice(2, 7);
  return `code-${suffix}`;
}

export async function signInWithGoogle(nextPath = '/') {
  const sb = supabaseBrowser();
  if (!sb) return { error: new Error('Supabase client not configured') };
  const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
  return sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  });
}

export async function signOutAccount() {
  const sb = supabaseBrowser();
  if (sb) await sb.auth.signOut();
  try {
    await fetch('/auth/logout', { method: 'POST' });
  } catch {
    // ignore network error on redirect
  }
  window.location.href = '/';
}

async function readCreators(db:NonNullable<ReturnType<typeof supabaseBrowser>>){
  const columns='id,display_name,avatar_url,badge,role,handle,bio,accent,emoji,rules,contacts';
  const result=await db.from('profiles').select(columns+',banner_url');
  if(result.error?.code==='42703'||result.error?.code==='PGRST204')
    return db.from('profiles').select(columns);
  return result;
}

// Keep a deterministic order for releases with the same timestamp.
async function readPublished147(db:NonNullable<ReturnType<typeof supabaseBrowser>>){
  const batch=120
  const rows=new Map<string,any>()
  for(let offset=0;;offset+=batch){
    const result=await db.from('codes').select('*').eq('status','published')
      .order('is_pinned',{ascending:false}).order('created_at',{ascending:false})
      .order('id',{ascending:true}).range(offset,offset+batch-1)
    if(result.error){
      if(!offset)return result
      break
    }
    const before=rows.size
    for(const row of result.data||[])rows.set(row.id,row)
    if((result.data?.length||0)<batch||before===rows.size)break
  }
  return {data:Array.from(rows.values())}
}

export async function fetchHubSnapshot(authUserId: string | null): Promise<HydratedHubData | null> {
  const sb = supabaseBrowser();
  if (!sb) return null;

  try {
    const [profilesRes, codesRes, reactionsRes, commentsRes, reqsRes, votesRes, notifsRes] =
      await Promise.all([
        readCreators(sb),
        readPublished147(sb),
        sb.from('reactions').select('code_id,user_id,kind'),
        sb
          .from('comments')
          .select('id,code_id,user_id,body,created_at')
          .order('created_at', { ascending: true }),
        sb.from('requests').select('*').order('created_at', { ascending: false }).limit(80),
        sb.from('request_votes').select('request_id,user_id'),
        authUserId
          ? sb
              .from('notifications')
              .select('*')
              .eq('recipient_id', authUserId)
              .order('created_at', { ascending: false })
              .limit(40)
          : Promise.resolve({ data: [], error: null }),
      ]);

    const juDef = INITIAL_USERS.ju;
    const users: Record<string, CreatorUser> = {};
    for (const p of (profilesRes.data ?? []) as any[]) {
      const isAdm = p.role === 'admin';
      users[p.id] = {
        id: p.id,
        name: p.display_name || (isAdm ? juDef.name : 'ครีเอเตอร์'),
        handle:
          p.handle ||
          (isAdm
            ? juDef.handle
            : `@${(p.display_name || 'creator').toLowerCase().replace(/[^a-z0-9ก-๙_]+/g, '')}`),
        role: isAdm ? 'admin' : 'user',
        badge: p.badge || (isAdm ? juDef.badge : '🦋 ครีเอเตอร์'),
        banner: p.banner_url || '',
        avatar: p.avatar_url ?? (isAdm ? juDef.avatar || '' : ''),
        emoji: p.emoji || '🦋',
        bio: p.bio ?? (isAdm ? juDef.bio : ''),
        accent: p.accent || 'pearl',
        rules:
          Array.isArray(p.rules)
            ? p.rules
            : isAdm
            ? juDef.rules
            : [],
        contacts:
          Array.isArray(p.contacts)
            ? p.contacts.filter((c:unknown)=>c&&typeof c==='object'&&'label' in c&&typeof c.label==='string'&&'url' in c&&typeof c.url==='string')
            : isAdm
            ? juDef.contacts
            : [],
      };
    }

    const admins=Object.values(users).filter(u=>u.role==='admin');
    if(admins.length===1)users.ju={...admins[0],id:'ju'};
    const likeCounts: Record<string, number> = {};
    const saveCounts: Record<string, number> = {};
    const fireCounts: Record<string, number> = {};
    const likedCodeIds = new Set<string>();
    const savedCodeIds = new Set<string>();
    const firedCodeIds = new Set<string>();

    for (const r of reactionsRes.data ?? []) {
      if (r.kind === 'like') {
        likeCounts[r.code_id] = (likeCounts[r.code_id] || 0) + 1;
        if (authUserId && r.user_id === authUserId) likedCodeIds.add(r.code_id);
      } else if (r.kind === 'save') {
        saveCounts[r.code_id] = (saveCounts[r.code_id] || 0) + 1;
        if (authUserId && r.user_id === authUserId) savedCodeIds.add(r.code_id);
      } else if (r.kind === 'fire') {
        fireCounts[r.code_id] = (fireCounts[r.code_id] || 0) + 1;
        if (authUserId && r.user_id === authUserId) firedCodeIds.add(r.code_id);
      }
    }

    const codeIdBySlug: Record<string, string> = {};
    const slugByCodeId: Record<string, string> = {};
    const likedSlugs: string[] = [];
    const savedSlugs: string[] = [];
    const firedSlugs: string[] = [];

    const codes: CodeEntry[] = (codesRes.data ?? []).map((c: any) => {
      codeIdBySlug[c.slug] = c.id;
      slugByCodeId[c.id] = c.slug;
      if (likedCodeIds.has(c.id)) likedSlugs.push(c.slug);
      if (savedCodeIds.has(c.id)) savedSlugs.push(c.slug);
      if (firedCodeIds.has(c.id)) firedSlugs.push(c.slug);

      return {
        slug: c.slug,
        title: c.title,
        type: normalizeCodeType(c.category),
        author: c.author_id,
        pinned: Boolean(c.is_pinned),
        desc: c.description || '',
        helps: Array.isArray(c.helps) ? c.helps : [],
        likes: likeCounts[c.id] || 0,
        saves: saveCounts[c.id] || 0,
        fires: fireCounts[c.id] || 0,
        views: c.views || 0,
        created: c.created_at ? new Date(c.created_at).getTime() : Date.now(),
        updated: c.updated_at ? new Date(c.updated_at).getTime() : Date.now(),
        cover: {
          img: c.cover_url || ASSETS.juStar,
          bg: c.cover_bg || 'linear-gradient(150deg,#3a1d4a,#7a4a92 60%,#f0b8d2)',
        },
        vars: Array.isArray(c.vars) ? c.vars : [],
        html: c.html || '',
        css: c.global_css || '',
        prompt: c.prompt || '',
        tags: Array.isArray(c.tags) ? c.tags : [],
        rules: Array.isArray(c.regex_rules) ? c.regex_rules : [],
        sample: c.sample_input || '',
        fillers: c.fillers && typeof c.fillers === 'object' ? c.fillers : {},
      };
    });

    const comments: Record<string, CommentItem[]> = {};
    for (const cm of commentsRes.data ?? []) {
      const slug = slugByCodeId[cm.code_id];
      if (!slug) continue;
      if (!comments[slug]) comments[slug] = [];
      comments[slug].push({
        id: String(cm.id),
        u: cm.user_id,
        b: cm.body,
        t: cm.created_at ? new Date(cm.created_at).getTime() : Date.now(),
      });
    }

    const voteCounts: Record<string, number> = {};
    const votedReqIds: string[] = [];
    for (const v of votesRes.data ?? []) {
      voteCounts[v.request_id] = (voteCounts[v.request_id] || 0) + 1;
      if (authUserId && v.user_id === authUserId) votedReqIds.push(v.request_id);
    }

    const requests: RequestBoardItem[] = (reqsRes.data ?? []).map((r: any) => ({
      id: r.id,
      title: r.title,
      detail: r.detail || '',
      type: normalizeCodeType(r.category),
      by: r.author_id,
      status: (r.status || 'pending') as RequestStatusType,
      votes: voteCounts[r.id] || 0,
      link: r.code_link || '',
      created: r.created_at ? new Date(r.created_at).getTime() : Date.now(),
    }));

    const notifs: NotificationItem[] = (notifsRes.data ?? []).map((n: any) => ({
      id: Number(n.id),
      to: n.recipient_id,
      kind: n.kind === 'comment' ? 'comment' : n.kind === 'update' ? 'update' : 'like',
      from: n.actor_id,
      code: n.code_slug,
      text: n.body || undefined,
      t: n.created_at ? new Date(n.created_at).getTime() : Date.now(),
      read: Boolean(n.read),
    }));

    return {
      users,
      codes,
      codeIdBySlug,
      comments,
      requests,
      notifs,
      likedSlugs,
      savedSlugs,
      firedSlugs,
      votedReqIds,
    };
  } catch {
    return null;
  }
}

export async function toggleReactionDb(
  codeId: string | undefined,
  userId: string,
  kind: 'like' | 'save' | 'fire',
  currentlyActive: boolean
) {
  const sb = supabaseBrowser();
  if (!sb || !codeId) return;
  if (currentlyActive) {
    await sb.from('reactions').delete().match({ code_id: codeId, user_id: userId, kind });
  } else {
    await sb.from('reactions').upsert({ code_id: codeId, user_id: userId, kind });
  }
}

export async function createCommentDb(codeId: string | undefined, userId: string, body: string) {
  const sb = supabaseBrowser();
  if (!sb || !codeId) return;
  await sb.from('comments').insert({ code_id: codeId, user_id: userId, body: body.slice(0, 1000) });
}

export async function createRequestDb(payload: {
  title: string;
  detail: string;
  type: CodeCategoryType;
  authorId: string;
}): Promise<string | null> {
  const sb = supabaseBrowser();
  if (!sb) return null;
  const { data } = await sb
    .from('requests')
    .insert({
      title: payload.title.slice(0, 160),
      detail: payload.detail.slice(0, 1000),
      category: payload.type,
      author_id: payload.authorId,
    })
    .select('id')
    .maybeSingle();
  if (data?.id) {
    await sb.from('request_votes').upsert({ request_id: data.id, user_id: payload.authorId });
    return data.id;
  }
  return null;
}

export async function toggleRequestVoteDb(
  requestId: string,
  userId: string,
  currentlyVoted: boolean
) {
  const sb = supabaseBrowser();
  if (!sb || requestId.length < 10) return;
  if (currentlyVoted) {
    await sb.from('request_votes').delete().match({ request_id: requestId, user_id: userId });
  } else {
    await sb.from('request_votes').upsert({ request_id: requestId, user_id: userId });
  }
}

export async function updateRequestStatusDb(requestId: string, status: RequestStatusType) {
  const sb = supabaseBrowser();
  if (!sb || requestId.length < 10) return;
  await sb.from('requests').update({ status }).eq('id', requestId);
}

export async function publishCodeDb(
  entry: CodeEntry,
  authorId: string,
  existingCodeId?: string
): Promise<{ id: string | null; error: string | null }> {
  const sb = supabaseBrowser();
  if (!sb) return { id: null, error: 'ยังไม่ได้เชื่อมต่อ Supabase' };

  const session=await sb.auth.getUser();
  if(!authorId||session.error||session.data.user?.is_anonymous||session.data.user?.id!==authorId)
    return {id:null,error:'เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง'};
  const safeSlug = sanitizeDbSlug(entry.slug);
  const payload = {
    slug: safeSlug,
    title: (entry.title || 'โค้ดใหม่').slice(0, 120),
    description: (entry.desc || '').slice(0, 300),
    category: entry.type,
    status: 'published',
    is_pinned: Boolean(entry.pinned),
    helps: entry.helps || [],
    vars: entry.vars || [],
    html: entry.html || '',
    global_css: (entry.css || '').slice(0, 150000),
    prompt: (entry.prompt || '').slice(0, 50000),
    tags: entry.tags || [],
    regex_rules: entry.rules || [],
    sample_input: entry.sample || '',
    fillers: entry.fillers || {},
    cover_url: entry.cover?.img || null,
    cover_bg: entry.cover?.bg || 'linear-gradient(150deg,#3a1d4a,#7a4a92 60%,#f0b8d2)',
  };

  if (existingCodeId) {
    const { data, error } = await sb
      .from('codes')
      .update(payload)
      .eq('id', existingCodeId)
      .select('id')
      .maybeSingle();
    if (error) return { id: null, error: error.message };
    return { id: data?.id ?? existingCodeId, error: null };
  }

  const { data, error } = await sb
    .from('codes')
    .insert({ ...payload, author_id: authorId })
    .select('id')
    .maybeSingle();
  if (error) return { id: null, error: error.message };
  return { id: data?.id ?? null, error: null };
}

export async function deleteCodeDb(codeId: string | undefined): Promise<{ error: string | null }> {
  const sb = supabaseBrowser();
  if (!sb || !codeId) return { error: null };
  const { error } = await sb.from('codes').delete().eq('id', codeId);
  return { error: error ? error.message : null };
}

export async function togglePinDb(codeId: string | undefined, pinned: boolean) {
  const sb = supabaseBrowser();
  if (!sb || !codeId) return;
  await sb.from('codes').update({ is_pinned: pinned }).eq('id', codeId);
}

export async function markNotifReadDb(notifId: number) {
  const sb = supabaseBrowser();
  if (!sb || !Number.isFinite(notifId)) return;
  await sb.from('notifications').update({ read: true }).eq('id', notifId);
}

export async function markAllNotifsReadDb(userId: string) {
  const sb = supabaseBrowser();
  if (!sb) return;
  await sb.from('notifications').update({ read: true }).eq('recipient_id', userId).eq('read', false);
}

