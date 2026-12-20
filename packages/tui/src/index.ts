// Public entry point for loopzero-tui.
//
// src/ is organised by product domain, and each domain owns its public surface
// through a barrel. This file re-exports those barrels and does nothing else —
// the same shape src/renderer/index.ts has always had. Export policy (which
// symbols stay module-internal) lives in each domain's barrel, next to the code
// it governs, rather than as prose here.

// Rewritten by the package's `sync-version` script during `version-packages`, so it always matches
// package.json. Reading the manifest at runtime would embed it in the published bundle.
export const VERSION = "0.4.0";

export * from "./agent/index.js";
export * from "./branding/index.js";
export * from "./chat/index.js";
export * from "./diff/index.js";
export * from "./format/index.js";
export * from "./layout/index.js";
export * from "./markdown/index.js";
export * from "./metrics/index.js";
export * from "./prompts/index.js";
// Overlay hook ships from the renderer subsystem, not from a UI domain.
export { OverlayProvider, useOverlay } from "./renderer/hooks/use-overlay.js";
export * from "./shortcuts/index.js";
export * from "./status/index.js";
export * from "./theme/index.js";
export * from "./tools/index.js";
