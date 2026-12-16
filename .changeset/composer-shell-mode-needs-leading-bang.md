---
"loopzero-tui": patch
---

`ChatComposer` runs `onShellCommand` only when the buffer starts with `!`, the same rule that shows shell mode. A buffer like ` !ls` now goes to `onSubmit` as `!ls`, where before it ran `ls` without ever showing the shell prompt ([#21](https://github.com/getloopscale/loopzero-tui/issues/21)).
