// Public barrel for the theme domain (ADR 0001 / ADR 0002).
// src/index.ts re-exports this file; anything NOT listed here is
// module-internal by construction rather than by comment.

export type {
  CodeTokens,
  GlyphToken,
  LoopZeroBuiltinThemeName,
  LoopZeroTheme,
  LoopZeroThemeOverride,
  LoopZeroThemeProp,
  RoleTokens,
  ThemeController,
  ThemePersistence,
  ToolStatusTokens,
} from "./theme.js";
export {
  createThemeController,
  defaultTheme,
  LoopZeroTUIProvider,
  resolveThemeFromEnv,
  themes,
  useLoopZeroTheme,
} from "./theme.js";
