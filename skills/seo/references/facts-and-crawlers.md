# 2025–2026 SEO, AI Crawler & Schema Reference

Verified current facts as of late 2026.

## 1. AI crawlers, search vs training vs user fetchers

| Token | Owner | Role | Follows robots.txt |
|---|---|---|---|
| `Googlebot` | Google | Search, AI Overviews & AI Mode | Yes |
| `Googlebot-Image` | Google | Images (blocking kills image-dependent rich results like Recipe/Product) | Yes |
| `Google-Extended` | Google | Gemini training/grounding opt-out ONLY (no effect on Search or AI Overviews) | Yes |
| `Google-Agent` | Google | User-triggered agent fetches | Generally no |
| `Bingbot` | Microsoft | Bing search & Microsoft Copilot | Yes |
| `OAI-SearchBot` | OpenAI | ChatGPT search index | Yes |
| `GPTBot` | OpenAI | Model training only | Yes |
| `ChatGPT-User` | OpenAI | User-triggered fetches | May ignore |
| `Claude-SearchBot` | Anthropic | Claude search index | Yes |
| `ClaudeBot` | Anthropic | Model training only | Yes |
| `Claude-User` | Anthropic | User-triggered fetches | Yes |
| `PerplexityBot` | Perplexity | Perplexity search index | Yes |
| `Perplexity-User` | Perplexity | User-triggered fetches | Generally no |
| `Applebot-Extended` | Apple | Apple AI training opt-out (does not affect Siri/Spotlight `Applebot`) | Yes |
| `meta-webindexer` | Meta | Meta AI search & citations | Yes |
| `meta-externalagent` | Meta | Meta training & product indexing | Yes |
| `meta-externalfetcher` | Meta | User-triggered fetches | May bypass |
| `CCBot` | Common Crawl | Open training dataset | Yes |

## 2. Current platform controls & limits

- **Google Search Console — Search generative AI setting** (rolled out to all
  sites by Aug 31, 2026): `Include` (default), `Exclude`, or `Inherit`, plus
  the **Generative AI performance report**. Cannot be seen externally—remind
  the owner to verify it isn't set to `Exclude`.
- **Googlebot 2 MB HTML cap:** Googlebot indexes only the first **2 MB
  uncompressed** of an HTML response (inline SVG/JSON blobs can push content
  or JSON-LD past the cutoff).
- **Bing / Copilot controls:** `NOARCHIVE` keeps a page out of Copilot
  answers (`NOCACHE` restricts to link/title/snippet). *Announced, not yet in
  effect:* Bing plans to replace these with `ai-training` and `ai-grounding`
  preferences starting Feb 1, 2027.
- **Shared AI-training opt-out (`__usage_ai-training`):** IETF individual
  draft (`User-Agent: __usage_ai-training` / `Disallow: /`). Honoured by
  Anthropic since Oct 30, 2026 (unless a `ClaudeBot` group overrides it);
  announced but not yet in effect for Microsoft (Feb 1, 2027), Google (early
  2027) and OpenAI. Mention alongside vendor tokens only when the owner wants
  to opt out of training.
- **Cloudflare `Content-Signal`:** optional robots.txt preference; no major
  AI vendor or Google has confirmed honouring it. Absence is not a finding.
- **`llms.txt`:** optional Markdown index (H1, `>` blockquote summary,
  absolute `https://` links to real pages—never manipulative "Instructions
  for AI"). Low priority; no confirmed Google ranking impact.
- **WebMCP / Lighthouse Agentic Browsing:** early/draft specs (Low at most,
  only relevant for transactional web apps).

## 3. Retired Google rich results (do not recommend for rich results)

Still valid schema.org (existing markup is harmless / Low at most), but
Google no longer shows rich results for them:
- **`FAQPage`:** retired for all sites **May 7, 2026**.
- **`WebSite` `SearchAction` (sitelinks search box):** retired **Nov 21, 2024**.
- **`HowTo`:** retired in 2023.
- **2025 retirements:** Book Actions, `CourseInfo`, `ClaimReview`,
  `EstimatedSalary`, `LearningVideo`, `SpecialAnnouncement`, `VehicleListing`
  (phase-out announced **June 12, 2025**), and Practice Problem (deprecated
  **Nov 2025**). `Dataset` serves Dataset Search only.

## 4. Technical & schema gotchas

- **Self-serving reviews:** `aggregateRating`/`Review` on `Organization` or
  `LocalBusiness` about itself is ineligible and risks a manual action.
- **JSON-LD safety:** serialize via `JSON.stringify` (escaping `<` to
  `\u003c` in inline `<script>` tags); never interpolate raw strings into
  JSON templates. Avoid duplicate JSON-LD + Microdata for the same entity.
- **Sitemaps & redirects:** list only canonical 200 URLs, omit fake
  `lastmod`, use permanent redirects (`301`/`308`) with no multi-hop chains.
- **Metadata & social cards:** keep one authoritative metadata source per page
  (no duplicate `<title>`, meta description, canonical or robots tags); align
  title, description, canonical and `og:url`; use absolute `https://` URLs for
  `og:image` and `twitter:image`.
- **Core Web Vitals:** INP replaced FID in March 2024 (never cite FID);
  real rankings use CrUX field data, not one-off lab runs.
