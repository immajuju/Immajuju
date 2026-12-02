<script lang="ts">
  import { CATEGORIES, APPLY_TO, MATCHES_IN, STARTERS } from '../config';
  import { renderMessage, previewDoc, randomSlug } from '../lib/rubii';
  import { supabaseBrowser } from '../lib/supabase-browser';

  const SPRINKLE = 'https://ik.imagekit.io/q3xhbnnn4/2AF7979E-8843-41F1-B088-F47CE7ECA323.png';
  const STARS = Array.from({ length: 16 }, (_, i) => ({
    x: `${(i * 61) % 96 + 2}%`,
    d: 1.3 + (i % 5) * 0.18,
    delay: (i % 8) * 0.08,
    s: 14 + ((i * 5) % 14),
    c: i % 3 === 0 ? '✧' : '✦',
  }));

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
  let device = $state('390');

  /* ข้อความผิดพลาดแสดงซ้ำใกล้หัวข้อที่เกี่ยวข้อง */
  const errAt = $derived(
    !err ? '' :
    /^ใส่หัวข้อ|^ลิงก์|^ไฟล์ใหญ่/.test(err) ? 'info' :
    /^ตั้งชื่อแท็ก/.test(err) ? 'regex' :
    /<style>|เบราว์เซอร์ไม่อนุญาต/.test(err) ? 'css' : ''
  );

  /* ---- autosave แบบร่าง ---- */
  let timer: any;
  $effect(() => {
    const snap = JSON.stringify(f);
    if (draftOffer || snap === base) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      localStorage.setItem(draftKey, JSON.stringify({ at: Date.now(), data: JSON.parse(snap) }));
      savedAt = new Date().toLocaleTimeString('th-TH');
    }, 700);
  });
  function loadDraft() { Object.assign(f, draftOffer.data); draftOffer = null; }
  function discardDraft() { localStorage.removeItem(draftKey); draftOffer = null; }

  /* ---- เทมเพลต / repeaters ---- */
  function useStarter(s: any) {
    if ((f.global_css || f.tags.length || f.regex_rules.length) && !confirm('แทนที่ข้อมูลที่กรอกไว้?')) return;
    Object.assign(f, structuredClone(s.data));
  }
  const move = (arr: any[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; };
  const addTag = () => f.tags.push({ name: '', apply_to: APPLY_TO[0], template: '' });
  const addRule = () => f.regex_rules.push({ name: '', apply_to: APPLY_TO[0], matches_in: MATCHES_IN[0], expression: '', replacement: '' });
  function addCleanup() {
    const names = f.tags.map((t: any) => t.name.trim()).filter(Boolean);
    if (!names.length) return (err = 'ตั้งชื่อแท็กก่อน แล้วค่อยกดสร้างกฎล้างแท็กค้าง');
    f.regex_rules.push({ name: 'ล้างแท็กค้าง (กันหลุด)', apply_to: 'All messages', matches_in: MATCHES_IN[0], expression: `/<.?(${names.join('|')})>/gi`, replacement: '' });
  }
  /* แยก <style> ออกจากโค้ดทั้งก้อนที่วางมาในช่อง CSS */
  function splitStyle() {
    let css = '';
    const html = f.global_css.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_m: string, c: string) => { css += c.trim() + '\n'; return ''; }).trim();
    if (!css) return (err = 'ไม่พบ <style> ในช่อง CSS');
    f.global_css = css.trim();
    if (html) f.tags.push({ name: '', apply_to: APPLY_TO[0], template: html.replace(/\s*\n\s*/g, ' ') });
  }
  async function pasteCss() { try { f.global_css = await navigator.clipboard.readText(); } catch { err = 'เบราว์เซอร์ไม่อนุญาตให้วาง ลองกดค้างแล้ววางเอง'; } }

  /* ---- รูปปก ---- */
  async function upload(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0]; if (!file) return;
    if (file.size > 3 * 1024 * 1024) return (err = 'ไฟล์ใหญ่เกิน 3MB');
    uploading = true;
    const sb = supabaseBrowser();
    const path = `${me.id}/${Date.now()}.${file.name.split('.').pop()?.toLowerCase() || 'png'}`;
    const { error } = await sb.storage.from('covers').upload(path, file, { contentType: file.type });
    uploading = false;
    if (error) return (err = error.message);
    f.cover_url = sb.storage.from('covers').getPublicUrl(path).data.publicUrl;
  }

  /* ---- บันทึก ---- */
  async function save() {
    err = '';
    f.slug = f.slug.trim().toLowerCase();
    if (!f.title.trim()) return (err = 'ใส่หัวข้อโค้ดก่อน');
    if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(f.slug)) return (err = 'ลิงก์ใช้ได้เฉพาะ a-z 0-9 และ - (2–61 ตัว)');
    const { texts, ...rest } = $state.snapshot(f);
    const payload = { ...rest, cover_url: rest.cover_url || null, editable_texts: texts.split(',').map((s: string) => s.trim()).filter(Boolean) };
    busy = true;
    const sb = supabaseBrowser();
    const { error } = isEdit
      ? await sb.from('codes').update(payload).eq('id', initial.id)
      : await sb.from('codes').insert({ ...payload, author_id: me.id });
    busy = false;
    if (error) return (err = error.code === '23505' ? 'ลิงก์นี้มีคนใช้แล้ว ลองเปลี่ยนใหม่' : error.message);
    localStorage.removeItem(draftKey);
    done = true;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => (location.href = `/code/${payload.slug}`), reduce ? 1200 : 1700);
  }

  const doc = $derived(previewDoc(f.global_css, renderMessage(f.sample_input, f as any, { user: 'จูจู', char: 'Ponyo' }), '#ffffff'));

  const JUMPS = [
    ...(isEdit ? [] : [['sec-start', '✦', 'เทมเพลต']]),
    ['sec-type', '1', 'ประเภท'], ['sec-info', '2', 'ข้อมูล'], ['sec-css', '3', 'CSS'],
    ['sec-tags', '4', 'Tag'], ['sec-regex', '5', 'Regex'], ['sec-prompt', '6', 'Prompt'], ['sec-preview', '7', 'พรีวิว'],
  ];
