# 0002 — Bounded contexts as top-level modules

- Status: Accepted
- Date: 2026-04-30

## Context and Problem Statement

The repo's job is to *exhibit* module boundaries cleanly enough that an external architectural-rules linter can spot violations. The first decision is: what are the top-level modules?

Two natural axes exist:

- **By technical layer** (`api/`, `services/`, `repositories/`, `domain/`) — common in many starter repos.
- **By bounded context** (`catalog/`, `orders/`, `shipping/`) — DDD-style, "package by feature".

## Decision Drivers

- The linter needs to enforce rules like *"orders must not import shipping internals"* — those rules only make sense if contexts are first-class top-level units.
- Layer-by-layer organization tends to dissolve domain boundaries: a `services/` folder mixing order and shipment logic gives the linter nothing structural to grip.
- A small repo should still demonstrate the shape that scales.

## Considered Options

- **Top-level by layer**, with domain folders nested inside each layer.
- **Top-level by bounded context**, with layered structure inside each context.
- **Single flat package**, no top-level decomposition.

## Decision Outcome

Chosen option: **Top-level by bounded context**. Each context (`catalog`, `orders`, `shipping`) is its own npm workspace package. This makes context boundaries enforceable at the package level: tooling can inspect imports of `@demo/<context>` without parsing folder names.

### Consequences

- Good: a cross-context violation is a package-level import; trivial for the linter to detect.
- Good: a context can be moved to its own repo later with minimal churn.
- Bad: more boilerplate than a single package (per-context `package.json`, `tsconfig.json`).
- Bad: slightly heavier setup cost — accepted because this repo's purpose *is* to demonstrate that setup.

## Pros and Cons of the Options

### Top-level by layer

- Good: familiar from many tutorials.
- Bad: makes context boundaries invisible to tooling.
- Bad: domain logic for unrelated contexts ends up adjacent in the same folder.

### Top-level by bounded context

- Good: boundaries are package-level, machine-checkable.
- Good: matches the way the system is reasoned about ("the orders team owns…").
- Bad: more files for a small system.

### Single flat package

- Good: minimal setup.
- Bad: defeats the purpose of this fixture — there is nothing for the linter to enforce.
