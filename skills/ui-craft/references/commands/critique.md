# critique

> Adapted from Impeccable (pbakaus/impeccable, Apache 2.0, commit b49177d). Modified for ui-craft.

### Purpose

Resolve one stable target, run two independent assessments, synthesize a design critique, save a copy to `.design/critique/`, and ask the user what to improve next. The chat response is the primary deliverable; the saved file is an archive of that run.

### Hard Invariants

- Assessment A (design review) and Assessment B (lint evidence) are both required.
- Assessment A and B MUST run as two isolated sub-agents whenever a sub-agent/Task tool is exposed. Running them inline in this context is "possible" but is NOT permitted; it is a degraded run. Inline is allowed ONLY when no sub-agent tool exists (or the user declined, on harnesses that ask).
- If you degrade for any reason, the report's first line MUST be a banner: `DEGRADED: single-context (<reason>)`. A silent degraded critique is a failed critique.
- Assessment A must finish before the lint findings enter the parent synthesis context. Lint output is deterministic, but it still anchors judgment.
- A skipped lint is a failed critique run unless `lint.mjs` is missing or crashes after a real attempt.
- Viewable targets require a render check when available.
- Any local server started only for the critique must run in the background, have a recorded stop method, and be stopped before final reporting unless the user asks to keep it.
- The question is the LAST thing in the response. Write the entire report out first, then ask; nothing follows the question. Prose emitted after a structured question is withheld until the user answers it, so a report written after the question reads as if the critique never ran.
- A run that ends with neither the targeted questions nor a literal `Questions skipped: <reason>` line is an incomplete run. The report is not the finish; the close is.

### Setup

1. **Resolve the target** to a concrete file path or URL. Prefer a source path over a dev-server URL when both identify the same surface; ports drift, paths do not.
   - "the homepage" -> `site/pages/index.astro` or `index.html`
   - "the settings modal" -> the primary component file
   - "this page" -> the current URL or source file
2. **Derive the slug** from the resolved path or URL: lowercase it and turn every run of non-alphanumerics into `-` (`src/app/settings/page.tsx` -> `src-app-settings-page-tsx`). If the target is vague or the project root, there is no slug: skip saving and trend for this run, but continue the critique.
3. **Read the project context:** PRODUCT.md and DESIGN.md at the project root if they exist, and `.design/record.md`. Decide the mode: Marketing mode (Persuade and Experience surfaces) or App mode (Operate and Read surfaces), from the surface under review, not the product.
4. **Read `.design/critique/ignore.md`** if it exists. Drop matching findings silently; it is the only prior-run input critique consumes. Findings already waived in `.design/waivers.json` are reported as `WAIVED`, not as issues.

### Assessment Orchestration

Delegate Assessment A and Assessment B to separate sub-agents. They must not see each other's output. Do not show findings to the user until synthesis.

Sub-agent gate (all harnesses):
- Spawn A and B as two isolated, parallel sub-agents whenever a sub-agent/Task tool is exposed. This is the default and is mandatory; do not run them inline because it is faster.
- "Unavailable" means exactly one thing: no sub-agent/Task tool is exposed in this session (or, on harnesses that ask, the user declined). It does not mean inconvenient.
- If and only if sub-agents are unavailable, fall back sequentially: read [critique-rubric.md](critique-rubric.md) now, finish and record Assessment A, then run Assessment B, then synthesize, and emit the degraded banner.
- Whichever path you take, declare it in the report header (see Report header provenance). Skipping sub-agents without the banner is the most common failure of this command.

**Read-only or delegated run.** When this critique runs where it cannot spawn agents, write inside the reviewed repository, or ask anyone (a delegated subagent, CI, a headless call), run it this way rather than improvising: read [critique-rubric.md](critique-rubric.md), then Assessment A inline, led by `DEGRADED: single-context (delegated read-only run)`; Assessment B as the lint over the sources plus `--url` at the target route when a server is already running; no saved file, said in Run Notes; and `Questions skipped: delegated run` in place of Ask the User.

