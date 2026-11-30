<p align="center">
  <img src="./assets/banner.svg" alt="LoopZero TUI: AI-agent components for the terminal" width="100%">
</p>

# loopzero-tui

Terminal components for agent CLIs: streaming chat, tool-call cards, diffs, an agent timeline, token and cost metrics, and a welcome banner. It is built on [Ink](https://github.com/vadimdemedes/ink), which is React for the terminal. It is the terminal interface layer of [LoopZero](https://github.com/getloopscale/loopzero), and [LoopCode](https://github.com/getloopscale/loopzero/tree/main/apps/loopcode) is built with it.

## Install

```sh
npm i loopzero-tui react@19
```

Node 22.12 or newer and React 19.2 or newer are required. The package is ESM-only, so set `"type": "module"`. Ink ships as a dependency; do not install it separately.

## A streamed agent turn

```tsx
import { render } from "ink";
import {
  LoopZeroTUIProvider,
  WelcomeBanner,
  AgentTimeline,
  AgentStreaming,
  useAgentStream,
} from "loopzero-tui";
import type { AgentStreamEvent } from "loopzero-tui";

async function* demoTurn(): AsyncGenerator<AgentStreamEvent> {
  yield { type: "thinking", text: "inspecting the failing test" };
  yield { type: "tool_call", call_id: "t1", name: "vitest", status: "running" };
  yield {
    type: "tool_call",
    call_id: "t1",
    name: "vitest",
    status: "completed",
    result: { stdout: "435 passed", stderr: "", exitCode: 0 },
  };
  yield { type: "text-delta", text: "All green now." };
}

function App() {
  const { events, streaming } = useAgentStream(demoTurn);
  return (
    <LoopZeroTUIProvider>
      <WelcomeBanner name="My Agent" version="1.0.0" hints={["/help"]} />
      <AgentTimeline events={events} />
      {streaming.active ? <AgentStreaming thought={streaming.thought} /> : null}
    </LoopZeroTUIProvider>
  );
}

render(<App />);
```

Swap `demoTurn` for your real stream. `useAgentStream` takes any `AsyncIterable<AgentStreamEvent>`, or a function that returns one.

## Documentation

The package README covers themes, every component and the examples. Read it at [`packages/tui/README.md`](./packages/tui/README.md). It is also the page npm shows.

## Repository layout

```
packages/tui/     the published package: src, tests, examples, benchmarks
assets/           brand artwork
wiki/             benchmarks and the decisions behind the components
CHANGELOG.md      the single changelog, and the source of the next version
```

The workspace has the same shape as `loopzero-sdk`, so the tree, the `biome.json` and the `.ls-lint.yml` rules are the same in both repositories.

## Develop

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm gates    # format check, naming, lint, typecheck, depcruise, build and test
```

`pnpm gates` is what CI runs. The contribution rules, the branch model and the test conventions are in [CONTRIBUTING.md](./CONTRIBUTING.md). Security reports go through [SECURITY.md](./SECURITY.md).

## License

Apache-2.0
