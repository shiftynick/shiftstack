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

# Browser Use (Codex Chrome Extension via `cua_repl`)

Control the user's Google Chrome browser **only** through Codex's `cua_repl`
runtime (`cua_repl.js`, exposed by `unified-computer-use`) attached to the
Chrome extension, using `gpt-6.2-sol` by default when delegating from another
harness.

## Hard routing rules

The user has explicitly turned off T3 Code's built-in agent browser and wants
all interactive Chrome work driven semantically through Codex's `cua_repl`
Chrome extension binding:

- **Use `cua_repl` (`cua_repl.js`)** — `cua` and `agent` are already pre-bound
  to the Chrome extension with the active network policy.
- **Never use `node_repl` (`mcp__node_repl__js`)** or hand-import
  `browser-client.mjs` from `~/.codex/plugins/cache/`. That route fails in
  T3-spawned Codex sessions with `"Browser attachment requires a network
  policy"`, and there is no `control-chrome` skill file in the cache.
- **Never use T3 Code `preview_*` tools** (`preview_status`, `preview_open`,
  `preview_snapshot`, etc.). That browser is disabled and does not control the
  user's Chrome.
- **Never use `agent-desktop`** (native Linux desktop accessibility tool) to
  drive web pages or Chrome.
- **Never use coordinate/screenshot clicking**, standalone Playwright/Puppeteer,
  or shell/AppleScript workarounds to control Chrome — drive tabs via
  `cua_repl`'s accessibility API or the Chrome extension's Playwright binding.
- **Never silently substitute another browser or model.** If Codex,
  `gpt-6.2-sol`, `cua_repl`, or the Chrome extension connection is unavailable,
  stop and report the exact tools available and error message.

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
     - **Explicit `cua_repl` Chrome-extension requirement** (paste verbatim):
       > Use the Codex Chrome extension through your `cua_repl` tool (`cua_repl.js`): call `await cua.getState()` to find the Chrome browser (`type: "extension"`, typically ID `'1'`) and its open tabs, bind a matching tab with `let tab = await cua.getTab('<tabId>', { browser: browserId })` (or open one with `cua.createBrowserTab(browserId, url)`), then use `const chrome = await agent.browsers.get(browserId); await chrome.nameSession('🔎 <task>'); const pw = (await chrome.tabs.get(tab.id)).playwright;` for Playwright locators and `pw.domSnapshot()` (or `tab` accessibility methods). Do NOT use `node_repl` / `mcp__node_repl__js` or hand-import `browser-client.mjs` from `~/.codex/plugins/cache`, and do NOT use T3 `preview_*` tools, `agent-desktop`, coordinate/screenshot clicking, or standalone Playwright. If `cua_repl` is unavailable or fails, stop and report the exact tools and error.
     - **Goal & target:** exact URL or open-tab title/URL to inspect or
       interact with, and what counts as done.
     - **Outputs to return:** exact data, visible state, or saved screenshot
       path needed to verify the result.
     - **Approval & auth boundaries:** stop and report back if sign-in, 2FA, a
       CAPTCHA/anti-bot check, or a user approval that hasn't been given yet
       for an external, destructive, or financial action is required.
     - **Approvals the user already gave:** the ID of the thread, the user's
       message or card answer word for word with its time, and every change it
       covers. The browser agent checks them there itself (section 3), so the
       user isn't asked twice.

## 2. If you ARE already running in Codex

Do the browser work directly in `cua_repl` — do not spawn another subagent
unless asked:

1. **Discover Chrome and open tabs:** run `await cua.getState()` in `cua_repl`
   (`cua_repl.js`). Find the browser entry where `type === "extension"` and
   `name` is Chrome (typically `id: '1'`), and read its `id` and open `tabs`.
   Do not use `node_repl` or hand-import `browser-client.mjs`.
2. **Bind or open a tab:** prefer claiming an already-open matching tab instead
   of duplicating tabs:
   ```js
   let tab = await cua.getTab('<tabId>', { browser: browserId });
   // Or, if no matching tab is open:
   let tab = await cua.createBrowserTab(browserId, 'https://example.com', {
     sessionName: '🔎 Short task name',
   });
   ```
   Both calls return the initial accessibility state and browser documentation.
3. **Name the session and drive semantically:**
   ```js
   const chrome = await agent.browsers.get(browserId);
   await chrome.nameSession('🔎 Short task name');
   const pw = (await chrome.tabs.get(tab.id)).playwright;
   ```
   Use semantic Playwright locators (`pw.getByRole(...)`, `pw.domSnapshot()`,
   `tab.goto(url)`) for multi-step flows, forms, file uploads, and background
   tabs, or `tab` accessibility methods (`tab.getAXState()`, `tab.click(idx)`)
   for quick steps. Never fall back to coordinate/screenshot clicking.
   For downloads triggered in Chrome, verify files on disk (e.g. `~/Downloads`)
   rather than relying on `pw.waitForEvent('download')`, which can time out
   even after the file lands.
4. **Preserve tab state & lifecycle:** never call `tab.goto(...)` on a tab
   already at that URL (reloads lose in-progress state). Tabs you created close
   automatically at turn end unless you call `await tab.markDeliverable()` (to
   keep a finished page open for the user) or `await tab.markHandoff()` (when
   the user must take over for login, 2FA, CAPTCHA, or final approval).
5. **Verify & fail closed:** after changing state on a website, capture and
   include a verification screenshot in your reply. If `cua_repl` is missing or
   extension attachment fails, stop and report the exact error — never fall
   back to `node_repl`, `preview_*`, `agent-desktop`, or coordinate clicking.

## 3. Safety & live-browser hygiene

- **Live user session:** never close, restart, or reload the user's existing
  tabs without asking, and do not inspect cookies, passwords, or raw session
  stores.
- **Human-in-the-loop gates:** never attempt to bypass sign-in walls, 2FA, or
  CAPTCHAs/anti-bot challenges — pause, call `await tab.markHandoff()` if on a
  tab you created, and ask the user to complete them in Chrome. Get the
  user's explicit approval before submitting irreversible, financial,
  account-modifying, or public-posting actions, either in this thread or in
  another one (next point).
- **Approvals given in another thread:** if the brief says the user already
  approved the action, open the thread it names with T3's `t3_thread_read` and
  find the user's own words.
  - Only a message with `createdBy: "user"` counts. Answers on a question card
    are stored that way too, and `view: "activity"` shows what each option
    said. A message with `createdBy: "agent"`, or the brief's own account of
    an approval, isn't enough.
  - If the user's words clearly cover this action on this app or account, do
    it without asking again. That includes public releases, declarations and
    new keys.
  - If they don't, or you can't find them, ask once for everything that is
    still open before you start. Open forms that expire only after the answer.
  - Passwords, 2FA, CAPTCHAs and accepting agreements stay with the user.
- **Privacy:** browser pages may hold sensitive logged-in data; quote only what
  the task needs and never leak it into commits, logs, or external services.
