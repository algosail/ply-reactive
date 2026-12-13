// Host promises. listen subscribes when fromPromise builds the future.
// Delivery calls the Ply effect on a later turn.

export function listen(promise, done) {
  Promise.resolve(promise).then((value) => {
    done(value)();
  });
}
