# 0006 — In-process event bus for cross-context reactions

- Status: Accepted
- Date: 2026-05-02
- Deciders: platform team
- Related: [0002 — Bounded contexts as top-level modules](0002-bounded-contexts-as-top-level-modules.md), [0004 — Cross-context integration via ACL and events](0004-cross-context-integration-via-acl-and-events.md), [0005 — Minimal shared kernel](0005-minimal-shared-kernel.md)

## Context and Problem Statement

[ADR-0004](0004-cross-context-integration-via-acl-and-events.md) committed us to using domain events as the integration mechanism between contexts whose coupling is reactive (e.g. `orders → shipping`). It deliberately deferred the question of *how* events are dispatched. We now need to land a concrete mechanism so the composition root in `app/` has something to wire `OrderPlaced` through.

The mechanism must be small enough that swapping it for a real broker later is a localized change, but expressive enough that translation between context-local event shapes (e.g. `OrderPlaced` → `RequestShipmentCommand`) has a natural home. It must also stay out of the shared kernel (per [ADR-0005](0005-minimal-shared-kernel.md)) — the kernel only defines the `DomainEvent` interface, not a bus contract.

## Decision Drivers

- Cross-context reactions must be wireable in `app/main.ts` without either context knowing the other exists.
- The translation step (event A in context X → command B in context Y) must be expressible as a small, testable function — not a framework concern.
- Whatever we pick today must survive the eventual move to an out-of-process broker without touching context code.
- The dispatcher itself must not live in `@demo/shared-kernel`; it is a composition concern, not a domain primitive.
- We should be able to assert with the architectural-rules linter that no context imports the bus directly.

## Considered Options

- **Option A — Hand-rolled in-process publisher in `app/`.** A tiny `subscribe(name, handler)` / `publish(event)` map, defined in `packages/app/src/event-bus.ts`. Each context exposes a `publisher` *interface* it expects to be given (already true for `orders` via `OrderEventPublisher`); `app/` provides the implementation.
- **Option B — Adopt a third-party in-process emitter (`mitt`, Node `EventEmitter`, `eventemitter3`).** Replace the hand-rolled map with a battle-tested library.
- **Option C — Run an in-process message broker shim (e.g. an in-memory NATS / Kafka client wrapper).** Mirror the eventual production broker's API today so call sites never change.
- **Option D — No bus; direct function calls in `app/main.ts`.** `app/` simply calls `RequestShipmentUseCase` from inside the `OrderPlaced` handler that `orders` already exposes via constructor injection.

## Decision Outcome

Chosen option: **Option A — hand-rolled in-process publisher in `app/`**, because it is the smallest change that satisfies all decision drivers, keeps the bus out of the shared kernel and out of every context, and leaves the swap-to-broker path open as a single-file replacement.

The bus lives in `packages/app/src/event-bus.ts`. Contexts continue to depend only on a publisher *interface* they define themselves (e.g. `orders` keeps `OrderEventPublisher`); `app/` constructs an adapter that calls `bus.publish`, and registers translator functions that map foreign events to local commands. No context imports `@demo/app`; no context imports another context.

### Consequences

- Good: zero new dependencies; ~30 lines of code in `app/`.
- Good: the architectural-rules linter rule "no context imports the bus" is trivially true — the bus is not exported from `@demo/shared-kernel` and `@demo/app` is not importable by contexts (per ADR-0002).
- Good: replacing the bus with a real broker later is a single-file change in `app/`; context code does not move.
- Good: translators (e.g. `OrderPlaced → RequestShipmentCommand`) are plain functions registered in `app/main.ts`, easy to unit-test in isolation.
- Bad: we re-invent a tiny piece of infrastructure that libraries solve. Acceptable: the surface area is small enough that the maintenance cost is near zero, and avoiding a dependency keeps the demo's footprint honest.
- Bad: no built-in observability (no metrics, no dead-letter behavior). Acceptable for now; we will revisit when a context's reactive path becomes load-bearing.
- Neutral: handlers run synchronously in the publisher's call stack. This matches today's needs and is documented; switching to async dispatch is a localized change.

## Pros and Cons of the Options

### Option A — Hand-rolled in-process publisher in `app/`

- Good: smallest possible footprint; no new dependency.
- Good: bus lives where composition lives; no temptation to import it from a context.
- Good: easy to replace wholesale when a real broker arrives.
- Bad: we own the (very small) code.
- Bad: no built-in features (retries, DLQ, metrics) — must be added if needed.

### Option B — Third-party in-process emitter (`mitt` / `EventEmitter`)

- Good: well-tested; familiar API.
- Good: trivial to adopt.
- Bad: pulls a dependency into `app/` for ~20 lines of saved code.
- Bad: typed event maps are awkward with `EventEmitter`; `mitt` is fine but still adds a transitive concern.
- Bad: tempts contributors to import the emitter from contexts ("it's just a library"), eroding the boundary the linter is meant to protect.

### Option C — In-process broker shim mirroring production

- Good: zero call-site change when the real broker lands.
- Bad: large up-front investment for a future we have not committed to.
- Bad: forces production-broker semantics (at-least-once, ordering guarantees) into today's in-process path, which is dishonest about what actually runs.
- Bad: the shim's API surface becomes a de-facto contract that contexts will accidentally depend on.

### Option D — No bus; direct function calls in `app/main.ts`

- Good: nothing to build.
- Bad: `app/main.ts` becomes the only integration mechanism, and every new reactive coupling adds another bespoke wiring branch — the file grows linearly with integrations.
- Bad: no shared shape for "translator functions"; each integration looks ad hoc.
- Bad: harder to unit-test the translation step in isolation from the use cases.

## Follow-ups

- A future ADR will revisit dispatch semantics (sync vs. async, error handling) once a second reactive integration lands.
- A future ADR will cover the move to an out-of-process broker; the expectation is that only `packages/app/src/event-bus.ts` changes.
