<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { home, type Locale } from '../../i18n';
import { homeCopy } from '../../i18n/home';
import { findPath, type Cell } from '../../lib/algorithms/astar';

const { locale } = defineProps<{ locale: Locale }>();
const t = homeCopy[locale].demo;
const map = [
  '....#......#...',
  '....#......#...',
  '....#......#...',
  '....#...#..#...',
  '........#......',
  '..#.....#......',
  '....#...#....#.',
  '....#...#......',
];
const start = { x: 1, y: 2 };
const goal = { x: 13, y: 5 };
const grid = map.map((row) => [...row].map((cell) => cell === '#'));
const result = findPath(grid, start, goal);
const unit = 28;
const width = map[0]!.length * unit;
const height = map.length * unit;
const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const key = ({ x, y }: Cell) => y * map[0]!.length + x;
const center = (axis: number) => axis * unit + unit / 2;
const showing = ref(result.visited.length + result.path.length);
const ready = ref(false);
const running = ref(false);
const status = ref('');
const visited = computed(() =>
  result.visited
    .slice(0, showing.value)
    .filter((cell) => !same(cell, start) && !same(cell, goal)),
);
const trail = computed(() =>
  result.path
    .slice(0, Math.max(0, showing.value - result.visited.length))
    .map(({ x, y }) => `${center(x)},${center(y)}`)
    .join(' '),
);

let motion: ReturnType<typeof window.matchMedia> | undefined;
let frame = 0;
function finish() {
  window.cancelAnimationFrame(frame);
  showing.value = result.visited.length + result.path.length;
  running.value = false;
  status.value = `${t.complete} ${t.cost}: ${result.cost}.`;
}
function reduceMotion() {
  if (motion?.matches && running.value) finish();
}
function replay() {
  if (running.value) return;
  if (motion?.matches) {
    finish();
    return;
  }
  const started = performance.now();
  const explorationCount = result.visited.length;
  const pathLength = result.path.length;
  showing.value = 0;
  running.value = true;
  status.value = t.running;
  function animate(now: number) {
    const elapsed = now - started;
    if (elapsed >= 1150) {
      finish();
      return;
    }
    showing.value =
      elapsed < 760
        ? Math.floor((elapsed / 760) * explorationCount)
        : explorationCount + Math.floor(((elapsed - 760) / 390) * pathLength);
    frame = window.requestAnimationFrame(animate);
  }
  frame = window.requestAnimationFrame(animate);
}

onMounted(() => {
  motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  motion.addEventListener('change', reduceMotion);
  ready.value = true;
});
onBeforeUnmount(() => {
  window.cancelAnimationFrame(frame);
  motion?.removeEventListener('change', reduceMotion);
});
</script>

<template>
  <section
    class="astar-preview"
    aria-labelledby="astar-preview-title"
    :data-state="running ? 'running' : 'complete'"
  >
    <header class="astar-heading">
      <div>
        <h2 id="astar-preview-title">{{ t.title }}</h2>
        <p>{{ t.description }}</p>
      </div>
      <p class="astar-cost">
        <strong>{{ result.cost }}</strong> {{ t.cost }}
      </p>
    </header>
    <figure class="astar-figure">
      <svg
        class="astar-board"
        :viewBox="`0 0 ${width} ${height}`"
        role="img"
        :aria-label="t.board"
      >
        <defs>
          <pattern
            id="astar-cell"
            :width="unit"
            :height="unit"
            patternUnits="userSpaceOnUse"
          >
            <path class="astar-lines" :d="`M${unit},0 H0 V${unit}`" />
          </pattern>
        </defs>
        <rect :width="width" :height="height" fill="url(#astar-cell)" />
        <g v-for="(row, y) in grid" :key="y">
          <template v-for="(wall, x) in row" :key="x">
            <rect
              v-if="wall"
              class="astar-wall"
              :x="x * unit + 3"
              :y="y * unit + 3"
              width="22"
              height="22"
              rx="3"
            />
          </template>
        </g>
        <rect
          v-for="cell in visited"
          :key="key(cell)"
          class="astar-visited"
          :x="cell.x * unit + 3"
          :y="cell.y * unit + 3"
          width="22"
          height="22"
          rx="3"
        />
        <polyline v-if="trail" class="astar-route" :points="trail" />
        <circle
          class="astar-point"
          :cx="center(start.x)"
          :cy="center(start.y)"
          r="7"
        />
        <rect
          class="astar-destination"
          :x="center(goal.x) - 6"
          :y="center(goal.y) - 6"
          width="12"
          height="12"
          rx="2"
        />
      </svg>
      <figcaption>
        <ul class="astar-legend">
          <li>
            <span class="key-start" aria-hidden="true"></span>{{ t.start }}
          </li>
          <li><span class="key-goal" aria-hidden="true"></span>{{ t.goal }}</li>
          <li><span class="key-wall" aria-hidden="true"></span>{{ t.wall }}</li>
          <li>
            <span class="key-visited" aria-hidden="true"></span>{{ t.explored }}
          </li>
          <li><span class="key-path" aria-hidden="true"></span>{{ t.path }}</li>
        </ul>
      </figcaption>
    </figure>
    <footer class="astar-actions">
      <button
        type="button"
        class="button secondary astar-replay"
        :disabled="!ready"
        :aria-disabled="running"
        @click="replay"
      >
        <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
          <path
            d="M14 7a6 6 0 1 0-2 5.5M14 2v5H9"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
          />
        </svg>
        {{ t.replay }}
      </button>
      <a class="text-link" :href="`${home(locale)}lab/`"
        >{{ t.lab }} <span aria-hidden="true">↗</span></a
      >
    </footer>
    <p class="sr-only" role="status">{{ status }}</p>
  </section>
</template>
