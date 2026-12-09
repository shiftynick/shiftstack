---
name: browser-use
description: >-
  Use when the user asks to open, inspect, click, fill, log into, screenshot,
  or interact with a website or open tab in their Chrome browser ("browser
  use", "check in Chrome", "open this site in Chrome", "interact with this
  page", "use gpt-6.2-sol to browse"). Not for native Linux desktop apps (use
  agent-desktop), iOS/Android devices (use device tools), headless local UI
  checks (ui-craft/extract-taste), or plain public HTTP fetches that do not
  need Chrome.
---

# Browser Use (Codex Chrome Plugin)

Control the user's Google Chrome browser **only** through Codex's bundled
Chrome plugin (`chrome@openai-bundled` / `control-chrome` skill), using
`gpt-6.2-sol` by default when delegating from another harness.

## Hard routing rules

The user has explicitly turned off T3 Code's built-in agent browser and wants
all interactive Chrome work routed through Codex's Chrome plugin:

- **Never use T3 Code `preview_*` tools** (`preview_status`, `preview_open`,
  `preview_snapshot`, etc.). That browser is disabled and does not control the
  user's Chrome.
- **Never use `agent-desktop`** (native Linux desktop accessibility tool) to
  drive web pages or Chrome.
- **Never use Computer Use** (`unified-computer-use` / coordinate desktop
  automation), standalone Playwright/Puppeteer, or shell/AppleScript scripts to
  control the user's Chrome.
- **Never silently substitute another browser or model.** If Codex,
  `gpt-6.2-sol`, or the Chrome extension connection is unavailable, stop and
  report the exact blocker to the user.

## 1. If you are NOT running in Codex (Claude Code, Antigravity, etc.)

Delegate the browser task to a Codex `gpt-6.2-sol` subagent through T3 Code:

1. Call `orchestrator_capabilities` (once per thread) to confirm the `codex`
   provider (`providerInstanceId: "codex"`) and model `gpt-6.2-sol` (or the
   user's explicitly named model override).
2. Call `delegate_task` with:
   - `target`: `{ "providerInstanceId": "codex", "model": "gpt-6.2-sol" }`
     (keep default `reasoningEffort` unless the task is complex or the user
     requested higher effort).
   - `mode`: `"async"` by default (or `"wait"` only if this turn directly needs
     the result before continuing). Do not poll `task_status` while it runs.
   - `task`: a self-contained brief that includes:
     - **Explicit Chrome-plugin requirement:** *"Use your bundled Codex Chrome
       plugin (`chrome@openai-bundled` / `control-chrome` skill) via the
       `mcp__node_repl__js` runtime and `agent.browsers.get(\"chrome\")` to
       control the user's Google Chrome browser. Do NOT use T3 `preview_*`
       tools, `agent-desktop`, `unified-computer-use`, or standalone
       Playwright."*
     - **Goal & target:** exact URL or open-tab title/URL to inspect or
       interact with, and what counts as done.
     - **Outputs to return:** exact data, visible state, or saved screenshot
       path needed to verify the result.
     - **Approval & auth boundaries:** stop and report back if sign-in, 2FA, a
       CAPTCHA/anti-bot check, or user approval for an external, destructive,
       or financial action is required.

## 2. If you ARE already running in Codex

Do the browser work directly — do not spawn another subagent unless asked:

1. Open and follow Codex's bundled `control-chrome` skill
   (`chrome@openai-bundled`).
2. Select Chrome explicitly via `agent.browsers.get("chrome")` (never `iab`,
   `getDefault()`, `preview_*`, `agent-desktop`, or `unified-computer-use`) and
   read its documentation on first use in the session.
3. Prefer claiming an already-open matching tab via `chrome.user.openTabs()` +
   `chrome.user.claimTab(tab)` instead of duplicating tabs, and never call
   `goto` on a tab already at that URL (which reloads and loses in-progress
   state).
4. After changing state on a website, capture a verification screenshot and
   include it in your reply.
5. If Chrome extension communication fails, run `control-chrome`'s
   `chrome-troubleshooting` guidance once and report plainly if it still fails.
   Do not fall back to other browser or desktop tools.

## 3. Safety & live-browser hygiene

- **Live user session:** never close, restart, or reload the user's existing
  tabs without asking, and do not inspect cookies, passwords, or raw session
  stores.
- **Human-in-the-loop gates:** never attempt to bypass sign-in walls, 2FA, or
  CAPTCHAs/anti-bot challenges — pause and ask the user to complete them in
  Chrome. Ask for explicit confirmation before submitting irreversible,
  financial, account-modifying, or public-posting actions.
- **Privacy:** browser pages may hold sensitive logged-in data; quote only what
  the task needs and never leak it into commits, logs, or external services.
