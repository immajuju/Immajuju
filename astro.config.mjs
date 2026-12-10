import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://immajuju-rfub.vercel.app',
  output: 'server',
  adapter: vercel(),
  integrations: [react()],
  security: {
    checkOrigin: false,
  },
  vite: {
    ssr: { external: ['@resvg/resvg-js'] },
    optimizeDeps: { exclude: ['@resvg/resvg-js'] },
  },
});

