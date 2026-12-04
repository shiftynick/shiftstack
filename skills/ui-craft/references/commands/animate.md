# animate

> Adapted from Impeccable (pbakaus/impeccable, Apache 2.0, commit b49177d). Modified for ui-craft.

> **Additional context needed**: performance constraints.

Use motion to explain state, relationship, and hierarchy, or to create one authored moment the surface has earned. Decoration without purpose is animation debt.

---

## Visitor mode

- **Marketing mode (Persuade, Experience):** motion may carry the voice. Prefer one rehearsed focal sequence to repeated section reveals. At most one authored motion moment per page (MOT-10), and at most one hero entrance, played once, about 1.2s at most (MOT-11).
- **App mode (Operate, Read):** motion serves feedback, state, and continuity. Keep routine transitions fast. No page-load entrance at all: the product loads into the task (MOT-11).

## Find the job

Inspect the existing motion language, interaction states, target devices, and performance budget. Find only the places where motion would:

- acknowledge an action;
- make a state change or spatial relationship legible;
- preserve continuity through navigation or layout change;
- direct attention at a meaningful moment;
- embody the selected visual world.

Ask only when a material constraint cannot be inferred. Do not animate a static area merely because it exists.

## Set the motion thesis

Write a short plan before implementation, and record it in `.design/record.md` (never in shipped source). Every motion has a purpose named there (MOT-10):

- **Focal moment:** the one sequence or interaction that deserves authorship, if any. There is never more than one.
- **Continuity:** the state, layout, or navigation changes that need explanation.
- **Feedback:** the controls and outcomes that need acknowledgment.
- **Budget:** which effects may be expensive and how often they run.

The focal moment must come from this product and surface concept. A generic fade-and-rise, hover lift, parallax layer, or scroll reveal is not a thesis. Parallax on text, scroll-jacking and smooth-scroll libraries are out entirely (MOT-10).

## Choose material by meaning

Choose properties for what the transition communicates, inside the palette of MOT-8: UI state changes move `transform` and `opacity` (and colour); the one authored moment may also use `filter`, `clip-path` and `mask` if it stays smooth.

- **Continuity and relationship:** shared-element motion, FLIP-style transforms, view transitions, or deliberate spatial movement.
- **State and feedback:** the smallest change that makes cause and result unmistakable: opacity, colour, a short transform.
- **Focus and depth** (authored moment only): bounded blur or filter changes.
- **Reveal and composition** (authored moment only): masks, clip paths, cropping, or controlled occlusion.

Do not stack techniques for spectacle. One strong material idea, carried through the focal sequence and quiet supporting states, is usually enough.

Sibling stagger is appropriate when a list appears as a list in response to the user (a filter applied, results arriving). Cap the total delay, never stagger on page load in App mode (MOT-11), and never reinterpret every scrolled section as a staggered list.

## Timing and easing

Timing should express distance and consequence. Use the motion tokens (MOT-12):

| Duration | Typical use |
|---|---|
| about 90 ms | press |
| about 150 ms in, 120 ms out | hover |
| 150–250 ms | routine state change, overlay, layout or view transition |
| longer, up to about 1.2 s | the one authored moment only (in App mode, never on page load) |

Exit faster than entrance. Use natural deceleration such as `cubic-bezier(0.16, 1, 0.3, 1)` for confident arrivals; no bounce or overshoot on UI state (MOT-7). Long feedback feels like latency.

## Hover

Hover feedback is one signal per element, on the container: colour, underline, background or border (MOT-9). Not the same lift or scale on every card, not an image scaling or rotating, and no hover state on something that isn't interactive. Hover never moves a neighbor or takes its pointer target. Optional previews wait for the pointer to settle: for a CSS reveal, set `transition-delay` on the hover state only, so leaving is not delayed. Tooltips wait 800–1000ms on hover and 0 on focus (INT-6).

## Implement to the runtime

- Use CSS transitions and keyframes for declarative state and bounded sequences. List the properties; never `transition: all` (MOT-1).
- Use Web Animations API or the project's existing motion library for interruption, sequencing, and dynamic values.
- Use View Transitions or shared-element techniques when continuity across states is the point.
- Use scroll-driven motion only when the scroll relationship itself carries meaning, with a robust fallback, and only as the page's one authored moment.
- Do not add a dependency for an effect the existing stack can express cleanly.

Keep content visible in the default state so failed scripts do not hide the page: hide only under a `.js` class, or animate from visible with `@starting-style` (MOT-3). Never animate `width`, `height`, `top` or `left` (MOT-1), and don't transition `margin` or `padding` (MOT-6); use FLIP, transforms, or grid techniques instead. Bound blur, filter, shadow, canvas, and shader work to isolated regions. Apply `will-change` only during known animation. Measure on target viewports and devices rather than assuming transform means fast.

## Accessibility and control

Respect autoplay and sound preferences. Any nonessential loop must stop when offscreen or hidden, and anything moving past 5 seconds gets a visible pause control and pauses on hover and focus (MOT-4).

Every keyframe animation and transform transition needs a `prefers-reduced-motion: reduce` path with an intentional alternative (MOT-2; in Tailwind, `motion-safe:` / `motion-reduce:`). Remove or reduce spatial movement while preserving opacity, color, and state transitions that carry meaning. Reduced motion means fewer and gentler animations, not disabling all motion; feedback that confirms an action should remain legible.

## Verify

Run the lint over the changed files first: `node <skill-dir>/scripts/lint.mjs <files> --mode mkt|app --render` (or `--url http://localhost:<port>/<route>`). It catches the mechanical motion rules (MOT-1, MOT-2, MOT-3, MOT-6, MOT-7, MOT-12) and renders the settled state; a screenshot cannot show the motion itself.

Then judge the motion in a real browser, once normally and once with reduced motion emulated, with the same interaction. If the harness can record the screen or capture frames, use that and look at the frames; otherwise step through the states by hand. Never judge motion by a single element or a single screenshot, and never call it smooth on evidence you didn't collect: say what you watched and what stayed unchecked.

Hand the motion thesis, the changed files, and whatever captures you have to the fresh-context review from the Verification section of `../base-rules.md`.

- The focal motion is specific to the selected world and surface.
- Every supporting animation explains feedback, state, or relationship.
- Interruption and repeated use behave correctly.
- Desktop, mobile, and keyboard paths remain usable.
- The `prefers-reduced-motion` path reduces movement without erasing meaningful feedback or state changes.
- Expensive effects stay smooth on the target device.
- Removing an animation would lose meaning or authored character, not merely decoration.

When motion earns its place, hand off to `/ui-craft polish` for the final pass.
