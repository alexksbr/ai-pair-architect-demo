# ai-pair-architect-demo

A small TypeScript example project used as a **fixture** for a separate "AI pair architect" tool that lints architectural rules. This repo does **not** enforce the rules itself — it exists to *exhibit* a clean, opinionated structure that the linter can be pointed at.

## What it shows

- **Bounded contexts as top-level modules**: `catalog`, `orders`, `shipping`.
- **Layered architecture inside each context**: `domain` → `application` → `infrastructure`, with a `public/` barrel as the only export surface.
- **Cross-context integration via Anti-Corruption Layer and domain events**, never via direct domain imports.
- **A minimal `shared-kernel`** containing only generic primitives (`Money`, `Id<T>`, `DomainEvent`).
- **Composition only in `app/`** — the only package allowed to import more than one context.
- **Architecture Decision Records** (MADR format) in [`docs/adr/`](docs/adr/).

See [`docs/architecture.md`](docs/architecture.md) for the context map.

## Layout

```
packages/
  shared-kernel/   # Money, Id<T>, DomainEvent base
  catalog/         # bounded context
  orders/          # bounded context
  shipping/        # bounded context
  app/             # composition root + tiny CLI demo
docs/
  architecture.md
  adr/             # MADR-format decision records
```

## Running

```bash
npm install
npm run typecheck   # builds the project references
npm start           # runs the CLI demo (place an order → ship it)
```

Expected output is one placed order plus one shipment created in response to an `OrderPlaced` domain event.

## What this repo deliberately is not

- Not a runnable production app — no HTTP, no DB, no Docker.
- Not where architectural rules live — those belong in the linter project.
- Not test-heavy — a CLI smoke run is enough for a fixture this size.
