import type { ImageMetadata } from 'astro';

// Every photo the site uses, by file name. Sources and licences: assets/CREDITS.md.
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/img/*.{jpg,jpeg,png}', { eager: true });

export const img: Record<string, ImageMetadata> = Object.fromEntries(
  Object.entries(files).map(([path, mod]) => [path.split('/').pop()!.replace(/\.(jpe?g|png)$/, ''), mod.default]),
);

export function image(name: string): ImageMetadata {
  const m = img[name];
  if (!m) throw new Error(`Unknown image "${name}". Add it to src/assets/img/.`);
  return m;
}
