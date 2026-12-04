# polish

> Adapted from Impeccable (pbakaus/impeccable, Apache 2.0, commit b49177d). Modified for ui-craft.

> **Additional context needed**: quality bar and shipping constraints.

Polish is refinement, never concealed redesign. Preserve the incumbent visual world, content, behavior, and everything outside scope. If the concept itself is wrong, say so and recommend redesign or `bolder` instead of smuggling in a replacement.

A lint result is defect evidence, not proof of quality. Inspect the rendered experience and real interaction path.

## 1. Establish the system

Read PRODUCT.md and DESIGN.md at the project root if they exist, and `.design/record.md`, plus representative tokens, shared components, patterns, and neighboring flows. If no formal system exists, use coherent project conventions.

Classify each drift before fixing it:

- **missing token:** the system needs a reusable value;
- **one-off implementation:** an existing shared component or pattern should replace it;
- **conceptual mismatch:** the flow, information architecture, or hierarchy differs from comparable product areas;
- **local defect:** the implementation is simply incomplete or inconsistent.

Fix the cause at the narrowest correct level. Ask when a binding system principle cannot be inferred.

## 2. Gather the evidence

Use the feature yourself at the surface's representative sizes. On the web, the render tier captures them: `node <skill-dir>/scripts/lint.mjs <files> --mode mkt|app --render`, or `--url http://localhost:<port>/<route>` for a dev server. Determine:

- whether the path is functionally complete;
- the intended quality bar and time available;
- known constraints or deliberately unfinished work;
- the states, content lengths, roles, and input methods users will actually encounter.

If a prior critique exists, use it as one input. Look in `.design/critique/` for the newest file for this target whose frontmatter says `status: open`. Treat it as current only if the target hasn't changed in ways that make its findings stale (compare the files it names against their current content; when in doubt, re-check each finding instead of trusting it). When current, incorporate relevant P0/P1 findings and name the file you read. Perform an independent pass either way.

## 3. Triage

Separate functional defects from cosmetic ones and fix in this order:

1. broken or blocked tasks, data loss, misleading state, and inaccessible paths (every open Floor finding from the lint lands here);
2. missing loading, empty, error, success, disabled, and permission states (INT-2);
3. flow, hierarchy, responsive, and design-system drift;
4. visual and motion inconsistencies;
5. code and asset cleanup.

Do not perfect one corner while leaving the rest below the same quality bar.

## 4. Polish the whole path

### Flow and hierarchy

- Match neighboring mental models, terminology, disclosure, routing, save behavior, and optimistic or pessimistic patterns.
- Make the primary task and current state obvious without flattening every element to equal weight.
- Ensure arrival, transition, empty, and recovery paths connect instead of behaving as isolated screens.

### Layout and type

- Align to the project's grid and spacing scale (LAY-6); fix optical as well as mathematical alignment.
- Group related content tightly and separate distinct groups generously.
- Keep same-role typography consistent; test measure, wrapping, localization expansion, zoom, and font loading.
- Hold the page invariants: one primary button style, one container width, one radius per nesting level (LAY-13).
- Verify every supported viewport rather than correcting only the current screenshot.

### Color, imagery, and icons

- Use semantic tokens and stable color meanings across themes (COL-1).
- Verify text, control, and focus contrast in every state (ACC-1, INT-1).
- Keep icon families, stroke/weight, sizing, and optical alignment coherent (AST-2).
- Prevent image layout shift; use correct aspect ratios, responsive sources, and useful alt text.
- Theme the browser surfaces from the palette (FIN-1).

### Interaction and state

- Every control needs appropriate default, hover, focus, active, disabled, loading, error, and success behavior (INT-2). Hover feedback is one signal on the container, never the same lift on every card (MOT-9).
- Preserve visible keyboard focus, logical tab order, labels, and platform-appropriate touch targets.
- Keep motion coherent, interruptible, and performant. Do not add animation merely to make polish visible; one authored moment per page at most (MOT-10), and none on page load in App mode (MOT-11).
- Validate long, missing, localized, offline, slow, and permission-limited content where the product can encounter it.

### Content and code

- Keep terminology, capitalization, punctuation, and factual copy consistent. Ask before changing claims.
- Remove debug output, dead code, unused imports, obsolete styles, and polish-created duplication.
- Replace custom implementations with shared components where the system owns the pattern.
- Promote genuinely reusable values to tokens; do not create a system abstraction for one local exception.

## 5. Verify and finish

Walk the complete path again with mouse, keyboard, and touch where applicable. Check:

- mobile, intermediate, and wide layouts;
- loading, empty, error, success, disabled, long-content, and missing-content states;
- zoom, contrast, focus, semantics, and screen-reader names;
- console errors, layout shift, interaction latency, and image loading everywhere, in the supported browsers;
- agreement with DESIGN.md, neighboring features, and the user's scope.

Run the Verification section of `../base-rules.md` once: the lint with `--render`, the judged rules against the screenshots, one fix batch, one confirming render, and the fresh-context review. Nothing ships with an open `FAIL` or `REFLEX`. Fix real defects; a Reflex finding that stays is waived in `.design/waivers.json` with a reason specific to this page, never in a source comment. A clean scan does not replace visual judgment.

Finish with a source diff: remove accidental churn, orphaned code, redundant values, and temporary artifacts. Ship only when the feature is functionally complete and consistently finished across the path. Report in the one-line format from Verification.

When this pass clears every Priority Issue it took from a critique file, change that file's frontmatter to `status: closed`. Close only the file this pass actually read; if a newer critique landed meanwhile, its backlog stays open. Do not close it when Priority Issues remain.
