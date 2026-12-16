---
"loopzero-tui": patch
---

`ChoiceRow`, `SelectList` and `FreeTextInput`, and the decision prompts built on them, are inert with `autoFocus={false}`: no raw mode, no Tab stop and no keys. Before, Tab followed by Enter could still submit a decision from a gallery render ([#4](https://github.com/getloopscale/loopzero-tui/issues/4)).
