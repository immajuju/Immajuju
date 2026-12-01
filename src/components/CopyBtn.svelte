<script lang="ts">
  let { text = '', label = '', cls = 'icon-copy' } = $props();
  let done = $state(false);
  async function copy() {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const a = document.createElement('textarea'); a.value = text;
      document.body.append(a); a.select(); document.execCommand('copy'); a.remove();
    }
    done = true; setTimeout(() => (done = false), 1200);
  }
</script>
<button type="button" class={cls} onclick={copy} title="คัดลอก">{done ? '✓ คัดลอกแล้ว' : label || '⧉'}</button>
