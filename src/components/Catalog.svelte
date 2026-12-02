<script lang="ts">
  import { CATEGORIES } from '../config';
  import { fmtK, isNew } from '../lib/rubii';

  const GOAT = 'https://ik.imagekit.io/q3xhbnnn4/0C40C862-3450-4349-BBC8-7CC465096F25.png';

  let { codes = [] } = $props();
  let cat = $state('all');
  let q = $state('');
  let sort = $state('new');
  let search = $state<HTMLInputElement>();

  const counts = $derived(Object.fromEntries(CATEGORIES.map(c => [c.id, codes.filter((x: any) => x.category === c.id).length])));
  const list = $derived.by(() => {
    const s = q.trim().toLowerCase();
    let l = codes.filter((c: any) => (cat === 'all' || c.category === cat) &&
      (!s || `${c.title} ${c.description} ${c.author_name}`.toLowerCase().includes(s)));
    if (sort === 'top') l = [...l].sort((a: any, b: any) => b.likes - a.likes);
    return l;
  });
  const catLabel = (id: string) => CATEGORIES.find(c => c.id === id)?.label ?? id;
  const catIcon = (id: string) => CATEGORIES.find(c => c.id === id)?.icon ?? '✦';

  function onKey(e: KeyboardEvent) {
    const tag = (document.activeElement as HTMLElement)?.tagName;
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') { e.preventDefault(); search?.focus(); }
  }
  function clearQuery() { q = ''; search?.focus(); }
  function clearAll() { q = ''; cat = 'all'; search?.focus(); }
</script>

<svelte:window onkeydown={onKey} />

<div class="cat-tools">
  <div class="search" role="search">
    <span class="search-ic" aria-hidden="true">⌕</span>
    <label for="codeSearch" class="sr-only">ค้นหาโค้ด</label>
    <input id="codeSearch" type="search" bind:this={search} bind:value={q} placeholder="ค้นหาชื่อโค้ด คำอธิบาย หรือครีเอเตอร์" autocomplete="off" enterkeyhint="search" />
    {#if q}
      <button type="button" class="search-clear" onclick={clearQuery} aria-label="ล้างคำค้น">✕</button>
    {:else}
      <kbd class="kbd-hint" aria-hidden="true">/</kbd>
    {/if}
  </div>

  <div class="chips" role="group" aria-label="กรองตามประเภทโค้ด">
    <button type="button" class="chip-btn" class:on={cat === 'all'} aria-pressed={cat === 'all'} onclick={() => (cat = 'all')}>
      <span>ทั้งหมด</span><span class="n">{codes.length}</span>
    </button>
    {#each CATEGORIES as c}
      <button type="button" class="chip-btn" class:on={cat === c.id} aria-pressed={cat === c.id} onclick={() => (cat = c.id)} title={c.desc}>
        <span class="ic" aria-hidden="true">{c.icon}</span><span>{c.label}</span><span class="n">{counts[c.id]}</span>
      </button>
    {/each}
  </div>

  <div class="meta-line">
    <span aria-live="polite">พบ <b>{list.length}</b> โค้ด{cat !== 'all' ? ` ใน ${catLabel(cat)}` : ''}</span>
    <label class="sort">
      <span>เรียง</span>
      <select bind:value={sort}><option value="new">ล่าสุด</option><option value="top">ยอดถูกใจ</option></select>
    </label>
  </div>
</div>

<div class="grid">
  {#each list as c (c.id)}
    <a class="code-card glass" href={`/code/${c.slug}`} aria-label={`${c.title} — เปิดดูพรีวิว`}>
      <div class="thumb">
        {#if isNew(c.created_at)}<span class="new">NEW</span>{/if}
        {#if c.rating === '18+'}<span class="r18">18+</span>{/if}
        {#if c.cover_url}
          <img src={c.cover_url} alt="" loading="lazy" />
        {:else}
          <iframe src={`/embed/${c.slug}`} title={c.title} loading="lazy" sandbox="" tabindex="-1" aria-hidden="true"></iframe>
        {/if}
      </div>
      <div class="body">
        <div class="cat"><i aria-hidden="true">{catIcon(c.category)}</i>{catLabel(c.category)}</div>
        <h3>{c.title}</h3>
        {#if c.description}<p>{c.description}</p>{/if}
        <div class="foot">
          <span class="mono">{fmtK(c.char_count)} chars · {c.created_at.slice(0, 10)}</span>
          <span class="card-cta" aria-hidden="true">ดูพรีวิว →</span>
        </div>
      </div>
    </a>
  {:else}
    <div class="empty glass">
      <img src={GOAT} alt="" />
      <b>ไม่พบโค้ด</b>
      <p class="muted small" style="margin:0">ลองเปลี่ยนคำค้น หรือดูทุกประเภท</p>
      {#if q || cat !== 'all'}<button type="button" class="btn sm" onclick={clearAll}>↺ ล้างตัวกรอง</button>{/if}
    </div>
  {/each}
</div>
