import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { ChoiceRow } from "../../src/prompts/choice-row.js";
import { SelectList } from "../../src/prompts/select-list.js";
import { render } from "../../tests/renderer/itl-adapter.js";

// A fast typist, a terminal under load or a scripted PTY can deliver a key and Enter in one stdin
// chunk. The prompt must act on both, in order.

const choices = ["a", "b", "c"].map((value) => ({ value, label: value }));

async function sendOneChunk(element: Parameters<typeof render>[0], chunk: string): Promise<void> {
  const app = render(element);
  await app.flush();
  app.stdin.write(chunk);
  await app.flush();
  app.unmount();
}

describe("keys that arrive in one chunk", () => {
  it("commits the choice a digit jumped to when Enter shares its chunk", async () => {
    const committed: string[] = [];
    await sendOneChunk(
      createElement(ChoiceRow, { choices, onCommit: (v: string) => committed.push(v) }),
      "3\r",
    );
    expect(committed).toEqual(["c"]);
  });

  it("submits the row Down moved to when Enter shares its chunk", async () => {
    const submitted: string[][] = [];
    await sendOneChunk(
      createElement(SelectList, { items: choices, onSubmit: (v: string[]) => submitted.push(v) }),
      "\x1b[B\r",
    );
    expect(submitted).toEqual([["b"]]);
  });

  it("filters by every character of a typed run before Enter", async () => {
    const submitted: string[][] = [];
    const items = ["apple", "banana"].map((value) => ({ value, label: value }));
    await sendOneChunk(
      createElement(SelectList, { items, onSubmit: (v: string[]) => submitted.push(v) }),
      "ban\r",
    );
    expect(submitted).toEqual([["banana"]]);
  });
});
