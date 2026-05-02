# Glossary

The ubiquitous language of this codebase. Terms are scoped to the bounded context that owns them; cross-context use must go through translation (ACL or event mapping in `app/`).

## Catalog

- **Product** — A sellable item known to the catalog. Identified by a `ProductId`. Owns its name and current `Price`.
- **SKU** — Stock-keeping unit; the human-readable code identifying a `Product` variant. Externally meaningful, but not the entity identity.
- **Price** — The amount a `Product` is currently offered for. Modeled as `Money`. Catalog is the source of truth — Orders never invents a price.
- **ProductDTO** — The shape Catalog exposes through its `public/` barrel. Contains only fields safe for other contexts to read.

## Orders

- **Order** — Aggregate root for a customer's intent to purchase. Composed of one or more `LineItem`s. Emits `OrderPlaced` when persisted.
- **LineItem** — A `(ProductId, quantity, unitPrice)` triple inside an `Order`. The `unitPrice` is captured at order time so later catalog changes don't mutate history.
- **OrderPlaced** — Domain event emitted by Orders after an `Order` is successfully persisted. Carries enough data for downstream contexts to act without calling back into Orders.
- **CatalogPort** — Inbound port owned by Orders describing the catalog data Orders needs. Implemented by an ACL adapter, never by Catalog directly.

## Shipping

- **Shipment** — Aggregate root representing the fulfillment of a request to ship goods. Created from a `RequestShipmentCommand`; has no knowledge of `Order`.
- **TrackingNumber** — Identifier assigned to a `Shipment` for external lookup. Distinct from the `Shipment` entity id.
- **RequestShipmentCommand** — The input message Shipping accepts. The `app/` translator maps `OrderPlaced` into this command — Shipping never imports from Orders.

## Shared kernel

- **Money** — Value object pairing an integer minor-unit amount with a currency code. The only currency/amount type used across contexts.
- **Id\<T\>** — Branded identifier type parameterized by the entity it identifies (e.g. `Id<Product>`, `Id<Order>`). Prevents accidental cross-type id mixing at compile time.
- **DomainEvent** — Base shape for all domain events: a name, an occurrence timestamp, and a payload. Concrete events (e.g. `OrderPlaced`) extend it within their owning context.

## Cross-cutting

- **Bounded context (BC)** — A package under `packages/` (`catalog`, `orders`, `shipping`) that owns a slice of the domain language. Terms only mean what their owning BC says they mean.
- **Anti-corruption layer (ACL)** — An adapter inside one BC's `infrastructure/` that translates another BC's public types into this BC's port shape. The only place foreign types are allowed to touch local domain code.
