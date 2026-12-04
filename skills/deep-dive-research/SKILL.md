---
name: deep-dive-research
description: >-
  Research a complex topic in depth by sending parallel research workers after
  separate angles, checking claims against primary sources, and writing a
  cited report. Use for broad surveys, market or landscape scans, literature
  reviews, due diligence, multi-angle investigations and exhaustive
  comparisons. Triggers: "deep-dive-research", "deep dive research", "research this",
  "comprehensive report", "literature review", "due diligence". Not for a
  quick factual lookup.
---

# Deep Research

Act as the lead researcher. Turn the request into a brief, send workers after
separate parts of it in parallel, check what they bring back, and write one
grounded report.

## 1. Write the brief

Before searching, turn the request into a short research brief: the
questions, definitions, time window, source priorities, the sections the
report must have, and a stop condition. Use
[references/brief.md](references/brief.md). Ask the user only about scope
that is genuinely ambiguous and would change the answer; otherwise state
your assumptions in the brief and go. Show the brief in one short block
before you start, unless the user asked you not to stop.

If the topic is unfamiliar, run one quick search first to map the landscape,
then write the brief.

## 2. Size the job

- A narrow question or a single fact: answer directly, or use at most 2
  workers.
- A broad topic: split it into 3 to 5 sub-questions that don't overlap.
  Give each one a distinct angle, time frame and source scope.
- On slow or high-reasoning models, cap it at 2 or 3 workers.

## 3. Gather in parallel

Start one worker per sub-question, all at once:

- In T3 Code, use `delegate_task` with the research role. Workers may run on
  different providers' models when an independent angle helps, for example
  a contested question.
- Elsewhere, use the harness's subagents (Claude Code `Agent`, Codex
  subagents, Antigravity `research` and `browser` subagents).
- With no subagents, work through the tracks yourself, one after another.

Give each worker its sub-question, the relevant part of the brief, and these
rules:

- A budget of 8 to 12 searches or tool steps. When it runs out, return the
  verified findings so far and the remaining gaps instead of looping.
- Check claims against primary sources (the paper, the filing, the
  changelog, the dataset), not search snippets or summaries of them.
- Return exact quotes or raw figures, each with its URL, for every key
  number and every claim the report may lean on.
- Use a browser for pages that need full reads, live data or a login, when
  one is available.
- Read-only: don't change files or post anything.

If the gemini-api CLI is installed and the user has agreed to the cost,
Gemini's managed Deep Research agent can run as one more track (see the
`gemini-api-cli` skill). Treat its output like any other worker's: check its
key claims.

## 4. Close the gaps

Read findings as they arrive; don't wait for every worker before you start.
If most workers have finished and one has stalled, cancel it and note the gap.
Run one targeted follow-up pass only if an important gap remains. For a
high-stakes or number-heavy report, start one fresh worker to verify the key
claims against their sources before you write.

## 5. Write the report

- Open with a two-sentence answer to the question.
- Then the sections the brief asked for, in plain words, with an inline
  link to the source for each claim or cluster of claims.
- Keep facts and interpretation apart, and say where sources disagree.
- End with a short **Unresolved** section: conflicts between sources, missing
  data, and what would change the conclusion.

Save a long report as a Markdown file (in the project's docs or research
folder if it has one, otherwise the scratchpad), and reply with the file's
path, the two-sentence answer and anything the user must decide. Keep a short
report in the reply.
