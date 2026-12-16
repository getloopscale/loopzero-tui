import { render } from "ink-testing-library";
import { useEffect } from "react";
import { describe, expect, it } from "vitest";
import { ChatComposer } from "../../src/chat/chat-composer.js";
import { InkInputProvider } from "../../src/chat/ink-input-provider.js";
import { Pager } from "../../src/layout/pager.js";
import { OverlayProvider, useOverlay } from "../../src/renderer/hooks/use-overlay.js";

const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 150));

describe("ChatComposer under an open overlay", () => {
  it("keeps the draft when the keys go to a Pager on top of it", async () => {
    let draft = "";
    let closed = false;
    function Chat() {
      const overlay = useOverlay();
      useEffect(() => {
        overlay.push(
          <Pager
            content={"row\n".repeat(40)}
            onClose={() => {
              closed = true;
              overlay.pop();
            }}
          />,
        );
        // biome-ignore lint/correctness/useExhaustiveDependencies: open the Pager once, on mount.
      }, []);
      return <ChatComposer onSubmit={() => {}} onChange={(t) => (draft = t)} />;
    }
    const app = render(
      <InkInputProvider>
        <OverlayProvider>
          <Chat />
        </OverlayProvider>
      </InkInputProvider>,
    );
    await settle();
    app.stdin.write("j");
    await settle();
    app.stdin.write("q");
    await settle();
    app.unmount();
    expect(closed).toBe(true);
    expect(draft).toBe("");
  });
});
