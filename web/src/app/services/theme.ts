export type ThemeName = 'dark' | 'light'
const APP_FONT_FAMILY =
  "v-sans, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif, " +
  "'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol'"

/** Apply the shared family to native elements before either application mounts. */
export function applyAppFontFamily(): void {
  document.documentElement.style.setProperty('--app-font-family', APP_FONT_FAMILY)
}

export const themeOverrides = {
  common: {
    fontFamily: APP_FONT_FAMILY
  }
}
