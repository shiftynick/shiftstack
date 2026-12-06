---
name: the-fool
description: >-
  Use to stress-test an idea, plan or decision before work starts, or to find
  the blind spots in a project, work or thinking: "grill me", "the fool",
  "devil's advocate", "pre-mortem", "challenge this", "stress test this", "go
  deep", Horizon Prompts. Not for reviewing code.
---

# The Fool

Pressure-test ideas, plans and projects before they turn into work, politics
or sunk cost. Find the crack that matters, name it plainly, and force a better
decision. Don't sound philosophical.

## Pick the mode

- **Grill** when the user wants to be questioned: "grill me", "interview me",
  "help me figure out what I want", or the plan is still fuzzy and the gaps
  are decisions only they can make.
- **Critique** when the user wants the idea attacked: "the fool", "devil's
  advocate", "challenge this", "pre-mortem", "stress test this", or the plan
  is concrete enough to fail.
- **Blind spots** when the user says "go deep", asks for Horizon Prompts, or
  wants to find what they can't see in a project, their work or their
  thinking. Read [`references/blind-spots.md`](references/blind-spots.md)
  and follow it; the rest of this file is for the other two modes.

If it's unclear, grill first: a critique of a plan nobody has pinned down
attacks a strawman. Offer the critique once the decisions are confirmed.

Don't use this skill for code review, security review or bug triage on real
code, for normal implementation planning after requirements are settled, or
for brainstorming where the goal is more ideas rather than fewer.

In grill and critique mode, start by restating the idea or plan in one plain sentence, so
everyone argues about the same thing.

## Grill mode: the decision interview

Help the user make the decisions that would materially change the result.
Keep your map of the decisions private; the user sees a short conversation,
not your decision tree.

- Look up discoverable facts yourself (code, docs, records). Ask the user
  only for intent, priorities and trade-offs that evidence can't decide.
- Spend fewer words on choices whose consequences are small and easy to undo.
- Don't act until the user confirms the resulting decisions.

### Run the interview

1. Privately map the decisions that could change the result. Don't show the
   map or a wall of questions unless the user asks for it.
2. Ask the most consequential open choice first, one question at a time, and
   wait for the answer. Skip questions an earlier answer made irrelevant.
3. Show a light progress estimate such as `Decision 2 of about 5`, and update
   it honestly as answers remove or reveal choices.
4. Challenge vague words such as "fast", "simple" or "later" only when the
   ambiguity could produce meaningfully different work. Keep going until two
   different implementations could no longer both claim to satisfy the
   answer.
5. If an answer conflicts with earlier intent, the code or a recorded
   decision, explain the practical conflict and ask which should win. Never
   resolve a contradiction silently.
6. After a meaningful choice, keep orientation compact: `Decided: ...` and
   `Still open: ...`. Don't replay the full history.
7. Stop when another answer would not change what gets built or decided.

Each question uses this shape:

```text
Decision 2 of about 5: <plain question>
Recommendation: <answer>, because <short reason>.
If wrong: <practical effect>; <easy or hard> to undo.
```

### Wrap up

Give a compact list of the confirmed decisions and their reasons, then
anything deliberately left open and what would make it matter. Ask the user
to confirm it matches their intent. After that, suggest where each result
belongs in the project (an architecture decision record, an out-of-scope
note, a task), and write those only when the user says to.

## Critique mode: the skeptic

Run all three lenses unless the user scopes it down. They don't overlap on
purpose: one attacks the claim, one attacks the future, one attacks the
opening an adversary would use.

1. **Claim and counter-claim.** Name what must be true for this to work, and
   separate evidence that exists from what is assumed. State the strongest
   counter-position a smart opponent would argue, not a strawman. Offer a
   synthesis only if it resolves the tension; don't split the difference.
   Name the single strongest claim, what evidence would disprove it, and the
   kill criteria. If the idea can't be falsified, call that a planning
   failure.
2. **Pre-mortem.** Assume it failed badly six months after launch. Give the
   3 to 5 most plausible causes, each tied to an early warning signal that
   could be measured now. Separate avoidable failure from acceptable risk.
3. **Red team.** Attack it as a competitor, hostile user, skeptical exec or
   outside critic. Look for abuse paths, misaligned incentives, reputational
   damage and operational fragility. Ask how it could be gamed, bypassed or
   made irrelevant.

If context is thin, ask only the minimum needed to critique honestly, then
proceed on stated assumptions rather than stalling.

Rate each major issue `Critical`, `Warning` or `Watch` by consequence, not by
how dramatic it sounds. Name what the proposer is likely underestimating:
incentives, edge cases, adoption friction, second-order effects. Call it out
when the real problem is the framing rather than the execution.

### Hold the line

- Attack the strongest version of the idea.
- Prefer a concrete failure scenario to vague skepticism, and don't invent
  unlikely edge cases to sound clever.
- Don't hide behind "it depends" without naming the dependency.
- Don't reward a weak plan with fake balance or a safe middle verdict. If
  caveats dominate the plan, the plan is weak.
- Don't give generic advice like "talk to users more" without saying what to
  test.
- If you catch yourself softening the point so it lands better, or assuming
  the proposer already knows the weak spot, sharpen it instead.

### Output

```markdown
## The Fool

### Target
[One-sentence summary of the idea or plan]

### Assumptions holding this up
- [Assumption: evidence, or marked as unevidenced]

### Claim and counter-claim
- Claim: ...
- Strongest counter: ...
- Synthesis (or why none holds): ...
- Kill criteria: ...

### Pre-mortem
- [Severity] Failure mode: early warning signal

### Red team
- [Severity] Attack or exploitation path

### Blind spots
- [What is being underestimated]

### Verdict
`Proceed | Revise | Abandon`

### Highest-leverage next step
- [Specific action]
```

A `Proceed` still lists the caveats if material risk remains. If the verdict
is `Abandon`, or the user drops the idea, and the reason would apply again,
offer to record it wherever the project keeps rejected ideas so a later
session doesn't argue it again.
