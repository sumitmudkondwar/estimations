import { defineConfig } from 'vite';

export default defineConfig({
  root: 'frontend',
  publicDir: false,
  build: { outDir: '../build/client', emptyOutDir: true },
});
