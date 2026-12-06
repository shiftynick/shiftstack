# Upstream

Rewritten from scratch on 2026-12-06, replacing the earlier five-repo port
(`pbakaus/impeccable`, `Leonxlnx/taste-skill`, `Nutlope/hallmark`,
`miqdadbadjuber/anti-slop`, and `google-gemini/demolab` `gemini-frontend-design`)
and its Puppeteer/Playwright script bundle.

No prose, rules, scripts or dependencies from those upstream repositories
remain. `scripts/check.mjs` is an original zero-dependency Chrome DevTools
Protocol (CDP) checker using Node 22+'s built-in `WebSocket` and `fetch`.