### Assessment A: Design Review

Read relevant source files and look at the rendered page. Use the harness's browser tool if one is exposed, in a fresh tab of its own; never reuse an existing tab. Otherwise use screenshots from the render tier, without reading the findings that run prints. Think like a design director.

Evaluate:
- **Design specificity**: Is the composition, interaction, and visual language grounded in this product, or could an unrelated product use it unchanged? Make this judgment before seeing lint output.
- **Holistic design**: hierarchy, IA, emotional fit, discoverability, composition, typography, color, accessibility, states, copy, and edge cases.
- **Cognitive load**: consult the Cognitive Load Assessment in [critique-rubric.md](critique-rubric.md); report checklist failures and decision points with >4 visible options.
- **Emotional journey**: peak-end rule, emotional valleys, reassurance at high-stakes moments.
- **Nielsen heuristics**: consult the Heuristics Scoring Guide in [critique-rubric.md](critique-rubric.md); score all 10 heuristics 0-4, marking any heuristic the mode-applicability rule allows as `n/a` instead of forcing a number.
- **The judged rules**: walk the `J` rules in `../base-rules.md` for this mode against what you see, and name the rule ID for any that fail.

- **Persona red flags**: select personas with the Selecting Personas table in [critique-rubric.md](critique-rubric.md), plus 1-2 project-specific ones from PRODUCT.md's `## Users` when it has one, and walk each through the primary action.

Read critique-rubric.md as part of Assessment A. When a sub-agent runs A, give it the file's path so it reads the rubric itself, and the parent does not load it. When A runs in this context (the single-context fallback), read the rubric here before scoring.

Return: design-specificity verdict, heuristic scores, cognitive load, emotional journey, 2-3 strengths, 3-5 priority issues, persona red flags, minor observations, and provocative questions.

### Assessment B: Lint Evidence

Run the skill's lint with the render tier. Assessment B is mandatory and must remain isolated from Assessment A until both are complete.

```bash
node <skill-dir>/scripts/lint.mjs <target files> --mode mkt|app --render
# or, for a framework project with a dev server:
node <skill-dir>/scripts/lint.mjs <target files> --mode mkt|app --url http://localhost:<port>/<route>
```

- Pass the target's markup, component and style files. In a framework project, pass the running dev server with `--url`; if none is running, start one in the background, record how to stop it, and stop it before reporting.
- For very large trees (500+ scannable files), narrow scope or ask.
- Report an empty result with what was scanned (files, URLs, viewports), never as clean: the lint does not judge design.
- If `lint.mjs` is missing or fails to load, report the deterministic scan as unavailable and continue with manual review.
- For multi-view targets, render 3-5 representative routes.

**Desktop apps** (Electron, Tauri and kin): if the UI is served from a dev server, pass that URL. Otherwise run Assessment A and the source lint only, and say in Run Notes that the render check did not run.

Return: findings by rule ID and tier (counts of `FAIL`, `REFLEX`, `WARN`, and Finish findings, with file locations), the screenshots' paths, false positives, and skipped or failed steps with concrete reasons.

After Assessment B returns usable findings, reuse them. Do not rerun the lint in the parent unless Assessment B failed, was truncated, or omitted counts, rule IDs, or file locations.

### Generate Combined Critique Report

Synthesize both assessments into a single report. Do not simply concatenate. Weave the findings together, noting where the design review and the lint agree, where the lint caught issues the review missed, and where lint findings are false positives.

The chat response is the primary user-facing deliverable. Present the full structured critique below in chat; do not replace it with a summary and a link. The saved file is an archive of that run.

Structure your feedback as a design director would:

#### Report header provenance

The report's first line MUST declare how the assessments were run, so a degraded run is never silent:
- Dual-agent: `Method: dual-agent (A: <agent-id> · B: <agent-id>)`
- Degraded: `DEGRADED: single-context (<reason, e.g. no sub-agent tool exposed>)`

#### Design Health Score
> *Use Assessment A's scores; the bands are under [Scoring the report](#scoring-the-report) below.*

