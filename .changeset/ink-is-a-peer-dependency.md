---
"loopzero-tui": minor
---

`ink` is now a peer dependency (`^7.1.0`) instead of a dependency, so the app and loopzero-tui share one Ink. An app on another Ink major used to get a second copy, and the components lost the terminal size, focus and input the app's Ink provides. Install it next to the package: `npm i loopzero-tui react@19 ink@7` ([#24](https://github.com/getloopscale/loopzero-tui/issues/24)).
