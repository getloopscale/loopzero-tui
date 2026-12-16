---
"loopzero-tui": patch
---

`ChatComposer` inserts a newline for Ctrl+J sent through the Kitty keyboard protocol, which arrives as `j` with ctrl instead of a linefeed ([#11](https://github.com/getloopscale/loopzero-tui/issues/11)).
