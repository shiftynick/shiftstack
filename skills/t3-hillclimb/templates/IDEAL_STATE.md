# Ideal State: <target name>

Revision: 1 (<date>). Ephemeral: lives in `$HC` and is deleted when the climb ends.
Revisions are logged in `$HC/LOG.md`.

## Telos

Why this matters, who it is for, and the larger goal it serves.

## Current state

What exists now, what is wrong with it, and where it lives.

## Ideal state

What done looks like, in the user's words as much as possible. Describe WHAT, not HOW.

## Anti-goals

What it must never do or become.

## Constraints

Off-limits areas, allowed dependencies, style, forbidden side effects, environment, and how
uncommitted work and shared checkouts are handled.

## Ideal State Criteria

| ID | Criterion (binary, verifiable) | Gate or weight | Check type | Run by | How | Held out |
|---|---|---|---|---|---|---|
| ISC-1 | | gate | functional | orchestrator | `<command>` | no |
| ISC-2 | | 3 | rubric | judge (<family>) | rubric below | no |

## Rubrics

Written anchors for each judge-checked criterion.

## Stop conditions

- Target: all gates pass, score ≥ <x>, and every rubric criterion ≥ <floor>. With every binary
  criterion passing, this target needs a rubric mean of <y>.
- Max iterations: <n>. Time box: <t>.
- Plateau: 3 rejections on one criterion, escalate; 3 more, check in with the user.

## Checkpoints

When the user wants to see progress.

## Assumptions to confirm

Anything marked *assumed* during intake.
