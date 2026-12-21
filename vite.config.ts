/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// The CSP meta tag in index.html blocks inline scripts. The dev server needs an
// inline script for React Fast Refresh, so strip the tag in `vite dev` only.
// Production builds (and `vite preview`) keep it.
function stripCspInDev(): Plugin {
  return {
    name: 'strip-csp-in-dev',
    apply: 'serve',
    transformIndexHtml(html) {
      return html.replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>\s*/s, '');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), stripCspInDev()],
  build: {
    outDir: 'dist',
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
  },
});
