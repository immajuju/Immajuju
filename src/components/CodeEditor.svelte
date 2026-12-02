<script lang="ts">
  import { CATEGORIES, APPLY_TO, MATCHES_IN, STARTERS } from '../config';
  import { renderMessage, previewDoc, randomSlug } from '../lib/rubii';
  import { supabaseBrowser } from '../lib/supabase-browser';

  const JU_STARS = 'https://ik.imagekit.io/q3xhbnnn4/2AF7979E-8843-41F1-B088-F47CE7ECA323.png';
  const STARS = [
    { x: '-96px', d: '0ms', s: '16px' }, { x: '-62px', d: '180ms', s: '22px' }, { x: '-28px', d: '60ms', s: '14px' }, { x: '4px', d: '260ms', s: '20px' },
    { x: '36px', d: '120ms', s: '18px' }, { x: '68px', d: '320ms', s: '24px' }, { x: '96px', d: '40ms', s: '14px' }, { x: '-8px', d: '420ms', s: '12px' },
  ];

  let { initial = null, me } = $props();
  const isEdit = !!initial;
  const draftKey = isEdit ? `rch_draft_${initial.id}` : 'rch_draft_new';

  const blank = () => ({ title: '', slug: randomSlug(), description: '', category: CATEGORIES[0].id, rating: 'general', status: 'published',
    app_version: '', cover_url: '', global_css: '', tags: [] as any[], regex_rules: [] as any[], prompt: '', sample_input: '', texts: '' });
  const fromCode = (c: any) => ({ title: c.title, slug: c.slug, description: c.description ?? '', category: c.category, rating: c.rating, status: c.status,
    app_version: c.app_version ?? '', cover_url: c.cover_url ?? '', global_css: c.global_css ?? '',
    tags: structuredClone(c.tags ?? []), regex_rules: structuredClone(c.regex_rules ?? []),
    prompt: c.prompt ?? '', sample_input: c.sample_input ?? '', texts: (c.editable_texts ?? []).join(', ') });

  let f = $state(initial ? fromCode(initial) : blank());
  const base = JSON.stringify(f);
  const stored = localStorage.getItem(draftKey);
  let draftOffer = $state(stored ? JSON.parse(stored) : null);
  let savedAt = $state('');
  let busy = $state(false);
  let done = $state(false);
  let uploading = $state(false);
  let err = $state('');
  let errAt = $state('');
  let announce = $state('');
  let device = $state('390');

  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FOCUS: Record<string, string> = { title: 'f-title', slug: 'f-slug', cover: 'f-cover', css: 'ed-css', regex: 'ed-regex', save: 'ed-actions' };
  function fail(msg: string, at = 'save') {
    err = msg; errAt = at;
    const el = document.getElementById(FOCUS[at] ?? 'ed-actions');
    el?.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
    if (el instanceof HTMLInputElement) el.focus({ preventScroll: true });
  }
  const clearErr = (at: string) => { if (errAt === at) { err = ''; errAt = ''; } };

  /* ---- autosave แบบร่าง ---- */
  let timer: any;
  $effect(() => {
    const snap = JSON.stringify(f);
    if (draftOffer || done || snap === base) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (done) return;
      localStorage.setItem(draftKey, JSON.stringify({ at: Date.now(), data: JSON.parse(snap) }));
      savedAt = new Date().toLocaleTimeString('th-TH');
    }, 700);
  });
  function loadDraft() { Object.assign(f, draftOffer.data); draftOffer = null; announce = 'โหลดแบบร่างแล้ว'; }
  function discardDraft() { localStorage.removeItem(draftKey); draftOffer = null; announce = 'ทิ้งแบบร่างแล้ว'; }

  /* ---- เทมเพลต / repeaters ---- */
  function useStarter(s: any) {
    if ((f.global_css || f.tags.length || f.regex_rules.length) && !confirm('แทนที่ข้อมูลที่กรอกไว้?')) return;
    Object.assign(f, structuredClone(s.data));
    announce = `ใช้เทมเพลต ${s.label} แล้ว`;
  }
  const move = (arr: any[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; };
  const addTag = () => f.tags.push({ name: '', apply_to: APPLY_TO[0], template: '' });
  const addRule = () => f.regex_rules.push({ name: '', apply_to: APPLY_TO[0], matches_in: MATCHES_IN[0], expression: '', replacement: '' });
  function addCleanup() {
    const names = f.tags.map((t: any) => t.name.trim()).filter(Boolean);
    if (!names.length) return fail('ตั้งชื่อแท็กก่อน แล้วค่อยกดสร้างกฎล้างแท็กค้าง', 'regex');
    f.regex_rules.push({ name: 'ล้างแท็กค้าง (กันหลุด)', apply_to: 'All messages', matches_in: MATCHES_IN[0], expression: `/<.?(${names.join('|')})>/gi`, replacement: '' });
    clearErr('regex');
  }
  /* แยก <style> ออกจากโค้ดทั้งก้อนที่วางมาในช่อง CSS */
  function splitStyle() {
    let css = '';
    const html = f.global_css.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_m: string, c: string) => { css += c.trim() + '\n'; return ''; }).trim();
    if (!css) return fail('ไม่พบ <style> ในช่อง CSS', 'css');
    f.global_css = css.trim();
    if (html) f.tags.push({ name: '', apply_to: APPLY_TO[0], template: html.replace(/\s*\n\s*/g, ' ') });
    clearErr('css');
    announce = html ? 'แยก CSS แล้ว และย้าย HTML ไปเป็นแท็กใหม่' : 'แยก CSS แล้ว';
  }
  async function pasteCss() {
    try { f.global_css = await navigator.clipboard.readText(); clearErr('css'); }
    catch { fail('เบราว์เซอร์ไม่อนุญาตให้วาง ลองกดค้างแล้ววางเอง', 'css'); }
  }

  /* ---- รูปปก ---- */
  async function upload(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0]; if (!file) return;
    if (file.size > 3 * 1024 * 1024) return fail('ไฟล์ใหญ่เกิน 3MB', 'cover');
    uploading = true;
    const sb = supabaseBrowser();
    const path = `${me.id}/${Date.now()}.${file.name.split('.').pop()?.toLowerCase() || 'png'}`;
    const { error } = await sb.storage.from('covers').upload(path, file, { contentType: file.type });
    uploading = false;
    if (error) return fail(error.message, 'cover');
    f.cover_url = sb.storage.from('covers').getPublicUrl(path).data.publicUrl;
    clearErr('cover');
    announce = 'อัปโหลดรูปปกแล้ว';
  }

  /* ---- บันทึก ---- */
  async function save() {
    if (busy || done) return;
    err = ''; errAt = '';
    f.slug = f.slug.trim().toLowerCase();
    if (!f.title.trim()) return fail('ใส่หัวข้อโค้ดก่อน', 'title');
    if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(f.slug)) return fail('ลิงก์ใช้ได้เฉพาะ a-z 0-9 และ - (2–61 ตัว)', 'slug');
    const { texts, ...rest } = $state.snapshot(f);
    const payload = { ...rest, cover_url: rest.cover_url || null, editable_texts: texts.split(',').map((s: string) => s.trim()).filter(Boolean) };
    busy = true;
    const sb = supabaseBrowser();
    const { error } = isEdit
      ? await sb.from('codes').update(payload).eq('id', initial.id)
      : await sb.from('codes').insert({ ...payload, author_id: me.id });
    busy = false;
    if (error) return error.code === '23505' ? fail('ลิงก์นี้มีคนใช้แล้ว ลองเปลี่ยนใหม่', 'slug') : fail(error.message, 'save');
    clearTimeout(timer);
    localStorage.removeItem(draftKey);
    done = true;
    announce = isEdit ? 'บันทึกการแก้ไขสำเร็จ กำลังพาไปหน้าโค้ด' : 'ลงโค้ดสำเร็จ กำลังพาไปหน้าโค้ด';
    setTimeout(() => (location.href = `/code/${payload.slug}`), reduceMotion() ? 700 : 1600);
  }

  const doc = $derived(previewDoc(f.global_css, renderMessage(f.sample_input, f as any, { user: 'จูจู', char: 'Ponyo' }), '#ffffff'));
  const JUMPS = $derived([
    ...(isEdit ? [] : [['ed-start', 'เทมเพลต']]),
    ['ed-type', 'ประเภท'], ['ed-info', 'ข้อมูล'], ['ed-tags', `Tag (${f.tags.length})`], ['ed-css', 'CSS'],
    ['ed-regex', `Regex (${f.regex_rules.length})`], ['ed-prompt', 'Prompt'], ['ed-preview', 'พรีวิว'],
  ]);
