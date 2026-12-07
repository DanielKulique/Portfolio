/* Apply the theme and mobile navigation layout before the body is rendered. */
document.documentElement.dataset.js = '';
try {
  const saved = localStorage.getItem('theme');
  document.documentElement.dataset.theme =
    saved === 'light' || saved === 'dark'
      ? saved
      : matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';
} catch {
  document.documentElement.dataset.theme = 'dark';
}
