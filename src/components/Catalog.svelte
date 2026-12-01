<script lang="ts">
  import { CATEGORIES } from '../config';
  import { fmtK, isNew } from '../lib/rubii';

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
</script>

<svelte:window onkeydown={onKey} />

<div class="toolbar">
  <nav class="tabs">
    <button class:on={cat === 'all'} onclick={() => (cat = 'all')}>ทั้งหมด<sup>{codes.length}</sup></button>
    {#each CATEGORIES as c}
      <button class:on={cat === c.id} onclick={() => (cat = c.id)}>{c.label}<sup>{counts[c.id]}</sup></button>
    {/each}
  </nav>
  <label class="search glass">
    <span class="muted">⌕</span>
    <input bind:this={search} bind:value={q} placeholder="ค้นหาโค้ด..." />
    <kbd>/</kbd>
  </label>
</div>

<div class="meta-line mono">
  // {list.length} items ·
  <select bind:value={sort}><option value="new">เรียงจากล่าสุด</option><option value="top">ยอดถูกใจ</option></select>
</div>

<div class="grid">
  {#each list as c (c.id)}
    <a class="code-card glass" href={`/code/${c.slug}`}>
      <div class="thumb">
        {#if isNew(c.created_at)}<span class="new">NEW</span>{/if}
        {#if c.rating === '18+'}<span class="r18">18+</span>{/if}
        {#if c.cover_url}
          <img src={c.cover_url} alt="" loading="lazy" />
        {:else}
          <iframe src={`/embed/${c.slug}`} title={c.title} loading="lazy" sandbox="" tabindex="-1"></iframe>
        {/if}
      </div>
      <div class="body">
        <div class="cat"><i></i>{catLabel(c.category)}</div>
        <h3>{c.title}</h3>
        <p>{c.description}</p>
        <div class="foot mono"><span>{fmtK(c.char_count)} chars · {c.created_at.slice(0, 10)}</span><span>เปิดดู →</span></div>
      </div>
    </a>
  {:else}
    <p class="muted">ไม่พบโค้ด</p>
  {/each}
</div>
