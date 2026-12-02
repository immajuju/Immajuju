<script lang="ts">
  import { onMount } from 'svelte';
  import CopyBtn from './CopyBtn.svelte';
  import { CATEGORIES, RUBII_STEPS as S } from '../config';
  import { renderMessage, previewDoc, extractUrls, extractPalette, customizeCode, checkImageUrl, buildAllText, sourceText, timeAgo } from '../lib/rubii';
  import { supabaseBrowser } from '../lib/supabase-browser';

  const IMG = {
    goat: 'https://ik.imagekit.io/q3xhbnnn4/0C40C862-3450-4349-BBC8-7CC465096F25.png',
    kiss: 'https://ik.imagekit.io/q3xhbnnn4/D9582417-1C53-45D6-8D95-9F211EF8FE1C.png',
    ribbon: 'https://ik.imagekit.io/q3xhbnnn4/617AC711-FA46-45D2-929A-8694F8576018.png',
  };
  const HEARTS = [
    { x: '-78px', d: '0ms', s: '18px' }, { x: '-40px', d: '140ms', s: '24px' }, { x: '-4px', d: '60ms', s: '20px' },
    { x: '34px', d: '220ms', s: '26px' }, { x: '70px', d: '100ms', s: '16px' },
  ];

  let { code, me = null } = $props();
  const author = code.author ?? {};
  const canEdit = !!me && (me.id === code.author_id || me.isAdmin);
  const catLabel = CATEGORIES.find(c => c.id === code.category)?.label ?? code.category;

  const DEVICES = [{ id: '360', label: '360' }, { id: '390', label: '📱 390' }, { id: '430', label: '430' }, { id: '768', label: 'แท็บเล็ต' }, { id: 'pc', label: '🖥 คอม' }];
  const BGS = ['#ffffff', '#e8eefc', '#111118'];
  const BG_NAMES: Record<string, string> = { '#ffffff': 'พื้นขาว', '#e8eefc': 'พื้นฟ้าอ่อน', '#111118': 'พื้นมืด' };

  let tab = $state('preview');
  let device = $state('390');
  let bg = $state('#ffffff');
  let vars = $state({ user: 'จูจู', char: 'Ponyo' });
  let sample = $state(code.sample_input ?? '');
  let reloadKey = $state(0);
  let czOpen = $state(false);
  let toast = $state('');
  let announce = $state('');

  const src = sourceText(code);
  const urls = extractUrls(src);
  const palette = extractPalette(src);
  let custom = $state({ urls: {} as Record<string, string>, colors: {} as Record<string, string>, texts: {} as Record<string, string> });
  let urlInput = $state(Object.fromEntries(urls.map(u => [u, u])) as Record<string, string>);

  const cz = $derived(customizeCode(code, custom));
  const doc = $derived(previewDoc(cz.global_css, renderMessage(sample, cz, vars), bg));
  const allText = $derived(buildAllText(cz, code.title));
  const changed = $derived(
    Object.values(custom.urls).some(Boolean) || Object.keys(custom.colors).length > 0 || Object.values(custom.texts).some(Boolean)
  );

  let counts = $state({ like: 0, save: 0, fire: 0 } as Record<string, number>);
  let mine = $state({ like: false, save: false, fire: false } as Record<string, boolean>);
  let pending = $state({ like: false, save: false, fire: false } as Record<string, boolean>);
  let comments = $state<any[]>([]);
  let newComment = $state('');
  let posting = $state(false);
  let deleting = $state(false);

  let kissShow = $state(false);
  let kissKey = $state(0);
  let kissTimer: ReturnType<typeof setTimeout> | undefined;

  onMount(async () => {
    const sb = supabaseBrowser();
    const [{ data: rs }, { data: cs }] = await Promise.all([
      sb.from('reactions').select('kind,user_id').eq('code_id', code.id),
      sb.from('comments').select('id,body,created_at,user_id,profiles(display_name,avatar_url)').eq('code_id', code.id).order('created_at', { ascending: false }),
    ]);
    for (const r of rs ?? []) { counts[r.kind]++; if (me && r.user_id === me.id) mine[r.kind] = true; }
    comments = cs ?? [];
  });

  const flash = (t: string) => { toast = t; setTimeout(() => (toast = ''), 1600); };
  const say = (t: string) => { announce = ''; setTimeout(() => (announce = t), 30); };
  const needLogin = () => (location.href = `/login?next=/code/${code.slug}`);

  function celebrateLike() {
    kissKey++;
    kissShow = true;
    clearTimeout(kissTimer);
    kissTimer = setTimeout(() => (kissShow = false), 1900);
  }

  function setUrl(orig: string, v: string) {
    urlInput[orig] = v;
    custom.urls[orig] = checkImageUrl(v).level === 'err' ? '' : v.trim();
  }
  function reset() {
    custom.urls = {}; custom.colors = {}; custom.texts = {};
    urls.forEach(u => (urlInput[u] = u));
    say('รีเซ็ตค่าปรับแต่งแล้ว');
  }
  async function react(kind: string) {
    if (!me) return needLogin();
    if (pending[kind]) return;
    pending[kind] = true;
    const sb = supabaseBrowser();
    const on = mine[kind];
    mine[kind] = !on; counts[kind] += on ? -1 : 1;
    let failed = false;
    try {
      const { error } = on
        ? await sb.from('reactions').delete().match({ code_id: code.id, user_id: me.id, kind })
        : await sb.from('reactions').insert({ code_id: code.id, kind });
      failed = !!error;
    } catch { failed = true; }
    pending[kind] = false;
    if (failed) { mine[kind] = on; counts[kind] += on ? 1 : -1; flash('ทำรายการไม่สำเร็จ'); return; }
    if (kind === 'like') {
      if (!on) { celebrateLike(); say('ถูกใจแล้ว'); } else say('เลิกถูกใจแล้ว');
    } else if (kind === 'save') say(on ? 'เอาออกจากที่เซฟแล้ว' : 'เซฟแล้ว ดูได้ที่หน้าโค้ดของฉัน');
    else say(on ? 'ยกเลิกปังแล้ว' : 'กดปังแล้ว');
  }
  async function share() {
    const url = `${location.origin}/code/${code.slug}`;
    if (navigator.share) { try { await navigator.share({ title: code.title, text: code.description, url }); return; } catch {} }
    await navigator.clipboard.writeText(url); flash('คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย');
  }
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([allText], { type: 'text/plain;charset=utf-8' }));
    a.download = `${code.slug}.txt`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    say('ดาวน์โหลดไฟล์ .txt แล้ว');
  }
  async function del() {
    if (!confirm('ลบโค้ดนี้ถาวร?')) return;
    deleting = true;
    const { error } = await supabaseBrowser().from('codes').delete().eq('id', code.id);
    if (error) { deleting = false; return flash(error.message); }
    location.href = '/';
  }
  async function postComment(e: Event) {
    e.preventDefault();
    const body = newComment.trim(); if (!body || posting) return;
    posting = true;
    const { data, error } = await supabaseBrowser().from('comments').insert({ code_id: code.id, body })
      .select('id,body,created_at,user_id,profiles(display_name,avatar_url)').single();
    posting = false;
    if (error) return flash(error.message);
    comments = [data, ...comments]; newComment = '';
    say('ส่งคอมเมนต์แล้ว');
  }
  async function delComment(id: number) {
    const { error } = await supabaseBrowser().from('comments').delete().eq('id', id);
    if (!error) { comments = comments.filter(c => c.id !== id); say('ลบคอมเมนต์แล้ว'); }
    else flash('ลบคอมเมนต์ไม่สำเร็จ');
  }
  const fieldsOf = (r: any) => [['Name', r.name], ['Apply to', r.apply_to], ['Matches in', r.matches_in], ['Expression', r.expression], ['Replacement', r.replacement]];
