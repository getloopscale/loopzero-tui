import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// M8 T1.1 (plan m8-ga-publish): the publish contract, manifest fields and publint strictness.

// B-109 — this repository is a workspace: the PACKAGE manifest is two levels up, the WORKSPACE
// manifest is four, and the repo-level artifacts (wiki, CI) live beside the latter. Reading a
// repo artifact through the package's relative path is how three of these assertions went red the
// moment the package moved.
const WORKSPACE_ROOT = "../../../../";

const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as {
  description?: string;
  keywords?: string[];
  files?: string[];
  scripts: Record<string, string>;
  devDependencies: Record<string, string>;
};

describe("package publish contract (M8 T1.1)", () => {
  it("manifest_declares_publish_fields", () => {
    expect(pkg.description ?? "").toSatisfy((d: string) => d.length > 20, "description too short");
    expect(pkg.keywords ?? []).toSatisfy((k: string[]) => k.length >= 5, "needs >= 5 keywords");
    expect(pkg.files).toContain("dist");
    expect(pkg.scripts.prepublishOnly ?? "").toContain("gates");
    expect(pkg.devDependencies.publint).toBeDefined();
  });

  it("react_peer_range_is_honest", () => {
    // M10: ink7 requires react >=19.2.0 exactly (blueprint Corner 2) —
    // the peer mirrors that floor. engines is stricter than ink7's `>=22`: the
    // organisation's floor is 22.19.0, which is also the version CI exercises.
    const peers = (pkg as unknown as { peerDependencies: Record<string, string> }).peerDependencies;
    expect(peers.react).toBe("^19.2.0");
    const engines = (pkg as unknown as { engines: Record<string, string> }).engines;
    expect(engines.node).toBe(">=22.19.0");
  });

  it("takes ink from the app, so the app and its components share one Ink", () => {
    // Ink keeps stdin, stdout and focus in contexts created per module copy. As a dependency, an app
    // on another Ink major got a second copy and every component here fell back to its defaults.
    const manifest = pkg as unknown as {
      dependencies: Record<string, string>;
      peerDependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(manifest.dependencies.ink).toBeUndefined();
    expect(manifest.peerDependencies.ink).toBe("^7.1.0");
    expect(manifest.devDependencies.ink).toBe("^7.1.0");
  });

  it("publint_reports_zero_errors", { timeout: 60000 }, () => {
    // Throws on non-zero exit — publint --strict IS the oracle.
    const out = execFileSync("pnpm", ["exec", "publint", "--strict"], {
      encoding: "utf8",
      timeout: 60000,
    });
    expect(out.toLowerCase()).not.toContain("error");
  });
});

// SUNSET: migration-window guard — retire (or re-base) at the 0.12.0 cut;
// legitimate it.each refactors after M10 should re-base M10_BASE instead.
const M10_BASE = "5b349f4";

// Deliberate renames since M10, kept explicit rather than inferred: an
// UNLISTED disappearance still fails, which is the whole point of the guard.
// The last three point at a base file — those variant suites were MERGED into
// it (ADR 0003), so the base must now carry at least the combined count.
const RENAMED_SINCE_M10: Record<string, string> = {
  // ADR 0003 — milestone prefixes dropped, subject-named instead.
  "m92-assert-valid-events.test.ts": "agent-events-validation.test.ts",
  "m92-incremental-derivation.test.ts": "agent-events-incremental-derivation.test.ts",
  // ADR 0003 — qualifier segment removed from the filename.
  "use-agent-stream.reconnect.test.tsx": "use-agent-stream-reconnect.test.tsx",
  "welcome-banner.animated.test.tsx": "welcome-banner-animation.test.tsx",
  // ADR 0003 — variant suites merged back into their base file.
  "composer-editor.seed.test.ts": "composer-editor.test.ts",
  "agent-streaming.animated.test.tsx": "agent-streaming.test.tsx",
  "chat-composer.onchange.test.tsx": "chat-composer.test.tsx",
};

const countIts = (source: string): number => (source.match(/\bit\(/g) ?? []).length;

const testFilesIn = (output: string): string[] =>
  output
    .trim()
    .split("\n")
    .filter((f) => /\.test\./.test(f));

/** ADR 0001 moved every src/ module into a domain folder. git's own rename
 * detection is unreliable against a base this distant — content has drifted
 * below the similarity threshold, so a pure move still reads as delete+add.
 * Basenames are exact rather than heuristic, and uniqueness is asserted so the
 * assumption fails loudly if it ever stops holding. */
function indexCurrentTestsByBasename(): Map<string, string> {
  const byBase = new Map<string, string>();
  for (const path of testFilesIn(
    execFileSync("git", ["ls-files", "src", "tests"], { encoding: "utf8" }),
  )) {
    const base = path.slice(path.lastIndexOf("/") + 1);
    expect(byBase.has(base), `duplicate test basename: ${base}`).toBe(false);
    byBase.set(base, path);
  }
  return byBase;
}

/** `it(` count for `path` as of the base commit, or null when the file simply
 * did not exist then. Any OTHER git failure (bad revision, shallow clone)
 * propagates — a guard that silently skips is not a guard. */
/**
 * Where today's path lived at the base commit. Two layout changes sit between them (B-109), and
 * a hard-coded historical path survives neither:
 *
 *   1. the package moved under `packages/tui/`
 *   2. co-located tests moved from `src/<domain>/` to `tests/<domain>/`
 *
 * So `packages/tui/tests/chat/chat-thread.test.tsx` may be `tests/chat/chat-thread.test.tsx` OR
 * `src/chat/chat-thread.test.tsx` at the base, and only trying both finds it. Order matters only
 * for speed — the two never both exist, since a file lived in exactly one place.
 */
function basePathCandidates(path: string): string[] {
  const withoutPackage = path.replace(/^packages\/[^/]+\//, "");
  const basename = withoutPackage.slice(withoutPackage.lastIndexOf("/") + 1);
  const candidates = [withoutPackage];
  if (withoutPackage.startsWith("tests/")) {
    candidates.push(`src/${withoutPackage.slice("tests/".length)}`);
  }
  // Before ADR 0001 (78a333a) `src/` was FLAT — 147 files in one directory. A file that is
  // `tests/chat/chat-thread.test.tsx` today was `src/chat-thread.test.tsx` at the base, so the
  // domain folder has to be dropped as well as the package prefix. Measured: this candidate is
  // what takes the comparison set from 14 (the count before this repo became a workspace, already
  // degraded by the domain split) to 27.
  candidates.push(`src/${basename}`, `tests/${basename}`);
  return [...new Set(candidates)];
}

/**
 * `it(` count at the base commit for every path in ONE `git cat-file --batch` process, or null for
 * a path that did not exist then.
 *
 * This used to spawn `git show` once per candidate per file — several hundred sequential
 * processes, most of them failing lookups. Under CPU load that outran the 15 s `testTimeout` and
 * the guard went red on a correct tree (the `CI` check on the #207 promotion). One process makes
 * the cost independent of how many files changed. Any git failure still throws: a guard that
 * silently skips is not a guard.
 */
function itCountsAtBase(paths: readonly string[]): Map<string, number | null> {
  const requests = paths.map((path) => ({ path, candidates: basePathCandidates(path) }));
  const lines = requests.flatMap((r) => r.candidates.map((c) => `${M10_BASE}:${c}`));
  const out = execFileSync("git", ["cat-file", "--batch"], {
    input: `${lines.join("\n")}\n`,
    maxBuffer: 256 * 1024 * 1024,
  });
  // Reply per request, in order: `<sha> blob <size>\n<bytes>\n`, or `<spec> missing\n`.
  const found = new Map<string, number>();
  let offset = 0;
  for (const line of lines) {
    const eol = out.indexOf(0x0a, offset);
    if (eol === -1) throw new Error(`git cat-file --batch ended early at ${line}`);
    const header = out.toString("utf8", offset, eol);
    offset = eol + 1;
    if (header.endsWith(" missing")) continue;
    const size = Number(header.split(" ")[2]);
    if (!Number.isInteger(size)) throw new Error(`unreadable git cat-file header: ${header}`);
    found.set(line, countIts(out.toString("utf8", offset, offset + size)));
    offset += size + 1;
  }
  const result = new Map<string, number | null>();
  for (const { path, candidates } of requests) {
    const hit = candidates.find((c) => found.has(`${M10_BASE}:${c}`));
    result.set(path, hit === undefined ? null : (found.get(`${M10_BASE}:${hit}`) ?? null));
  }
  return result;
}

/** Where a base-commit test file lives today: same basename, an explicit
 * rename, or the tests/ split that moved the `example-`/`bench-` prefix into a
 * folder. Undefined = genuinely gone. */
function currentPathFor(basePath: string, byBase: Map<string, string>): string | undefined {
  const original = basePath.slice(basePath.lastIndexOf("/") + 1);
  const stripped = original.replace(/^example-/, "").replace(/^bench-/, "");
  return byBase.get(RENAMED_SINCE_M10[original] ?? original) ?? byBase.get(stripped);
}

describe("never-weaken migration guard (M10 D2)", () => {
  it("it_count_never_decreases", () => {
    const byBase = indexCurrentTestsByBasename();
    const changed = testFilesIn(
      execFileSync("git", ["diff", "--name-only", M10_BASE, "--", "src", "tests"], {
        encoding: "utf8",
      }),
    );
    const countsAtBase = itCountsAtBase(changed);
    let compared = 0;
    for (const path of changed) {
      const before = countsAtBase.get(path) ?? null;
      if (before === null) continue; // new since the base — nothing to weaken
      compared += 1;
      const current = currentPathFor(path, byBase);
      // Absent from the tree = deleted, which IS a weakening. Report it as a
      // count of zero so the assertion says so, instead of crashing on ENOENT.
      const after = current
        ? countIts(readFileSync(new URL(`../../${current}`, import.meta.url), "utf8"))
        : 0;
      const label = current && current !== path ? `${path} -> ${current}` : path;
      expect(after, label).toBeGreaterThanOrEqual(before);
    }

    // B-109 — the guard must state what it compared, and a comparison set of ZERO is a failure
    // rather than a pass (B-084). Measured when this repo became a workspace: every path in the
    // diff became `packages/tui/...`, none of which resolves at the base commit, so all 158 files
    // hit the `continue` above and this guard silently protected nothing while staying green.
    //
    // The floor is 20, not 1: the guard passed at 1 while protecting essentially nothing, and a
    // threshold of "more than zero" would have accepted that. 27 resolve today; 20 leaves room
    // for legitimate deletions without letting the set quietly collapse again.
    expect(
      compared,
      "the guard's comparison set collapsed — paths stopped resolving at the base commit, " +
        "which is what a layout change does to a hard-coded historical path",
    ).toBeGreaterThanOrEqual(20);
  });
});

describe("platform coherence (M10 T2.3)", () => {
  it("ci_declares_new_platform", () => {
    const ci = readFileSync(
      new URL(`${WORKSPACE_ROOT}.github/workflows/ci.yml`, import.meta.url),
      "utf8",
    );
    expect(ci).toContain("22.x");
    expect(ci).not.toContain("20.x");
  });
});
