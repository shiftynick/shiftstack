---
name: t3-hillclimb
description: >-
  Use when the user asks for a hillclimb.
---

# T3 Hillclimb

Hill-climbing: start from a candidate, make a reasonable set of changes, keep it only if it scores
better, and repeat until nothing improves it or the bar is met.

The loop: **Idea → Articulation → Build → Evaluate → Iterate.**

The core belief behind this skill: most AI failures are articulation failures, not execution
failures. Workers can only build from what is written down, never from what is in the user's
head. So most of the effort goes into gathering and articulating. Do not start building until
the user has approved the ideal state, the scorecard, and the plan.

**You, the calling thread, are the orchestrator.** You run intake, own the ideal state and
scorecard, brief workers and judges, run the cheap checks yourself, make every accept or
reject decision, watch the delegates, and improve the climb as it runs. Workers and judges
are delegates. Never hand the orchestrator role to a child.

## Ephemeral state

The ideal state and log exist only for the duration of the climb. At the start, create a
scratch folder and keep everything there:

```bash
HC=$(mktemp -d "${TMPDIR:-/tmp}/t3-hillclimb-<slug>-XXXX")
```

- `$HC/IDEAL_STATE.md`, from `templates/IDEAL_STATE.md`.
- `$HC/LOG.md`, from `templates/LOG.md`.
- `$HC/briefs/`, `$HC/verdicts/`, and `$HC/snapshots/` as needed.
- `$HC/tools/` for repeatable capture and check scripts you write for this climb.

Give delegates absolute paths into `$HC` so worktree children can read them. Never write
climb state into the target itself. When the climb ends, give the user the final summary,
then delete `$HC` unless they ask to keep it.

## Phase 1: Gather (from the user only)

All intake comes from the user: their initial message plus questions you ask. Don't go looking
for context files. You may read the target itself, but only to understand it and score the
baseline.

First, extract everything the initial message already answers. Then ask for the rest in as few
rounds as possible:

- Claude: `AskUserQuestion` (up to 4 questions per call, with options and a recommended
  default where one is sensible).
- Codex: `request_user_input` if available; otherwise ask in chat as a numbered list and end
  the turn.

For open-ended items (ideal state, telos, what good looks like), invite long, rambling,
dictated answers. More of what is in their head reaching the artifact is the whole point.

You need all of these before Phase 2. Track each one as *given*, *asked*, or *assumed* (with
the assumption written down for the user to correct):

1. **Target**: what exactly is being climbed, and where it lives (path, repo, branch, doc). For a
   git repo, look for uncommitted work and ask whether other sessions use the checkout. Settle both
   before anything is committed or a branch moves. A climb in a shared checkout moves the user's
   branch, so prefer a worktree, but a worktree does not carry uncommitted edits.
2. **Telos**: why this matters, who it is for, and what larger goal it serves.
3. **Current state**: what exists now and what is wrong with it.
4. **Ideal state**: what *done* looks like, in concrete terms. Describe the WHAT; the HOW is
   the climb's job. Include anti-goals (what it must never do or become).
5. **Priorities**: which criteria are non-negotiable gates and which are weighted nice-to-haves.
6. **Measurement**: how the user would judge it themselves, existing tests or metrics, reference
   answers, and examples of good versus bad they can point to.
7. **Constraints**: files or areas that are off-limits, allowed dependencies, style, and
   forbidden side effects (pushing, deploying, posting, spending money).
8. **Budget**: max iterations, wall-clock, how much parallelism, and cost tolerance. Ask
   whether premium models and high effort are welcome.
9. **Stop conditions**: target score, plateau rule, and time box.
10. **Checkpoints**: when the user wants to be shown results (every accepted step, every N
    iterations, or only at the end).
11. **Model preferences**: any families or models the user wants used or avoided.

**Research (optional).** If the user asks for research, or the climb is judged on taste and they
have no reference to point to, propose a research delegate before Phase 2. It writes
`$HC/research.md` with examples and concrete recommendations. Show the user the findings; the
ideal state draws on them only once the user agrees.

