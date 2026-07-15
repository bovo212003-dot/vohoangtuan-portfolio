import { defineConfig } from 'vite';

// Relative base so the production build also works from static hosts / subfolders.
export default defineConfig({
  base: './',
  server: {
    host: true,
    open: true,
  },
  build: {
    target: 'es2019',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
});
