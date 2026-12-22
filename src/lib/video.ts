import { config } from '../content/load';
import type { Clip } from '../content/schema';

/** YouTube's still image for a clip. Only ever used for a reviewed clip. */
export function thumbnailUrl(clip: Clip): string {
  return `https://i.ytimg.com/vi/${clip.youtubeId}/hqdefault.jpg`;
}

/** youtube-nocookie embed URL. Only ever built for a reviewed clip, after a tap. */
export function embedUrl(clip: Clip): string {
  const q = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1' });
  if (clip.startSeconds) q.set('start', String(clip.startSeconds));
  if (clip.endSeconds) q.set('end', String(clip.endSeconds));
  return `${config.video.host}${clip.youtubeId}?${q}`;
}
