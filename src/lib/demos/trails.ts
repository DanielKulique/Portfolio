// A small synthetic version of the source project's weighted 5 × 5 lattice.
// The fixed seed makes the illustration reproducible in both languages.
export const cities = [
  [55, 47],
  [144, 22],
  [210, 43],
  [302, 20],
  [416, 39],
  [28, 94],
  [119, 74],
  [243, 79],
  [333, 56],
  [399, 88],
  [76, 132],
  [176, 107],
  [263, 138],
  [350, 109],
  [449, 119],
  [47, 171],
  [130, 153],
  [201, 167],
  [307, 178],
  [407, 166],
  [31, 212],
  [99, 220],
  [227, 215],
  [335, 221],
  [434, 208],
];
export const start = 20;
export const goal = 14;

export function forage() {
  let seed = 2228;
  const edges = cities.flatMap(([x, y], a) => {
    const adjacent = [];
    if (a % 5 < 4) adjacent.push(a + 1);
    if (a + 5 < cities.length) adjacent.push(a + 5);
    return adjacent.map((b) => {
      const [u, v] = cities[b];
      const cost = Math.round(Math.hypot(u - x, v - y) / 10);
      return { a, b, cost, scent: 0.1 };
    });
  });
  const neighbors = cities.map((_, i) =>
    edges
      .filter(({ a, b }) => a === i || b === i)
      .map((edge) => ({ edge, to: i === edge.a ? edge.b : edge.a })),
  );
  function walk() {
    let city = start;
    const route = [start];
    const path = [];
    let cost = 0;
    while (city !== goal) {
      const options = neighbors[city].filter(({ to }) => !route.includes(to));
      if (!options.length) break;
      const weights = options.map(({ edge }) => edge.scent / edge.cost);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      let draw = (seed / 2 ** 32) * weights.reduce((sum, w) => sum + w);
      const { to, edge } = options[weights.findIndex((w) => (draw -= w) <= 0)];
      city = to;
      cost += edge.cost;
      path.push(edge);
      route.push(to);
    }
    return { route, path, cost, complete: city === goal };
  }
  function round() {
    const ants = Array.from({ length: 20 }, walk).filter((ant) => ant.complete);
    for (const edge of edges) edge.scent *= 0.99;
    for (const ant of ants)
      for (const edge of ant.path) edge.scent += 10 / ant.cost;
    return ants.sort((a, b) => a.cost - b.cost);
  }
  // Bake two snapshots and a handful of representative walks. The browser
  // only interpolates between them, without running a solver per frame.
  const first = round();
  const initial = edges.map(({ scent }) => scent);
  const rounds = [first, ...Array.from({ length: 5 }, round)];
  const best = rounds.flat().reduce((a, b) => (a.cost <= b.cost ? a : b));
  const earlyPeak = Math.max(...initial);
  const peak = Math.max(...edges.map(({ scent }) => scent));
  const roads = edges.map(({ a, b, scent }, i) => ({
    d: `M${cities[a]}L${cities[b]}`,
    early: +(initial[i] / earlyPeak).toFixed(3),
    late: +(scent / peak).toFixed(3),
  }));
  // Spread the visible ants across distinct branches of the network.
  function sample(ants: typeof first) {
    const branches = new Map<string, number[]>();
    for (const { route } of ants) {
      const branch = route.slice(0, 5).join();
      if (!branches.has(branch)) branches.set(branch, route);
      if (branches.size === 5) break;
    }
    return [...branches.values()];
  }
  return {
    roads,
    routes: [sample(first), sample(rounds.at(-1)!), [best.route]],
    best: best.route,
  };
}

// Cache segment lengths and headings once so an agent moves at constant
// speed along the same polyline as the SVG stroke revealing the best route.
export function traveler(route: number[]) {
  let length = 0;
  const legs = route.slice(1).map((id, i) => {
    const [x, y] = cities[route[i]];
    const [u, v] = cities[id];
    const distance = Math.hypot(u - x, v - y);
    const angle = (Math.atan2(v - y, u - x) * 180) / Math.PI;
    length += distance;
    return { x, y, dx: u - x, dy: v - y, angle, distance, end: length };
  });
  return (progress: number) => {
    const at = length * progress;
    const leg = legs.find(({ end }) => at <= end)!;
    const t = 1 - (leg.end - at) / leg.distance;
    return `translate(${leg.x + leg.dx * t} ${leg.y + leg.dy * t}) rotate(${leg.angle})`;
  };
}