</script>

<div class="ed-head">
  <span class="eyebrow" style="margin:0">{isEdit ? 'edit' : 'new'}</span>
  <h1>{isEdit ? 'แก้ไขโค้ด' : 'เพิ่มโค้ดใหม่'}</h1>
  <span class="badge">🔖 บันทึกแบบร่างอัตโนมัติ</span>
  {#if savedAt}<span class="small status-dot" aria-live="polite">เซฟแบบร่างแล้ว ({savedAt} น.)</span>{/if}
</div>

<nav class="jump" aria-label="ไปยังขั้นตอน">
  {#each JUMPS as [id, label]}<a href={`#${id}`}>{label}</a>{/each}
</nav>

{#if draftOffer}
  <div class="glass draft-bar" role="status">
    <span>📝 พบแบบร่างที่ยังไม่ได้บันทึก ({new Date(draftOffer.at).toLocaleString('th-TH')})</span><span class="sp"></span>
    <button type="button" class="btn sm btn-primary" onclick={loadDraft}>โหลดต่อ</button>
    <button type="button" class="btn sm" onclick={discardDraft}>ทิ้งแบบร่าง</button>
  </div>
{/if}

<div class="editor">
  <div>
    {#if !isEdit}
      <section class="glass sec" id="ed-start">
        <h2>🪄 เริ่มจากเทมเพลต</h2>
        <p class="sec-sub">กดเพื่อเติมตัวอย่างแล้วปรับต่อ หรือข้ามไปกรอกเองก็ได้</p>
        <div class="row">{#each STARTERS as s}<button type="button" class="btn sm" onclick={() => useStarter(s)}>＋ {s.label}</button>{/each}</div>
      </section>
    {/if}

    <section class="glass sec" id="ed-type">
      <h2><span class="step-no">1</span> เลือกประเภทโค้ด <span class="req" aria-label="จำเป็น">*</span></h2>
      <div class="types" role="group" aria-label="ประเภทโค้ด">
        {#each CATEGORIES as c}
          <button type="button" class="type" class:on={f.category === c.id} aria-pressed={f.category === c.id} onclick={() => (f.category = c.id)}>
            <span class="ic" aria-hidden="true">{c.icon}</span><span><b>{c.label}</b><small>{c.desc}</small></span>
          </button>
        {/each}
      </div>
    </section>

    <section class="glass sec" id="ed-info">
      <h2><span class="step-no">2</span> ข้อมูลโค้ด <span class="req" aria-label="จำเป็น">*</span></h2>
      <label class="lbl">หัวข้อโค้ด <span class="small" style="align-self:flex-end;margin-top:-22px">{f.title.length}/120</span>
        <input id="f-title" class="input" maxlength="120" bind:value={f.title} placeholder="ตั้งหัวข้อโค้ดตามใจชอบ..." aria-invalid={errAt === 'title'} oninput={() => clearErr('title')} />
      </label>
      {#if err && errAt === 'title'}<p class="field-err" role="alert">{err}</p>{/if}
      <label class="lbl">ลิงก์แชร์: /code/<input id="f-slug" class="input mono" bind:value={f.slug} placeholder="ponyo-header" autocapitalize="off" spellcheck="false" aria-invalid={errAt === 'slug'} oninput={() => clearErr('slug')} /></label>
      <p class="hint">ใช้ได้เฉพาะ a-z 0-9 และ -</p>
      {#if err && errAt === 'slug'}<p class="field-err" role="alert">{err}</p>{/if}
      <label class="lbl">คำอธิบายสั้น<textarea class="input" rows="2" maxlength="300" bind:value={f.description}></textarea></label>
      <div class="grid2">
        <label class="lbl">ระดับเนื้อหา<select class="input" bind:value={f.rating}><option value="general">ทั่วไป</option><option value="18+">18+</option></select></label>
        <label class="lbl">รองรับแอปเวอร์ชัน<input class="input" bind:value={f.app_version} placeholder="2.4.2" /></label>
      </div>
      {#if isEdit}
        <label class="lbl">สถานะ<select class="input" bind:value={f.status}><option value="published">เผยแพร่</option><option value="hidden">ซ่อน</option></select></label>
      {/if}
      <label class="lbl">🖼 รูปปก (ใช้ตอนแชร์ลิงก์ ถ้าไม่ใส่ ระบบจะสร้างให้อัตโนมัติ)
        <input id="f-cover" class="input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onchange={upload} disabled={uploading} />
      </label>
      {#if uploading}<p class="hint" role="status">กำลังอัปโหลดรูป…</p>{/if}
      {#if err && errAt === 'cover'}<p class="field-err" role="alert">{err}</p>{/if}
      {#if f.cover_url}<div class="row"><img class="mini" src={f.cover_url} alt="รูปปกที่อัปโหลด" /><button type="button" class="btn sm" onclick={() => (f.cover_url = '')}>เอาออก</button></div>{/if}
    </section>

    <section class="glass sec" id="ed-tags">
      <h2><span class="step-no">3</span> แท็กตกแต่ง <span class="muted small">({f.tags.length} แท็ก · ไม่จำกัด)</span></h2>
      <p class="sec-sub">ตั้งชื่อ Tag แล้ววางเทมเพลต HTML ที่จะครอบข้อความ</p>
      {#each f.tags as t, i}
        <div class="item">
          <div class="item-head"><b>แท็กตกแต่ง #{i + 1}</b><span class="sp"></span>
            <button type="button" class="icon-btn sm" onclick={() => move(f.tags, i, -1)} disabled={i === 0} title="เลื่อนขึ้น" aria-label="เลื่อนแท็กขึ้น">↑</button>
            <button type="button" class="icon-btn sm" onclick={() => move(f.tags, i, 1)} disabled={i === f.tags.length - 1} title="เลื่อนลง" aria-label="เลื่อนแท็กลง">↓</button>
            <button type="button" class="icon-btn sm" onclick={() => f.tags.splice(i + 1, 0, $state.snapshot(t))} title="ทำสำเนา" aria-label="ทำสำเนาแท็ก">⧉</button>
            <button type="button" class="icon-btn sm" onclick={() => f.tags.splice(i, 1)} title="ลบ" aria-label="ลบแท็ก">✕</button>
          </div>
          <div class="grid2">
            <label class="lbl">ชื่อแท็ก<input class="input mono" bind:value={t.name} placeholder="aq-box" autocapitalize="off" spellcheck="false" /></label>
            <label class="lbl">ใช้กับ<select class="input" bind:value={t.apply_to}>{#each APPLY_TO as a}<option>{a}</option>{/each}</select></label>
          </div>
          <label class="lbl">เทมเพลต HTML · ใส่ {'{{content}}'} ตรงจุดที่ให้ข้อความในแท็กไปแสดง
            <textarea class="input code" rows="4" bind:value={t.template} spellcheck="false"></textarea></label>
        </div>
      {/each}
      <button type="button" class="btn" onclick={addTag}>＋ เพิ่มแท็ก</button>
    </section>

    <section class="glass sec" id="ed-css">
      <h2><span class="step-no">4</span> CSS ส่วนกลาง</h2>
      <p class="sec-sub">วาง CSS อย่างเดียว หรือวางโค้ดทั้งก้อนแล้วกด ✂ แยก</p>
      <div class="row" style="margin-bottom:8px">
        <button type="button" class="btn sm" onclick={splitStyle} title="วางโค้ดทั้งก้อนที่มี style แล้วกดแยก">✂ แยก &lt;style&gt;</button>
        <button type="button" class="btn sm" onclick={pasteCss}>📋 วางโค้ด</button>
      </div>
      {#if err && errAt === 'css'}<p class="field-err" role="alert">{err}</p>{/if}
      <textarea class="input code" rows="10" bind:value={f.global_css} placeholder="วาง CSS ที่นี่ หรือวางโค้ดทั้งก้อนแล้วกด ✂ แยก" spellcheck="false" aria-label="CSS ส่วนกลาง"></textarea>
      <div class="muted small" style="text-align:right">{f.global_css.split('\n').length} บรรทัด · {f.global_css.length.toLocaleString()}/150,000</div>
    </section>

    <section class="glass sec" id="ed-regex">
      <h2><span class="step-no">5</span> กฎ Regex <span class="muted small">({f.regex_rules.length} กฎ · ไม่จำกัด)</span></h2>
      <p class="sec-sub">1 กล่อง = 1 กฎ · วางกฎล้างแท็กค้างไว้ท้ายสุด</p>
      {#each f.regex_rules as r, i}
        <div class="item">
          <div class="item-head"><b>Regex #{i + 1}</b><span class="sp"></span>
            <button type="button" class="icon-btn sm" onclick={() => move(f.regex_rules, i, -1)} disabled={i === 0} title="เลื่อนขึ้น" aria-label="เลื่อนกฎขึ้น">↑</button>
            <button type="button" class="icon-btn sm" onclick={() => move(f.regex_rules, i, 1)} disabled={i === f.regex_rules.length - 1} title="เลื่อนลง" aria-label="เลื่อนกฎลง">↓</button>
            <button type="button" class="icon-btn sm" onclick={() => f.regex_rules.splice(i + 1, 0, $state.snapshot(r))} title="ทำสำเนา" aria-label="ทำสำเนากฎ">⧉</button>
            <button type="button" class="icon-btn sm" onclick={() => f.regex_rules.splice(i, 1)} title="ลบ" aria-label="ลบกฎ">✕</button>
          </div>
          <label class="lbl">Name<input class="input" bind:value={r.name} /></label>
          <div class="grid2">
            <label class="lbl">Apply to<select class="input" bind:value={r.apply_to}>{#each APPLY_TO as a}<option>{a}</option>{/each}</select></label>
            <label class="lbl">Matches in<select class="input" bind:value={r.matches_in}>{#each MATCHES_IN as a}<option>{a}</option>{/each}</select></label>
          </div>
          <label class="lbl">Expression<input class="input mono" bind:value={r.expression} placeholder="/<say>([\s\S]*?)<.say>/g" autocapitalize="off" spellcheck="false" /></label>
          <label class="lbl">Replacement<textarea class="input code" rows="3" bind:value={r.replacement} spellcheck="false"></textarea></label>
        </div>
      {/each}
      {#if err && errAt === 'regex'}<p class="field-err" role="alert">{err}</p>{/if}
      <div class="row"><button type="button" class="btn" onclick={addRule}>＋ เพิ่มกฎ</button><button type="button" class="btn" onclick={addCleanup}>＋ กฎล้างแท็กค้างจากชื่อแท็ก</button></div>
    </section>

    <section class="glass sec" id="ed-prompt">
      <h2><span class="step-no">6</span> คำสั่งหลังบ้าน (Prompt)</h2>
      <p class="sec-sub">บอกบอทว่าต้องพิมพ์ Tag ไหน ตรงไหน เมื่อไหร่</p>
      <textarea class="input code" rows="8" bind:value={f.prompt} spellcheck="false" aria-label="คำสั่งหลังบ้าน"></textarea>
      <label class="lbl">ข้อความที่ให้คนอื่นแก้ได้ในช่องปรับแต่ง (คั่นด้วย ,)<input class="input" bind:value={f.texts} placeholder="SCENE OPEN, PONYO" /></label>
    </section>
  </div>

  <div class="sticky">
    <section class="glass preview-wrap sec" id="ed-preview" style="margin-bottom:0">
      <h2><span class="step-no">7</span> ตัวอย่างการแสดงผล (Sandbox)</h2>
      <label class="lbl">ข้อความจำลอง (ใช้เป็นพรีวิวการ์ดในหน้าคลังด้วย)
        <textarea class="input code" rows="4" bind:value={f.sample_input} placeholder="<aq-box><aq-day>วันเสาร์ที่ 14</aq-day></aq-box>" spellcheck="false"></textarea></label>
      <div class="seg scroll" role="group" aria-label="ขนาดจอ">
        {#each [['360', '360'], ['390', '📱 390'], ['430', '430'], ['pc', '🖥 คอม']] as [d, l]}<button type="button" class:on={device === d} aria-pressed={device === d} onclick={() => (device = d)}>{l}</button>{/each}
      </div>
      <div class="frame" class:pc={device === 'pc'} style:width={device === 'pc' ? '100%' : `${+device + 16}px`}>
        <iframe title="sandbox" sandbox="" srcdoc={doc}></iframe>
      </div>
    </section>
  </div>
</div>

<div class="glass actions" id="ed-actions">
  {#if err}<span class="err-text" role={errAt === 'save' ? 'alert' : undefined}>! {err}</span>{/if}
  {#if done}<span class="ok small" style="flex:1 1 auto;font-weight:600">✓ {isEdit ? 'บันทึกแล้ว' : 'ลงโค้ดแล้ว'} กำลังพาไปหน้าโค้ด…</span>{:else}<span class="sp"></span>{/if}
  <a class="btn" href={isEdit ? `/code/${initial.slug}` : '/'}>ยกเลิก</a>
  <button type="button" class="btn btn-primary" disabled={busy || done} aria-busy={busy} onclick={save}>
    {busy ? 'กำลังบันทึก...' : done ? '✓ สำเร็จแล้ว' : isEdit ? '💾 บันทึกการแก้ไข' : '🚀 เผยแพร่โค้ด'}
  </button>
</div>

{#if done}
  <div class="fx-pop" aria-hidden="true">
    {#each STARS as s}<span class="fx-star" style:--x={s.x} style:--d={s.d} style:--s={s.s}>✦</span>{/each}
    <img src={JU_STARS} alt="" />
    <span class="fx-caption">{isEdit ? 'บันทึกการแก้ไขแล้ว ✦' : 'ลงโค้ดสำเร็จแล้ว ✦'}</span>
  </div>
{/if}

<div class="sr-only" aria-live="polite">{announce}</div>
