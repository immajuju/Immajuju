import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://immajuju-rubii.vercel.app', // ← เปลี่ยนเป็นโดเมนจริง
  output: 'server',
  adapter: vercel(),
  integrations: [svelte()],
  vite: {
    ssr: { external: ['@resvg/resvg-js'] },
    optimizeDeps: { exclude: ['@resvg/resvg-js'] },
  },
});
