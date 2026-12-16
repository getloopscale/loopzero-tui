import { renderToString } from "ink";
import { describe, expect, it } from "vitest";
import { CodeBlock, preloadHighlighter } from "../../src/markdown/code-block.js";

describe("CodeBlock after preloadHighlighter()", () => {
  it("colors the first frame of a static render", async () => {
    await preloadHighlighter();
    const out = renderToString(<CodeBlock code={'const x = "a";'} language="typescript" />);
    // A keyword and a string token each get a foreground color.
    expect(out.match(/\u001B\[3\dm/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
  });
});
