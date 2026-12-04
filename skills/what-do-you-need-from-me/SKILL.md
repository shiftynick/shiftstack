---
name: what-do-you-need-from-me
description: Invoke this skill when the user asks you to get everything that is needed from them at this time, for example "what do you need from me", "anything you need from me?", "what is waiting on me", or "get my decisions". Also invoke it whenever you need something from the user before you can continue, such as a decision, an approval, or information only they have. Gathers every open decision and asks them all through the ask tool, with enough context that someone who has been away can answer.
---

# What do you need from me

The user wants to clear everything that is waiting on them, in one sitting.
Find every decision that is genuinely theirs, then ask all of them through
the ask tool. Write each question so that a person who has been away for
days, and remembers nothing of this work, can answer it correctly without
asking you anything first.

If you started this yourself because you need something from the user, still
gather everything else that is open for them and ask it all at once, so they
are interrupted only once.

## 1. Gather before asking

Collect every open item that only the user can settle:
- questions you or your workers raised and parked for them;
- approvals they own, such as spending, merges that need their sign-off,
  queueing work, credentials, or anything outward-facing or hard to undo;
- choices where you made a provisional call that they should confirm;
- open questions recorded in issues, PRs, notes or handoff files for this
  project.

Leave out anything you can settle yourself from the code, the records or a
sensible default. Settle it, and mention it in one line afterwards. If there
is truly nothing, say so in one sentence and stop.

Order the questions by consequence: deadlines and blockers first, then
anything that unblocks work, then anything that only changes plans.

## 2. Write each question so it stands alone

The ask dialog may be the only thing on the user's screen. Each question
must carry its own context:
- **What it's about**, in plain words. Name things fully, such as "the
  imports work (#1881)", not just "#1881" or an internal nickname.
- **Where things stand now**: what happened, what is blocked or waiting, and
  any deadline ("the change stops at 16:18 UTC if unanswered").
- **Why it's theirs**: say so briefly when that isn't obvious.

Keep it short. One or two sentences of context usually do. Don't use
abbreviations, rule numbers or jargon the user would have to decode. Define
a term the first time you use it, or leave it out.

## 3. Write the options

- Give real, mutually exclusive options, within the ask tool's limits.
- Each option says what you will do if it's chosen, and what it costs or
  risks: time, money, what changes for users, and whether it can be undone.
- When one option is clearly better, put it first and mark it
  "(Recommended)", with the reason. Don't mark a recommendation when the
  choice is really a matter of the user's taste or priorities.

## 4. Ask, with the harness's ask tool

Read the reference for the harness you are running in. It gives the tool's
name, its limits and how to fit the options into it:

- Claude Code (`AskUserQuestion`): [references/claude.md](references/claude.md)
- Codex (`request_user_input`): [references/codex.md](references/codex.md)
- Antigravity (`ask_question`): [references/antigravity.md](references/antigravity.md)

If there is no ask tool in this harness or mode, ask in chat with the same
structure: numbered questions, lettered options with what each one means,
and the recommended option first. Then stop and wait.

In every harness:

- Never ask for a secret, password or token through the ask tool or in chat.
  Use the runtime's secret mechanism instead, such as T3's `request_secret`.
- Don't ask whether to proceed, whether your plan is ready, or anything with
  an obvious default.

## 5. After the answers

- Act on each answer, or record it where the project keeps decisions,
  quoting the user's choice. A provisional call they changed must be undone
  or redirected.
- If an answer raises a new question, ask it in the same way.
- Finish with a short reply: what was decided, what you're doing now, and
  anything still open with the reason it's open.