Present the Nielsen's 10 heuristics scores as a table:

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | ? | [specific finding or "n/a" if solid] |
| 2 | Match System / Real World | ? | |
| 3 | User Control and Freedom | ? | |
| 4 | Consistency and Standards | ? | |
| 5 | Error Prevention | ? | |
| 6 | Recognition Rather Than Recall | ? | |
| 7 | Flexibility and Efficiency | ? | |
| 8 | Aesthetic and Minimalist Design | ? | |
| 9 | Error Recovery | ? | |
| 10 | Help and Documentation | ? | |
| **Total** | | **??/[applicable max]** | **[Rating band]** |

The applicable maximum is 4 times the number of heuristics you actually scored: **/40** when all ten apply, **/32** when two are `n/a`. Never print `/40` over a partial set.

Be honest with scores. A 4 means genuinely excellent. Most real interfaces score 20-32 out of 40.

**Mode applicability**: heuristics 7 (Flexibility and Efficiency) and 10 (Help and Documentation) may be scored `n/a` on Marketing mode surfaces (Persuade and Experience: landing pages, campaigns, portfolios, bodies of work), as may any other heuristic that genuinely cannot apply to the surface under review. Write `n/a` in the Score cell with a one-line reason, and renormalize the total to the applicable maximum (e.g. **24/32** when two heuristics are n/a) so the rating band stays proportional. The saved file must record the applicable maximum and which heuristics were scored n/a.

#### Design Specificity Verdict

**Start here.** Does the result feel authored for this product, or category-interchangeable?

**Design assessment**: Your unanchored evaluation of design specificity. Cover overall coherence, structural sameness, category-interchangeable choices (including the generated clusters in COL-8), and missed opportunities for product character.

**Lint findings**: Summarize what the lint found, with counts by tier and file locations, in the base-rules grades (`FAIL`, `REFLEX`, `WAIVED`, `WARN`, `ANSWERED`), reported separately so "0 FAIL" stays a true statement. Note any additional issues the lint caught that the review missed, and flag any false positives.

#### Overall Impression
A brief gut reaction: what works, what doesn't, and the single biggest opportunity.

#### What's Working
Highlight 2-3 things done well. Be specific about why they work.

#### Priority Issues
The 3-5 most impactful design problems, ordered by importance.

