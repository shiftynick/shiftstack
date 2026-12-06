---
name: ui-canvas
description: >-
  Use when building a live pan-and-zoom web canvas to explore and compare UI
  ideas, variations, or an existing component library's variants and states
  ("freeform canvas", "component canvas", "variant gallery", "explore ideas on
  a canvas").
---

# UI Canvas

Build a live, pan-and-zoom browser workspace that wraps real UI without
altering production components. Pick the mode from the request:

- **Freeform exploration canvas** — movable, named previews backed by a typed
  source registry, for iterating on ideas and variations through conversation.
- **Component variant gallery** — non-draggable, dashed-border groups for
  inspecting existing production components across named variants and states.

## 1. Ground rules & setup

- Read repo conventions, routes, component APIs, tokens, themes and tests
  first. Check for an existing canvas before creating another.
- **Never modify production components** (source, exports, styles, hooks or
  behaviour) to support the canvas. Components must not import canvas code.
- **Never patch libraries, browser APIs, preview DOM, or portal roots.**
- Keep canvas code together, separating camera/gesture/placement logic from
  previews, test data and the registry. Do not build a framework.
- Ask before changing scope, installing dependencies, touching shared code,
  exposing the canvas publicly, or previewing a live service; otherwise pick
  sensible defaults, state them in the report, and proceed.
- **Safe preview isolation (required before mounting):** use synthetic data,
  mock services, safe providers and existing callbacks to block real network
  requests and writes. Never use personal data or production credentials. If
  safe isolation isn't available, omit the preview and say why (an iframe alone
  is not isolation).
- **Build order:** mount one safe live preview first and confirm it renders;
  add the registry/groups and variants next; add camera gestures, existing
  theme toggle and saved state last.

## 2. Mode A — Freeform exploration canvas

- **Source-of-truth registry:** typed list defining stable `id`, unique
  readable `name` (e.g. `Pricing card · compact`), component, safe test data,
  initial position and intended dimensions. Adding an item must not require
  editing camera or gesture code; browser storage never creates or hides items;
  never evaluate stored strings as code.
- **Follow-up workflow:** preserve existing IDs, names, positions and unrelated
  experiments. *"Try another version"* keeps the original and adds a new ID,
  name and independent state. *"Change this version"* edits in place. Place
  additions in nearby empty space using measured bounds and pan the camera to
  reveal them without rearranging existing items.
- **Quiet labels & move handles:** place the readable name above each preview
  as a button (no button chrome or separate copy button) that copies the exact
  name on click, Enter, Space or touch (explain on hover/focus; brief "Copied"
  feedback only after clipboard succeeds; fall back to selectable text). Put a
  visible move handle beside the label — only the handle drags/moves the item
  (pointer converted at current zoom, plus keyboard arrows with visible focus),
  never the preview body.
- **Persistence:** save only camera, supported theme preference, and item
  positions keyed by stable registry ID under a versioned project/canvas key.
  Ignore stale IDs, render every new registry entry immediately, and discard
  saved names/dimensions/drafts.

## 3. Mode B — Component variant gallery

- **Scope & layout:** show only requested components in wide, non-draggable
  groups with equal-width slots, generous gaps, and consistent padding, radius
  and a thin dashed border (~25% opacity of an existing muted colour), with a
  plain title 8 px above the border. Omit background dots, decorative cards,
  instruction banners, selection tools and block editing.
- **Variant discipline:** read public APIs for all supported variants/states
  and list omissions with reasons. Compare **one prop or feature at a time**,
  holding wrapper, sample data, text, icons, theme and spacing constant (change
  style `variant` only in style comparisons; size/state/placement comparisons
  use one style).
- **Real states & portals:** test hover, focus and pressed states via real
  pointer/keyboard input, not injected classes. Keep disabled/read-only
  behaviour real. Use one trigger per portal example (never force multiple
  modals open at once).
- **Persistence:** save only the camera (versioned, bounded); reset restores
  the camera without clearing preview drafts.

## 4. Camera, gestures, portals & performance

- **Viewport & theming:** plain background; use `cursor: default` on canvas
  surfaces/handles without overriding native text, link, input or resize
  cursors inside previews. Wire the project's existing theme API to canvas
  controls, previews and native portals (omit the toggle if unsupported; never
  invent themes or per-preview themes).
- **Pan & zoom:**
  - Mouse drag on empty space; Space + primary drag and middle-drag anywhere
    (never arm Space-to-pan while an interactive control or editable field has
    focus; suppress click, link, label copy and middle-click autoscroll after a
    pan).
  - Ctrl/Meta + wheel and trackpad pinch zoom anchored on the pointer;
    accessible zoom buttons and keyboard zoom centred on the viewport.
  - Two-finger trackpad pan over empty space and previews: if a nested
    scrollable element can scroll in the gesture direction, let it scroll;
    otherwise pan the canvas. Modified wheel/pinch zoom always takes priority.
  - Touch: restrict `touch-action` and event cancellation strictly to owned
    gestures so native one-finger preview input and nested scrolling keep
    working.
  - Apply `overscroll-behavior-x: none` on the document viewport and canvas
    boundary while active to block Chrome horizontal history swipes, and
    restore prior document styles on teardown (never trap history with
    `pushState`).
- **Portals, navigation & focus:** keep portals in native roots at
  screen-space size; keep modal portals outside canvas gesture handling and
  verify alignment/hit areas across zoom levels (report limits instead of
  patching). Intercept canvas-internal links to pan the camera rather than
  scrolling the page. Reveal offscreen keyboard focus via camera movement;
  provide fixed, keyboard-accessible fit-all (after layout settles, never
  rearranging items) and reset-camera controls.
- **Smoothness & teardown:** keep active gesture state outside component-wide
  React state so camera motion never rerenders or remounts previews; batch to
  at most one transform write per animation frame on canvas-owned wrappers;
  validate finite bounded camera/zoom values; cache measured bounds ignoring
  temporary placeholders; debounce storage writes and flush safely on teardown;
  handle pointer-count changes, lost capture, blur and hidden tabs, releasing
  all listeners, observers, timers and frames on unmount.
- **Omit unless asked:** resizing, width presets, drawing, connectors,
  property editors, multi-selection, snapping and undo/redo.

## 5. Verify & report honestly

Run repo checks, then verify in a real browser across zoom levels, viewport
sizes and reloads: route mounts with zero console errors, production component
source is untouched, zoom anchor stays fixed, nested scrolling and portals work
at zoom, camera/layout persistence handles malformed or unavailable storage,
and teardown restores document styles. Only report checks you actually ran;
note untested devices (e.g. touch/trackpad) and browser limits.

Finish concisely with: **Changed**, **Checks run**, **Not working or not
tested**, and **Decisions made**.
