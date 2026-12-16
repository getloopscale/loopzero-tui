import { useStdout as useInkStdout, useStdin } from "ink";
import { type ReactNode, useEffect, useMemo, useState } from "react";

import { FocusProvider } from "../renderer/hooks/use-focus.js";
import { StdoutContext, type StdoutContextValue } from "../renderer/hooks/use-stdout.js";
import {
  createInputSource,
  type InputSource,
  type InputStream,
} from "../renderer/input/input-source.js";
import { InputContext } from "../renderer/input/use-input.js";

// #41 bridge: the interactive components (ChoiceRow / SelectList / Pager /
// FreeTextInput and the decision prompts that compose them) consume the custom
// V4 renderer's input+focus hooks, whose `InputContext` is not mounted under
// pure Ink's `render` — so under Ink they rendered but silently ignored every
// key. `<InkInputProvider>` wires an `InputSource` to Ink's stdin and provides
// the `InputContext` + `FocusProvider` those components need. Mount it ONCE,
// high in the tree, when you render this library's interactive surfaces under
// Ink. Non-interactive apps (or `ChatComposer`, which uses Ink's own hooks) do
// not need it.

export interface InkInputProviderProps {
  children: ReactNode;
}

export function InkInputProvider({ children }: InkInputProviderProps) {
  const { stdin, setRawMode, isRawModeSupported } = useStdin();

  const source = useMemo<InputSource | null>(() => {
    // Off a TTY (piped stdin) there is no person at a keyboard: provide no source at all, so a
    // piped carriage return cannot answer a prompt.
    if (!stdin || !isRawModeSupported) return null;
    const stream: InputStream = {
      isTTY: stdin.isTTY,
      // Delegate raw mode to Ink's ref-counted `setRawMode` so the two input
      // systems share ONE terminal-mode owner and never fight over it.
      setRawMode: (enabled: boolean) => setRawMode(enabled),
      on: (event, listener) => {
        stdin.on(event, listener);
      },
      off: (event, listener) => {
        stdin.off(event, listener);
      },
      resume: () => {
        stdin.resume();
      },
      pause: () => {
        stdin.pause();
      },
    };
    return createInputSource(stream);
  }, [stdin, setRawMode, isRawModeSupported]);

  useEffect(() => {
    if (!source) return;
    source.start();
    return () => source.stop();
  }, [source]);

  // The terminal size, for the components that lay out by it (Pager, Table). Writes stay a no-op,
  // as before: raw escapes written past Ink would land in the middle of its frame.
  const { stdout: inkStdout } = useInkStdout();
  const [size, setSize] = useState(() => ({
    columns: inkStdout.columns ?? 80,
    rows: inkStdout.rows ?? 24,
  }));
  useEffect(() => {
    const onResize = (): void =>
      setSize({ columns: inkStdout.columns ?? 80, rows: inkStdout.rows ?? 24 });
    inkStdout.on("resize", onResize);
    return () => {
      inkStdout.off("resize", onResize);
    };
  }, [inkStdout]);
  const stdoutValue = useMemo<StdoutContextValue>(
    () => ({
      stdout: { ...size, isTTY: inkStdout.isTTY === true, write: () => {} },
      write: () => {},
    }),
    [size, inkStdout],
  );

  return (
    <StdoutContext.Provider value={stdoutValue}>
      <InputContext.Provider value={source}>
        <FocusProvider>{children}</FocusProvider>
      </InputContext.Provider>
    </StdoutContext.Provider>
  );
}
