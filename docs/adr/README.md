# Architecture Decision Records

This directory uses the [MADR](https://adr.github.io/madr/) format.

## When to write an ADR

Write one when you make a decision that:

- shapes how modules depend on each other,
- introduces or removes a bounded context,
- changes how contexts integrate (ACL, events, shared kernel, …),
- locks in a constraint future contributors should not silently undo.

Skip an ADR for purely local refactors, library upgrades, or cosmetic changes.

## Process

1. Copy [`template.md`](template.md) to `NNNN-short-kebab-title.md` (next number).
2. Open as `Proposed`. Discuss in PR.
3. On merge, set status to `Accepted`. Don't edit accepted ADRs in place — supersede them with a new ADR that links back.

## Index

| # | Title | Status |
|---|-------|--------|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | Accepted |
| [0002](0002-bounded-contexts-as-top-level-modules.md) | Bounded contexts as top-level modules | Accepted |
| [0003](0003-layered-architecture-within-a-context.md) | Layered architecture within a context | Accepted |
| [0004](0004-cross-context-integration-via-acl-and-events.md) | Cross-context integration via ACL and domain events | Accepted |
| [0005](0005-minimal-shared-kernel.md) | Minimal shared kernel | Accepted |
