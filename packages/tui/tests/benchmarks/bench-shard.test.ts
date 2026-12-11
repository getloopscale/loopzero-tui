import { describe, expect, it } from "vitest";
import { selectShard } from "../../benchmarks/shard.js";

const files = ["e.bench.tsx", "a.bench.tsx", "d.bench.tsx", "b.bench.tsx", "c.bench.tsx"];

describe("selectShard", () => {
  it("runs every file, sorted, when no shard is given", () => {
    expect(selectShard(files, ["--smoke"])).toEqual({
      files: ["a.bench.tsx", "b.bench.tsx", "c.bench.tsx", "d.bench.tsx", "e.bench.tsx"],
      forwardedArgs: ["--smoke"],
    });
  });

  it("puts every file in exactly one shard of a given count", () => {
    const shards = [1, 2, 3].map((index) => selectShard(files, [`--shard=${index}/3`]).files);
    expect(shards).toEqual([
      ["a.bench.tsx", "d.bench.tsx"],
      ["b.bench.tsx", "e.bench.tsx"],
      ["c.bench.tsx"],
    ]);
    expect(shards.flat().sort()).toEqual([...files].sort());
  });

  it("does not forward the shard argument to the bench files", () => {
    expect(selectShard(files, ["--shard=1/2", "--smoke"]).forwardedArgs).toEqual(["--smoke"]);
  });

  it.each(["--shard=0/3", "--shard=4/3", "--shard=1/0", "--shard=1", "--shard", "--shard=a/b"])(
    "rejects %s",
    (arg) => {
      expect(() => selectShard(files, [arg])).toThrow(/invalid --shard/);
    },
  );

  it("rejects two shard arguments", () => {
    expect(() => selectShard(files, ["--shard=1/2", "--shard=2/2"])).toThrow(/at most one --shard/);
  });

  it("rejects a shard that would select no file", () => {
    expect(() => selectShard(files, ["--shard=6/6"])).toThrow(/selects no file/);
  });
});
