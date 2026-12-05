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
| [`deep-dive-research`](skills/deep-dive-research/SKILL.md) | "deep dive research", "research this" | Writes a research brief, sends parallel workers after separate angles with search budgets, checks claims against primary sources, and writes a cited report with an Unresolved section. | Web search; subagents help |
| [`go-deep`](skills/go-deep/SKILL.md) | "go deep" | Picks the [Horizon Prompts](https://horizonprompts.ai) that fit your project, lets you choose one or many, and runs them in parallel to surface what you can't see, ending in tests, predictions and experiments. | Web access to horizonprompts.ai; subagents help |
| [`reduce-entropy`](skills/reduce-entropy/SKILL.md) | "reduce entropy" | Long-running autonomous refactor toward one source of truth, one implementation per job and enforced boundaries, in rounds that migrate every caller and delete what they replace. | Git worktrees |
| [`delete-comments`](skills/delete-comments/SKILL.md) | "delete comments" | Sorts every comment into tautology, excuse, stale or decision; deletes, files issues, writes ADRs, and adds a ratcheting lint rule. | The project's linter; `gh` to file issues |
| [`earn-your-context`](skills/earn-your-context/SKILL.md) | "earn your context" | Turns agent-facing prose into lints, types and tests, then runs a blinded ablation eval to prove which instructions and skills still earn their place. | Git worktrees; subagents, ideally on two providers |
| [`seo`](skills/seo/SKILL.md) | "SEO", "is my site agent-ready" | Audits a live site or its source for AI search visibility, agent readiness (AI crawler rules, llms.txt, structured data) and technical SEO, ranks findings, and applies fixes in the repo. | Nothing; web fetch or a browser for live sites |
| [`pixelcore`](skills/pixelcore/SKILL.md) | "pixel art", "a 2D game", "a pixel loop" | Makes lit, layered, animated pixel art (games, loops, stills, posters, UI screens, characters) on a bundled WebGL2 engine that computes the light, then captures, records and checks the frames headless. Copied from upstream with a new description. | Node 22+, Chrome or Chromium; `ffmpeg` for MP4 and GIF |
| [`gemini-api-cli`](skills/gemini-api-cli/SKILL.md) | "use gemini-api" | Google's skill for the `gemini-api` CLI: images, speech, music, video, transcription, file and YouTube analysis, and Gemini's Deep Research agent. Copied unchanged. | The [`gemini-api`](https://github.com/google-gemini/gemini-api-cli) CLI and a `GEMINI_API_KEY` |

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
  [hallmark](https://github.com/Nutlope/hallmark) (MIT), plus rules from
  [anti-slop](https://github.com/miqdadbadjuber/anti-slop) (MIT) and Google's
  [demolab gemini-frontend-design](https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design) (Apache-2.0). Their licenses are in
  [`skills/ui-craft/licenses/`](skills/ui-craft/licenses/), and the synced
  commits are in [`UPSTREAM.md`](skills/ui-craft/UPSTREAM.md).
- `seo` is distilled from [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo) (MIT).
- `deep-dive-research` adapts the workflow of Google's
  [demolab deep-research](https://github.com/google-gemini/demolab/tree/main/skills/deep-research)
  skill (Apache-2.0).
- `pixelcore` is [xikhar/pixelcore](https://github.com/xikhar/pixelcore) (MIT),
  copied unchanged apart from its description.
- `gemini-api-cli` is Google's, from
  [google-gemini/gemini-skills](https://github.com/google-gemini/gemini-skills) (Apache-2.0).
- `go-deep` runs [Horizon Prompts](https://horizonprompts.ai), collected by
  Daniel Miessler. The prompts aren't copied here; the skill fetches them.
- `reduce-entropy`, `delete-comments` and `earn-your-context` turn prompts
  shared on X into skills: by
  [@khazix0918](https://x.com/khazix0918/status/2126324185626734795),
  [@mattpocockuk](https://x.com/mattpocockuk/status/2123798388227403983) and
  [@poteto](https://x.com/poteto/status/2128595523787431957).

## License

[MIT](LICENSE), except ported material, which keeps its own license.
