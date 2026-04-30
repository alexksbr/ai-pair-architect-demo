# 0003 — Layered architecture within a context

- Status: Accepted
- Date: 2026-04-30

## Context and Problem Statement

[ADR-0002](0002-bounded-contexts-as-top-level-modules.md) chose bounded contexts as top-level packages. Inside each context we still need a structure that isolates pure domain logic from I/O and frameworks.

## Decision Drivers

- Tests of business rules should not require databases or HTTP plumbing.
- The linter must be able to enforce a one-way dependency direction.
- The chosen shape should be familiar to anyone who has read about hexagonal / clean architecture, without requiring buy-in to a specific book.

## Considered Options

- **Three layers**: `domain/` → `application/` → `infrastructure/`, plus a `public/` barrel as the only export surface.
- **Two layers**: `core/` and `infra/`, no application layer.
- **No internal layering**, files grouped by feature only.

## Decision Outcome

Chosen option: **Three layers + `public/` barrel**.

- `domain/` — entities, value objects, domain events. Imports only `@demo/shared-kernel`.
- `application/` — use cases & inbound/outbound port interfaces. Imports `domain/` only.
- `infrastructure/` — adapters: in-memory repositories, ACLs to other contexts, event publishers. Imports `application/` and `domain/`.
- `public/` — a single re-exporting barrel that defines the package's external API. Each context's `package.json` points at `public/index.ts`.

Dependency rule: **inwards only**. `domain` knows nothing of `application` or `infrastructure`. `application` knows `domain` only.

### Consequences

- Good: business rules in `domain/` are pure and trivially testable.
- Good: the linter can enforce the layer rule by checking import graphs within a package.
- Good: `public/` makes it obvious which symbols are exported on purpose vs. internal.
- Bad: small contexts pay a fixed structural tax (four folders even for a handful of files). Acceptable for the fixture's pedagogical purpose.

## Pros and Cons of the Options

### Three layers + `public/`

- Good: clear inward dependency rule.
- Good: explicit external API surface.
- Bad: slight ceremony for tiny contexts.

### Two layers (core + infra)

- Good: simpler.
- Bad: muddies the line between "use cases" and "domain rules", which the linter wants to keep distinct.

### No internal layering

- Good: minimal.
- Bad: nothing to enforce; cross-cutting imports become invisible.
