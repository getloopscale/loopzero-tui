// Splits the bench files between CI jobs. `--shard=<index>/<count>` keeps the files whose position
// in the sorted list, modulo <count>, equals <index> - 1. Sorting first makes the split the same on
// every machine, because readdirSync does not promise an order. Every file lands in exactly one
// shard, so running every index of one count runs every file once.
const SHARD_PATTERN = /^--shard=(\d+)\/(\d+)$/;

export interface ShardSelection {
  files: string[];
  forwardedArgs: string[];
}

export function selectShard(files: readonly string[], args: readonly string[]): ShardSelection {
  const sorted = [...files].sort();
  const shardArgs = args.filter((arg) => arg.startsWith("--shard"));
  const forwardedArgs = args.filter((arg) => !arg.startsWith("--shard"));
  if (shardArgs.length === 0) {
    return { files: sorted, forwardedArgs };
  }
  if (shardArgs.length > 1) {
    throw new Error(`expected at most one --shard argument, got: ${shardArgs.join(" ")}`);
  }
  const shardArg = shardArgs[0] ?? "";
  const match = SHARD_PATTERN.exec(shardArg);
  if (!match) {
    throw new Error(
      `invalid ${shardArg}: expected --shard=<index>/<count>, for example --shard=1/3`,
    );
  }
  const index = Number(match[1]);
  const count = Number(match[2]);
  if (count < 1 || index < 1 || index > count) {
    throw new Error(`invalid ${shardArg}: index must be between 1 and count, and count at least 1`);
  }
  const selected = sorted.filter((_, position) => position % count === index - 1);
  if (selected.length === 0) {
    throw new Error(`${shardArg} selects no file out of ${sorted.length}: lower the shard count`);
  }
  return { files: selected, forwardedArgs };
}
