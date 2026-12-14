import { canAnimate } from './motion';

function decode(label: HTMLElement) {
  const original = label.textContent ?? '';
  const alphabet = '</>101%{}[]_';
  let index = 0;
  const id = setInterval(() => {
    index += 3;
    if (index >= original.length || !canAnimate()) {
      clearInterval(id);
      delete label.dataset.scramble;
      return;
    }
    label.dataset.scramble =
      original.slice(0, index) +
      original
        .slice(index)
        .replace(
          /\w/g,
          () => alphabet[Math.floor(Math.random() * alphabet.length)]!,
        );
  }, 48);
}

export function observeSections() {
  const links = document.querySelectorAll<HTMLAnchorElement>(
    '#navigation [data-section]',
  );
  const sections = document.querySelectorAll<HTMLElement>('main > section[id]');
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (!canAnimate()) continue;
      const title = target.querySelector<HTMLElement>('h2');
      title?.animate(
        [
          { opacity: 0.68, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: parseFloat(
            getComputedStyle(target).getPropertyValue('--enter'),
          ),
          easing: 'ease-out',
        },
      );
      const label = target.querySelector<HTMLElement>('.section-label span');
      if (label) decode(label);
    }
  });
  for (const section of sections) observer.observe(section);
  if (!document.querySelector('.hero')) return;
  function active() {
    let id = '';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= innerHeight * 0.35)
        id = section.id;
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
      id = 'contact';
    links.forEach((link) => {
      if (link.dataset.section === id)
        link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  active();
  window.addEventListener('scroll', active, { passive: true });
  window.addEventListener('resize', active);
}
