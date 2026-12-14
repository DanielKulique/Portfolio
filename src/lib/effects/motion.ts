export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const paused = () =>
  document.documentElement.dataset.motion === 'paused';
export const canAnimate = () => !reduced.matches && !paused();
export function toggleMotion() {
  const motion = paused() ? 'running' : 'paused';
  document.documentElement.dataset.motion = motion;
  try {
    localStorage.setItem('motion', motion);
  } catch {
    /* Page-only preference. */
  }
  document.dispatchEvent(new Event('motionchange'));
}