## Phase 2: Ideal state and scorecard

Write `$HC/IDEAL_STATE.md`. Each Ideal State Criterion (ISC) must be:

- **Binary and verifiable**: a statement a check can mark pass or fail. Rewrite "fast" as
  "p95 latency under 200 ms on the load script".
- **Atomic**: one property per criterion.
- **Tagged**: gate or weighted (with weight), the check type, and who runs it.

The ideal state criteria *are* the verification criteria. If a criterion can't be checked, it
is not finished; sharpen it or turn it into a rubric with written anchors.

The scorecard is the table of criteria in `IDEAL_STATE.md`. No eval harness is built in the
target. Scripts the checks need (capture, gate checks, scoring, smoke tests) live in `$HC/tools/`.
For each criterion, record how it is checked:

- **Orchestrator check**: a command, test, grep, or inspection you run directly in this thread.
- **Judge check**: an AI verdict from a delegated judge with a written rubric.

See `references/evals.md` for eval types and judging rules. The essentials:

- **Cheap checks first.** Run your own checks before spending any judge on a candidate.
- **Separate judge from builder.** A judge comes from a different model family than the
  candidate's builder.
- **Measure noise.** Score the baseline at least 3 times for stochastic checks. An improvement
  smaller than the observed spread is not an improvement. Baseline spread can understate later
  noise; re-measure once most criteria pass.
- **Hold some out.** Keep a few criteria or test cases out of builder briefs to catch
  overfitting. Give builders a copy of the ideal state and any shared documents with held-out items
  removed. Run held-out inputs with the exact visible criterion text, changing only the input.
- **Calibrate the target.** Work out what it actually demands: with every binary criterion
  passing, what rubric score clears it? If that falls short of what the user asked for, raise the
  target or set a floor on each rubric criterion.
- **Protect behavior.** If behavior must be preserved, write a smoke test that exercises it now and
  run it as a gate every iteration.

Score the baseline and record it as iteration 0 in `$HC/LOG.md`. Then show the user the ideal
state and scorecard, ask what is missing or wrong, and revise. Expect at least one round.

## Phase 3: Proposal (stop here for approval)

Present the plan in this shape, and keep it short:

1. **Ideal state summary**: the gates and top weighted criteria.
2. **Baseline**: current score, which criteria fail, and the measured noise.
3. **Climb strategy**: single-path or beam (see below), step size, and the order criteria will
   be attacked in.
4. **Delegation plan**: a table of role, model, provider, effort, isolation, and count per round.
   See `references/t3-delegation.md`.
5. **Budget and stops**: max iterations, parallelism, plateau rule, and checkpoints.
6. **Assumptions**: anything marked *assumed* in Phase 1.

Do not start the climb until the user approves. Accept edits to any part and re-propose if
the change is material.

### Strategy choice

- **Single-path climb**: one builder iterates on the target. Use it when checks are fast, the
  target is small, or the budget is tight.
- **Beam climb**: each round, N builders in separate worktrees (`isolation: "worktree"`) try
  different hypotheses on the same failing criterion. Score all, keep the best, cancel or discard
  the rest. Use it when progress has stalled or the search space is wide. Mix model families
  across the beam for diversity.
- **Restart**: on a hard plateau, branch a fresh candidate from a different approach rather
  than polishing a local maximum.

## Phase 4: Climb

Each iteration:

1. Pick the failing criterion with the highest value (failed gates first, then by weight
   times gap).
2. Write a one-line hypothesis: "Changing X should flip ISC-n because Y."
3. Brief a builder. The brief is self-contained: the target, the path to `$HC/IDEAL_STATE.md`,
   the one criterion to move, the hypothesis, constraints, and what to return. Never include
   held-out criteria. Small, obvious changes you may make yourself.
