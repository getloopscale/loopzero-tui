---
"loopzero-tui": minor
---

The renderer writes plain text when stdout is not a terminal: the last frame on unmount and static lines as they come, with no cursor or repaint controls. `Terminal` gains an optional `isTTY`, and `ProcessTerminal` reads it from `process.stdout` ([#20](https://github.com/getloopscale/loopzero-tui/issues/20)).
