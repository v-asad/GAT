export type Theme = 'light' | 'dark' | 'system'

/** Applies a theme by setting data-theme on <html>; "system" removes it so prefers-color-scheme decides. */
export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement): void {
  if (theme === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', theme)
}
