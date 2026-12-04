---
name: agent-desktop
description: >
  Operate desktop GUI apps on this Linux machine (Omarchy, Hyprland, Wayland) through the
  AT-SPI accessibility tree with the agent-desktop CLI: read what an app shows, click
  buttons, fill fields, pick menu items, launch apps, list windows, read notifications.
  Use when a task needs a native desktop app rather than a shell command, a web page or
  an iOS/Android device. Triggers: "click in", "open the app and", "what does the window
  show", desktop automation, computer use, GUI automation, agent-desktop.
---

# agent-desktop on this machine

`agent-desktop` (v1.3.1, installed with npm into `~/.local`, binary at
`~/.local/bin/agent-desktop`) reads a desktop app's accessibility tree as JSON, with a
ref for every element, and acts on those refs. It has no model inside: you run the loop.

## Before the first use in a task

Load the guides that ship with the installed binary, so the rules match its version:

```bash
agent-desktop skills get desktop  | jq -r .data.content   # the loop, refs, verification, retry rules
agent-desktop skills get platform | jq -r .data.content   # Linux: AT-SPI, Wayland limits
agent-desktop status                                       # accessibility should be "granted"
```

Follow those guides. Their rules override anything here that disagrees. Add a reference
with `agent-desktop skills get desktop workflows` and use `agent-desktop <command> --help`
for flags.

## Rules that always apply

- **Headless only.** Never add `--headed` unless the user explicitly asked for visible or
  physical input in this task. On a `POLICY_DENIED`, stop and tell the user which step
  needs headed mode.
- **Observe, act, verify.** Snapshot with `snapshot -i --app "<app>"`, act on a ref from
  that snapshot (`@<snapshot_id>:eN`, never a bare `@eN`), then verify with a fresh
  snapshot or a condition-based `wait`. Don't use fixed sleeps.
- **Retry only when `error.disposition.retry` is `safe`.** An action can land even when
  `ok` is false, so read live state before repeating anything.
- **No data loss.** Use `close-app --force` only when the user has accepted losing unsaved work.
  Never read a value through an app's own Copy command, because it overwrites the user's clipboard.
- **Private output.** Snapshots, screenshots, clipboard and notification reads contain
  the user's private desktop content. Don't paste them into public logs, issues,
  commits or outside services, and quote only what the task needs.
- **Don't disturb the user's work.** This is the user's live desktop. Don't close,
  restart or relaunch apps they have open without asking.

## This machine's quirks (Hyprland on Wayland)

- **Window ambiguity.** Several apps (`quickshell`, the bar, and others) expose many
  windows. On `AMBIGUOUS_TARGET`, run `agent-desktop list-windows` and pass `--window-id`.
- **Apps missing from the accessibility bus.** Ghostty, Telegram, quickshell and GTK
  apps show up in `agent-desktop list-apps`. Chrome, Electron apps (T3 Code, VS Code,
  Slack) and Qt apps only appear when launched with accessibility on:
  - Chromium and Electron: `--force-renderer-accessibility`
  - Qt: `QT_ACCESSIBILITY=1`

  An already-running app doesn't pick this up. Ask the user before restarting it.
  Chrome also needs `ACCESSIBILITY_ENABLED=1` in its environment at launch. The flag alone
  doesn't connect it to the bus, and setting `org.a11y.Status IsEnabled` after Chrome has
  started doesn't either. Chrome gets the flag from `~/.config/chrome-flags.conf` and the
  variable from `~/.local/bin/google-chrome-intel`. T3 Code gets both from
  `~/.local/share/applications/t3-code-appimage.desktop`.
- **No pointer input, window moves or per-window screenshots on Wayland.** Use the
  semantic ref actions (`click`, `set-value`, `select`, `check`). Whole-screen capture
  goes through a portal that may show a consent prompt, so ask the user first.
- **Keyboard input.** `press --app` only works when the target window is focused.
- **Graceful close.** `close-app` on a native Wayland window returns
  `ACTION_NOT_SUPPORTED`. Ask the user to close it instead.
- **Web pages and phones.** For web pages, prefer the browser or preview tools. For
  iOS or Android, use the device tools. Use agent-desktop for native desktop apps.

## Updating

```bash
npm install -g --prefix ~/.local agent-desktop@latest --allow-scripts=agent-desktop
```

`--allow-scripts` lets the install script fetch the native binary from the project's
GitHub releases, checked against a SHA-256 hash. Without it every call runs through a
slower Node launcher.
