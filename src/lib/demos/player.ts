import { canAnimate, reduced } from '../effects/motion';
import { arena } from './arena';
import { colony } from './colony';
import { courses, colors, education, reservations } from './diagrams';

const print = matchMedia('print');
const scenes = { courses, colors, colony, education, reservations, arena };

function createPlayer(root: HTMLElement) {
  const kind = root.dataset.demo as keyof typeof scenes;
  const controls = root.querySelector<HTMLElement>('.demo-tools')!;
  const motion = controls.querySelector<HTMLButtonElement>('.demo-motion')!;
  const restart = controls.querySelector<HTMLButtonElement>('.demo-restart')!;
  const gray = controls.querySelector<HTMLButtonElement>('.demo-gray');
  const info = controls.querySelector<HTMLElement>('.demo-info')!;
  const steps = controls.querySelectorAll<HTMLElement>('[data-step]');
  const ticks = controls.querySelectorAll('.demo-track i');
  let render: ((progress: number) => void) | undefined;
  let printing = false,
    visible = false,
    paused = false,
    current = -1,
    elapsed = 0;
  const duration = 12000;

  function paint() {
    render ??= scenes[kind](root);
    const progress = elapsed / duration;
    const phase = Math.floor(progress * steps.length);
    if (phase !== current) {
      current = phase;
      controls.querySelector<HTMLElement>('.demo-overview')!.hidden = true;
      steps.forEach((step, i) => {
        step.hidden = i !== phase;
      });
      ticks.forEach((tick, i) => tick.classList.toggle('lit', i <= phase));
    }
    render(progress);
  }
  function sync() {
    const mode = !canAnimate() ? 'next' : paused ? 'play' : 'pause';
    info.setAttribute('aria-live', mode === 'next' ? 'polite' : 'off');
    motion.dataset.mode = mode;
    motion.title = motion.dataset[mode]!;
    motion.setAttribute('aria-label', motion.title);
    const running =
      visible && !document.hidden && !print.matches && mode === 'pause';
    if (printing !== print.matches && render) {
      // Print a complete scene and restore the exact frame on return.
      printing = print.matches;
      render(printing ? (kind === 'arena' ? 0.36 : 0.945) : elapsed / duration);
    }
    root.dataset.running = String(running);
    // Leave the complete server-rendered diagram in place until playback starts.
    if (running && !render) paint();
    return running;
  }
  function seek(step: number) {
    elapsed = (duration * (step + 0.85)) / steps.length;
    paint();
  }
  return {
    init(update: () => void) {
      gray?.addEventListener('click', () => {
        gray.setAttribute(
          'aria-pressed',
          String(gray.getAttribute('aria-pressed') !== 'true'),
        );
      });
      restart.addEventListener('click', () => {
        paused = false;
        if (canAnimate()) {
          elapsed = 0;
          paint();
        } else seek(0);
        update();
      });
      motion.addEventListener('click', () => {
        if (!canAnimate()) seek((current + 1) % steps.length);
        else paused = !paused;
        update();
      });
    },
    sync,
    setVisible(on: boolean) {
      visible = on;
      if (on) {
        controls.hidden = false;
      }
    },
    advance(ms: number) {
      elapsed = (elapsed + ms) % duration;
      paint();
    },
  };
}

/** One bounded clock for all visible diagrams. Hidden time never advances a scene. */
export function mountDemos() {
  const players = new Map<Element, ReturnType<typeof createPlayer>>();
  const active = new Set<ReturnType<typeof createPlayer>>();
  let frame = 0,
    previous = 0;
  const interval = 1000 / 30;
  function tick(now: number) {
    const delta = now - previous;
    if (delta >= interval - 0.5) {
      previous = now;
      for (const player of active) player.advance(Math.min(100, delta));
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    active.clear();
    for (const player of players.values())
      if (player.sync()) active.add(player);
    if (active.size && !frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!active.size) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      players.get(entry.target)!.setVisible(entry.isIntersecting);
    sync();
  });
  for (const root of document.querySelectorAll<HTMLElement>('[data-demo]')) {
    const player = createPlayer(root);
    players.set(root, player);
    player.init(sync);
    observer.observe(root);
  }
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('motionchange', sync);
  reduced.addEventListener('change', sync);
  print.addEventListener('change', sync);
}
