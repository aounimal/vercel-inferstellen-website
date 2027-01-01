import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    // JS/CSS bundles go to dist/static/, so dist/assets/ holds only public media.
    assetsDir: 'static',
    // The SSR build (build-time prerendering) must not copy public/ again.
    copyPublicDir: !isSsrBuild,
  },
  server: {
    port: 5173,
    host: true,
  },
}));
