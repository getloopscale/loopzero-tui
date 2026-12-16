import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { FreeTextInput } from "../../src/chat/free-text-input.js";
import { ChoiceRow } from "../../src/prompts/choice-row.js";
import { SelectList } from "../../src/prompts/select-list.js";
import { render } from "../../tests/renderer/itl-adapter.js";

// `autoFocus={false}` is the gallery setting: the prompt renders, but no key reaches it, Tab
// included.
const items = ["a", "b"].map((value) => ({ value, label: value }));

describe("a prompt rendered with autoFocus={false}", () => {
  it.each([
    [
      "ChoiceRow",
      (log: unknown[]) =>
        createElement(ChoiceRow, {
          choices: items,
          onCommit: (v: string) => log.push(v),
          autoFocus: false,
        }),
    ],
    [
      "SelectList",
      (log: unknown[]) =>
        createElement(SelectList, {
          items,
          onSubmit: (v: string[]) => log.push(v),
          autoFocus: false,
        }),
    ],
    [
      "FreeTextInput",
      (log: unknown[]) =>
        createElement(FreeTextInput, {
          label: "Note",
          onSubmit: (v: string) => log.push(v),
          autoFocus: false,
        }),
    ],
  ])("%s ignores Tab then Enter", async (_name, build) => {
    const log: unknown[] = [];
    const app = render(build(log));
    await app.flush();
    app.stdin.write("\t");
    await app.flush();
    app.stdin.write("\r");
    await app.flush();
    app.unmount();
    expect(log).toEqual([]);
  });
});
