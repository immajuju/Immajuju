import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://immajuju-rfub.vercel.app',
  output: 'server',
  adapter: vercel(),
  integrations: [svelte()],
  security: {
    checkOrigin: false,
  },
  vite: {
    ssr: { external: ['@resvg/resvg-js'] },
    optimizeDeps: { exclude: ['@resvg/resvg-js'] },
  },
});
