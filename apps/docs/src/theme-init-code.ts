/** 平台与接入页「主题初始化与 theme-color 同步」标准范例；由 `scripts/generate-code.mjs` 在构建期生成语法高亮。 */
export const themeInitCode = {
  zh: `// index.html <head> 内联执行：避免首屏主题闪烁，并同步浏览器 theme-color
const THEME_BG = { light: '#F4F8F6', dark: '#181F20' } as const;

export function applyTheme(preference: 'system' | 'light' | 'dark') {
  const dark = preference === 'dark'
    || (preference === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const resolved = dark ? 'dark' : 'light';

  document.documentElement.dataset.rdTheme = resolved;
  document.documentElement.style.colorScheme = resolved;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_BG[resolved]);
  return resolved;
}`,
  en: `// Run inline in index.html <head> to prevent FOUC and keep browser theme-color in sync
const THEME_BG = { light: '#F4F8F6', dark: '#181F20' } as const;

export function applyTheme(preference: 'system' | 'light' | 'dark') {
  const dark = preference === 'dark'
    || (preference === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const resolved = dark ? 'dark' : 'light';

  document.documentElement.dataset.rdTheme = resolved;
  document.documentElement.style.colorScheme = resolved;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_BG[resolved]);
  return resolved;
}`,
} as const;
