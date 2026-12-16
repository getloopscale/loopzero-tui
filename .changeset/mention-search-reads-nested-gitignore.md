---
"loopzero-tui": patch
---

The default `@` mention search reads the `.gitignore` of every directory it walks, relative to that directory, as git does. Before, only the `.gitignore` of the working directory counted ([#14](https://github.com/getloopscale/loopzero-tui/issues/14)).
