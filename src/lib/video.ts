import { config } from '../content/load';
import type { Clip } from '../content/schema';

/** Only clips the parents have reviewed may load. */
export const isPlayable = (clip: Clip): boolean => clip.reviewed || !config.video.onlyReviewed;

/** youtube-nocookie embed URL. Only ever built for a reviewed clip, after a tap. */
export function embedUrl(clip: Clip): string {
  const q = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1' });
  if (clip.startSeconds) q.set('start', String(clip.startSeconds));
  if (clip.endSeconds) q.set('end', String(clip.endSeconds));
  return `${config.video.host}${clip.youtubeId}?${q}`;
}

/** "2:05", or undefined when the length hasn't been checked. */
export function clipLength({ durationSeconds: s }: Clip): string | undefined {
  return s === undefined ? undefined : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
