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
| [`the-fool`](skills/the-fool/SKILL.md) | "grill me", "the fool", "pre-mortem", "go deep" | Stress-tests an idea or plan before work starts: interviews you one decision at a time, attacks the plan and ends in Proceed, Revise or Abandon, or runs the [Horizon Prompts](https://horizonprompts.ai) that fit your project in parallel to surface what you can't see. | Nothing; web access to horizonprompts.ai and subagents for blind-spots mode |
| [`socrates`](skills/socrates/SKILL.md) | "socrates", "teach me", "quiz me", "walk me through this Socratically" | Guided Socratic mentor for software engineering, system architecture, debugging and codebases: stays read-only, gives at most brief factual anchors or `file:line` pointers, asks one concrete question at a time, and finishes with a teach-back. Only runs when explicitly asked. | Nothing |
| [`council`](skills/council/SKILL.md) | "council" | Gets a review from three models from different providers, scores it, and only loops until they're satisfied when you ask. | Subagents on other providers' models (T3 Code's `delegate_task`, or your harness's equivalent) |
| [`what-do-you-need-from-me`](skills/what-do-you-need-from-me/SKILL.md) | "what do you need from me" | Gathers every decision waiting on you and asks them all at once, written so you can answer after days away. | An ask tool; notes for Claude Code, Codex and Antigravity are included |
| [`ui-craft`](skills/ui-craft/SKILL.md) | "use ui-craft" | Builds, polishes and audits web UI, verified in a real headless browser for overflow, WCAG AA contrast, keyboard focus, touch targets and visual craft, without touching the repo with scratch files. Only runs when named. | Node 22+; Chrome or Chromium |
| [`extract-taste`](skills/extract-taste/SKILL.md) | "extract taste", "build in the style of…" | Turns any visual reference (URL, image, video, PDF, app or object) into a live-code pan-and-zoom canvas in `taste/` with measured palette shares, fonts, type scale, signature moment and interactive elements. | Node 18+; Chrome or Chromium (`ffmpeg` for video) |
| [`ui-canvas`](skills/ui-canvas/SKILL.md) | "freeform canvas", "component canvas", "variant gallery" | Builds a live pan-and-zoom web canvas either for exploring and comparing UI ideas (source-backed registry with movable items) or for inspecting existing component library variants and states without modifying production components. | Nothing |
| [`device-frames`](skills/device-frames/SKILL.md) | "put this in a phone frame", "App Store mockup" | Wraps screenshots, recordings, webpages or live UI in accurate phone, foldable, tablet, watch, laptop, monitor or browser hardware frames using measured dimensions. | Nothing; project's vector/browser/video tools |
| [`photographing-software`](skills/photographing-software/SKILL.md) | "photograph this app", "realistic laptop shot" | Renders photographic 3D images of software on realistic device screens with real room HDRI lighting, physical depth of field and legibility-preserving tone mapping. | WebGL/3D renderer (e.g. three.js) and headless Chrome |
| [`filming-software`](skills/filming-software/SKILL.md) | "film this website", "3D screen product video" | Makes frame-by-frame MP4 product films of software shot on a realistic screen through a physical camera with moves, hard cuts and cut-frame verification (distinct from `motion-mania`'s motion graphics). | WebGL/3D renderer, headless Chrome and `ffmpeg` |
| [`session-reels`](skills/session-reels/SKILL.md) | "what did I build this week", "session reel" | Turns past Claude Code sessions into a local swipeable highlight-reel feed with mandatory human privacy review before MP4 export. | Node 22.18+; Chrome and `ffmpeg` for MP4 export |
| [`optimize-performance`](skills/optimize-performance/SKILL.md) | "make it faster", "slow page", "N+1 queries", "Core Web Vitals" | Profiles the real runtime bottleneck, fixes safe hot-path issues decisively, proves before/after numbers and output equivalence, and leaves contract or UX trade-offs to you. | Nothing; Chrome or Chromium for web traces |
| [`security-audit`](skills/security-audit/SKILL.md) | "security audit", "is this secure", "find vulnerabilities" | Reviews or fixes trust-boundary vulnerabilities (auth, injection, SSRF, traversal, XSS, secrets, DoS), verifies non-obvious exploits locally, drops false positives and ranks by impact. | Nothing |
| [`t3-hillclimb`](skills/t3-hillclimb/SKILL.md) | "hillclimb" | Improves a candidate in a loop: change it, score it, keep it if it's better, repeat until the bar is met. | T3 Code |
| [`agent-desktop`](skills/agent-desktop/SKILL.md) | "click in…", "open the app and…" | Drives native Linux desktop apps through the accessibility tree. Written for Omarchy (Hyprland on Wayland). | The [`agent-desktop`](https://www.npmjs.com/package/agent-desktop) CLI |
| [`browser-use`](skills/browser-use/SKILL.md) | "browser use", "check in Chrome", "interact with this site" | Routes interactive Chrome work to Codex's `cua_repl` Chrome-extension runtime, delegating to a `gpt-6.2-sol` Codex subagent from non-Codex harnesses and forbidding `node_repl` cache imports, `preview_*`, `agent-desktop` and coordinate clicking. | Codex with `cua_repl` (`unified-computer-use`) & ChatGPT Chrome extension; T3 Code when delegating from Claude Code or Antigravity |
| [`mobile-release`](skills/mobile-release/SKILL.md) | "release iOS", "upload to TestFlight", "build Android AAB", "publish to Play Store" | Guides building, testing, signing, uploading and publishing iOS & Android apps on our setup (Linux workstation + remote Intel Mac for simulator/tests + Xcode Cloud + App Store Connect API + Play Console via owner or `browser-use`). Specific to our setup; may not generalize. | Node 22+, Gradle + JDK 17/21 + Android SDK, App Store Connect API key, Xcode Cloud, T3 `device_*` tools |
| [`deep-dive-research`](skills/deep-dive-research/SKILL.md) | "deep dive research", "research this" | Writes a research brief, sends parallel workers after separate angles with search budgets, checks claims against primary sources, and writes a cited report with an Unresolved section. | Web search; subagents help |
| [`get-lean`](skills/get-lean/SKILL.md) | "get lean", "too many tests", "dead code", "reduce entropy" | Cuts bloat without changing behaviour: code slop, dead code, tests, dependencies, comments, or a long-running restructure toward one source of truth. Measures first, proves nothing changed, and proposes a guard so the bloat can't grow back. Behaviour changes go to you as a pending list. | Git; the project's own linter and test runner. Mutation testing tools help for tests |
| [`earn-your-context`](skills/earn-your-context/SKILL.md) | "earn your context" | Turns agent-facing prose into lints, types and tests, then runs a blinded ablation eval to prove which instructions and skills still earn their place. | Git worktrees; subagents, ideally on two providers |
| [`seo`](skills/seo/SKILL.md) | "SEO", "is my site agent-ready" | Audits a live site or its source for AI search visibility, agent readiness (AI crawler rules, llms.txt, structured data) and technical SEO, ranks findings, and applies fixes in the repo. | Nothing; web fetch or a browser for live sites |
| [`pixelcore`](skills/pixelcore/SKILL.md) | "pixel art", "a 2D game", "a pixel loop" | Makes lit, layered, animated pixel art (games, loops, stills, posters, UI screens, characters) on a bundled WebGL2 engine that computes the light, then captures, records and checks the frames headless. Copied from upstream with a new description. | Node 22+, Chrome or Chromium; `ffmpeg` for MP4 and GIF |
| [`gemini-api-cli`](skills/gemini-api-cli/SKILL.md) | "use gemini-api" | Google's skill for the `gemini-api` CLI: images, speech, music, video, transcription, file and YouTube analysis, and Gemini's Deep Research agent. Copied from upstream with a new description. | The [`gemini-api`](https://github.com/google-gemini/gemini-api-cli) CLI and a `GEMINI_API_KEY` |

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
- `deep-dive-research` adapts the workflow of Google's
  [demolab deep-research](https://github.com/google-gemini/demolab/tree/main/skills/deep-research)
  skill (Apache-2.0).
- `pixelcore` is [xikhar/pixelcore](https://github.com/xikhar/pixelcore) (MIT),
  copied unchanged apart from its description.
- `extract-taste`, `device-frames`, `photographing-software`, `filming-software`
  and `session-reels` come from [ibelick/skills](https://github.com/ibelick/skills)
  (MIT), with updated descriptions and local cross-links; `ui-canvas` merges its
  `create-canvas` and `component-canvas` skills, and selected motion,
  accessibility and metadata rules were adapted into `optimize-performance`,
  `ui-craft` and `seo`.
- `gemini-api-cli` is Google's, with a new description, from
  [google-gemini/gemini-skills](https://github.com/google-gemini/gemini-skills) (Apache-2.0).
- `the-fool`'s blind-spots mode runs [Horizon Prompts](https://horizonprompts.ai), collected by
  Daniel Miessler. The prompts aren't copied here; the skill fetches them.
- `socrates` is an original software-engineering adaptation inspired by Daniel
  Miessler's [The Socrates Agent](https://danielmiessler.com/blog/the-socrates-agent).
- `get-lean`'s structure and comments targets (formerly `reduce-entropy` and
  `delete-comments`) and `earn-your-context` turn prompts shared on X into
  skills: by
  [@khazix0918](https://x.com/khazix0918/status/2126324185626734795),
  [@mattpocockuk](https://x.com/mattpocockuk/status/2123798388227403983) and
  [@poteto](https://x.com/poteto/status/2128595523787431957).

## License

[MIT](LICENSE), except ported material, which keeps its own license.
