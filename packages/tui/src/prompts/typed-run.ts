import { type Key, projectKey } from "../renderer/input/key.js";

/**
 * Splits a run of typed characters into one key per character.
 *
 * The input framer keeps a run of plain text together, carriage returns included, because a paste
 * without bracketed-paste markers carries them. A prompt is not a text field: `3` then Enter in one
 * chunk is a digit jump followed by a commit, so it has to see them as two keys, in order.
 */
export function keysOfTypedRun(input: string, key: Key): Array<{ input: string; key: Key }> {
  if (input.length <= 1 || input.includes("\x1b")) return [{ input, key }];
  return Array.from(input, (character) => projectKey(character));
}