</script>

<div class="page-head">
  <span class="idx">{isEdit ? 'edit' : 'new'}</span>
  <h1>{isEdit ? 'แก้ไขโค้ด' : 'เพิ่มโค้ดใหม่'}</h1>
  <span class="badge">🔖 บันทึกแบบร่างอัตโนมัติ</span>
  {#if savedAt}<span class="small status-dot" aria-live="polite">เซฟแบบร่างแล้ว ({savedAt} น.)</span>{/if}
</div>

{#if draftOffer}
  <div class="glass draft-bar" role="region" aria-label="แบบร่าง">
    <span>📝 พบแบบร่างที่ยังไม่ได้บันทึก ({new Date(draftOffer.at).toLocaleString('th-TH')})</span><span class="sp"></span>
    <button type="button" class="btn sm btn-primary" onclick={loadDraft}>โหลดต่อ</button>
    <button type="button" class="btn sm" onclick={discardDraft}>ทิ้งแบบร่าง</button>
  </div>
{/if}

<nav class="jump-nav" aria-label="ไปยังขั้นตอน">
  {#each JUMPS as [id, n, l]}<a href={`#${id}`}><b>{n}</b>{l}</a>{/each}
</nav>

<div class="editor">
  <div>
    {#if !isEdit}
      <section id="sec-start" class="glass sec">
        <h2 class="sec-head"><span class="sec-num" aria-hidden="true">✦</span>เริ่มจากเทมเพลต <span class="muted small">(ไม่บังคับ)</span></h2>
        <p class="sec-hint">กดเพื่อเติมตัวอย่าง แล้วแก้ต่อได้เลย</p>
        <div class="row">{#each STARTERS as s}<button type="button" class="btn sm" onclick={() => useStarter(s)}>＋ {s.label}</button>{/each}</div>
      </section>
    {/if}

    <section id="sec-type" class="glass sec">
      <h2 class="sec-head"><span class="sec-num" aria-hidden="true">1</span>เลือกประเภทโค้ด <span class="req">*</span></h2>
      <div class="types" role="group" aria-label="ประเภทโค้ด">
        {#each CATEGORIES as c}
          <button type="button" class="type" class:on={f.category === c.id} aria-pressed={f.category === c.id} onclick={() => (f.category = c.id)}>
            <span class="ic" aria-hidden="true">{c.icon}</span><span><b>{c.label}</b><small>{c.desc}</small></span>
          </button>
        {/each}
      </div>
    </section>

    <section id="sec-info" class="glass sec">
      <h2 class="sec-head"><span class="sec-num" aria-hidden="true">2</span>ข้อมูลโค้ด <span class="req">*</span></h2>
      <label class="lbl">
        <span class="row"><span>หัวข้อโค้ด <span class="req">*</span></span><span class="sp"></span><span class="small">{f.title.length}/120</span></span>
        <input class="input" maxlength="120" bind:value={f.title} placeholder="ตั้งหัวข้อโค้ดตามใจชอบ..." />
      </label>
      <label class="lbl">ลิงก์แชร์
        <span class="slug-field"><span>/code/</span><input class="input mono" bind:value={f.slug} placeholder="ponyo-header" autocapitalize="off" spellcheck="false" /></span>
      </label>
      <label class="lbl">คำอธิบายสั้น<textarea class="input" rows="2" maxlength="300" bind:value={f.description}></textarea></label>
      <div class="grid2">
        <label class="lbl">ระดับเนื้อหา<select class="input" bind:value={f.rating}><option value="general">ทั่วไป</option><option value="18+">18+</option></select></label>
        <label class="lbl">รองรับแอปเวอร์ชัน<input class="input" bind:value={f.app_version} placeholder="2.4.2" /></label>
      </div>
      {#if isEdit}
        <label class="lbl">สถานะ<select class="input" bind:value={f.status}><option value="published">เผยแพร่</option><option value="hidden">ซ่อน</option></select></label>
      {/if}
      <label class="lbl">🖼 รูปปก (ใช้ตอนแชร์ลิงก์ ถ้าไม่ใส่ ระบบจะสร้างให้อัตโนมัติ)
        <input class="file-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onchange={upload} />
      </label>
      {#if uploading}<p class="small muted" role="status">กำลังอัปโหลดรูปปก...</p>{/if}
      {#if f.cover_url}<div class="cover-row"><img class="mini" src={f.cover_url} alt="รูปปกที่เลือก" /><button type="button" class="btn sm" onclick={() => (f.cover_url = '')}>เอาออก</button></div>{/if}
      {#if errAt === 'info'}<p class="field-err">⚠ {err}</p>{/if}
    </section>

    <section id="sec-css" class="glass sec">
      <h2 class="sec-head"><span class="sec-num" aria-hidden="true">3</span>CSS ส่วนกลาง</h2>
      <p class="sec-hint">วาง CSS ตรงนี้ หรือวางโค้ดทั้งก้อนที่มี &lt;style&gt; แล้วกด “แยก” ระบบจะย้าย HTML ที่เหลือไปเป็นแท็กใหม่ให้</p>
      <div class="row" style="margin-bottom:8px">
        <button type="button" class="btn sm" onclick={splitStyle} title="วางโค้ดทั้งก้อนที่มี style แล้วกดแยก">✂ แยก &lt;style&gt;</button>
        <button type="button" class="btn sm" onclick={pasteCss}>📋 วางโค้ด</button>
      </div>
      <textarea class="input code" rows="10" bind:value={f.global_css} placeholder="วาง CSS ที่นี่ หรือวางโค้ดทั้งก้อนแล้วกด ✂ แยก" spellcheck="false"></textarea>
      <div class="muted small" style="text-align:right">{f.global_css.split('\n').length} บรรทัด · {f.global_css.length.toLocaleString()}/150,000</div>
      {#if errAt === 'css'}<p class="field-err">⚠ {err}</p>{/if}
    </section>

    <section id="sec-tags" class="glass sec">
      <h2 class="sec-head"><span class="sec-num" aria-hidden="true">4</span>แท็กตกแต่ง <span class="muted small">({f.tags.length} แท็ก · ไม่จำกัด)</span></h2>
      {#each f.tags as t, i}
        <div class="item">
          <div class="item-head"><b>แท็กตกแต่ง #{i + 1}</b>
            <div class="tools">
              <button type="button" class="icon-btn sm" onclick={() => move(f.tags, i, -1)} title="เลื่อนขึ้น" aria-label={`เลื่อนแท็ก #${i + 1} ขึ้น`}>↑</button>
              <button type="button" class="icon-btn sm" onclick={() => move(f.tags, i, 1)} title="เลื่อนลง" aria-label={`เลื่อนแท็ก #${i + 1} ลง`}>↓</button>
              <button type="button" class="icon-btn sm" onclick={() => f.tags.splice(i + 1, 0, $state.snapshot(t))} title="ทำสำเนา" aria-label={`ทำสำเนาแท็ก #${i + 1}`}>⧉</button>
              <button type="button" class="icon-btn sm" onclick={() => f.tags.splice(i, 1)} title="ลบ" aria-label={`ลบแท็ก #${i + 1}`}>✕</button>
            </div>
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

    <section id="sec-regex" class="glass sec">
      <h2 class="sec-head"><span class="sec-num" aria-hidden="true">5</span>กฎ Regex <span class="muted small">({f.regex_rules.length} กฎ · ไม่จำกัด)</span></h2>
      {#each f.regex_rules as r, i}
        <div class="item">
          <div class="item-head"><b>Regex #{i + 1}</b>
            <div class="tools">
              <button type="button" class="icon-btn sm" onclick={() => move(f.regex_rules, i, -1)} aria-label={`เลื่อนกฎ #${i + 1} ขึ้น`}>↑</button>
              <button type="button" class="icon-btn sm" onclick={() => move(f.regex_rules, i, 1)} aria-label={`เลื่อนกฎ #${i + 1} ลง`}>↓</button>
              <button type="button" class="icon-btn sm" onclick={() => f.regex_rules.splice(i + 1, 0, $state.snapshot(r))} aria-label={`ทำสำเนากฎ #${i + 1}`}>⧉</button>
              <button type="button" class="icon-btn sm" onclick={() => f.regex_rules.splice(i, 1)} aria-label={`ลบกฎ #${i + 1}`}>✕</button>
            </div>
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
      <div class="row"><button type="button" class="btn" onclick={addRule}>＋ เพิ่มกฎ</button><button type="button" class="btn" onclick={addCleanup}>＋ กฎล้างแท็กค้างจากชื่อแท็ก</button></div>
      {#if errAt === 'regex'}<p class="field-err">⚠ {err}</p>{/if}
    </section>

    <section id="sec-prompt" class="glass sec">
      <h2 class="sec-head"><span class="sec-num" aria-hidden="true">6</span>คำสั่งหลังบ้าน (Prompt)</h2>
      <textarea class="input code" rows="8" bind:value={f.prompt} aria-label="คำสั่งหลังบ้าน"></textarea>
      <label class="lbl">ข้อความที่ให้คนอื่นแก้ได้ในช่องปรับแต่ง (คั่นด้วย ,)<input class="input" bind:value={f.texts} placeholder="SCENE OPEN, PONYO" /></label>
    </section>
  </div>

  <div class="sticky">
    <section id="sec-preview" class="glass preview-wrap sec">
      <h2 class="sec-head"><span class="sec-num" aria-hidden="true">7</span>ตัวอย่างการแสดงผล</h2>
      <label class="lbl">ข้อความจำลอง (ใช้เป็นพรีวิวการ์ดในหน้าคลังด้วย)
        <textarea class="input code" rows="4" bind:value={f.sample_input} placeholder="<aq-box><aq-day>วันเสาร์ที่ 14</aq-day></aq-box>" spellcheck="false"></textarea></label>
      <div class="seg" role="group" aria-label="ขนาดจอ">
        {#each [['360', '360'], ['390', '📱 390'], ['430', '430'], ['pc', '🖥 คอม']] as [d, l]}
          <button type="button" class:on={device === d} aria-pressed={device === d} onclick={() => (device = d)}>{l}</button>
        {/each}
      </div>
      <div class="frame" class:pc={device === 'pc'} style:width={device === 'pc' ? '100%' : `${+device + 16}px`}>
        <iframe title="sandbox" sandbox="" srcdoc={doc}></iframe>
      </div>
    </section>
  </div>
</div>

<div class="glass actions">
  {#if err}<span class="error" role="alert">⚠ {err}</span>{:else if done}<span class="ok" role="status">✓ {isEdit ? 'บันทึกแล้ว' : 'ลงโค้ดแล้ว'} กำลังพาไปหน้าโค้ด...</span>{/if}
  <span class="sp"></span>
  <a class="btn" href={isEdit ? `/code/${initial.slug}` : '/'}>ยกเลิก</a>
  <button type="button" class="btn btn-primary" disabled={busy || done} aria-busy={busy} onclick={save}>
    {done ? 'สำเร็จแล้ว ✓' : busy ? 'กำลังบันทึก...' : isEdit ? '💾 บันทึกการแก้ไข' : '🚀 เผยแพร่โค้ด'}
  </button>
</div>

{#if done}
  <div class="burst" role="status" aria-live="polite">
    {#each STARS as s}
      <span class="particle star-fall" aria-hidden="true" style="--x:{s.x};--d:{s.d}s;--delay:{s.delay}s;--s:{s.s}px">{s.c}</span>
    {/each}
    <div class="burst-card">
      <img src={SPRINKLE} alt="" />
      <p class="burst-msg">{isEdit ? 'บันทึกการแก้ไขสำเร็จ ✦' : 'ลงโค้ดสำเร็จ ✦'}</p>
    </div>
  </div>
{/if}
