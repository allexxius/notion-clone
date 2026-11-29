export function applyTheme(theme) {
  const preference = ['light', 'dark', 'system'].includes(theme) ? theme : 'system'
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.dataset.theme = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference
}
