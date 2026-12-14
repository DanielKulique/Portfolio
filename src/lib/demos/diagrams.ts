// Each renderer receives a normalized time, so replay and manual steps are deterministic.
const ramp = (time: number) => Math.max(0, Math.min(1, time));
const ease = (time: number) => (1 - Math.cos(Math.PI * ramp(time))) / 2;
function set(node: Element, attribute: string, value: number) {
  const next = value.toFixed(3);
  if (node.getAttribute(attribute) !== next) node.setAttribute(attribute, next);
}

export function courses(root: HTMLElement) {
  const wires = root.querySelectorAll('[data-wire]');
  const lights = root.querySelectorAll('[data-halo]');
  // Packets travel from student to API. The branches represent calls by the API.
  const paths = [
    [0, 1, 2],
    [1, 2],
    [1, 3, 2],
    [2, 4],
  ];
  return (progress: number) => {
    const time = progress * 4;
    const path = paths[Math.floor(time)]!;
    const t = (time % 1) * path.length;
    wires.forEach((node, i) => {
      const part = t - path.indexOf(i);
      const on = part >= 0 && part < 1;
      set(node, 'opacity', on ? 1 : 0);
      if (on) set(node, 'stroke-dashoffset', -part * 0.91);
    });
    lights.forEach((node, i) => {
      const step = path.indexOf(i - 1);
      const active =
        i === 2 || (i === 0 && time < 1) || (step >= 0 && t >= step);
      set(node, 'opacity', active ? 1 : 0.14);
    });
  };
}

export function colors(root: HTMLElement) {
  const picks = root.querySelectorAll('[data-pick]');
  const lines = root.querySelectorAll('[data-match]');
  const checks = root.querySelectorAll('[data-solved]');
  return (progress: number) => {
    const t = progress * 4;
    const fade = 1 - ease((t - 3.88) * 9);
    // Trace the three matching options before connecting them to their targets.
    const preview = t < 1 ? 0.72 * Math.sin(Math.PI * t) : 0;
    // The grey decoy stays marked with an X. The three targets fill in order.
    [0, 2, 3].forEach((source, i) => {
      const local = t - 1 - i;
      set(picks[source]!, 'opacity', preview + ease(local * 4) * fade);
      set(lines[i]!, 'stroke-dashoffset', 1 - ease((local - 0.12) * 2) * fade);
      set(checks[i]!, 'opacity', ease((local - 0.5) * 4) * fade);
    });
  };
}

export function education(root: HTMLElement) {
  const links = root.querySelectorAll('[data-relation]');
  const boxes = root.querySelectorAll('[data-entity]');
  return (progress: number) => {
    const t = progress * 4;
    const current = Math.floor(t);
    const local = ease((t % 1) * 1.35);
    links.forEach((node, i) => {
      set(node, 'opacity', i === current ? 1 : 0);
      if (i === current) set(node, 'stroke-dashoffset', -local * 0.87);
    });
    boxes.forEach((node, i) => {
      const highlighted = i === current || i === (current + 1) % 4;
      set(node, 'opacity', highlighted ? 0.95 : 0.1);
    });
  };
}

export function reservations(root: HTMLElement) {
  const messages = Array.from(
    root.querySelectorAll('[data-message]'),
    (node) => {
      const dot = node.querySelector<SVGCircleElement>('[data-request]')!;
      return {
        node,
        dot,
        start: Number(dot.getAttribute('cx')),
        end: Number(dot.dataset.to),
      };
    },
  );
  const wait = root.querySelector('[data-wait]')!;
  const starts = [0, 0, 1, 1.45, 2, 3];
  return (progress: number) => {
    const t = progress * 4;
    set(wait, 'opacity', ease((t - 0.64) * 4) * (1 - ease((t - 2.65) * 4)));
    messages.forEach(({ node, dot, start, end }, i) => {
      const local = t - starts[i]!;
      const u = ease(local * (i === 2 || i === 3 ? 2.5 : 1.6));
      const active = ease(local * 5) * (1 - ease((t - 3.85) * 7));
      set(node, 'opacity', active);
      set(dot, 'opacity', Math.sin(Math.PI * u));
      set(dot, 'cx', start + (end - start) * u);
    });
  };
}
