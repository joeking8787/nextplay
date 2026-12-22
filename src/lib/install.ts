// Putting the app on the Home Screen. Android browsers built on Chromium hand us an install
// prompt; iOS has no such API, so there the Install screen shows the steps instead.
import { useSyncExternalStore } from 'react';

import type { Settings } from './settings.ts';

export type InstallPlatform = 'ios' | 'android' | 'inApp' | 'desktop';

/** `inApp`: a browser inside another app (Instagram, Facebook…), which can't add to the Home Screen. */
export function detectPlatform(ua: string, touchPoints = 0): InstallPlatform {
  // iPadOS Safari calls itself a Mac; no Mac has a touch screen.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1);
  const android = /Android/.test(ua);
  if (!ios && !android) return 'desktop';
  if (/FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|BytedanceWebview|; wv\)/.test(ua))
    return 'inApp';
  if (ios && !/Safari\//.test(ua)) return 'inApp';
  return ios ? 'ios' : 'android';
}

export const installPlatform = (): InstallPlatform =>
  detectPlatform(navigator.userAgent, navigator.maxTouchPoints);

/** Opened from the Home Screen icon. */
export const isInstalled = (): boolean =>
  !!window.matchMedia?.('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** A phone browser tab: the only place where installing makes sense. */
export const canInstall = (): boolean => !isInstalled() && installPlatform() !== 'desktop';

/** Ask on our own only until he answers once, either way. */
export const shouldOfferInstall = (settings: Settings): boolean =>
  !settings.installAsked && canInstall();

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// The browser can fire this before React renders, so the listener is set when the module loads.
let held: InstallPromptEvent | undefined;
const listeners = new Set<() => void>();
const hold = (e?: InstallPromptEvent) => {
  held = e;
  listeners.forEach((l) => l());
};
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  hold(e as InstallPromptEvent);
});
window.addEventListener('appinstalled', () => hold());

/** True while the browser has an install prompt ready for us. */
export const useInstallPrompt = (): boolean =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => !!held,
  );

/** Shows the browser's own install dialog. A prompt works once, so it is let go straight away. */
export async function promptInstall(): Promise<boolean> {
  const event = held;
  if (!event) return false;
  hold();
  await event.prompt();
  return (await event.userChoice).outcome === 'accepted';
}
