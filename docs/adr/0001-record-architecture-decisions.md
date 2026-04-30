# 0001 — Record architecture decisions

- Status: Accepted
- Date: 2026-04-30

## Context and Problem Statement

This repo is a fixture for an external "AI pair architect" linter. The linter checks architectural rules, but the *reasons* for those rules cannot be encoded in lint configuration alone. We need a place where the rationale lives, is versioned with the code, and is small enough that contributors actually read it.

## Decision Drivers

- New contributors must be able to understand *why* the structure looks the way it does, not just *what* it is.
- The rules the external linter enforces must be traceable back to a written decision.
- We want a format that is text-based, reviewable in PRs, and tool-agnostic.

## Considered Options

- **MADR** — modern Markdown ADR template (Context, Decision Drivers, Considered Options, Decision Outcome, Pros/Cons).
- **Nygard's lightweight ADR** — original short format (Context, Decision, Status, Consequences).
- **Wiki / Notion** — outside the repo.

## Decision Outcome

Chosen option: **MADR**, because the explicit "Decision Drivers" and "Considered Options" sections force authors to write down the alternatives they rejected — which is the part future readers actually need.

### Consequences

- Good: ADRs travel with the code and survive tool migrations.
- Good: PR review is the discussion forum; no separate wiki to keep in sync.
- Bad: MADR is more verbose than Nygard. We accept this for the structure it imposes.

## Pros and Cons of the Options

### MADR

- Good: structured, encourages writing down alternatives.
- Bad: more sections than strictly necessary for trivial decisions.

### Nygard's lightweight ADR

- Good: minimal, fast to write.
- Bad: easy to skip "what we rejected", which is the most useful part later.

### Wiki / Notion

- Good: rich formatting, comments.
- Bad: drifts from code; access controls; not reviewable in PRs.
