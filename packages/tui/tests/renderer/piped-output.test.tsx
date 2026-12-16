import { Text } from "ink";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { createRenderer } from "../../src/renderer/index.js";
import type { Terminal } from "../../src/renderer/terminal.js";

function pipe(): Terminal & { written: string } {
  const term = {
    columns: 80,
    rows: 24,
    isTTY: false,
    written: "",
    write(data: string) {
      term.written += data;
    },
    hideCursor() {
      term.written += "\x1b[?25l";
    },
    showCursor() {
      term.written += "\x1b[?25h";
    },
  };
  return term;
}

describe("renderer writing to a pipe", () => {
  it("prints the last frame as plain text, with no cursor or repaint controls", async () => {
    const term = pipe();
    const renderer = createRenderer(term);
    renderer.render(createElement(Text, null, "Hello"));
    await new Promise((r) => setImmediate(r));
    renderer.unmount();
    expect(term.written).toBe("Hello\n");
  });
});
