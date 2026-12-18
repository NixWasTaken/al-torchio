export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const phone = () => matchMedia('(max-width: 860px)').matches;
export const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
/** smoothstep: soft start, soft landing */
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const EASE = 'cubic-bezier(.22, 1, .36, 1)';
export const EASE_DRIFT = 'cubic-bezier(.16, 1, .3, 1)';
export const EASE_LIGHT = 'cubic-bezier(.25, .46, .45, .94)';

/** Runs fn once now and then at most once per frame while scrolling or resizing. */
export function onScroll(fn: () => void) {
  let queued = false;
  const run = () => { queued = false; fn(); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  fn();
}

export const fontsReady = () => ((document as Document & { fonts?: FontFaceSet }).fonts?.ready ?? Promise.resolve()) as Promise<unknown>;
