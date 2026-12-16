---
"loopzero-tui": patch
---

`InkInputProvider` provides no input source when stdin is not a TTY, so piped input cannot answer a prompt such as `ApprovalPrompt` ([#9](https://github.com/getloopscale/loopzero-tui/issues/9)).
