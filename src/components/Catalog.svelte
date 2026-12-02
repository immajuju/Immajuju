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
  function onKey(e: KeyboardEvent) {
    const tag = (document.activeElement as HTMLElement)?.tagName;
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') { e.preventDefault(); search?.focus(); }
  }
  function clearAll() { q = ''; cat = 'all'; search?.focus(); }
</script>

<svelte:window onkeydown={onKey} />

<section class="glass finder sheen" aria-label="ค้นหาโค้ด">
  <img class="deco finder-goat floaty" src={GOAT} alt="" aria-hidden="true" decoding="async" loading="lazy" />

  <label class="search">
    <span class="search-ic" aria-hidden="true">⌕</span>
    <span class="sr-only">ค้นหาโค้ด</span>
    <input bind:this={search} bind:value={q} type="search" placeholder="ค้นหาชื่อโค้ด คำอธิบาย หรือคนลง..." enterkeyhint="search" />
    <kbd aria-hidden="true">/</kbd>
  </label>

  <div class="filters" role="group" aria-label="หมวดโค้ด">
    <button type="button" class="filter" class:on={cat === 'all'} aria-pressed={cat === 'all'} onclick={() => (cat = 'all')}>
      ทั้งหมด <span class="filter-count">{codes.length}</span>
    </button>
    {#each CATEGORIES as c}
      <button type="button" class="filter" class:on={cat === c.id} aria-pressed={cat === c.id} onclick={() => (cat = c.id)}>
        {c.label} <span class="filter-count">{counts[c.id]}</span>
      </button>
    {/each}
  </div>

  <div class="finder-foot">
    <span role="status" aria-live="polite">พบ <b>{list.length}</b> โค้ด{q.trim() ? ` จาก “${q.trim()}”` : ''}</span>
    <label class="sort">
      <span>เรียง</span>
      <select class="input" bind:value={sort}><option value="new">ล่าสุด</option><option value="top">ยอดถูกใจ</option></select>
    </label>
  </div>
</section>

<div class="grid">
  {#each list as c (c.id)}
    <a class="code-card glass" href={`/code/${c.slug}`}>
      <div class="thumb">
        {#if isNew(c.created_at)}<span class="new">NEW</span>{/if}
        {#if c.rating === '18+'}<span class="r18">18+</span>{/if}
        {#if c.cover_url}
          <img src={c.cover_url} alt="" loading="lazy" decoding="async" />
        {:else}
          <iframe src={`/embed/${c.slug}`} title={c.title} loading="lazy" sandbox="" tabindex="-1" aria-hidden="true"></iframe>
        {/if}
      </div>
      <div class="body">
        <div class="cat">{catLabel(c.category)}</div>
        <h3 class="card-title">{c.title}</h3>
        {#if c.description}<p class="card-desc">{c.description}</p>{/if}
        <div class="foot">
          <span class="mono">{fmtK(c.char_count)} chars · {c.created_at.slice(0, 10)}{c.author_name ? ` · ${c.author_name}` : ''}</span>
          <span class="open-pill" aria-hidden="true">เปิดดู →</span>
        </div>
      </div>
    </a>
  {:else}
    <div class="empty glass">
      <img src={GOAT} alt="" aria-hidden="true" loading="lazy" />
      <p class="muted">ไม่พบโค้ด ลองคำอื่นหรือเปลี่ยนหมวดดูนะ</p>
      <button type="button" class="btn sm" onclick={clearAll}>ล้างการค้นหา</button>
    </div>
  {/each}
</div>
