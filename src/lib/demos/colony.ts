import { traveler } from './trails';

export function colony(root: HTMLElement) {
  const svg = root.querySelector<SVGSVGElement>('[data-routes]')!;
  const routes: number[][][] = JSON.parse(svg.dataset.routes!);
  const rounds = routes.map((round) => round.map(traveler));
  const best = svg.querySelector<SVGGElement>('[data-route-best]')!;
  const ants = svg.querySelectorAll<SVGUseElement>('[data-ant]');
  const roads = Array.from(
    svg.querySelectorAll<SVGPathElement>('[data-scent]'),
    (node) => {
      const [early, late] = node.dataset.scent!.split(' ').map(Number);
      return { node, early, late };
    },
  );
  let previous = -1;
  return (progress: number) => {
    const t = progress * 3;
    const phase = Math.min(2, Math.floor(t));
    const ramp = (n: number) => Math.min(1, Math.max(0, n));
    const fade = 1 - ramp((t - 2.85) / 0.15);
    const deposit = ramp((t - 0.95) / 0.25) + ramp((t - 1.5) / 0.45);
    const level = deposit * fade;
    if (previous !== level) {
      for (const { node, early, late } of roads) {
        const value =
          level < 1 ? early * level : early + (late - early) * (level - 1);
        node.setAttribute('stroke-width', String(1.1 + value * 2.2));
        node.setAttribute('opacity', String(0.41 + value * 0.27));
      }
      previous = level;
    }
    best.setAttribute('stroke-dashoffset', String(1 - ramp((t - 2) / 0.65)));
    best.setAttribute('opacity', String(fade));
    ants.forEach((node, i) => {
      const position = phase === 2 ? rounds[2][0] : rounds[phase][i];
      const fraction =
        phase === 2
          ? (t - 2 - i * 0.09) / 0.65
          : (t - phase - i * 0.035) / 0.86;
      if (fraction <= 0 || fraction >= 1) {
        node.setAttribute('opacity', '0');
        return;
      }
      node.setAttribute('transform', position(fraction));
      node.setAttribute('opacity', String(fade));
    });
  };
}
