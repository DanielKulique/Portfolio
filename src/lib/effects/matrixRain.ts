import { canAnimate, paused, reduced, toggleMotion } from './motion';

const rain = {
  symbols:
    'アイウエオカキクケコサシスセソツテトナニハミリロワン01234567890101101001<>+{}=/|:%',
  interval: 1000 / 26,
  maxDpr: 1.5,
  tile: 36,
};
// Back to front. The two nearer layers share the sharp glyphs.
const layers = [
  { pitch: 10, speed: 30, opacity: 0.42, soft: true, parallax: 1.5 },
  { pitch: 13, speed: 57, opacity: 0.68, soft: false, parallax: 4 },
  { pitch: 16, speed: 88, opacity: 0.87, soft: false, parallax: 7 },
];
interface Column {
  x: number;
  head: number;
  speed: number;
  pitch: number;
  parallax: number;
  row: number;
  trail: Uint8Array;
  alpha: Float32Array;
}

/** Draw cached glyphs instead of shaping every character on every frame. */
export function mountRain(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  const atlas = document.createElement('canvas');
  const pen = atlas.getContext('2d');
  if (!ctx || !pen) return;
  const { symbols, tile } = rain;
  const control =
    canvas.parentElement!.querySelector<HTMLButtonElement>('.motion-switch')!;
  const hero = canvas.closest<HTMLElement>('.hero');
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let columns: Column[] = [];
  let width = 0,
    height = 0,
    frame = 0,
    last = 0,
    visible = false;
  const glyph = () => Math.floor(Math.random() * symbols.length);
  function ink() {
    if (!pen) return;
    const style = getComputedStyle(canvas);
    atlas.width = tile * symbols.length;
    atlas.height = tile * 4;
    pen.font = 'bold 26px monospace';
    pen.textBaseline = 'middle';
    pen.textAlign = 'center';
    for (let row = 0; row < 2; row++) {
      pen.shadowBlur = row ? 5 : 0;
      pen.shadowColor = style.getPropertyValue('--accent');
      pen.fillStyle = style.getPropertyValue(
        row ? '--accent-hover' : '--accent-secondary',
      );
      for (let i = 0; i < symbols.length; i++)
        pen.fillText(symbols[i]!, (i + 0.5) * tile, (row + 0.5) * tile);
    }
    // Cache the soft copy once per theme, outside the animation loop.
    pen.shadowBlur = 0;
    pen.filter = 'blur(2.6px)';
    pen.drawImage(atlas, 0, tile * 2);
    draw(0);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const compact = innerWidth <= 700;
    const ratio = Math.min(devicePixelRatio, rain.maxDpr);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
    columns = [];
    // Distribute every depth across the scene, including narrow viewports.
    const stride = compact ? 15 : 11;
    for (let i = 0; i * stride < width; i++) {
      const layer = layers[i % layers.length]!;
      const pitch = layer.pitch + Math.random() * 2 - 1;
      const trail = Uint8Array.from(
        { length: 26 + Math.floor(Math.random() * 33) },
        glyph,
      );
      const opacity = layer.opacity * (0.85 + Math.random() * 0.3);
      const alpha = Float32Array.from(trail, (_, j) =>
        j === 0
          ? Math.min(1, opacity * 1.8)
          : opacity * (1 - j / trail.length) ** 1.35,
      );
      columns.push({
        x: i * stride + Math.random() * 4,
        head: Math.random() * (height + trail.length * pitch * 0.6),
        speed: (layer.speed + Math.random() * 22) * (compact ? 0.75 : 1),
        alpha,
        parallax: layer.parallax,
        row: layer.soft ? tile * 2 : 0,
        pitch,
        trail,
      });
    }
    columns.sort((a, b) => a.parallax - b.parallax);
    draw(0);
  }
  function draw(delta: number) {
    if (!ctx) return;
    const ease = 1 - Math.exp(-delta * 8);
    pointer.x += (pointer.targetX - pointer.x) * ease;
    pointer.y += (pointer.targetY - pointer.y) * ease;
    ctx.clearRect(0, 0, width, height);
    for (const column of columns) {
      const { trail, pitch, alpha, parallax, row } = column;
      const x = column.x + pointer.x * parallax;
      const offsetY = pointer.y * parallax;
      const previous = Math.floor(column.head / pitch);
      column.head += column.speed * delta;
      if (column.head > height + pitch * trail.length) column.head = 0;
      const step = Math.floor(column.head / pitch);
      if (step !== previous) trail[step % trail.length] = glyph();
      // Let the leading glyph light up progressively without sliding the trail.
      const progress = column.head / pitch - step;
      for (let j = 0; j < trail.length; j++) {
        const y = (step - j) * pitch + offsetY;
        if (y < -pitch || j > step) break;
        if (y >= height) continue;
        const index = trail[(step - j) % trail.length]!;
        ctx.globalAlpha = j === 0 ? alpha[0]! * progress : alpha[j]!;
        ctx.drawImage(
          atlas,
          index * tile,
          row + (j === 0 ? tile : 0),
          tile,
          tile,
          x,
          y,
          pitch,
          pitch,
        );
      }
    }
  }
  function tick(now: number) {
    if (document.hidden || !canAnimate()) {
      sync();
      return;
    }
    const elapsed = now - last;
    if (elapsed >= rain.interval) {
      draw(Math.min(elapsed - (elapsed % rain.interval), 100) / 1000);
      last = now - (elapsed % rain.interval);
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const running = visible && !document.hidden && canAnimate();
    canvas.dataset.running = String(running);
    control.title = control.dataset[paused() ? 'play' : 'pause']!;
    control.setAttribute('aria-label', control.title);
    if (running) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else {
      centerPointer();
      pointer.x = pointer.y = 0;
    }
  }
  function centerPointer() {
    pointer.targetX = pointer.targetY = 0;
  }
  const size = new ResizeObserver(resize);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    sync();
  });
  const theme = new MutationObserver(ink);
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const events = new AbortController();
  const { signal } = events;
  control.addEventListener('click', toggleMotion, { signal });
  hero?.addEventListener(
    'pointermove',
    (e) => {
      if (
        !visible ||
        !canAnimate() ||
        !fine.matches ||
        e.pointerType === 'touch'
      )
        return;
      const bounds = hero.getBoundingClientRect();
      pointer.targetX = ((e.clientX - bounds.left) / bounds.width - 0.5) * 2;
      pointer.targetY = (e.clientY - bounds.top) / bounds.height - 0.5;
    },
    { signal },
  );
  hero?.addEventListener('pointerleave', centerPointer, { signal });
  hero?.addEventListener('pointercancel', centerPointer, { signal });
  document.addEventListener('motionchange', sync, { signal });
  document.addEventListener('visibilitychange', sync, { signal });
  reduced.addEventListener('change', sync, { signal });
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  size.observe(canvas);
  view.observe(canvas);
  ink();
  sync();
  window.addEventListener('pageshow', sync, { signal });
  window.addEventListener(
    'pagehide',
    (event) => {
      cancelAnimationFrame(frame);
      if (event.persisted) return;
      size.disconnect();
      view.disconnect();
      theme.disconnect();
      events.abort();
      columns = [];
      atlas.width = 0;
    },
    { signal },
  );
}
