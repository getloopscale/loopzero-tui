---
"loopzero-tui": patch
---

`MarkdownText` renders a bold span that holds an underscore, such as `**user_id**`, once. Before, the parser matched the same span again without end until the process ran out of memory ([#12](https://github.com/getloopscale/loopzero-tui/issues/12)).
