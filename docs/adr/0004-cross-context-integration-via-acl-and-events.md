# 0004 — Cross-context integration via ACL and domain events

- Status: Accepted
- Date: 2026-04-30

## Context and Problem Statement

`orders` needs product information owned by `catalog`. `shipping` needs to react when an order is placed. If we let either context import the other's domain model directly, every change in one ripples into the other and the bounded-context boundary is meaningless.

## Decision Drivers

- Each context's domain vocabulary should evolve independently.
- A linter should be able to detect a cross-context domain import as a clear violation.
- Integration must work in-process today; we should not paint ourselves into a corner if a context later moves to a separate service.

## Considered Options

- **Direct domain imports** — `orders/domain` imports `catalog/domain`.
- **Anti-Corruption Layer (ACL) for synchronous reads** — `orders` defines its own `CatalogPort` in its application layer; an adapter in `orders/infrastructure` implements that port over `@demo/catalog`'s public API.
- **Domain events for downstream reactions** — `orders` emits `OrderPlaced`; `shipping` accepts a context-local `RequestShipmentCommand`; the composition root translates between the two.
- **Shared database** — both contexts read each other's tables.

## Decision Outcome

Chosen option: **ACL for synchronous reads, domain events for downstream reactions**.

For `orders → catalog` (a read dependency), the ACL pattern keeps Catalog's `ProductDTO` from leaking past `orders/infrastructure/catalog-acl.ts`. The rest of `orders` only knows `CatalogSnapshot`, defined in its own application layer.

For `orders → shipping` (a reaction), `orders` publishes `OrderPlaced` and is done. `shipping` defines an inbound `RequestShipmentCommand` in *its* terms. The composition root (`app/main.ts`) is the only place that knows both event shapes and translates between them.

### Consequences

- Good: a linter can flag any direct cross-context domain import as a violation, with no false positives.
- Good: contexts can be extracted to separate services later; the ACL becomes an HTTP client, the in-process event bus becomes a message broker — but the call sites don't change.
- Good: changes to `catalog`'s internal model do not force changes in `orders` (only the ACL adapts).
- Bad: more types — `CatalogSnapshot` in `orders` duplicates fields from `ProductDTO`. This is intentional duplication; "shared types" would re-introduce coupling.

## Pros and Cons of the Options

### Direct domain imports

- Good: zero boilerplate.
- Bad: every Catalog refactor breaks Orders' compile.
- Bad: linter cannot tell intentional integration from accidental coupling.

### ACL + events

- Good: explicit, narrow integration points.
- Good: future-proof against extraction.
- Bad: more files; the duplication of fields between contexts is a feature, not a bug.

### Shared database

- Good: simple in the short term.
- Bad: every schema change is a multi-context change. Anti-pattern at any non-trivial scale.
