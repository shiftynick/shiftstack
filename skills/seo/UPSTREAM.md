# Upstream

Rewritten from scratch on 2026-12-06, replacing the earlier distillation of
`AgriciDaniel/claude-seo` (`v2.7.1`, `b209a0976b2bf5b1363c537c2505a53c2680316f`).
No prose from `claude-seo` remains.

All 2025–2026 platform rules, crawler tokens and retirement dates in
[references/facts-and-crawlers.md](references/facts-and-crawlers.md) were
checked against these primary sources (verified 2026-12-05; items not yet in
effect carry their announced date):

## Primary sources

- Google Search Console — Search generative AI setting: https://support.google.com/webmasters/answer/16908024
- Google Search Console — Generative AI performance report: https://support.google.com/webmasters/answer/16984139
- Google generative AI controls and `Google-Extended`: https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- Google AI features and your website: https://developers.google.com/search/docs/appearance/ai-features
- Googlebot 2 MB HTML limit: https://developers.google.com/search/docs/crawling-indexing/googlebot
- Google user-triggered fetchers (`Google-Agent`): https://developers.google.com/search/docs/crawling-indexing/google-user-triggered-fetchers
- Google Search changelog (FAQ retirement May 7, 2026; Practice Problem; Dataset): https://developers.google.com/search/updates
- 2025 rich result retirements: https://developers.google.com/search/blog/2025/06/simplifying-search-results
- Sitelinks search box retirement (Nov 21, 2024): https://developers.google.com/search/blog/2024/10/sitelinks-search-box
- Bing `NOARCHIVE` and `NOCACHE`: https://blogs.bing.com/webmaster/september-2023/Announcing-new-options-for-webmasters-to-control-usage-of-their-content-in-Bing-Chat
- Bing `ai-training` and `ai-grounding` (announced for Feb 1, 2027): https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
- Bing AI Performance report: https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview
- OpenAI crawlers: https://developers.openai.com/api/docs/bots
- OpenAI training preference signal: https://openai.com/index/helping-websites-express-ai-training-preferences/
- Anthropic crawlers and `__usage_ai-training`: https://support.claude.com/en/articles/8896518
- IETF training preference signal draft: https://datatracker.ietf.org/doc/draft-kelley-aipref-training-preference-signal/
- Perplexity crawlers: https://docs.perplexity.ai/guides/bots
- Applebot / `Applebot-Extended`: https://support.apple.com/en-us/119829
- Meta crawlers: https://developers.facebook.com/docs/sharing/webmasters/web-crawlers
- Cloudflare managed `robots.txt` / `Content-Signal`: https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/
- Lighthouse Agentic Browsing: https://developer.chrome.com/docs/lighthouse/agentic-browsing/scoring
- WebMCP API updates: https://developer.chrome.com/docs/ai/webmcp/updates
- Metadata alignment check adapted from `ibelick/skills` (`fixing-metadata`, commit `aa3806d`, MIT)
