import { defineConfig } from 'vite';

// Supports both local relative builds ('./') and GitHub Pages subpath builds ('/<repo-name>/')
export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  server: {
    host: true,
    port: 5173
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096
  }
});