</script>

<a class="back muted" href="/">← กลับคลังโค้ด</a>

<header class="glass code-head">
  <img class="head-goat float-slow" src={IMG.goat} alt="" />
  <div class="row badges">
    <span class="badge">{catLabel}</span>
    {#if code.rating === '18+'}<span class="badge danger">18+</span>{/if}
    {#if code.status === 'hidden'}<span class="badge danger">ซ่อนอยู่</span>{/if}
  </div>
  <h1>{code.title}</h1>
  {#if code.description}<p class="desc">{code.description}</p>{/if}
  <div class="author">
    {#if author.avatar_url}<img class="avatar" src={author.avatar_url} alt="" referrerpolicy="no-referrer" />{/if}
    <b>{author.display_name}</b>
    {#if author.badge}<span class="badge">💜 {author.badge}</span>{/if}
    <span class="muted small">· {timeAgo(code.created_at)}</span>
  </div>

  <div class="react-row" role="group" aria-label="ความรู้สึกต่อโค้ดนี้">
    <button type="button" class="btn sm" class:on={mine.like} aria-pressed={mine.like} aria-busy={pending.like} onclick={() => react('like')}>
      <span aria-hidden="true">{mine.like ? '♥' : '♡'}</span> ถูกใจ <span class="count">{counts.like}</span>
    </button>
    <button type="button" class="btn sm" class:on={mine.save} aria-pressed={mine.save} aria-busy={pending.save} onclick={() => react('save')}>
      <span aria-hidden="true">🔖</span> {mine.save ? 'เซฟแล้ว' : 'เซฟ'} <span class="count">{counts.save}</span>
    </button>
    <button type="button" class="btn sm" class:on={mine.fire} aria-pressed={mine.fire} aria-busy={pending.fire} onclick={() => react('fire')}>
      <span aria-hidden="true">🔥</span> ปัง! <span class="count">{counts.fire}</span>
    </button>
    <button type="button" class="btn sm" onclick={() => (tab = 'comments')}>
      <span aria-hidden="true">💬</span> คอมเมนต์ <span class="count">{comments.length}</span>
    </button>
  </div>

  {#if canEdit}
    <div class="owner" role="group" aria-label="จัดการโค้ดของคุณ">
      <span class="lbl-own">จัดการโค้ดนี้</span>
      <a class="btn sm" href={`/code/${code.slug}/edit`}>✎ แก้ไข</a>
      <button type="button" class="btn sm danger" onclick={del} disabled={deleting} aria-busy={deleting}>{deleting ? 'กำลังลบ…' : '🗑 ลบ'}</button>
    </div>
  {/if}
</header>

<div class="glass bar">
  <div class="seg scroll" role="group" aria-label="มุมมอง">
    <button type="button" class:on={tab === 'preview'} aria-pressed={tab === 'preview'} onclick={() => (tab = 'preview')}>👁 ตัวอย่าง</button>
    <button type="button" class:on={tab === 'source'} aria-pressed={tab === 'source'} onclick={() => (tab = 'source')}>&lt;/&gt; วิธีติดตั้ง</button>
    <button type="button" class:on={tab === 'split'} aria-pressed={tab === 'split'} onclick={() => (tab = 'split')}>◫ ดูคู่กัน</button>
    <button type="button" class:on={tab === 'comments'} aria-pressed={tab === 'comments'} onclick={() => (tab = 'comments')}>💬 คอมเมนต์ ({comments.length})</button>
  </div>
  <div class="bar-actions">
    <button type="button" class="icon-btn" title="แชร์ลิงก์โค้ดนี้" aria-label="แชร์ลิงก์โค้ดนี้" onclick={share}>↗</button>
    <button type="button" class="icon-btn" title="ดาวน์โหลด .txt" aria-label="ดาวน์โหลดไฟล์ .txt" onclick={download}>⤓</button>
    <CopyBtn text={allText} label="⧉ คัดลอกโค้ดทั้งหมด" cls="btn btn-primary" />
  </div>
</div>

{#snippet customizer()}
  <details class="glass customizer" bind:open={czOpen}>
    <summary>
      <span class="cz-title">
        <b>✦ ปรับแต่งก่อนคัดลอก {#if changed}<span class="badge">ปรับแล้ว</span>{/if}</b>
        <span class="muted small">เปลี่ยนรูป สีธีม หรือข้อความ แล้วโค้ดทุกขั้นจะเปลี่ยนตาม</span>
      </span>
      <span class="cz-toggle" aria-hidden="true">{czOpen ? '−' : '+'}</span>
    </summary>
    <div class="cz-body">
      <div class="cz-col">
        <h4>🖼 ลิงก์ GIF / รูปพื้นหลัง</h4>
        {#each urls as u, i}
          {@const st = checkImageUrl(urlInput[u])}
          <label class="lbl">รูปที่ {i + 1}<input class="input" inputmode="url" value={urlInput[u]} oninput={(e) => setUrl(u, e.currentTarget.value)} /></label>
          <div class="row"><img class="mini" src={urlInput[u]} alt="" /><span class="small {st.level}">{st.msg}</span></div>
        {:else}<p class="muted small">โค้ดนี้ไม่มีลิงก์รูป</p>{/each}
      </div>
      <div class="cz-col">
        <h4>🎨 สีธีม</h4>
        <div class="row">
          {#each palette as c, i}
            <label class="swatch-lbl">
              <input type="color" value={custom.colors[c] ?? c} oninput={(e) => (custom.colors[c] = e.currentTarget.value)} />
              {i === 0 ? 'สีหลัก' : i === 1 ? 'สีรอง' : `สี ${i + 1}`}
            </label>
          {:else}<span class="muted small">-</span>{/each}
        </div>
      </div>
      <div class="cz-col">
        <h4>✏️ ข้อความบนการ์ด</h4>
        {#each code.editable_texts ?? [] as t}
          <label class="lbl">เดิม: {t}<input class="input" value={custom.texts[t] ?? t} oninput={(e) => (custom.texts[t] = e.currentTarget.value)} /></label>
        {:else}<p class="muted small">ครีเอเตอร์ไม่ได้เปิดให้แก้ข้อความ</p>{/each}
        <button type="button" class="btn sm" onclick={reset} disabled={!changed}>↺ รีเซ็ตเป็นค่าเดิม</button>
      </div>
    </div>
  </details>
{/snippet}

{#snippet crumbs(path: string[])}
  <div class="crumbs" aria-label="เส้นทางเมนูใน Rubii">{#each path as p, i}{#if i}<span aria-hidden="true">→</span>{/if}<span class="chip">{p}</span>{/each}</div>
{/snippet}
{#snippet help(items: string[])}
  <details class="help"><summary>? กดดูวิธีเข้าเมนูใน Rubii</summary><ol>{#each items as h}<li>{h}</li>{/each}</ol></details>
{/snippet}

{#snippet preview()}
  <section class="glass preview-wrap" aria-label="ตัวอย่างการแสดงผล">
    <div class="ctrls">
      <div class="ctrl">
        <span class="ctrl-lbl">ขนาดจอ</span>
        <div class="seg scroll" role="group" aria-label="ขนาดจอ">
          {#each DEVICES as d}<button type="button" class:on={device === d.id} aria-pressed={device === d.id} onclick={() => (device = d.id)}>{d.label}</button>{/each}
        </div>
      </div>
      <div class="ctrl">
        <span class="ctrl-lbl">พื้นหลัง</span>
        <div class="row">
          {#each BGS as c}<button type="button" class="sw" class:on={bg === c} style:background={c} aria-pressed={bg === c} onclick={() => (bg = c)} aria-label={BG_NAMES[c]}></button>{/each}
          <button type="button" class="icon-btn" onclick={() => reloadKey++} title="รีเฟรชพรีวิว" aria-label="รีเฟรชพรีวิว">↻</button>
        </div>
      </div>
    </div>
    <div class="grid2">
      <label class="lbl">{'{{user}}'} =<input class="input" bind:value={vars.user} /></label>
      <label class="lbl">{'{{char}}'} =<input class="input" bind:value={vars.char} /></label>
    </div>
    <label class="lbl">ลองพิมพ์ข้อความจำลอง ผลลัพธ์จะเปลี่ยนทันที<textarea class="input code" rows="3" bind:value={sample}></textarea></label>
    <div class="frame" class:pc={device === 'pc'} style:width={device === 'pc' ? '100%' : `${+device + 16}px`}>
      {#key reloadKey}<iframe title="ตัวอย่างการแสดงผล" sandbox="" srcdoc={doc}></iframe>{/key}
    </div>
  </section>
{/snippet}

{#snippet copyCta()}
  <div class="glass copy-cta">
    <div class="cta-text"><b>พร้อมใช้แล้ว?</b><span class="muted small">คัดลอกครบทุกขั้นในครั้งเดียว หรือดูวิธีติดตั้งทีละขั้น</span></div>
    <button type="button" class="btn" onclick={() => (tab = 'source')}>ดูวิธีติดตั้ง</button>
    <CopyBtn text={allText} label="⧉ คัดลอกโค้ดทั้งหมด" cls="btn btn-primary" />
  </div>
{/snippet}

{#snippet steps()}
  <div class="sec-head">
    <div class="ribbon"><img src={IMG.ribbon} alt="" /><h2>วิธีติดตั้ง 4 ขั้น</h2></div>
  </div>
  <ol class="steps">
    <li class="step">
      <span class="num" aria-hidden="true">01</span>
      <div>
        <h3>{S.tag.title}</h3>{@render crumbs(S.tag.path)}
        <p class="muted">{S.tag.desc}</p>{@render help(S.tag.help)}
        {#each cz.tags as t, i}
          <div class="tag-row">
            <b>แท็กตกแต่ง #{i + 1}:</b><code>{t.name}</code><span class="chip">ใช้กับ: {t.apply_to}</span>
            <span class="sp"></span>
            <CopyBtn text={t.name} label="⧉ ชื่อแท็ก" cls="btn sm" />
            <CopyBtn text={t.template} label="⧉ เทมเพลต HTML" cls="btn sm btn-primary" />
          </div>
        {:else}<p class="muted small">โค้ดนี้ไม่ใช้แท็กตกแต่ง ข้ามขั้นนี้ได้</p>{/each}
      </div>
    </li>
    <li class="step">
      <span class="num" aria-hidden="true">02</span>
      <div>
        <h3>{S.css.title}</h3>{@render crumbs(S.css.path)}
        <p class="muted">ใช้ได้ทั้งบนเว็บและแอปเวอร์ชัน {code.app_version || '—'} ขึ้นไป · {S.css.desc}</p>{@render help(S.css.help)}
        {#if cz.global_css.trim()}
          <CopyBtn text={cz.global_css} label="⧉ Copy CSS" cls="btn btn-green" />
          <details class="peek"><summary>ดูโค้ด CSS</summary><pre class="code-block" tabindex="0">{cz.global_css}</pre></details>
        {:else}<p class="muted small">ไม่มี CSS ข้ามขั้นนี้ได้</p>{/if}
      </div>
    </li>
    <li class="step">
      <span class="num" aria-hidden="true">03</span>
      <div>
        <h3>{S.regex.title} {cz.regex_rules.length ? `${cz.regex_rules.length} กฎ` : ''}</h3>{@render crumbs(S.regex.path)}
        <p class="muted">{S.regex.desc}</p>{@render help(S.regex.help)}
        {#each cz.regex_rules as r, i}
          <details class="code-panel" open={i === 0}>
            <summary><span>▾ {r.name || `กฎ #${i + 1}`}</span><span style="opacity:.6">{i + 1}/{cz.regex_rules.length}</span></summary>
            {#each fieldsOf(r) as [k, v]}
              <div class="rule-row"><span class="k">{k}</span><pre tabindex="0">{v || '(ปล่อยว่าง)'}</pre><CopyBtn text={v ?? ''} /></div>
            {/each}
          </details>
        {:else}<p class="muted small">ไม่ต้องตั้ง Regex</p>{/each}
      </div>
    </li>
    <li class="step">
      <span class="num" aria-hidden="true">04</span>
      <div>
        <h3>{S.prompt.title}</h3>{@render crumbs(S.prompt.path)}
        <p class="muted">{S.prompt.desc}</p>{@render help(S.prompt.help)}
        {#if cz.prompt.trim()}
          <CopyBtn text={cz.prompt} label="⧉ Copy Prompt" cls="btn btn-dark" />
          <pre class="code-block" tabindex="0">{cz.prompt}</pre>
        {:else}<p class="muted small">ไม่ต้องใส่คำสั่งหลังบ้าน</p>{/if}
      </div>
    </li>
  </ol>
{/snippet}

{#snippet commentsBox()}
  <section class="glass comments" aria-label="คอมเมนต์">
    {#if me}
      <form class="comment-form" onsubmit={postComment}>
        <label class="lbl" style="margin:0">เขียนคอมเมนต์
          <textarea class="input" rows="3" maxlength="1000" bind:value={newComment} placeholder="บอกจูหน่อยว่าใช้แล้วเป็นยังไง..."></textarea>
        </label>
        <div class="row">
          <span class="muted small">{newComment.length}/1000</span>
          <button class="btn btn-primary sm" type="submit" disabled={posting || !newComment.trim()} aria-busy={posting}>{posting ? 'กำลังส่ง…' : 'ส่ง'}</button>
        </div>
      </form>
    {:else}
      <p><a href={`/login?next=/code/${code.slug}`}>เข้าสู่ระบบ</a> เพื่อคอมเมนต์</p>
    {/if}
    {#each comments as c (c.id)}
      <div class="comment">
        {#if c.profiles?.avatar_url}<img src={c.profiles.avatar_url} alt="" referrerpolicy="no-referrer" />{/if}
        <div class="comment-body">
          <b>{c.profiles?.display_name}</b> <span class="muted small">{timeAgo(c.created_at)}</span>
          <div class="txt">{c.body}</div>
        </div>
        {#if me && (me.id === c.user_id || me.isAdmin)}<button type="button" class="icon-btn sm" onclick={() => delComment(c.id)} title="ลบคอมเมนต์" aria-label="ลบคอมเมนต์">✕</button>{/if}
      </div>
    {:else}<p class="muted">ยังไม่มีคอมเมนต์</p>{/each}
  </section>
{/snippet}

{#key tab}
  <div class="tab-panel">
    {#if tab === 'preview'}
      {@render preview()}
      {@render customizer()}
      {@render copyCta()}
    {:else if tab === 'source'}
      {@render customizer()}
      {@render steps()}
    {:else if tab === 'split'}
      <div class="split">
        <div class="sticky">{@render preview()}</div>
        <div style="display:flex;flex-direction:column;gap:16px">{@render customizer()}{@render steps()}</div>
      </div>
    {:else}
      {@render commentsBox()}
    {/if}
  </div>
{/key}

{#if kissShow}
  {#key kissKey}
    <div class="fx-pop" aria-hidden="true">
      {#each HEARTS as h}<span class="fx-heart" style:--x={h.x} style:--d={h.d} style:--s={h.s}>♥</span>{/each}
      <img src={IMG.kiss} alt="" />
      <span class="fx-caption">ถูกใจแล้ว ♡</span>
    </div>
  {/key}
{/if}

<div class="sr-only" aria-live="polite">{announce}</div>
{#if toast}<div class="toast" role="status">{toast}</div>{/if}
