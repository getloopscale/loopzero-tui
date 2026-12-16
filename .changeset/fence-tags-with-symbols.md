---
"loopzero-tui": patch
---

`MarkdownText` opens a code fence whose language tag has symbols, such as `c++` or `c#`. Before, the opening line rendered as text and the closing fence opened a new block that swallowed the rest of the message ([#8](https://github.com/getloopscale/loopzero-tui/issues/8)).
