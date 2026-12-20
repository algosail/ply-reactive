# @plylang/reactive

Classic functional reactive programming: Behavior, Stream, Future, and Now.
Graphs are pure and lazy until sampled or run via runNow / runAt.

- [Behavior](#plylangreactivebehavior)
- [Future](#plylangreactivefuture)
- [Loop](#plylangreactiveloop)
- [Now](#plylangreactivenow)
- [Occurrence](#plylangreactiveoccurrence)
- [Stream](#plylangreactivestream)

### Types

#### `.data StreamSink a .stream ( Stream a ) .push ( a Num -- ) ;`

Pair of a live stream and a push function that records occurrences at explicit timestamps.

#### `.data BehaviorSink a .behavior ( Behavior a ) .push ( a -- ) ;`

Pair of a discrete behavior and a push function that updates its value at the current clock time.

#### `.foreign JsPromise a ;`

Foreign JavaScript Promise type.

### Words

#### `.def stepperFrom ( ( Stream a ) a -- ( Behavior ( Behavior a ) ) ) ;`

Behavior that, from the sampled moment, holds an initial value and updates on each stream occurrence.

#### `.def stepper ( ( Stream a ) a -- ( Now ( Behavior a ) ) ) ;`

Creates a discrete behavior starting at the initial value and updating with each stream occurrence.

```ply
< 2 10 Occurrence 5 40 Occurrence > streamFrom 0 stepper 0 runAt 4 sampleAt  ' => 10
```

#### `.def accumFrom ( ( Stream a ) b ( a b -- b ) -- ( Behavior ( Behavior b ) ) ) ;`

Behavior that, from the sampled moment, folds stream occurrences into a discrete behavior.

```ply
< 1 1 Occurrence 2 1 Occurrence 3 1 Occurrence > streamFrom 0 [ add ] accumFrom sample 0 runAt 3 sampleAt  ' => 3
```

#### `.def accum ( ( Stream a ) b ( a b -- b ) -- ( Now ( Behavior b ) ) ) ;`

Creates a discrete behavior by folding stream occurrences from an initial accumulator value.

#### `.def scanFrom ( ( Stream a ) b ( a b -- b ) -- ( Behavior ( Stream b ) ) ) ;`

Behavior that, from the sampled moment, folds stream occurrences into a stream of accumulated values.

#### `.def scan ( ( Stream a ) b ( a b -- b ) -- ( Now ( Stream b ) ) ) ;`

Creates a stream emitting each accumulated value produced by folding the input stream.

```ply
< 1 1 Occurrence 2 1 Occurrence > streamFrom 0 [ add ] scan 0 runAt occurrences  ' => < 1 1 Occurrence 2 2 Occurrence >
```

#### `.def switcherFrom ( ( Behavior a ) ( Stream ( Behavior a ) ) -- ( Behavior ( Behavior a ) ) ) ;`

Behavior that, from the sampled moment, switches to each new behavior emitted by the stream.

#### `.def switcher ( ( Behavior a ) ( Stream ( Behavior a ) ) -- ( Now ( Behavior a ) ) ) ;`

Creates a behavior starting with an initial behavior and switching whenever the stream emits a new one.

#### `.def toggleFrom ( ( Stream Unit ) ( Stream Unit ) Bool -- ( Behavior ( Behavior Bool ) ) ) ;`

Behavior that, from the sampled moment, toggles true on the first stream and false on the second.

#### `.def toggle ( ( Stream Unit ) ( Stream Unit ) Bool -- ( Now ( Behavior Bool ) ) ) ;`

Creates a boolean behavior set to true by the first stream and false by the second, starting at the initial value.

#### `.def snapshot ( ( Behavior b ) ( Stream a ) -- ( Stream b ) ) ;`

Samples the behavior at each stream occurrence, replacing occurrence values with the sampled value.

```ply
< 3 8 Occurrence > streamFrom 1 stepper 0 runAt < 2 0 Occurrence 4 0 Occurrence > streamFrom snapshot occurrences  ' => < 2 1 Occurrence 4 8 Occurrence >
```

#### `.def snapshotWith ( ( Behavior b ) ( Stream a ) ( a b -- c ) -- ( Stream c ) ) ;`

Samples the behavior at each stream occurrence and combines both values with the quotation.

```ply
< 3 8 Occurrence > streamFrom 1 stepper 0 runAt < 2 10 Occurrence 4 20 Occurrence > streamFrom [ add ] snapshotWith occurrences  ' => < 2 11 Occurrence 4 28 Occurrence >
```

#### `.def applyAt ( ( Stream a ) ( Behavior ( a -- b ) ) -- ( Stream b ) ) ;`

Applies a time-varying function behavior to each occurrence value of a stream.

#### `.def filterAt ( ( Stream a ) ( Behavior ( a -- Bool ) ) -- ( Stream a ) ) ;`

Keeps stream occurrences whose values satisfy the time-varying predicate behavior at their occurrence times.

```ply
< 3 [ 3 gt ] Occurrence > streamFrom [ 10 gt ] stepper 0 runAt < 2 5 Occurrence 4 5 Occurrence > streamFrom swap filterAt occurrences  ' => < 4 5 Occurrence >
```

#### `.def keepWhen ( ( Stream a ) ( Behavior Bool ) -- ( Stream a ) ) ;`

Keeps stream occurrences only when the boolean behavior is true at their occurrence times.

```ply
< 2 "no" Occurrence 4 "ok" Occurrence > streamFrom < 3 true Occurrence > streamFrom false stepper 0 runAt keepWhen occurrences  ' => < 4 "ok" Occurrence >
```

#### `.def sampleLatest ( ( Stream ( Behavior a ) ) -- ( Stream a ) ) ;`

Samples each emitted behavior at the moment its occurrence arrives.

#### `.def switchLatest ( ( Behavior ( Stream a ) ) -- ( Stream a ) ) ;`

Flattens a behavior of streams by forwarding occurrences from whichever inner stream is active at each moment.
On live subscriptions, switches cleanly to each new inner stream and cancels the previous inner subscription.

#### `.def switchStreamFrom ( ( Stream ( Stream a ) ) -- ( Behavior ( Stream a ) ) ) ;`

Behavior returning a stream that switches to each new inner stream emitted by the outer stream.

#### `.def switchStream ( ( Stream ( Stream a ) ) -- ( Now ( Stream a ) ) ) ;`

Flattens a stream of streams, switching to each inner stream from the moment it arrives.

#### `.def switchMap ( ( Stream a ) ( a -- ( Stream b ) ) -- ( Now ( Stream b ) ) ) ;`

Maps each occurrence to an inner stream and switches to the latest inner stream, cancelling the previous one.

```ply
< 1 < 0 "early" Occurrence 1 "a" Occurrence 2 "b" Occurrence > streamFrom Occurrence 3 < 3 "c" Occurrence 4 "d" Occurrence > streamFrom Occurrence > streamFrom switchStream 0 runAt occurrences  ' => < 1 "a" Occurrence 2 "b" Occurrence 3 "c" Occurrence 4 "d" Occurrence >
```

#### `.def switchTo ( ( Behavior a ) ( Future ( Behavior a ) ) -- ( Behavior a ) ) ;`

Follows the initial behavior until the future resolves, then switches to the future's behavior.

```ply
1 of 5 2 of futureAt switchTo dup 3 sampleAt swap 5 sampleAt  ' => 1 2
```

#### `.def stepTo ( a ( Future a ) -- ( Behavior a ) ) ;`

Holds an initial constant value until the future resolves, then switches to the future's value.

#### `.def gateFrom ( ( Behavior Bool ) -- ( Behavior ( Future Unit ) ) ) ;`

Behavior returning a future that resolves at the first moment at or after the sampled time when the boolean behavior is true.

#### `.def gate ( ( Behavior Bool ) -- ( Now ( Future Unit ) ) ) ;`

Returns a future that resolves at the first moment at or after now when the boolean behavior is true.

```ply
< 2 false Occurrence 4 true Occurrence > streamFrom false stepper 0 runAt gate 0 runAt futureState [ Pending -> Pending>>, _ -> drop 0 unit Occurrence ] call  ' => 4 unit Occurrence
```

#### `.def snapshotAt ( ( Behavior a ) ( Future b ) -- ( Behavior ( Future a ) ) ) ;`

Behavior returning a future of the behavior's value sampled when the trigger future resolves.

#### `.def freezeAtFrom ( a b. ( Behavior a ) ( Future b ) -- ( Behavior ( Behavior a ) ) ) ;`

Behavior returning a behavior that follows the input until the trigger future resolves, then freezes at that value.

#### `.def freezeAt ( a b. ( Behavior a ) ( Future b ) -- ( Now ( Behavior a ) ) ) ;`

Follows a behavior until the trigger future resolves, then freezes at its value at that moment.

```ply
< 2 10 Occurrence 8 99 Occurrence > streamFrom 0 stepper 0 runAt 5 unit futureAt freezeAt 0 runAt dup 3 sampleAt swap 9 sampleAt  ' => 10 10
```

#### `.def at ( ( Behavior a ) -- a ) ;`

Samples a behavior at the current moment inside a `moment` quotation; throws outside one.

#### `.def moment ( ( -- a ) -- ( Behavior a ) ) ;`

Creates a continuous behavior from a quotation that may read other behaviors via `at`.

#### `.def time ( -- ( Behavior Num ) ) ;`

Continuous behavior whose value at every moment is the moment's timestamp.

#### `.def measureTimeFrom ( -- ( Behavior ( Behavior Num ) ) ) ;`

Behavior returning a behavior that measures elapsed virtual time since the sampled moment.

#### `.def measureTime ( -- ( Now ( Behavior Num ) ) ) ;`

Returns a behavior measuring elapsed virtual time since the current moment.

#### `.def integrateFrom ( ( Behavior Num ) -- ( Behavior ( Behavior Num ) ) ) ;`

Behavior returning the piecewise-constant integral of a behavior starting from the sampled moment.

#### `.def integrate ( ( Behavior Num ) -- ( Now ( Behavior Num ) ) ) ;`

Integrates a constant or discrete numeric behavior over virtual time starting from now; throws on Continuous.

```ply
3 of integrate 2 runAt 10 sampleAt  ' => 24
< 5 4 Occurrence > streamFrom 3 stepper 0 runAt integrate 2 runAt 10 sampleAt  ' => 29
```

#### `.def delay ( ( Stream a ) Num -- ( Now ( Stream a ) ) ) ;`

Shifts every occurrence in a stream forward by the given duration on the virtual clock.

```ply
< 1 "a" Occurrence 4 "b" Occurrence > streamFrom 10 delay 0 runAt occurrences  ' => < 11 "a" Occurrence 14 "b" Occurrence >
```

#### `.def throttle ( ( Stream a ) Num -- ( Now ( Stream a ) ) ) ;`

Emits an occurrence and suppresses subsequent ones until the given cooldown duration has elapsed.

```ply
< 1 "a" Occurrence 5 "b" Occurrence 11 "c" Occurrence > streamFrom 10 throttle 0 runAt occurrences  ' => < 1 "a" Occurrence 11 "c" Occurrence >
```

#### `.def debounce ( ( Stream a ) Num -- ( Now ( Stream a ) ) ) ;`

Emits an occurrence after the given quiet duration with no newer occurrence arriving.

```ply
< 1 "a" Occurrence 4 "b" Occurrence 20 "c" Occurrence > streamFrom 10 debounce 0 runAt occurrences  ' => < 14 "b" Occurrence 30 "c" Occurrence >
```

#### `.def flatFuturesFrom ( ( Stream ( Future a ) ) -- ( Behavior ( Stream a ) ) ) ;`

Behavior returning a stream of values as each future in the input stream resolves.

#### `.def flatFutures ( ( Stream ( Future a ) ) -- ( Now ( Stream a ) ) ) ;`

Flattens a stream of futures into a stream emitting each value when its future resolves.

#### `.def flatFuturesOrderedFrom ( ( Stream ( Future a ) ) -- ( Behavior ( Stream a ) ) ) ;`

Behavior returning a stream of resolved future values in input stream order.

#### `.def flatFuturesOrdered ( ( Stream ( Future a ) ) -- ( Now ( Stream a ) ) ) ;`

Flattens a stream of futures in order, waiting for earlier futures before emitting later ones.

#### `.def flatFuturesLatestFrom ( ( Stream ( Future a ) ) -- ( Behavior ( Stream a ) ) ) ;`

Behavior returning a stream of resolved future values, dropping any superseded by a newer future.

#### `.def flatFuturesLatest ( ( Stream ( Future a ) ) -- ( Now ( Stream a ) ) ) ;`

Flattens a stream of futures, dropping any value once a newer future resolves sooner.

#### `.def streamSink ( -- ( StreamSink a ) ) ;`

Creates a new imperative stream sink.

```ply
streamSink dup push>> 4 2 rot call stream>> occurrences  ' => < 2 4 Occurrence >
```

#### `.def behaviorSink ( a -- ( BehaviorSink a ) ) ;`

Creates a new imperative behavior sink starting at the given initial value.

```ply
1 behaviorSink dup push>> 8 swap call behavior>> 0 sampleAt  ' => 8
```

#### `.def observe ( ( Behavior a ) ( a -- ( Effect Unit ) ) -- ( Effect ( Effect Unit ) ) ) ;`

Effect that subscribes a callback to a behavior (invoking it immediately with the current value) and returns an unsubscribe effect.

#### `.def producerStream ( ( ( a Num -- ) -- ( Effect ( Effect Unit ) ) ) -- ( Stream a ) ) ;`

Creates a live stream backed by an activator that starts on first read and cleans up when the last listener leaves.

```ply
[ 4 0 rot call [ [ unit ] Effect ] Effect ] producerStream occurrences  ' => < 0 4 Occurrence >
```

#### `.def producerBehavior ( a ( ( a -- ) -- ( Effect ( Effect Unit ) ) ) -- ( Behavior a ) ) ;`

Creates a discrete behavior backed by an initial value and a lazily activated producer.

#### `.def wallTime ( -- ( Behavior Num ) ) ;`

Continuous behavior that reads the host wall-clock time whenever sampled.

```ply
wallTime 0 sampleAt 0 gte  ' => true
```

#### `.def fromPromise ( ( JsPromise a ) -- ( Future a ) ) ;`

Converts a JavaScript Promise into a Future that resolves at the current clock time when settled.

#### `.def unsafeValueOf ( ( Future a ) -- a ) ;`

Extracts the value of a resolved or pending future; throws if the future is NeverState.

### Re-exports

- [Occurrence](#plylangreactiveoccurrence): `Occurrence`
- [Behavior](#plylangreactivebehavior): `Behavior`, `BehaviorKind`, `Constant`, `Discrete`, `Continuous`, `sampleAt`, `behaviorKind`, `changes`, `fromFunction`, `constant`, `behavior`, `openBehavior`, `sealBehavior`
- [Stream](#plylangreactivestream): `Stream`, `streamFrom`, `occurrences`, `emptyStream`, `filterMap`, `distinct`, `moments`, `fromTime`, `openStream`, `sealStream`
- [Future](#plylangreactivefuture): `Future`, `FutureState`, `Resolved`, `Pending`, `NeverState`, `futureState`, `neverFuture`, `futureAt`, `openFuture`, `sealFuture`
- [Now](#plylangreactivenow): `clock`, `Now`, `runNow`, `runAt`, `sample`, `runEffect`, `plan`, `nextOccurrenceFrom`, `nextOccurrence`
- [Loop](#plylangreactiveloop): `Forward`, `openLoop`, `sealLoop`, `loop`

---

## @plylang/reactive/Behavior

A behavior is a value at every moment. Constant never changes. Discrete changes with a stream.
Continuous is read by pulling. changes throws on Continuous.

### Types

#### `.data BehaviorKind a | Constant | Discrete ( Stream a ) | Continuous ;`

Classifies how a behavior changes over time: never, with a stream, or continuously.

#### `..opaque BehaviorSlot a ;`

#### `.data Behavior a | Known .at ( Num -- a ) .kind ( BehaviorKind a ) | Later .laterAt ( Num -- a ) .laterKind ( -- ( BehaviorKind a ) ) | Open ( Ref ( BehaviorSlot a ) ) ;`

Later waits until an open hole is sealed. Asking for the kind runs it.

### Instances

- `Functor Behavior`
- `Apply Behavior`
- `Applicative Behavior`
- `Chain Behavior`
- `Monad Behavior`

### Words

#### `.def behavior ( ( Num -- a ) ( BehaviorKind a ) -- ( Behavior a ) ) ;`

Builds a behavior from a sampling function and its kind.

#### `.def constant ( a -- ( Behavior a ) ) ;`

Creates a constant behavior that always yields the given value.

#### `.def sampleAt ( ( Behavior a ) Num -- a ) ;`

Samples a behavior at the given moment.

#### `.def behaviorKind ( ( Behavior a ) -- ( BehaviorKind a ) ) ;`

Returns the kind of a behavior (Constant, Discrete, or Continuous).

#### `.def openBehavior ( -- ( Behavior a ) ) ;`

Creates an unsealed forward-reference hole for a behavior.

#### `.def sealBehavior ( ( Behavior a ) ( Behavior a ) -- ) ;`

Seals an open behavior hole with its concrete behavior; throws if already sealed.

#### `.def changes ( ( Behavior a ) -- ( Stream a ) ) ;`

Returns the change stream of a behavior; empty for Constant, throws on Continuous.

#### `.def fromFunction ( ( Num -- a ) -- ( Behavior a ) ) ;`

Creates a continuous behavior defined by a function of time.

---

## @plylang/reactive/Future

One occurrence. Resolved has already happened. NeverState never does.

### Types

#### `.data FutureState a | Resolved a | Pending ( Occurrence a ) | NeverState ;`

Resolution state of a future: Resolved, Pending at an occurrence, or NeverState.

#### `..opaque FutureSlot a ;`

#### `.data Future a | Coming ( -- ( FutureState a ) ) | Open ( Ref ( FutureSlot a ) ) ;`

A value occurring at most once, computed lazily or forward-declared via an open hole.

### Instances

- `Functor Future`
- `Apply Future`
- `Applicative Future`
- `Chain Future`
- `Monad Future`
- `Semigroup ( Future a )`
- `Monoid ( Future a )`

### Words

#### `.def futureAt ( Num a -- ( Future a ) ) ;`

Creates a pending future that occurs at the given moment with the given value.

#### `.def neverFuture ( -- ( Future a ) ) ;`

Creates a future that never occurs.

#### `.def futureState ( ( Future a ) -- ( FutureState a ) ) ;`

Evaluates and returns the current state of a future.

#### `.def openFuture ( -- ( Future a ) ) ;`

Creates an unsealed forward-reference hole for a future.

#### `.def sealFuture ( ( Future a ) ( Future a ) -- ) ;`

Seals an open future hole with its concrete future; throws if already sealed.

---

## @plylang/reactive/Loop

Forward-declared reactive values, sealed once. loop ties a stream, behavior, or future to itself.

### Classes

#### `.class Forward f ;`

Type class for reactive values that support forward-declared holes sealed once.

- `.openLoop ( Forward f => -- ( f a ) )` — Creates an unsealed forward-reference hole.
- `.sealLoop ( Forward f => ( f a ) ( f a ) -- )` — Seals a forward-reference hole with its concrete value.

### Instances

- `Forward Behavior`
- `Forward Stream`
- `Forward Future`

### Words

#### `.def loop ( a f. Forward f => ( ( f a ) -- ( Now ( f a ) ) ) -- ( Now ( f a ) ) ) ;`

Ties a reactive fixed point by passing an open hole to the quotation and sealing it with the result.

```ply
[ < 1 7 Occurrence > streamFrom concat [ nip ] cons Now ] loop 0 runAt occurrences  ' => < 1 7 Occurrence >
```

---

## @plylang/reactive/Now

A computation at one moment. sample reads a behavior then. runNow runs it.

### Types

#### `.newtype Now a = ( Num -- a ) ;`

Computation evaluated at a single moment on the virtual clock.

### Instances

- `Functor Now`
- `Apply Now`
- `Applicative Now`
- `Chain Now`
- `Monad Now`

### Words

#### `.var clock ( Num ) ;`

Current virtual clock time used by `runNow` and live push sinks.

#### `.def runNow ( ( Now a ) -- a ) ;`

Runs a `Now` computation at the current `clock` time.

#### `.def runAt ( ( Now a ) Num -- a ) ;`

Runs a `Now` computation at the given time, restoring `clock` afterward.

```ply
1 of 99 runAt drop clock  ' => 0
```

#### `.def sample ( ( Behavior a ) -- ( Now a ) ) ;`

Samples a behavior at the current `Now` moment.

#### `.def runEffect ( ( Effect a ) -- ( Now a ) ) ;`

Lifts an `Effect` into a `Now` computation.

```ply
[ 42 ] Effect runEffect 0 runAt  ' => 42
```

#### `.def plan ( ( Future ( Now a ) ) -- ( Now ( Future a ) ) ) ;`

Schedules a future `Now` computation to run at the moment the future resolves.

```ply
5 10 of futureAt plan 0 runAt futureState [ Pending -> Pending>>, _ -> drop 0 0 Occurrence ] call  ' => 5 10 Occurrence
```

#### `.def nextOccurrenceFrom ( ( Stream a ) -- ( Behavior ( Future a ) ) ) ;`

Behavior returning a future of the first stream occurrence at or after the sampled moment.

#### `.def nextOccurrence ( ( Stream a ) -- ( Now ( Future a ) ) ) ;`

Returns a future of the first stream occurrence at or after the current moment.

```ply
< 1 "a" Occurrence 4 "b" Occurrence > streamFrom nextOccurrence 2 runAt futureState [ Pending -> Pending>>, _ -> drop 0 "" Occurrence ] call  ' => 4 "b" Occurrence
```

---

## @plylang/reactive/Occurrence

One occurrence: a moment and a value.

### Types

#### `.data Occurrence a .time Num .value a ;`

The moment is below the value.

### Instances

- `Setoid a => Setoid ( Occurrence a )`
- `Show a => Show ( Occurrence a )`

### Words

#### `.def equalOccurrence ( Setoid a => ( Occurrence a ) ( Occurrence a ) -- Bool ) ;`

Checks whether two occurrences have equal timestamps and equal values.

#### `.def showOccurrence ( Show a => ( Occurrence a ) -- Str ) ;`

Formats an occurrence as `"<time> <value>"`.

---

## @plylang/reactive/Stream

A stream is the list of its occurrences. Asking for them runs the quotation.
Building the stream does not.

### Types

#### `..opaque StreamSlot a ;`

#### `.data StreamStore a .events ( Array ( Occurrence a ) ) .listeners ( Array ( Maybe ( a Num -- ( Effect Unit ) ) ) ) ;`

Mutable backing store holding recorded occurrences and active listeners for a live stream.

#### `.data Stream a | Fixed ( -- ( Array ( Occurrence a ) ) ) | Open ( Ref ( StreamSlot a ) ) | Live ( Ref ( StreamStore a ) ) | LiveStream .pullEvents ( -- ( Array ( Occurrence a ) ) ) .subscribe ( ( a Num -- ( Effect Unit ) ) -- ( Effect Unit ) ) ;`

Time-ordered sequence of occurrences backed by a thunk, forward-reference hole, or live subscription source.

### Instances

- `Functor Stream`
- `Filterable Stream`
- `Semigroup ( Stream a )`
- `Monoid ( Stream a )`

### Words

#### `.def storeEvents ( ( Ref ( StreamStore a ) ) -- ( Array ( Occurrence a ) ) ) ;`

Reads the recorded occurrences from a stream store ref.

#### `.def pullStream ( ( Stream a ) -- ( -- ( Array ( Occurrence a ) ) ) ) ;`

Returns a thunk that evaluates the occurrences of a stream.

#### `.def openStream ( -- ( Stream a ) ) ;`

Creates an unsealed forward-reference hole for a stream.

#### `.def sealStream ( ( Stream a ) ( Stream a ) -- ) ;`

Seals an open stream hole with its concrete stream and attaches queued listeners; throws if already sealed.

#### `.def addListener ( ( a Num -- ( Effect Unit ) ) ( Ref ( StreamStore a ) ) -- ( Effect Unit ) ) ;`

Unsubscribing writes Nothing into the listener slot. A later push skips that slot.

#### `.def listenAt ( ( a Num -- ( Effect Unit ) ) ( Stream a ) -- ( Effect Unit ) ) ;`

The listener receives each later occurrence and its time. A fixed stream has no listeners.

#### `.def streamFrom ( ( Array ( Occurrence a ) ) -- ( Stream a ) ) ;`

Builds a fixed stream from an array of occurrences.

#### `.def occurrences ( ( Stream a ) -- ( Array ( Occurrence a ) ) ) ;`

Evaluates and returns all occurrences of a stream.

#### `.def emptyStream ( -- ( Stream a ) ) ;`

Creates a stream with no occurrences.

#### `.def insertOccurrence ( ( Array ( Occurrence a ) ) ( Occurrence a ) -- ( Array ( Occurrence a ) ) ) ;`

Inserts an occurrence into a time-sorted array, preserving order for equal timestamps.

#### `.def moments ( ( Stream a ) -- ( Stream Num ) ) ;`

Replaces each occurrence value in a stream with its own timestamp.

#### `.def fromTime ( ( Stream a ) Num -- ( Stream a ) ) ;`

Drops occurrences before the given timestamp, keeping those at or after it.

#### `.def filterMap ( ( Stream a ) ( a -- ( Maybe b ) ) -- ( Stream b ) ) ;`

Maps each occurrence to a Maybe, keeping only Just values and preserving timestamps.

#### `.def distinct ( Setoid a => ( Stream a ) -- ( Stream a ) ) ;`

Drops consecutive occurrences whose values are equal to the previous emitted value.

