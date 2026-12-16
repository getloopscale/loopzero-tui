---
"loopzero-tui": patch
---

`ChoiceRow` and `SelectList`, and the prompts built on them, act on every key of a stdin chunk in order. A digit or Down followed by Enter in one chunk now commits the choice it moved to; before, `ChoiceRow` dropped `3` plus Enter and `SelectList` submitted the row it had left ([#7](https://github.com/getloopscale/loopzero-tui/issues/7)).
