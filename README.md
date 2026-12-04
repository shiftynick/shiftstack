# shiftstack

The agent skills I use every day, cleaned up so anyone can take the ones they
want. They're opinionated toward my setup: [T3 Code](https://github.com/pingdotgg/t3code)
on Linux, driving Claude Code, Codex and Antigravity agents. Skills named
`t3-*` need T3 Code. The rest use T3 features when they're there and fall
back to the harness's own tools when they're not.

There's no plugin, marketplace or installer. Each skill is a plain folder with
a `SKILL.md` in the [Agent Skills](https://agentskills.io) format, so the same
folder works in all three harnesses. Take the ones you want.

## Skills

| Skill | Say | What it does | Needs |
|---|---|---|---|
| [`the-fool`](skills/the-fool/SKILL.md) | "grill me", "the fool", "devil's advocate", "pre-mortem" | Stress-tests an idea or plan before work starts: either interviews you one decision at a time, or attacks the plan and ends in Proceed, Revise or Abandon. | Nothing |
| [`council`](skills/council/SKILL.md) | "council" | Gets a review from three models from different providers, scores it, and only loops until they're satisfied when you ask. | Subagents on other providers' models (T3 Code's `delegate_task`, or your harness's equivalent) |
| [`what-do-you-need-from-me`](skills/what-do-you-need-from-me/SKILL.md) | "what do you need from me" | Gathers every decision waiting on you and asks them all at once, written so you can answer after days away. | An ask tool; notes for Claude Code, Codex and Antigravity are included |
| [`ui-craft`](skills/ui-craft/SKILL.md) | "use ui-craft" | Builds, redesigns, critiques and polishes web UI against a hard quality floor, checked in a real browser. Only runs when named. | Node 18+; Chrome or Chromium for screenshots; `npm install` in `scripts/` |
| [`t3-hillclimb`](skills/t3-hillclimb/SKILL.md) | "hillclimb" | Improves a candidate in a loop: change it, score it, keep it if it's better, repeat until the bar is met. | T3 Code |
| [`agent-desktop`](skills/agent-desktop/SKILL.md) | "click in…", "open the app and…" | Drives native Linux desktop apps through the accessibility tree. Written for Omarchy (Hyprland on Wayland). | The [`agent-desktop`](https://www.npmjs.com/package/agent-desktop) CLI |

These live in their own repos, next to the tools they drive:

| Skill | Path | What it does | Needs |
|---|---|---|---|
| `jev-axi` | [shiftynick/jev-axi](https://github.com/shiftynick/jev-axi) `skills/jev-axi` | Triages failing builds and tests, reviews diffs, screens untrusted text, and ranks many items with the jev-axi CLI. | `npm install -g jev-axi` (Node 22+) and a `TYPESAFE_API_KEY` |
| `motion-mania` | [shiftynick/motion-mania](https://github.com/shiftynick/motion-mania) `skills/motion-mania` | Makes short product films, launch reels and motion graphics, with rendered visual reviews. | Node, FFmpeg; the `motion-mania` CLI runs through `npx` |

## Install

Point your agent at this README and say which skill you want and where, for
example: *"Install `council` from github.com/shiftynick/shiftstack into my
user-level Claude Code skills."*

**Agents, follow these steps.**

1. Pick the destination. Use the user's folder for skills they want
   everywhere, and the project's folder for skills one repo should share with
   everyone who works in it.

   | Harness | User level | Project level |
   |---|---|---|
   | Claude Code | `~/.claude/skills/<name>/` | `<repo>/.claude/skills/<name>/` |
   | Codex | `~/.agents/skills/<name>/` (older installs: `~/.codex/skills/`) | `<repo>/.agents/skills/<name>/` |
   | Antigravity | `~/.gemini/config/skills/<name>/` (older installs: `~/.gemini/antigravity/skills/`) | `<repo>/.agents/skills/<name>/` |

   Codex and Antigravity both read `<repo>/.agents/skills/`, so one project
   copy serves both.

2. Fetch only that skill's folder, not the whole repo:

   ```bash
   tmp=$(mktemp -d)
   git clone --depth 1 --filter=blob:none --sparse https://github.com/shiftynick/shiftstack "$tmp/shiftstack"
   git -C "$tmp/shiftstack" sparse-checkout set skills/<name>
   cp -R "$tmp/shiftstack/skills/<name>" <destination>
   ```

   For a skill in another repo, use that repo and the path in its row.
   If the destination already holds a skill with this name, show the user the
   difference and ask before replacing it.

3. Do the setup in the skill's **Needs** column, and tell the user about any
   key or account it needs that you can't set up for them.

4. If the skill doesn't show up, restart the harness.

To use one copy in several harnesses, put it in one folder and symlink it
from the others. That's how I run these.

## Make them yours

Edit them. Keep personal settings, such as which models sit on your council,
in your `CLAUDE.md` or `AGENTS.md`, so you can update a skill without losing
them.

## Credits

- `council` started from [t3dotgg/tstack](https://github.com/t3dotgg/tstack)'s
  council (MIT).
- `the-fool`'s grill mode started from
  [mattpocock/skills](https://github.com/mattpocock/skills)' `grill-me` (MIT).
- `ui-craft` ports material from [impeccable](https://github.com/pbakaus/impeccable)
  (Apache-2.0), [taste-skill](https://github.com/Leonxlnx/taste-skill) (MIT) and
  [hallmark](https://github.com/Nutlope/hallmark) (MIT). Their licenses are in
  [`skills/ui-craft/licenses/`](skills/ui-craft/licenses/), and the synced
  commits are in [`UPSTREAM.md`](skills/ui-craft/UPSTREAM.md).

## License

[MIT](LICENSE), except ported material, which keeps its own license.
