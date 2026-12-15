import { canAnimate } from './motion';

const chars = '01ABCDEF789{}<>+*#アイウエオカキクケコサシスセソタチツテト';
const duration = 1800;

/** Keep exactly one outgoing desktop. The actual, accessible stage changes immediately. */
export function createTransition(stage: HTMLElement) {
  let finishTransition: (() => void) | undefined;

  function show(renderPage: () => void) {
    finishTransition?.();
    if (
      !canAnimate() ||
      !CSS.supports('clip-path', 'polygon(0 0,100% 0,0 100%)')
    ) {
      renderPage();
      return;
    }
    const layer = document.createElement('canvas');
    const ctx = layer.getContext('2d');
    if (!ctx) {
      renderPage();
      return;
    }
    // Opening a window hides the long page. Measure from the final scroll
    // position so its automatic reset cannot misalign or cancel the wipe.
    if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' });
    const rect = stage.getBoundingClientRect();
    const old = stage.cloneNode(true) as HTMLElement;
    old.inert = true;
    old.setAttribute('aria-hidden', 'true');
    old.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    old.querySelector('.window')?.removeAttribute('aria-labelledby');
    old.classList.add('snapshot');
    old.style.top = rect.top + scrollY + 'px';
    old.style.height = rect.height + 'px';
    stage.after(old);
    old.querySelector('.content')!.scrollTop =
      stage.querySelector('.content')!.scrollTop;
    stage.style.pointerEvents = 'none';
    renderPage();
    layer.setAttribute('aria-hidden', 'true');
    layer.className = 'matrix-wipe';
    const w = (layer.width = document.documentElement.clientWidth),
      h = (layer.height = innerHeight);
    const size = Math.max(16, Math.ceil(Math.sqrt((w * h) / 6000)));
    const columns = Array.from({ length: Math.ceil(w / size) }, (_, x) => {
      const offset = 0.5 + 0.5 * Math.sin(x * 0.32 + Math.sin(x * 0.7));
      return {
        lag: offset * 0.085 + Math.random() * 0.12,
        span: 0.58 + Math.random() * 0.12,
        length: 7 + Math.random() * 9,
        seed: Math.floor(Math.random() * 8192),
      };
    });
    ctx.font = 'bold ' + (size - 2) + 'px monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    document.body.append(layer);
    let frame: number;
    const events = new AbortController();
    function finish() {
      cancelAnimationFrame(frame);
      events.abort();
      old.remove();
      layer.remove();
      stage.style.pointerEvents = '';
      finishTransition = undefined;
    }
    finishTransition = finish;
    for (const name of ['resize', 'pagehide']) {
      window.addEventListener(name, finish, {
        signal: events.signal,
        passive: true,
      });
    }
    window.addEventListener(
      'scroll',
      () => {
        if (window.scrollY !== 0) finish();
      },
      { signal: events.signal, passive: true },
    );
    document.addEventListener('visibilitychange', finish, {
      signal: events.signal,
    });
    const start = performance.now();
    const advance = (now: number) => {
      const t = Math.max(0, (now - start) / duration);
      if (t >= 1 || !canAnimate()) {
        finish();
        return;
      }
      ctx.clearRect(0, 0, w, h);
      const edge: string[] = [];
      const fade = Math.min(1, (1 - t) * 8);
      columns.forEach(({ lag, length, seed, span }, x) => {
        const left = x * size;
        const head = ((t - lag) / span) * (h + size * 2) - size;
        // The canvas uses viewport coordinates, the clip uses local coordinates.
        const y = Math.round(
          Math.max(0, Math.min(rect.height, head - rect.top)),
        );
        edge.push(left + 'px ' + y + 'px', left + size + 'px ' + y + 'px');
        if (head < -size || head > h + length * size) return;
        const glow = ctx.createLinearGradient(
          0,
          head - size * 5,
          0,
          head + size,
        );
        glow.addColorStop(0, '#00170900');
        glow.addColorStop(0.65, '#021709ba');
        glow.addColorStop(0.84, '#0a5929ee');
        glow.addColorStop(1, '#00170900');
        ctx.globalAlpha = fade;
        ctx.fillStyle = glow;
        ctx.fillRect(left, head - size * 5, size, size * 6);
        for (let j = 0; j < length; j++) {
          const cy = head - size * j;
          if (cy < -size || cy > h + size) continue;
          const key = seed + j * 137 + Math.floor(t * 18 + j * 0.2) * 17;
          ctx.globalAlpha =
            fade *
            (1 - j / length) ** 1.6 *
            (j < 2 ? 1 : 0.55 + (0.45 * (key % 11)) / 10);
          ctx.fillStyle = j === 0 ? '#f2fff0' : j < 4 ? '#9bff69' : '#36e675';
          ctx.fillText(chars[key % chars.length]!, left + size / 2, cy);
        }
      });
      old.style.clipPath = 'polygon(' + edge.join(',') + ',100% 100%,0 100%)';
      frame = requestAnimationFrame(advance);
    };
    advance(start);
  }
  return { show, finish: () => finishTransition?.() };
}
