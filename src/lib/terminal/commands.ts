import { profile } from '../../data/profile';
import { home, type Locale } from '../../i18n';
import { matrix } from '../../i18n/matrix';
import { paused, reduced, toggleMotion } from '../effects/motion';

export function setup(dialog: HTMLDialogElement) {
  const locale = document.documentElement.lang as Locale;
  const t = matrix[locale];
  const base = home(locale);
  const output = dialog.querySelector<HTMLElement>('[role=log]')!;
  const form = dialog.querySelector('form')!;
  const input = form.querySelector('input')!;
  const history: string[] = [];
  let suggested = '';
  input.addEventListener('input', () => {
    suggested = '';
  });
  let index = 0;
  let draft = '';
  function print(value: string, echo = false) {
    const line = document.createElement('p');
    line.textContent = value;
    if (echo) line.className = 'echo';
    output.append(line);
    if (output.childElementCount > 120) output.firstElementChild?.remove();
    return line;
  }
  function go(path: string) {
    dialog.close();
    const target = document.getElementById(path.slice(1));
    if (path.startsWith('#') && target && location.pathname === base) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    location.assign(base + path);
  }
  function link(kind: 'github' | 'linkedin') {
    const contact = profile.links.find(
      (item) => item.authorized && item.kind === kind,
    );
    if (!contact) return;
    const a = document.createElement('a');
    a.href = contact.href;
    a.textContent = contact.label + ' ↗';
    print('').append(a);
    a.focus();
  }
  const groups = [
    [
      t.navigation,
      'whoami  about  ls  projects  research  skills  lab  contact',
    ],
    [t.links, 'github  linkedin'],
    [t.mode, 'theme  matrix'],
    [t.session, 'help  neofetch  history  clear  exit'],
  ];
  const commands = new Map<string, () => void>([
    [
      'help',
      () =>
        print(groups.map(([label, list]) => label + '\n' + list).join('\n\n')),
    ],
    ['whoami', () => print(profile.name + ' · ' + t.specialty + '\n' + t.bio)],
    ['about', () => go('#about')],
    [
      'ls',
      () => print('about/  projects/  research/  skills/  lab/  contact/'),
    ],
    ['projects', () => go('#projects')],
    ['research', () => go('#research')],
    ['skills', () => go('#stack')],
    ['lab', () => go('lab/')],
    ['contact', () => go('#contact')],
    ['github', () => link('github')],
    ['linkedin', () => link('linkedin')],
    ['clear', () => output.replaceChildren()],
    [
      'history',
      () => print(history.map((item, i) => `${i + 1}  ${item}`).join('\n')),
    ],
    [
      'theme',
      () => {
        document.querySelector<HTMLButtonElement>('.theme-toggle')!.click();
        print(
          t.theme[
            document.documentElement.dataset.theme === 'light'
              ? 'light'
              : 'dark'
          ],
        );
      },
    ],
    [
      'matrix',
      () => {
        if (reduced.matches) {
          print(t.reduced);
          return;
        }
        toggleMotion();
        print(paused() ? t.pause + ' ✓' : t.play + ' ✓');
      },
    ],
    [
      'neofetch',
      () =>
        print(
          `>_ ${profile.name}\n${profile.education}\nCampus ${profile.campus}\n\nAstro · TypeScript · Vue · Tailwind CSS\n${locale} · ${location.pathname}`,
        ),
    ],
    ['exit', () => dialog.close()],
  ]);
  dialog
    .querySelector('[data-close]')!
    .addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    input.value = '';
    index = history.length;
    draft = '';
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value) return;
    input.value = '';
    input.focus();
    history.push(value);
    if (history.length > 60) history.shift();
    index = history.length;
    draft = '';
    print('$ ' + value, true);
    const command = commands.get(value.toLowerCase());
    if (command) command();
    else print(t.unknown);
    output.scrollTop = output.scrollHeight;
  });
  input.addEventListener('keydown', (event) => {
    if (
      event.isComposing ||
      event.shiftKey ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (index === history.length) draft = input.value;
      index = Math.max(
        0,
        Math.min(history.length, index + (event.key === 'ArrowUp' ? -1 : 1)),
      );
      input.value = history[index] ?? draft;
      input.setSelectionRange(input.value.length, input.value.length);
    }
    if (event.key === 'Tab' && input.value.trim()) {
      const prefix = input.value.toLowerCase().trim();
      const matches = [...commands.keys()].filter((key) =>
        key.startsWith(prefix),
      );
      if (!matches.length || commands.has(prefix) || suggested === prefix)
        return;
      event.preventDefault();
      if (matches.length === 1) input.value = matches[0]!;
      else {
        suggested = prefix;
        print(t.suggestions + ' → ' + matches.join('  '));
        output.scrollTop = output.scrollHeight;
      }
    }
  });
}
