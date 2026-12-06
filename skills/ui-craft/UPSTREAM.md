# Upstream

Rewritten from scratch on 2026-12-06, replacing the earlier five-repo port
(`pbakaus/impeccable`, `Leonxlnx/taste-skill`, `Nutlope/hallmark`,
`miqdadbadjuber/anti-slop`, and `google-gemini/demolab` `gemini-frontend-design`)
and its Puppeteer/Playwright script bundle.

No prose, rules, scripts or dependencies from those upstream repositories
remain. `scripts/check.mjs` is an original zero-dependency Chrome DevTools
Protocol (CDP) checker using Node 22+'s built-in `WebSocket` and `fetch`.

Selected accessibility, typography and motion constraints (form error linking,
modal focus restoration, paste preservation, `tabular-nums`/`text-balance`, and
off-screen animation pausing) were adapted on 2026-12-06 from `ibelick/skills`
(`fixing-accessibility`, `baseline-ui`, `fixing-motion-performance`, commit
`aa3806d`, MIT).
