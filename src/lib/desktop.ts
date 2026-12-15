import { canAnimate, reduced } from './effects/motion';
import { createTransition } from './effects/matrixTransition';
import { beep } from './bars';

function setupDrag(win: HTMLElement) {
  const bar = win.querySelector<HTMLElement>('.bar')!;
  let drag: { id: number; x: number; y: number; fixed: boolean } | undefined;
  function reset() {
    drag = undefined;
    win.style.left = win.style.top = '';
  }
  bar.addEventListener('pointerdown', (e) => {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      innerWidth <= 740 ||
      (e.target as Element).closest('button')
    )
      return;
    bar.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      fixed: getComputedStyle(win).position === 'fixed',
      x: e.clientX - win.offsetLeft,
      y: e.clientY - win.offsetTop,
    };
  });
  bar.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    const x = win.offsetWidth / 2,
      y = win.offsetHeight / 2;
    const stage = win.parentElement!;
    win.style.left =
      Math.max(x, Math.min(stage.clientWidth - x, e.clientX - drag.x)) + 'px';
    const top = drag.fixed ? Math.max(0, stage.getBoundingClientRect().top) : 0;
    const bottom = top + stage.clientHeight;
    win.style.top =
      Math.max(top + y, Math.min(bottom - y, e.clientY - drag.y)) + 'px';
  });
  bar.addEventListener('lostpointercapture', () => {
    drag = undefined;
  });
  window.addEventListener('resize', reset);
  return reset;
}

export function mountDesktop() {
  const stage = document.querySelector<HTMLElement>('.stage')!;
  const intro = stage.querySelector<HTMLElement>('.intro')!;
  const art = stage.querySelector<HTMLElement>('.art')!;
  const pic = art.querySelector<HTMLElement>('.pic')!;
  const win = stage.querySelector<HTMLElement>('.window')!;
  const content = win.querySelector<HTMLElement>('.content')!;
  const close = win.querySelector<HTMLButtonElement>('.bar button')!;
  const caption = win.querySelector('#caption')!;
  const panels = Array.from(
    content.querySelectorAll<HTMLElement>('[data-panel]'),
  );
  const nav = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.dk-header nav a'),
  );
  const menu = document.querySelector<HTMLDetailsElement>('.directory')!;
  const terminal = document.querySelector<HTMLDialogElement>('#terminal')!;
  const projects = Array.from(
    content.querySelectorAll<HTMLButtonElement>('.list button'),
  );
  const details = content.querySelectorAll<HTMLElement>('.detail');
  const transition = createTransition(stage);
  const resetPosition = setupDrag(win);
  let page = '',
    project = 0;

  function choose(index: number) {
    project = (index + projects.length) % projects.length;
    projects.forEach((button, i) => {
      button.ariaPressed = String(i === project);
      details[i]!.hidden = i !== project;
    });
    beep(680);
  }
  projects.forEach((button, i) =>
    button.addEventListener('click', () => choose(i)),
  );

  const sections = Array.from(
    document.querySelectorAll<HTMLElement>('main > section[id]'),
  );
  const locations = [
    ...nav,
    ...document.querySelectorAll<HTMLAnchorElement>(
      '.dk-status [data-section]',
    ),
  ];
  let highlighted: string | undefined;
  function highlight(id: string) {
    if (highlighted === id) return;
    highlighted = id;
    for (const link of locations) {
      if ((link.dataset.open ?? link.dataset.section) === id)
        link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function followScroll() {
    if (page) return;
    const atEnd =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
    const marker = atEnd ? innerHeight : innerHeight * 0.36;
    const visible = sections.findLast(
      (section) => section.getBoundingClientRect().top <= marker,
    );
    highlight(visible?.id ?? '');
  }
  window.addEventListener('scroll', followScroll, { passive: true });
  window.addEventListener('resize', followScroll);

  function renderPage(id: string) {
    page = id;
    highlight(id);
    win.hidden = !id;
    intro.inert = art.inert = !!id;
    resetPosition();
    beep(id ? 450 : 300);
    for (const panel of panels) {
      panel.hidden = panel.dataset.panel !== id;
      if (!panel.hidden) caption.textContent = panel.dataset.title!;
    }
    if (id === 'projects') choose(project);
    content.scrollTop = 0;
    (id ? close : nav[0]!).focus({ preventScroll: true });
  }
  function show(id: string) {
    menu.open = false;
    if (scrollY) window.scrollTo({ top: 0, behavior: 'instant' });
    if (page === id && location.hash === (id ? '#' + id : '')) return;
    history.replaceState(
      history.state,
      '',
      location.pathname + location.search + (id ? '#' + id : ''),
    );
    if (page !== id) transition.show(() => renderPage(id));
  }
  document.querySelectorAll<HTMLElement>('[data-open]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(link.dataset.open!);
    });
  });
  // Legacy fragments remain ordinary section links without JavaScript.
  function fromHash() {
    const id = location.hash.slice(1);
    if (panels.some((panel) => panel.dataset.panel === id)) {
      transition.finish();
      renderPage(id);
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (page) {
      transition.finish();
      renderPage('');
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    }
  }
  fromHash();
  followScroll();
  window.addEventListener('hashchange', fromHash);
  document.addEventListener('keydown', (e) => {
    if (
      terminal.open ||
      e.defaultPrevented ||
      e.isComposing ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    if (e.key === 'Escape') {
      if (page) show('');
      else transition.finish();
      return;
    }
    const keys = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'];
    if (
      menu.open ||
      !keys.includes(e.key) ||
      (!page &&
        scrollY > stage.offsetTop &&
        !nav.includes(document.activeElement as HTMLAnchorElement))
    )
      return;
    const active = document.activeElement as HTMLAnchorElement;
    const index = nav.indexOf(active);
    const step = keys.indexOf(e.key) < 2 ? -1 : 1;
    e.preventDefault();
    if (page === 'projects' && index < 0) {
      choose(project + step);
      projects[project]!.focus({ preventScroll: true });
      projects[project]!.scrollIntoView({
        block: 'nearest',
        behavior: 'instant',
      });
    } else {
      const current =
        index >= 0 ? index : nav.findIndex((a) => a.dataset.open === page);
      nav[(current + step + nav.length) % nav.length]!.focus();
      beep(390);
    }
  });
  document.addEventListener('pointermove', (e) => {
    if (
      !page &&
      e.pointerType === 'mouse' &&
      canAnimate() &&
      scrollY < stage.offsetHeight
    ) {
      pic.style.transform =
        'scale(1.04) translate(' +
        (e.clientX / innerWidth - 0.5) * 2 +
        '%,' +
        (e.clientY / innerHeight - 0.5) * 2 +
        '%)';
    }
  });
  function syncMotion() {
    if (!canAnimate()) {
      transition.finish();
      pic.style.transform = '';
    }
  }
  document.addEventListener('motionchange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  syncMotion();
}
