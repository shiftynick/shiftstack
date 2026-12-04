---
name: council
description: Trigger this if the user says 'council'.
---

# Council

Before an audit, address outstanding PR comments, fix known issues, and run
relevant checks. Give council the updated implementation; do not defer known
fixes until reviews return. If the user wants to discard the implementation
and explore new ideas, skip fixes to code being replaced.

Bring in three delegates to help with the user's request, usually for review
or feedback. Run each one at high reasoning effort.

## Council members

The default council is:

- Gemini 4 Neon
- GPT 6.2 Astra
- Claude Fable 5.2

If the user names different council members, or asks to add, drop, or swap
one, use their choice instead of the defaults for that request.

In T3 Code, use `orchestrator_capabilities` to resolve the models, then
`delegate_task` to start one delegate per model in parallel. Elsewhere, use
the harness's subagent tools. If a council member is unavailable, report it
instead of substituting another model.

## Running the review

Give each delegate the request and relevant context. For review or feedback,
keep their work read-only. Collect their responses and summarize the useful
findings, disagreements, and recommended next steps.

Do not wait idle. When a result arrives, check its findings against the code
at once and decide what to fix while the other delegates run. Do not edit
files while a delegate still reviews the same checkout. If the user's
instructions mark a delegate as non-blocking, do not wait for it; treat a
late result as feedback and do not record its score.

For a code review, ask each delegate for a score out of 10.
Count each full review pass as one round.
A fresh review after fixes starts a new round.

## Iterating on the results

Only hillclimb on council results (fix, re-review, and repeat until the
delegates reach a target score) when the user clearly asked for it, for
example by naming a target score or saying to keep going until council is
satisfied. If it is not clear whether the user wants that, stop after the
first round, report the results, and ask the user before starting another
round. When asking, propose a target score (for example 9/10 from every
delegate) and a round limit.

When hillclimbing, make only the changes you agree with, then request a fresh
review. Stop when every delegate meets the target, when the round limit is
reached, or when scores stop improving, and say which one happened.

Do not let repeated reviews result in scope creep. It is your job to fight to
keep scope limited.

## Reporting

If the work ends in a pull request, put the results in the PR description.
Put this section before the model and harness line at the end:

```markdown
## Council review

Rounds: 2

| Delegate | Round 1 | Round 2 |
| --- | --- | --- |
| Gemini 4 Neon | 7/10 | 9/10 |
| GPT 6.2 Astra | 8/10 | 10/10 |
| Claude Fable 5.2 | 7/10 | 9/10 |
```

If a delegate gives no score, write `no score`. Do not invent one.
If the PR is open, edit the description. Do not post a comment for this.
If there is no PR, put the same results in the final reply only.
