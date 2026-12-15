import { paused, toggleMotion } from './effects/motion';

let soundEnabled = false;
let context: AudioContext | undefined;
export function beep(frequency = 500) {
  if (!soundEnabled || !window.AudioContext) return;
  context ??= new AudioContext();
  const oscillator = context.createOscillator(),
    gain = context.createGain();
  oscillator.type = 'square';
  oscillator.frequency.value = frequency;
  gain.gain.value = 0.026;
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.1);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.11);
}
function setupClock() {
  const time = document.querySelector('.clock time')!;
  const formatter = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    timeStyle: 'medium',
  });
  const tick = () => {
    time.textContent = formatter.format(new Date());
  };
  let timer: number;
  function sync() {
    clearInterval(timer);
    if (document.hidden) return;
    tick();
    timer = window.setInterval(tick, 1000);
  }
  sync();
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => clearInterval(timer));
  window.addEventListener('pageshow', sync);
}

function setupTools() {
  const audio = document.querySelector<HTMLButtonElement>('[data-sound]')!;
  const crt = document.querySelector<HTMLButtonElement>('[data-crt]')!;
  const motion = document.querySelector<HTMLButtonElement>(
    '[data-motion-toggle]',
  )!;
  function syncMotion() {
    motion.title = motion.dataset[paused() ? 'play' : 'pause']!;
    motion.setAttribute('aria-label', motion.title);
  }
  motion.addEventListener('click', toggleMotion);
  document.addEventListener('motionchange', syncMotion);
  syncMotion();

  // Keep the choices while navigating in this tab. New sessions start muted.
  function restore() {
    try {
      soundEnabled = sessionStorage.getItem('sound') === 'on';
      document.body.classList.toggle(
        'crt',
        sessionStorage.getItem('crt') !== 'off',
      );
    } catch {
      /* Preferences remain local if storage is disabled. */
    }
    crt.ariaPressed = String(document.body.classList.contains('crt'));
    audio.ariaPressed = String(soundEnabled);
  }
  function save(key: string, enabled: boolean) {
    try {
      sessionStorage.setItem(key, enabled ? 'on' : 'off');
    } catch {
      /* The controls still work in this document. */
    }
    beep();
  }
  restore();
  window.addEventListener('pageshow', restore);
  audio.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    audio.ariaPressed = String(soundEnabled);
    save('sound', soundEnabled);
  });
  crt.addEventListener('click', () => {
    const enabled = document.body.classList.toggle('crt');
    crt.ariaPressed = String(enabled);
    save('crt', enabled);
  });
}

export function mountBars() {
  setupTools();
  setupClock();
  const menu = document.querySelector<HTMLDetailsElement>('.directory')!;
  const terminal = document.querySelector<HTMLDialogElement>('#terminal')!;
  const onHome = !!document.querySelector('.stage');
  const header = document.querySelector<HTMLElement>('.dk-header nav')!;
  const pages = document.querySelector<HTMLElement>('#navigation')!;
  document.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (terminal.open) return;
    if (!menu.contains(target) || target.closest('a')) menu.open = false;
    if (
      target.closest(
        '.dk-status a, .dk-status summary, .dk-header a:not([data-open])',
      )
    )
      beep();
  });
  document.addEventListener('focusin', (event) => {
    if (!terminal.open && !menu.contains(event.target as Node))
      menu.open = false;
  });
  document.addEventListener(
    'keydown',
    (event) => {
      if (
        terminal.open ||
        event.defaultPrevented ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      if (menu.open) {
        if (event.key === 'Escape') {
          event.preventDefault();
          menu.open = false;
          menu.querySelector('summary')!.focus();
        }
        return;
      }
      // The desktop owns its own arrow keys. Never intercept editors or the lab grid.
      const active = document.activeElement;
      const row = pages.contains(active) ? pages : header;
      if (
        row === header &&
        (onHome || (!row.contains(active) && active !== document.body))
      )
        return;
      const step =
        event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
      if (!step) return;
      const items = Array.from(row.querySelectorAll('a'));
      const index = items.findIndex((a) => a === active);
      event.preventDefault();
      items[
        ((index < 0 && step < 0 ? 0 : index) + step + items.length) %
          items.length
      ]!.focus({ preventScroll: true });
      beep(390);
    },
    true,
  );
}
