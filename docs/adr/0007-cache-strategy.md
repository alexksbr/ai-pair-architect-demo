# 0007 — Cache strategy for catalog reads

- Status: Accepted
- Date: 2026-05-02

## Context and Problem Statement

`orders` calls into `catalog` through the ACL on every line item lookup during `PlaceOrderUseCase.execute`. Catalog reads dominate the hot path. We want to cache product snapshots near the ACL so repeated lookups within a single request — and across requests within a short window — don't re-traverse the catalog repository.

## Decision Drivers

- Reduce latency on `PlaceOrderUseCase` by avoiding redundant catalog reads.
- Keep the cache invisible to `orders/application` — caching is an infrastructure concern.
- Stale price exposure must stay below the threshold the business has agreed to (currently 60 seconds).

## Decision Outcome

Chosen option: **In-memory TTL cache inside `packages/orders/src/infrastructure/catalog-acl.ts`**, keyed by `productRef`, with a 60-second TTL.

The cache wraps the existing `CatalogServiceAdapter`. On a hit, the snapshot is returned without calling `@demo/catalog`. On a miss or expiry, the adapter calls through and stores the result. The cache is per-process and is cleared at startup; no warm-up.

### Consequences

- Good: catalog read volume drops to roughly one call per `productRef` per minute per process.
- Good: no changes to `orders/application` or `orders/domain`.
- Bad: a price change in catalog can be invisible to orders for up to 60 seconds.