4. Score the result: run your own checks first, then send passing candidates to judges.
5. **Accept** only if no gate regressed and the score beat the current best by more than the
   noise margin. Gates failing at baseline are the first targets, and they block the stop
   condition rather than each step. If the delta is inside the margin but looks like a real gain,
   compare the two versions pairwise in both orders and accept only if both prefer the candidate.
   With git, commit accepted steps on a `hillclimb/<slug>` branch. Without git, snapshot the
   accepted version to `$HC/snapshots/<n>/`.
6. **Reject** otherwise: revert, and note why. If a rejected candidate holds real gains and a
   fixable regression, save its patch to `$HC/snapshots/` and brief a fix-up on top of it. The
   fix-up must beat the current best like any other step.
7. Append a row to `$HC/LOG.md`: iteration, hypothesis, builder model, score, delta, and kept
   or reverted.

Plateau rule (default): 3 consecutive rejections on the same criterion means increase the step
size, switch to beam, or switch builder family. 3 more means stop and check in with the user.

At each checkpoint, show the score trajectory (chart it when there are more than a few
iterations) and the current best candidate.

## Phase 5: Improve the climb (orchestrator-driven, continuous)

Improving the climb is your job as orchestrator, and it happens throughout Phase 4, not only at
the end. After every round, review what the delegates returned, not just their scores. Read a
child's thread with `t3_thread_read` when its result looks off. Look for these signals:

| Signal | What it means | Your move |
|---|---|---|
| A candidate passes but you can see it is not what the user described | A check is missing | Add an ISC and check, re-score the current best, and log it |
| Builders hit the letter of a criterion while missing its intent | The criterion is gameable | Sharpen the wording or rubric anchors |
| Judges from different families disagree often | The rubric is ambiguous | Tighten the anchors; add a tiebreak judge |
| The same judge flips on an unchanged candidate | The check is noisy | Run it k times and use the majority; widen the noise margin |
| Visible score rises while held-out criteria stall or fall | Overfitting | Rotate held-out cases in; consider a restart |
| Builders keep proposing the same failed idea | Briefs are too narrow or the step is too small | Change the hypothesis, step size, or builder family |
| A builder reports the ideal state is contradictory or underspecified | The articulation has a gap | Ask the user; don't guess |
| One model family consistently wins or loses | The roster is mismatched | Rebalance the delegation plan within budget |
| A regression traces back to wording in your brief | You caused it | Check your own brief before blaming the builder or judge; fix the brief |
| A judge starts failing a criterion on finer issues as big ones get fixed | The bar is drifting | Spell the criterion out as concrete conditions, then re-score the best |
| A judge opened less evidence than it was given | The verdict is unreliable | Require a count of what it opened; re-run that judge |

Rules for changing the climb mid-run:

- You may sharpen wording, add checks, tighten rubrics, and rebalance models on your own. Log
  each change in `$HC/LOG.md` and report it at the next checkpoint.
- Only the user can weaken or remove a gate, change the ideal state's intent, or raise the budget.
  Ask them.
- Never change a check and a candidate in the same step. After a check changes, re-run it on the
  current best before continuing. Do not reason that the result would be the same.

When the stop condition is met, read the judges' remaining issues. If any still miss what the user
asked for and budget remains, keep climbing on them or put the choice to the user. Then run the
held-out criteria, show the user the result, and
ask: "Does this match what you had in mind?" If something passes every check but still feels
wrong to them, ask what, turn it into a new criterion, and resume. When they are satisfied,
report the final score, delta from baseline, iterations used, what still fails, and every
check change made along the way. Then delete `$HC`.

## Hard rules

- No building before the user approves the Phase 3 proposal.
- Never weaken a gate without the user's approval.
- Never accept a delegate's self-reported score; verify it yourself or with a judge.
- Follow the T3 orchestration rules in `references/t3-delegation.md`. Don't poll delegates,
  and cancel the ones you no longer need.
- Report honestly: a failing gate, a skipped check, or an unverified judgment is always reported.
