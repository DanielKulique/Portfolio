/** Choreography on a pre-carved board, not a recording of a game session. */
export function arena(root: HTMLElement) {
  const part = (name: string) =>
    root.querySelector<SVGElement>(`[data-${name}]`)!;
  const field = part('field');
  const floor = part('floor');
  const tiles = floor.getAttribute('d')!.match(/M[^M]+/g)!;
  const frontier = part('frontier');
  const ship = part('ship');
  const jet = part('jet');
  const pulse = part('pulse');
  const portal = part('portal');
  const aliens = root.querySelectorAll<SVGUseElement>('[data-alien]');
  const rocks = root.querySelectorAll<SVGUseElement>('[data-rock]');
  let revealed = 0;

  function update(node: SVGElement, name: string, value: string) {
    if (node.getAttribute(name) !== value) node.setAttribute(name, value);
  }

  function place(node: SVGElement, x: number, y: number, angle = 0, scale = 1) {
    update(
      node,
      'transform',
      scale === 0
        ? 'scale(0)'
        : `translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
    );
  }

  return (progress: number) => {
    const t = progress * 12;
    const ramp = (a: number, b: number) =>
      Math.min(1, Math.max(0, (t - a) / (b - a)));
    const ease = (a: number, b: number) =>
      (1 - Math.cos(Math.PI * ramp(a, b))) / 2;

    // The initial 3 × 3 room expands into a connected playfield.
    const count = 9 + Math.floor((tiles.length - 9) * ramp(0, 3.6));
    if (count !== revealed) {
      floor.setAttribute('d', tiles.slice(0, count).join(''));
      frontier.setAttribute(
        'd',
        count < tiles.length
          ? tiles.slice(Math.max(9, count - 5), count).join('')
          : '',
      );
      revealed = count;
    }
    update(field, 'opacity', String(1 - ease(11.4, 12)));

    // Each sprite travels within a free corridor of this seeded layout.
    const enter = ease(3.6, 4.1);
    const drift = ramp(4, 12);
    place(rocks[0]!, 154 + 37 * drift, 53 + 14 * drift, 215 * drift, enter);
    place(
      rocks[1]!,
      312 + 15 * drift,
      80 + 18 * drift,
      -185 * drift,
      0.85 * enter,
    );
    place(
      rocks[2]!,
      249 + 43 * drift,
      187 + 8 * drift,
      250 * drift,
      1.25 * enter,
    );
    place(
      aliens[0]!,
      220,
      49 + 31 * ramp(4, 5.1),
      0,
      enter * (1 - ease(5.1, 5.3)),
    );
    place(
      aliens[1]!,
      76 + 54 * ramp(4, 6.2),
      134,
      0,
      enter * (1 - ease(6.2, 6.4)),
    );
    place(
      aliens[2]!,
      371 - 64 * ramp(4, 7.8),
      122,
      0,
      enter * (1 - ease(7.8, 8)),
    );

    const turn = ease(5.1, 5.85);
    const returnToCenter = ease(6.25, 7.05);
    const x =
      240 -
      20 * ease(3.7, 4.65) -
      36 * turn +
      10 * returnToCenter +
      46 * ease(9.2, 11.3);
    const y = 122 + 12 * (turn - returnToCenter);
    const angle = -90 * (ease(3.4, 4.65) + turn) + 180 * returnToCenter;
    place(ship, x, y, angle, 1 - ease(10.55, 11.35));
    jet.setAttribute('transform', `scale(${0.9 + 0.1 * Math.sin(t * 22)} 1)`);

    if (t >= 4.65 && t < 5.1)
      place(pulse, 220, 102 - 22 * ramp(4.65, 5.1), -90);
    else if (t >= 5.85 && t < 6.2)
      place(pulse, 164 - 34 * ramp(5.85, 6.2), 134, -180);
    else if (t >= 7.05 && t < 7.8)
      place(pulse, 214 + 93 * ramp(7.05, 7.8), 122);
    else place(pulse, 0, 0, 0, 0);

    // The portal opens only after the last alien has left the board.
    update(portal, 'opacity', String(ease(8, 8.6)));
    place(portal, 240, 122, 180 * t, ease(8, 8.6) * (1 - ease(11.3, 11.9)));
  };
}
