---
"loopzero-tui": patch
---

`Image` shows its text fallback on Kitty for bytes that are not PNG. Kitty's `f=100` carries PNG only, and a GIF, JPEG or WebP sent under it showed nothing at all ([#10](https://github.com/getloopscale/loopzero-tui/issues/10)).
