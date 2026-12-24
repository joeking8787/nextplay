/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

import content from './content/config.json' with { type: 'json' };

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

// The app may talk to one other address: the reminder sender, once it is set up.
function allowSender(): Plugin {
  const { senderUrl } = content.reminders as { senderUrl: string | null };
  return {
    name: 'allow-sender',
    transformIndexHtml: (html) =>
      senderUrl ? html.replace("connect-src 'self'", `connect-src 'self' ${senderUrl}`) : html,
  };
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    stripCspInDev(),
    allowSender(),
    VitePWA({
      // External registerSW.js, so the CSP needs no inline script.
      injectRegister: 'script',
      registerType: 'autoUpdate',
      strategies: 'generateSW',
      // Icons are already matched by globPatterns below; don't list them twice.
      includeManifestIcons: false,
      manifest: {
        name: 'Next Play',
        short_name: 'Next Play',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#0A0F16',
        background_color: '#0A0F16',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // App shell: everything in dist/. Content JSON is bundled into the JS,
        // so it is precached with it. No runtime caching: nothing is fetched.
        globPatterns: ['**/*.{html,js,css,woff2,woff,png,svg,webp}'],
        importScripts: ['push.js'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // Take control on the first visit, so the app works offline straight away.
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
  build: {
    outDir: 'dist',
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
  },
});
