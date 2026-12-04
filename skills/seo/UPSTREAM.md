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
  other time-sensitive claims. Claims kept from upstream that are newer than
  this skill's own knowledge are marked "upstream reports" in the text.
- The community footer and product promotion.
