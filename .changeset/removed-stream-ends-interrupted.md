---
"loopzero-tui": patch
---

`useAgentStream` ends a live stream as interrupted when its source is removed, so the streaming indicator stops and the partial text keeps its notice. A `cancel()` with no live stream does nothing ([#5](https://github.com/getloopscale/loopzero-tui/issues/5)).
