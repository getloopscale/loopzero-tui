import { render } from "ink-testing-library";
import { useEffect, useRef } from "react";
import { describe, expect, it } from "vitest";
import { ChatComposer } from "../../src/chat/chat-composer.js";
import { InkInputProvider } from "../../src/chat/ink-input-provider.js";
import { Pager } from "../../src/layout/pager.js";
import { OverlayProvider, useOverlay } from "../../src/renderer/hooks/use-overlay.js";
import { waitFor } from "../fixtures/wait-for.js";

const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 150));

describe("ChatComposer under an open overlay", () => {
  it("keeps the draft when the keys go to a Pager on top of it", async () => {
    let draft = "";
    let closed = false;
    function Chat() {
      const { push, pop } = useOverlay();
      const opened = useRef(false);
      useEffect(() => {
        if (opened.current) return;
        opened.current = true;
        push(
          <Pager
            content={"row\n".repeat(40)}
            onClose={() => {
              closed = true;
              pop();
            }}
          />,
        );
      }, [push, pop]);
      return <ChatComposer onSubmit={() => {}} onChange={(t) => (draft = t)} />;
    }
    const app = render(
      <InkInputProvider>
        <OverlayProvider>
          <Chat />
        </OverlayProvider>
      </InkInputProvider>,
    );
    const frame = () => app.lastFrame() ?? "";
    await waitFor(() => frame().includes("line 1–"), { describe: "the Pager to open" });
    await settle();
    app.stdin.write("j");
    await waitFor(() => frame().includes("line 2–"), { describe: "the Pager to scroll on j" });
    app.stdin.write("q");
    await waitFor(() => closed, { describe: "the Pager to close on q" });
    await settle();
    app.unmount();
    expect(closed).toBe(true);
    expect(draft).toBe("");
  });
});