For each issue, tag with **P0-P3 severity** (see [Issue Severity below](#issue-severity-p0p3) for definitions):
- **[P?] What**: Name the problem clearly, with the base-rules ID when one applies
- **Why it matters**: How this hurts users or undermines goals
- **Fix**: What to do about it (be concrete)
- **Suggested command**: Which command could address this (from: `/ui-craft adapt`, `animate`, `audit`, `bolder`, `clarify`, `colorize`, `critique`, `delight`, `distill`, `harden`, `layout`, `onboard`, `optimize`, `polish`, `quieter`, `typeset`)

#### Persona Red Flags
> *Use Assessment A's persona red flags; it selected the personas from [critique-rubric.md](critique-rubric.md).*

Assessment A selected 2-3 personas most relevant to this interface type (the selection table in critique-rubric.md). If PRODUCT.md has a `## Users` section, also generate 1-2 project-specific personas from it and from `## Brand Commitments`.

For each selected persona, walk through the primary user action and list specific red flags found:

**Alex (Power User)**: No keyboard shortcuts detected. Form requires 8 clicks for primary action. Forced modal onboarding. High abandonment risk.

**Jordan (First-Timer)**: Icon-only nav in sidebar. Technical jargon in error messages ("404 Not Found"). No visible help. Will abandon at step 2.

Be specific. Name the exact elements and interactions that fail each persona. Don't write generic persona descriptions; write what broke for them.

#### Minor Observations
Quick notes on smaller issues worth addressing.

#### Questions to Consider
Provocative questions that might unlock better solutions:
- "What if the primary action were more prominent?"
- "Does this need to feel this complex?"
- "What would a confident version of this look like?"

**Remember**:
- Be direct. Vague feedback wastes everyone's time.
- Be specific. "The submit button," not "some elements."
- Say what's wrong AND why it matters to users.
- Give concrete suggestions. Cut "consider exploring..." entirely.
- Prioritize ruthlessly. If everything is important, nothing is.
- Don't soften criticism. Developers need honest feedback to ship great design.

### Deliver the Report

Write the full report into the chat response now, before any saving. This is the deliverable; everything below it is bookkeeping.

Do this first because the alternative is the most common way this command fails: the report gets composed once, straight into the file, and the run ends with a perfect archive nobody has read. Composing it into a file is not delivering it. If the report exists only in `.design/critique/`, the run produced nothing.

Saving is not the end of the run. After it, the response continues with the trend line and the close.

### Save the Snapshot

Once the report above is finalized, write it to `.design/critique/` so the user can refer back, and so `/ui-craft polish` can pick up the priority issues without a copy-paste.

Skip this step if Setup found no slug (vague or root-level target), and say why in one line of the close: "Not saved: critique one page, component or file to keep its history."

1. **Write the file** to `.design/critique/<slug>-<YYYY-MM-DD-HHMM>.md`. Use the full critique report (heuristic table, design-specificity verdict, priority issues, persona red flags, minor observations, and questions), but stop before the "Ask the User" / "Recommended Actions" sections that come later. Start it with frontmatter:

   ```yaml
   ---
   target: <user phrasing>
   resolved: <resolved path or URL>
   files: [<the source files assessed>]
   total_score: <n>
   max_score: <n>
   na_heuristics: [<numbers, or empty>]
   p0_count: <n>
   p1_count: <n>
   status: open
   ---
   ```

   This is a copy of the report you already delivered above, for later commands to read. It is not delivery. If you find yourself composing the report for the first time inside this file, you have skipped Deliver the Report; go back and send it.

   `max_score` is the applicable maximum from the heuristic table (40 when every heuristic applied), so a later run can tell a renormalized total from a full one. Leave the file on disk with `status: open`. Polish closes it; this run does not.

2. **Read the trend** for context: the frontmatter of the last 5 files in `.design/critique/` for this slug (including the one you just wrote).

3. **Append a single line to the user-visible output**, after the report and before the questions:

   > **Trend for `<slug>` (last 5 runs): 24 → 28 → 32 → 29 → 32 (out of 40)**
   > Wrote `.design/critique/<filename>`.

   Read `max_score` on each entry. When every entry shares one maximum, state it once as above. When they differ, print each score with its own denominator (`24/32 → 30/40`) and note that the runs scored different heuristic sets, so the line is not a like-for-like comparison.

   If this is the first run for the slug, the trend is just one score; say so: "First run for this target, no trend yet."

4. **Close the run.** Go to Ask the User below and emit the questions, or the `Questions skipped: <reason>` line when the count allows it. The run is not complete until you do. Saving is bookkeeping and cleanup is not an ending; stopping here leaves the user with a report and no way forward, and leaves `/ui-craft polish` with no priorities to inherit.

Failures here should not block the rest of the flow; print the error and move on.

### Ask the User

**After presenting findings**, use targeted questions based on what was actually found. Ask with the AskUserQuestion tool and wait for the answer before continuing. These answers will shape the action plan.

Ask in the same message that carries the report, with the report written out first and the question last. Do not split the two across turns: a turn that ends on the report is a turn that ends, and the questions never arrive. Order within the message is what matters, because prose emitted after a structured question is withheld until the user answers.

Ask questions along these lines (adapt to the specific findings; do not ask generic questions):

1. **Priority direction**: Based on the issues found, ask which category matters most to the user right now. For example: "I found problems with visual hierarchy, color usage, and information overload. Which area should we tackle first?" Offer the top 2-3 issue categories as options.

2. **Design intent**: If the critique found a tonal mismatch, ask whether it was intentional. For example: "The interface feels clinical and corporate. Is that the intended tone, or should it feel warmer/bolder/more playful?" Offer 2-3 tonal directions as options based on what would fix the issues found.

3. **Scope**: Ask how much the user wants to take on. For example: "I found N issues. Want to address everything, or focus on the top 3?" Offer scope options like "Top 3 only", "All issues", "Critical issues only".

4. **Constraints** (optional; only ask if relevant): If the findings touch many areas, ask if anything is off-limits. For example: "Should any sections stay as-is?" This prevents the plan from touching things the user considers done.

**Rules for questions**:
- Every question must reference specific findings from the report. Never ask generic "who is your audience?" questions.
- Keep it to 2-4 questions maximum. Respect the user's time.
- Offer concrete options, not open-ended prompts.
- Skipping is allowed only when the report listed **fewer than 3 Priority Issues**, or on a read-only or delegated run. Count them; do not judge the findings "straightforward" by feel. At 3 or more on an interactive run, the questions are required.

**Final-question gate.** The user-visible response must either include the targeted questions or carry the literal line `Questions skipped: <reason>` naming the count or the delegated run that permitted the skip. Each question must include 2-3 concrete answer options tied to the actual critique findings. Do not end with only open-ended questions, and do not end with neither: stopping after the report, having asked nothing and printed no skip line, is the most common way this command fails.

### Recommended Actions

**After receiving the user's answers**, present a prioritized action summary reflecting the user's priorities and scope from Ask the User.

#### Action Summary

List recommended commands in priority order, based on the user's answers:

1. **`/ui-craft command`**: Brief description of what to fix (specific context from critique findings)
2. **`/ui-craft command`**: Brief description (specific context)
...

**Rules for recommendations**:
- Only recommend commands from: `/ui-craft adapt`, `animate`, `audit`, `bolder`, `clarify`, `colorize`, `critique`, `delight`, `distill`, `harden`, `layout`, `onboard`, `optimize`, `polish`, `quieter`, `typeset`
- Order by the user's stated priorities first, then by impact
- Each item's description should carry enough context that the command knows what to focus on
- Map each Priority Issue to the appropriate command
- Skip commands that would address zero issues
- If the user chose a limited scope, only include items within that scope
- If the user marked areas as off-limits, exclude commands that would touch those areas
- End with `/ui-craft polish` as the final step if any fixes were recommended

After presenting the summary, tell the user:

> You can ask me to run these one at a time, all at once, or in any order you prefer.
>
> Re-run `/ui-craft critique` after fixes to see your score improve.

---

## Reference Material

Assessment A scores against [critique-rubric.md](critique-rubric.md): the cognitive load checklist, the heuristic scoring guide, and the personas. The report uses the bands and severities below.

### Scoring the report

#### Score Summary

**Total possible**: 40 points (10 heuristics × 4 max)

| Score Range | Rating | What It Means |
|-------------|--------|---------------|
| 36–40 | Excellent | Minor polish only; ship it |
| 28–35 | Good | Address weak areas, solid foundation |
| 20–27 | Acceptable | Significant improvements needed before users are happy |
| 12–19 | Poor | Major UX overhaul required; core experience broken |
| 0–11 | Critical | Redesign needed; unusable in current state |

When heuristics were scored `n/a`, the maximum is lower than 40; read the band off the percentage instead of the raw number (90%+ Excellent, 70%+ Good, 50%+ Acceptable, 30%+ Poor, below that Critical). 24/32 is 75%, so Good.

---

#### Issue Severity (P0–P3)

Tag each individual issue found during scoring with a priority level:

| Priority | Name | Description | Action |
|----------|------|-------------|--------|
| **P0** | Blocking | Prevents task completion entirely | Fix immediately; this is a showstopper |
| **P1** | Major | Causes significant difficulty or confusion | Fix before release |
| **P2** | Minor | Annoyance, but workaround exists | Fix in next pass |
| **P3** | Polish | Nice-to-fix, no real user impact | Fix if time permits |

**Tip**: If you're unsure between two levels, ask: "Would a user contact support about this?" If yes, it's at least P1. An open Hard Floor finding is at least P1.
