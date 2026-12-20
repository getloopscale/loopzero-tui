import { describe, expect, it } from "vitest";

import { detectKittyActive } from "../../../src/renderer/input/kitty.js";

// M19 T3.1 (plan m19-input-stack, ADR D5): kitty keyboard protocol —
// handshake + AWARENESS only (full CSI-u decode is M21). Enable pushes the
// disambiguate flag + queries + a DA sentinel; a `\x1b[?<flags>u` reply with
// flags != 0 means kitty is active; a DA-only reply means it is not.

describe("kitty handshake (M19 T3.1)", () => {
  it("detects_active_from_nonzero_flags_reply", () => {
    expect(detectKittyActive("\x1b[?1u")).toBe(true);
    expect(detectKittyActive("\x1b[?15u")).toBe(true);
  });

  it("detects_inactive_from_zero_flags_or_da_only_reply", () => {
    expect(detectKittyActive("\x1b[?0u")).toBe(false); // explicit zero
    expect(detectKittyActive("\x1b[?62;c")).toBe(false); // DA reply, no ?u
    expect(detectKittyActive("")).toBe(false);
  });
});
