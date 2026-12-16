---
"loopzero-tui": patch
---

`InkInputProvider` gives the components under it the terminal size Ink knows, updated on resize, so a `Pager` uses the real rows and columns instead of 24 by 80 ([#17](https://github.com/getloopscale/loopzero-tui/issues/17)).
