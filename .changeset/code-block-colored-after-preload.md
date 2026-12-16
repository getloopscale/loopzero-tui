---
"loopzero-tui": patch
---

`CodeBlock` starts from the loaded highlighter after `preloadHighlighter()`, so a static render such as `renderToString` is colored in its only frame ([#18](https://github.com/getloopscale/loopzero-tui/issues/18)).
