import { describe, expect, it } from "vitest";
import { releaseChangelog } from "../../scripts/release-changelog.mjs";

/**
 * The changelog step of `pnpm version-packages`: changesets bumps the version and this moves the
 * hand-written [Unreleased] entries under it, so the root Keep a Changelog file stays the release
 * record. Each case starts from a changelog the script must change, or must refuse.
 */
const CHANGELOG = [
  "# Changelog",
  "",
  "## [Unreleased]",
  "",
  "### Fixed",
  "",
  "- tui: the composer keeps focus.",
  "",
  "## [0.1.0] - 2026-11-30",
  "",
  "- First release.",
  "",
].join("\n");

describe("releaseChangelog", () => {
  it("moves the [Unreleased] entries under the new version and keeps an empty [Unreleased]", () => {
    expect(releaseChangelog(CHANGELOG, "0.1.1", "2026-12-12")).toBe(
      [
        "# Changelog",
        "",
        "## [Unreleased]",
        "",
        "## [0.1.1] - 2026-12-12",
        "",
        "### Fixed",
        "",
        "- tui: the composer keeps focus.",
        "",
        "## [0.1.0] - 2026-11-30",
        "",
        "- First release.",
        "",
      ].join("\n"),
    );
  });

  it("writes nothing when [Unreleased] holds only empty category headings", () => {
    const empty = CHANGELOG.replace("- tui: the composer keeps focus.\n", "");
    expect(releaseChangelog(empty, "0.1.1", "2026-12-12")).toBe(empty);
  });

  it("refuses a version that already has a section", () => {
    expect(() => releaseChangelog(CHANGELOG, "0.1.0", "2026-12-12")).toThrow(
      /already has a section for 0\.1\.0/,
    );
  });

  it("refuses a changelog without [Unreleased]", () => {
    expect(() => releaseChangelog("# Changelog\n\n## [0.1.0]\n", "0.1.1", "2026-12-12")).toThrow(
      /no `## \[Unreleased\]`/,
    );
  });
});
