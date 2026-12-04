# Evals for hill-climbing

An eval is a check that says whether a candidate is good. A set of evals tied to the ideal state
gives the climb its footholds. Without them it is all vibes.

## Eval types, cheapest first

| Type | Question it answers | How to implement | Cost |
|---|---|---|---|
| Exact / contains | Does it contain this exact thing? | grep, regex, or a JSON field check; no AI | free |
| Shape | Is it the right shape? | length, schema validation, required sections, file exists, compiles | free |
| Reference match | Does it match the known-right answer? | diff or numeric tolerance against a golden file | free |
| Functional | Did it actually work? | run tests, run the script, load the page, click the button | low |
| Reliability | Does it hold up every time? | run the functional check k times (k≥5); score is the pass rate | low to medium |
| Metric | How much? | benchmark, latency, size, coverage, or a cost number with a threshold | low |
| Fact check | Is this claim true? | extract claims, then verify each against a cited source (AI plus fetch) | medium |
| Scale rating | Where on this scale does it fall? | AI judge picks one of labeled levels with written anchors | medium |
| Rubric | How does it score on each part? | AI judge scores per dimension against anchors defined in advance (for example, 1 to 10 where 10 is described) | medium |
| Pairwise | Which of these two is better? | AI judge compares A and B; run both orders and count only agreeing verdicts | medium |
| Tournament | Which of these N is best? | pairwise elimination or Elo across candidates | high |
| Taste | Would the user have picked this? | AI judge few-shot primed with the user's own past ratings or examples of good and bad | medium |

Run code checks first. Only spend AI judges on candidates that pass them.

## Scoring a candidate

No eval harness is built in the target; any scripts live in `$HC/tools/`. The orchestrator scores
each candidate by walking the scorecard in `$HC/IDEAL_STATE.md`:

1. Run the orchestrator checks (commands, tests, greps, inspection) directly in the thread. Stop
   at the first gate that newly fails; the candidate is rejected and no judge is spent on it. A
   gate already failing at baseline does not reject a step, but it blocks the stop condition.
2. Send the candidate to the judges for the judge checks. Each judge brief contains the
   criterion, the rubric with anchors, the candidate (or its path), and a required return
   format: evidence quoted first, then a verdict per criterion.
3. Compute the score: the weighted fraction of weighted criteria passed, or a weighted mean of
   normalized rubric scores. Gates are not in the score; a failed gate makes a candidate
   unacceptable whatever its score.
4. Save judge verdicts to `$HC/verdicts/<iteration>-<judge>.md` so an unchanged candidate is never
   re-judged, and so you can review judge behavior when improving the climb.

## AI judges

- **Different family from the builder.** Models favor their own output. If Claude built it, a GPT or
  Gemini model judges it, and the reverse.
- **Written anchors.** Every rubric level is described before judging starts. "8 means every section
  has a concrete example; 5 means half do."
- **Evidence first.** The judge quotes the evidence, then gives the verdict. Structured output only.
- **Position bias.** For pairwise judging, run A versus B and B versus A, and treat a disagreement as a tie.
- **Panel for high-stakes gates.** Use two judges from different families. When they disagree,
  escalate to a third or to the user.
- **Calibrate.** Before the climb, run judges on 3 to 5 examples the user has already rated. If the judge
  disagrees with the user, fix the anchors before trusting it.
- **Cheap tier for bulk.** Small or fast models do claim extraction, format checks that need language
  understanding, and first-pass triage. Flagship models do final rubric and pairwise verdicts.

## Noise and overfitting

- Score the baseline at least 3 times and record the spread. That spread is the noise margin.
- Baseline spread understates noise when nearly everything fails, because binary verdicts have
  nothing to flip. Re-measure on the current best once most criteria pass.
- Compare the margin with what one judged binary flip is worth. If a flip is larger than the
  margin, a single judge run cannot settle a close step; run it k times or compare pairwise.
- Accept a step only when its improvement exceeds the noise margin, or when it flips a binary
  criterion with a deterministic check.
- Check what the target demands. Compute the rubric mean needed to clear it when every binary
  criterion passes. A target that a middling rubric score can clear needs a floor per rubric.
- Keep a held-out set of test cases or checks that builders never see. Run it at checkpoints and at
  the end. Visible score up while held-out score is flat or down means the climb is overfitting.
  Stop and tell the user.
- Unseen inputs (pages, cases, states) make the strongest held-out checks. Reuse the exact visible
  criterion text and change only the input; a reworded check measures something else.
- Held-out items leak through shared documents. Builders get copies with them removed.

## Judging visual work

- The orchestrator captures screenshots fresh each iteration, on real data, with a script in
  `$HC/tools/`. Judges never start the app.
- Cover each page at desktop and mobile widths, in each color scheme, with a first-viewport shot
  and a full-page shot. Judges reading about 35 images cost roughly 70,000 to 100,000 tokens each,
  so pick the set deliberately.
- Measure what can be measured (overflow, font sizes, contrast, accessibility rules) in orchestrator
  checks. Judges decide what needs eyes.
- Hold back pages in states the builder never sees, such as empty, error, or edge states. Use
  grayscale copies to test that meaning does not rely on color alone.
- Judges return a count of the images they opened. Compare it with the set and re-run on a shortfall.
- Content-preservation checks ignore case and symbols from the start. Otherwise builders keep
  all-caps text and stray arrows just to pass.
- If behavior must survive, add a browser smoke test. Screenshots do not show whether scripts work.

## Finding missing evals

- The orchestrator reads what delegates actually produce, not only their scores. A candidate
  that passes but visibly misses the user's intent is a missing check.
- Optionally, have a red-team delegate from a different family read `$HC/IDEAL_STATE.md` and try
  to describe a candidate that passes everything but is obviously not what the user wants. Each
  success is a missing check.
- When the user says a passing result "still feels wrong", ask what feels wrong. Write it as a new
  ISC and a new check. That is the highest-value eval you will get.

## Examples by domain

- **Code**: tests (functional), types and lint (shape), benchmark (metric), flake rate over 10 runs
  (reliability), code-review judge against project conventions (rubric).
- **Report or doc**: required sections (shape), banned topics (contains), data under a year old
  (fact check with dates), claims verified (fact check), clarity and audience fit (rubric),
  spelling (code check).
- **UI or design**: page loads and flows work (functional through browser preview), accessibility
  checks (shape), screenshot pairwise against the reference (pairwise), taste judge primed with
  the user's picks.
- **Prompt or agent**: pass rate on a labeled test set (reference match), pass rate over k runs
  (reliability), pairwise against the current prompt (pairwise).
- **Plan or strategy**: every goal has a metric and an owner (shape), risks addressed (rubric),
  red-team critique finds no fatal flaw (judge panel).
