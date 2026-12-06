# Upstream

This skill is distilled from claude-seo by AgriciDaniel, used under the MIT
License (see [LICENSE-claude-seo](LICENSE-claude-seo)).

- Repository: https://github.com/AgriciDaniel/claude-seo
- Version: 2.7.1
- Commit read: `b209a0976b2bf5b1363c537c2505a53c2680316f` (main, 2026-12-01)
- Distilled on: 2026-12-04

## What it was distilled from

- `skills/seo`: the entry skill. Priority levels, scope, security and
  anti-gaming rules.
- `skills/seo-geo` and its references (`google-ai-optimization-guide.md`,
  `llmstxt-evidence.md`, `live-visibility-and-entity.md`): AI search
  visibility, crawler roles, llms.txt evidence, the visibility spot check and
  off-site entity consistency.
- `skills/seo-agentic` and its references (`access-policy.md`,
  `agent-friendly-pages.md`, `discovery-and-markdown.md`, `webmcp.md`): agent
  access policy, robots.txt group rules, agent-usable pages, llms.txt format,
  Markdown delivery, WebMCP safety, discovery files.
- `skills/seo-technical`: crawlability, indexing, JavaScript rendering,
  mobile, Core Web Vitals.
- `skills/seo-schema` and `skills/seo/references/schema-types.md`: JSON-LD
  rules, type status, templates.
- `skills/seo-page`: on-page checks and metadata heuristics.

## What was left out on purpose

- All Python scripts, the launcher, hooks, subagents, PDF and HTML report
  generation, and the 0-100 scoring models.
- Paid and keyed integrations: DataForSEO, Google APIs, Moz, Bing API,
  Firecrawl, PostHog, Matomo, Shopify, image generation.
- The other 23 sub-skills (local and maps, backlinks, e-commerce,
  programmatic, content briefs, clustering, drift monitoring and so on).
- Usage statistics, third-party study figures, vendor rollout dates and
  other time-sensitive claims. Upstream claims newer than this skill's own
  knowledge were checked in the corrections below.
- The community footer and product promotion.

## Corrections (2026-12-05)

Facts that were wrong, out of date or missing were checked against these
primary sources and corrected. Items not yet in effect carry their date.

- Google Search generative AI setting: https://support.google.com/webmasters/answer/16908024
- Google Generative AI performance report: https://support.google.com/webmasters/answer/16984139
- Google generative AI controls and Google-Extended: https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- Google AI features and your website: https://developers.google.com/search/docs/appearance/ai-features
- Googlebot 2MB limit: https://developers.google.com/search/docs/crawling-indexing/googlebot
- Google user-triggered fetchers (Google-Agent): https://developers.google.com/search/docs/crawling-indexing/google-user-triggered-fetchers
- Google changelog (FAQ, Practice Problem, Dataset, non-200 rendering): https://developers.google.com/search/updates
- 2025 rich result retirements: https://developers.google.com/search/blog/2025/06/simplifying-search-results
- Sitelinks search box: https://developers.google.com/search/blog/2024/10/sitelinks-search-box
- Bing NOARCHIVE and NOCACHE: https://blogs.bing.com/webmaster/september-2023/Announcing-new-options-for-webmasters-to-control-usage-of-their-content-in-Bing-Chat
- Bing training and grounding preferences: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
- Bing AI Performance report: https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview
- OpenAI crawlers: https://developers.openai.com/api/docs/bots
- OpenAI training signal: https://openai.com/index/helping-websites-express-ai-training-preferences/
- Anthropic crawlers and training signal: https://support.claude.com/en/articles/8896518
- Training preference draft: https://datatracker.ietf.org/doc/draft-kelley-aipref-training-preference-signal/
- Perplexity crawlers: https://docs.perplexity.ai/guides/bots
- Applebot: https://support.apple.com/en-us/119829
- Meta crawlers: https://developers.facebook.com/docs/sharing/webmasters/web-crawlers
- Cloudflare managed robots.txt: https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/
- Lighthouse Agentic Browsing: https://developer.chrome.com/docs/lighthouse/agentic-browsing/scoring
- WebMCP API updates: https://developer.chrome.com/docs/ai/webmcp/updates
