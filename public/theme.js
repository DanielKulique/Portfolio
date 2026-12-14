/* Apply the theme and mobile navigation layout before the body is rendered. */
document.documentElement.dataset.js = '';
try {
  const saved = localStorage.getItem('theme');
  if (localStorage.getItem('motion') === 'paused')
    document.documentElement.dataset.motion = 'paused';
  document.documentElement.dataset.theme =
    saved === 'light' || saved === 'dark' ? saved : 'dark';
} catch {
  document.documentElement.dataset.theme = 'dark';
}
