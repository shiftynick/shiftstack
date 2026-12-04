# Delegation and model selection in T3 Code

## Primitives

Tool names below are the bare T3 names. In Claude they are prefixed `mcp__t3-code__`; load them
with `ToolSearch` before first use.

| Need | Use |
|---|---|
| See what models exist right now | `orchestrator_capabilities`, once per thread, before the first `delegate_task`. Use `search` to find models not in the short list. |
| Same-provider child, same settings, result needed this turn | Native subagent. Claude: `Agent` with `run_in_background: false`. Codex: `spawn_agent`, then wait. |
| Different provider or family, custom effort, background work, or a separate checkout | `delegate_task` with `target.providerInstanceId`, `target.model`, and `target.options` (for example `{effort: "high"}` or `{reasoningEffort: "high"}`). |
| Beam candidates that must not collide | `delegate_task` with `isolation: "worktree"`, one per candidate. |
| A builder in a repo the user or other sessions are working in | `delegate_task` with `isolation: "worktree"`, so the shared checkout's branch does not move. |
| A judge verdict needed before continuing | `delegate_task` with `mode: "wait"` and `role: "review"`. |
| Stop a child you replaced or no longer need | `task_cancel`. Never `t3_thread_interrupt` on a child thread. |
| A new review or re-check | A new `delegate_task`. Never `t3_thread_send` to an old child. |
| Waiting on your own background command | `t3_background_wait` with its task ID. |
| Fan out a whole workflow script | `Workflow`, only if the user explicitly asked for a workflow or said "ultracode". Otherwise describe it and its rough cost, and ask. |

Rules:

- Children get **only** the `task` text. Every brief is self-contained: the target path, the
  absolute path to `$HC/IDEAL_STATE.md` (or the relevant excerpt), the one criterion to move,
  constraints and forbidden side effects, and what to return. Never include held-out criteria:
  builders read copies of the ideal state and any shared documents with held-out items removed.
- Ask for a structured return: what changed, files touched, which criteria the child believes it
  moved, and anything unverified or contradictory it noticed in the ideal state. Score the
  result yourself; never accept a child's self-reported score.
- Don't poll (`task_status` loops, `sleep`, Monitor, ScheduleWakeup). Follow the `next` field the
  delegate returns.
- If a provider or model the plan names is unavailable, say so and re-propose. Never silently
  switch.
- Keep concurrent children within the approved budget (T3 allows up to 20 per batch).

## Roles

| Role | Job | Model guidance |
|---|---|---|
| Orchestrator | Intake, ideal state, scorecard, orchestrator checks, accept or reject, monitoring delegates, improving the climb, user checkpoints | The calling thread. Never delegate any of these. |
| Researcher (optional) | Finds examples and recommendations before the ideal state is written | Strong model with web access. Writes `$HC/research.md`. |
| Builder | Makes one candidate change against one criterion | Strong coding or writing model. In beams, mix families. |
| Judge | AI evals: rubric, pairwise, taste, fact check | A different family from the builder of the candidate being judged. Flagship tier for final verdicts. |
| Bulk checker | Claim extraction, triage, language-aware format checks | Cheapest fast tier. |
| Red team (optional) | Attacks the scorecard to find holes | Different family from the orchestrator. High effort. |

## Monitoring delegates

The orchestrator improves the climb by watching what delegates do. Without polling:

- Read every returned result in full, not just the verdict line.
- When a result looks off (a builder claims success that your checks contradict, a judge's
  evidence does not support its verdict, or a child flags confusion), open its thread with
  `t3_thread_read` to see how it reasoned.
- Check that judges looked at all the evidence. Have them report what they opened, and re-run a
  judge that made far fewer tool calls than its peers.
- Before blaming a delegate for a regression, re-read the brief you gave it.
- Track per-round patterns in `$HC/LOG.md`: judge agreement, which families win, and which
  criteria resist. These feed the Phase 5 signals in `SKILL.md`.
- A delegate that goes off-brief is cancelled with `task_cancel` and re-briefed through a new
  `delegate_task` with a sharper brief.

## Model families (roster as of 2026-10-29; re-check with `orchestrator_capabilities`)

| Family | Provider instance | Flagship (build, judge) | Mid | Fast or cheap (bulk) |
|---|---|---|---|---|
| Claude | `claudeAgent` | `claude-opus-5-5`, `claude-fable-5-1` | `claude-sonnet-5-5` | `claude-haiku-5-5` |
| GPT | `codex` | `gpt-6.1-sol` | `gpt-6-astra`, `gpt-6.1-terra` | `gpt-6-luna` |
| Gemini | `antigravity` or `cursor` | `gemini-4-argon` (cursor) | | `gemini-3.8-flash-*` (antigravity) |
| Grok | `cursor` | `grok-4.7` | `grok-4.6` | |
| Cursor | `cursor` | | `composer-2.5` | |

Tiering within the GPT family is inferred from version and effort range; confirm it with the user
the first time and update this table if it is wrong. Disabled providers (`grok`, `opencode`, `fx`,
`muse`, `pi` at last check) can't run children.

Effort: builders on hard criteria use `high` or above; judges use `high` for final verdicts and
`medium` for triage; bulk checkers use `low`. Raise effort before switching to a bigger model when
a builder is close but sloppy.

## Default delegation plans

Propose one of these in Phase 3 and adjust it to the budget.

**Lean** (small target, cheap evals, tight budget)
- Builder: the orchestrator itself, or one native same-family subagent.
- Judge: one flagship from another family, through `delegate_task` with `mode: "wait"`.
- No beam, no red team.

**Standard** (most climbs)
- Builders: 1 flagship from the session's family; switch family on a plateau.
- Judges: 1 flagship from another family; a two-family panel for gates.
- Bulk: a fast-tier model for claim extraction and triage.
- Beam of 3 (three families, worktrees) only after a plateau.

**Wide** (large search space, user approved a high budget)
- Beam of 3 to 5 per round across Claude, GPT, and Gemini or Grok, each in its own worktree.
- Two-family judge panel, plus a pairwise tournament to pick the round winner.
- Red team on the scorecard at the start and after every check change.

In the proposal table, state for each role: model, provider instance, options, isolation, count
per round, and why that family (for example, "GPT judges because Claude builds").
