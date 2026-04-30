# 0005 — Minimal shared kernel

- Status: Accepted
- Date: 2026-04-30

## Context and Problem Statement

`Money`, identifier types, and a `DomainEvent` base interface are useful in every context. The pull to extract more — repository interfaces, base entity classes, cross-cutting domain services — is constant. History across DDD codebases is unkind to that pull: the shared kernel grows, every context ends up coupled to it, and changing it becomes terrifying.

## Decision Drivers

- Anything in the shared kernel is, by definition, owned by every team that uses it.
- A small, *boring* kernel is harder to break and cheaper to evolve.
- The linter should be able to assert "shared-kernel imports nothing from a context" without exceptions.

## Considered Options

- **Tiny kernel** — only `Money`, `Id<T>`, `DomainEvent` interface. Everything else lives in a context.
- **Generous kernel** — also include base `Entity`/`AggregateRoot` classes, repository interfaces, event-bus interface.
- **No kernel** — duplicate primitives in every context.

## Decision Outcome

Chosen option: **Tiny kernel**. The kernel exposes:

- `Money` — value object for currency-aware amounts.
- `Id<T>` — branded string type and a `newId(prefix)` helper.
- `DomainEvent<TName>` — minimal interface (`name`, `occurredAt`).

Explicit non-goals: no `AggregateRoot`, no repository base interface, no event-bus contract, no logging, no error hierarchy. If two contexts need the same shape for one of these, they should re-derive it locally first; we extract only after a third context confirms the pattern.

### Consequences

- Good: the kernel rarely changes; cross-context coordination is rare.
- Good: the linter rule "shared-kernel imports no context" is trivially true.
- Bad: small amounts of duplication across contexts (each defines its own repository interface). Accepted — duplication is cheaper than premature abstraction here.

## Pros and Cons of the Options

### Tiny kernel

- Good: stable; safe to depend on.
- Bad: a small amount of repeated structure across contexts.

### Generous kernel

- Good: less duplication on day one.
- Bad: kernel becomes a hidden coupling point; every framework decision (e.g. how repositories surface concurrency) propagates everywhere.
- Bad: ownership is unclear — whose call is it to change `AggregateRoot`?

### No kernel

- Good: maximally decoupled.
- Bad: `Money` rewritten three times will drift; identifier handling becomes inconsistent.
