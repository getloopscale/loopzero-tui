---
"loopzero-tui": patch
---

`ChatComposer` stops taking keys while an overlay from `OverlayProvider` is open, so scrolling and closing a `Pager` no longer type into the draft underneath ([#16](https://github.com/getloopscale/loopzero-tui/issues/16)).
