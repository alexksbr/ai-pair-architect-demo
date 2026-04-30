# Architecture Overview

This repo is a **fixture for an external architectural-rules linter**. The goal of the structure below is to make rule violations *structurally distinguishable* from valid imports — not to be a complete production system.

## Context map

```mermaid
flowchart LR
  subgraph App["app (composition root)"]
    Main[main.ts]
  end

  subgraph Catalog["catalog (BC)"]
    CatPub[public/]
    CatApp[application/]
    CatDom[domain/]
    CatInf[infrastructure/]
  end

  subgraph Orders["orders (BC)"]
    OrdPub[public/]
    OrdApp[application/]
    OrdDom[domain/]
    OrdInf[infrastructure/<br/>catalog-acl.ts]
  end

  subgraph Shipping["shipping (BC)"]
    ShpPub[public/]
    ShpApp[application/]
    ShpDom[domain/]
    ShpInf[infrastructure/]
  end

  Kernel[shared-kernel<br/>Money, Id, DomainEvent]

  Main --> CatPub
  Main --> OrdPub
  Main --> ShpPub
  OrdInf -. ACL .-> CatPub
  Main -. translates OrderPlaced .-> ShpPub

  Catalog --> Kernel
  Orders --> Kernel
  Shipping --> Kernel
```

Solid arrows: direct module dependencies.
Dashed arrows: integration through translation (ACL or event mapping in the composition root).

## Bounded contexts

| Context | Responsibility | Public API surface |
|---|---|---|
| `catalog` | Product info & pricing | `CatalogService`, `ProductDTO`, `ProductId`, `InMemoryProductRepository` |
| `orders` | Placing orders, emitting `OrderPlaced` | `PlaceOrderUseCase`, `CatalogPort`, `OrderPlacedEvent`, in-memory repo & publisher, `CatalogServiceAdapter` (the ACL) |
| `shipping` | Creating shipments from inbound requests | `RequestShipmentUseCase`, `RequestShipmentCommand`, in-memory repo |

## The flow

1. `app/main.ts` seeds two products in `catalog`.
2. `app/main.ts` builds a `PlaceOrderUseCase` whose `CatalogPort` is the ACL `CatalogServiceAdapter` — that adapter is the only place where `@demo/catalog` types touch `@demo/orders`.
3. Orders emits an `OrderPlaced` domain event after persisting.
4. `app/main.ts` subscribes a translator that maps `OrderPlaced` → `RequestShipmentCommand` and calls `RequestShipmentUseCase`. Shipping has zero knowledge of Orders.
5. Shipping persists a `Shipment` and the CLI prints both results.

## What rules a linter could enforce here

These rules belong to the *external* linter project. The shapes below exist on purpose so the linter has positive and (intentionally easy-to-write) negative examples.

- **R1 — Context isolation.** A bounded-context package may only import another context through that context's package entry point (`@demo/<ctx>`). Reaching into `dist/domain/...` or `src/domain/...` is a violation.
- **R2 — Layer dependency direction.** Within a context: `infrastructure → application → domain`. `domain` imports nothing from its own context's other layers. `application` imports `domain` only.
- **R3 — No cross-context domain coupling.** A context's `domain/` and `application/` may not import any other context. Only `infrastructure/` adapters may, and only to implement an inbound port.
- **R4 — Shared kernel is tiny.** `@demo/shared-kernel` exports only generic primitives (`Money`, `Id`, `DomainEvent`); it imports from no context.
- **R5 — Composition only in `app/`.** Only `@demo/app` may import more than one `@demo/<ctx>` package.

See [`adr/`](adr/) for the decisions behind each rule.
