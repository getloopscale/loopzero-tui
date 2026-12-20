import { Text } from "ink";
import { describe, expect, it } from "vitest";
import { stripAnsi } from "../../src/format/ansi.js";
import { Stack } from "../../src/layout/stack.js";
import { renderFrame } from "../../tests/fixtures/helpers.js";

describe("Stack (vertical rhythm)", () => {
  it("inserts_one_blank_line_between_children_by_default", async () => {
    const frame = stripAnsi(
      await renderFrame(
        <Stack>
          <Text>a</Text>
          <Text>b</Text>
          <Text>c</Text>
        </Stack>,
      ),
    );
    // a · blank · b · blank · c — no leading / trailing blank.
    expect(frame.split("\n")).toEqual(["a", "", "b", "", "c"]);
  });

  it("respects_a_custom_gap", async () => {
    const frame = stripAnsi(
      await renderFrame(
        <Stack gap={2}>
          <Text>a</Text>
          <Text>b</Text>
        </Stack>,
      ),
    );
    expect(frame.split("\n")).toEqual(["a", "", "", "b"]);
  });

  it("gap_zero_packs_children", async () => {
    const frame = stripAnsi(
      await renderFrame(
        <Stack gap={0}>
          <Text>a</Text>
          <Text>b</Text>
        </Stack>,
      ),
    );
    expect(frame.split("\n")).toEqual(["a", "b"]);
  });
});
