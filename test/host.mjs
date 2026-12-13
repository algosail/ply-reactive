// Host delivery of a promise. plylang test does not await a later turn.
import assert from "node:assert/strict";
import { fromPromise, unsafeValueOf } from "../dist/Promise.js";

const pending = Promise.resolve(7);
const future = fromPromise(pending);
assert.throws(() => unsafeValueOf(future), /absent/);

await pending;
await Promise.resolve();
assert.equal(unsafeValueOf(future), 7);
