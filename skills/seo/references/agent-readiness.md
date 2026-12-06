# Agent readiness

Can AI crawlers and browsing agents reach the site, read it without guessing,
and use it to do things for people? Agent readiness is mostly access policy,
server-rendered semantic HTML and accessibility. The newer files and
protocols below are optional layers on top, and several are still drafts.

## 1. Access policy

### AI crawlers and fetchers

Check the token that governs the claim you're making, and report training,
search and user-triggered access on separate lines.

| Token | Owner | Purpose | Follows robots.txt |
|---|---|---|---|
| `Googlebot` | Google | Search, including AI Overviews and AI Mode | Yes |
| `Google-Extended` | Google | Control token for training and grounding in Gemini and other non-Search products. Not a crawler; no effect on Search | Yes |
| `Google-Agent` | Google | Agents acting on a user's request | Generally no (user-triggered) |
| `Bingbot` | Microsoft | Bing search, which feeds Copilot | Yes |
| `OAI-SearchBot` | OpenAI | ChatGPT search results | Yes |
| `GPTBot` | OpenAI | Model training only | Yes |
| `ChatGPT-User` | OpenAI | Fetches a user asked for | OpenAI says robots.txt may not apply |
| `Claude-SearchBot` | Anthropic | Claude search results | Yes |
| `ClaudeBot` | Anthropic | Model training only | Yes |
| `Claude-User` | Anthropic | Fetches a user asked for | Yes |
| `PerplexityBot` | Perplexity | Perplexity search index | Yes |
| `Perplexity-User` | Perplexity | Fetches a user asked for | Generally no |
| `Applebot-Extended` | Apple | Opt-out of Apple AI training. Doesn't affect Siri or Spotlight, which follow `Applebot` | Yes |
| `meta-externalagent` | Meta | Model training and product indexing | Yes |
| `meta-webindexer` | Meta | Meta AI search and citations | Yes |
| `meta-externalfetcher` | Meta | Fetches a user asked for | May bypass |
| `CCBot` | Common Crawl | Open dataset, widely used for training | Yes |

Crawler names and behaviour change. If a finding hinges on one row, check the
vendor's crawler page (OpenAI, Anthropic, Google, Perplexity, Apple publish
them).

Default advice: allow the search crawlers and user-triggered fetchers.
Whether to allow training crawlers is the owner's decision; ask, don't
decide. Blocking a training crawler doesn't remove the site from that
vendor's search results.

### robots.txt rules that trip people up

- A crawler obeys only the most specific group that names it. If a
  `User-agent: GPTBot` group exists, GPTBot ignores everything in
  `User-agent: *`. Repeat shared rules inside each named group.
- Several tokens can share one group by listing several `User-agent` lines
  before the rules.
- robots.txt answering 5xx tells compliant crawlers to stay away from the
  whole site. A 404 means no restrictions.
- robots.txt is a request, not access control. User-triggered fetchers
  (`ChatGPT-User`, `Perplexity-User`, `Google-Agent`, `meta-externalfetcher`)
  may ignore it. Protect private paths (`/account`, `/checkout`, admin) with
  authentication.
- `Disallow` doesn't remove a page from the index; `noindex` does, and only
  if the crawler is allowed to fetch the page and see it.
- Don't block the CSS and JavaScript a page needs to render.
- List the sitemap with an absolute `Sitemap:` line.

### Bot protection and CDNs

A WAF or CDN can block AI crawlers before robots.txt matters, and some CDNs
block AI crawlers by default. If fetches get challenge pages or 403s, ask the
owner to check the bot settings. Allow verified bots (by the vendor's
published IP ranges or signed requests), not user-agent strings, and keep
CAPTCHAs off content pages. Only test with spoofed AI user agents on a site
the user owns.

### Content-Signal (optional, low)

Cloudflare's Content Signals Policy adds a robots.txt line such as
`Content-Signal: search=yes, ai-input=yes, ai-train=no` (its managed
robots.txt adds `ai-train=no` by default). It states a preference; no major
AI vendor or Google has said they honour it. If used, put it inside every
named group, because of the group rule above. Absence is not a finding.

A separate shared training opt-out, `User-Agent: __usage_ai-training` with
`Disallow: /`, is an IETF individual draft with no formal standing. Anthropic
honours it since October 30, 2026, but a robots.txt group naming `ClaudeBot`
takes precedence. Not yet in effect elsewhere: Microsoft from February 1,
2027, Google "early 2027", OpenAI "in the coming months". Mention it only
when the owner wants to opt out of training, alongside the vendor tokens.

### Template: welcome search and agents, owner's choice on training

```text
# Search engines and AI search: allowed
User-agent: *
Allow: /
Disallow: /account/
Disallow: /checkout/

# Training crawlers: only if the owner chose to opt out
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
Disallow: /

Sitemap: https://example.com/sitemap.xml
```

Drop the training group if the owner is happy to allow training.

## 2. Machine-readable content

- Primary content, title, canonical, robots meta and JSON-LD are in the
  server-rendered HTML.
- Semantic HTML: one `<main>`, `<nav>`, `<article>`, headings in order, real
  tables for tabular data, text that is text rather than images.
- JSON-LD that matches the visible content (see [schema.md](schema.md)).
- Unknown URLs return a real 404, not a 200 page. `/.well-known/` paths in
  particular must 404 when nothing is there, or discovery clients get
  confused.
- Links are `<a href>` with real URLs; paginated lists have crawlable page
  URLs behind any "load more" button or infinite scroll.

## 3. Pages agents can use

Browsing agents read pages through screenshots, the DOM and the
accessibility tree. Good accessibility is the most reliable way to be usable
by agents. These are reasoned practice; no public study measures the gain.

- Real elements: `<button>` for actions, `<a href>` for navigation, native
  `<input>`, `<select>` and `<textarea>`. A `<div onclick>` often has no role
  in the accessibility tree.
- Every control has an accessible name: a `<label for>`, visible text, or
  `aria-label` for icon-only buttons.
- Interactive targets are at least 24 by 24 CSS pixels (WCAG 2.2 AA).
- No invisible overlays over controls: leftover modal layers, cookie banners
  that stay after consent, full-card click layers.
- Stable layout (CLS at or under 0.1) and the same action in the same place
  across templates.
- No hover-only menus, focus traps or CAPTCHAs on content pages.
- Results and confirmations stay visible on the page, not only in a toast
  that vanishes.

Quick check: the browser's accessibility tree (DevTools, Accessibility pane)
should show roles and names for every control. Lighthouse's accessibility
audit catches most of the same problems. Lighthouse also has an
experimental "Agentic Browsing" category (Chrome 150 or later, as of
December 2026) that checks WebMCP tools, some accessibility audits, CLS and
whether `/llms.txt` exists, and reports a pass ratio, not a 0-100 score.
Use it as a manual follow-up and report it as Lighthouse reports it.

## 4. llms.txt (optional, low)

A community proposal (llmstxt.org): a Markdown file at `/llms.txt` that gives
language models a curated map of the site. Be honest about it:

- No major AI search engine has said it reads llms.txt, and Google has said
  Google Search doesn't use it. It is not a citation or ranking lever.
- It is genuinely useful for documentation, APIs and developer tools, where
  coding agents and people paste it into their tools. Recommend it there.
- For other sites it is cheap optional extra, rated Low. Never rate its
  absence above Low.

Format: an H1 with the site name (the only required part), an optional `>`
summary, optional prose, then H2 sections of `- [Title](url): note` links. An
`## Optional` section marks links that can be skipped. Some docs sites also
publish `/llms-full.txt` with the full text.

```markdown
# Example Co

> Example Co makes open-source invoicing software for small businesses.

## Docs

- [Getting started](https://example.com/docs/start): install and first invoice
- [API reference](https://example.com/docs/api): REST endpoints and auth

## Company

- [Pricing](https://example.com/pricing): plans and limits
- [About](https://example.com/about): who we are and how to contact us

## Optional

- [Blog](https://example.com/blog): product updates
```

Use real, verified URLs and descriptions only. Keep instructions to AI out of
it. An existing llms.txt that tells AI systems what to say or recommend is an
integrity finding.

## 5. Markdown versions of pages (optional, low)

Some docs sites serve a Markdown copy of each page, either at a `.md` URL
advertised with `<link rel="alternate" type="text/markdown" href="...">`, or
on the same URL when the request sends `Accept: text/markdown` (with
`Vary: Accept`). No major consumer agent is confirmed to ask for it. Worth it
mainly for docs sites; keep the Markdown equivalent to the HTML.

## 6. WebMCP (experimental, only for sites with forms or transactions)

WebMCP lets a page register tools (name, description, input schema, handler)
that an in-browser agent can call instead of clicking through the UI. It is a
W3C community-group draft, Chrome runs it only as an origin trial (as of
November 2026), and the API has changed between releases. Treat it as a progressive enhancement, never a
substitute for an accessible page, and its absence as an opportunity, not a
defect.

Before implementing, read the current spec and Chrome's WebMCP docs; don't
trust remembered API names. The entry point is `document.modelContext`;
`navigator.modelContext` was removed in Chrome 152, and `provideContext()`,
`clearContext()` and `unregisterTool()` are gone (abort the `signal` passed
to `registerTool()` instead). Existing code using them is a finding.

Safety rules if a site adds tools:

1. Each tool calls the same endpoint, validation and authorization as the UI
   action. No back doors.
2. Purchases, sends and deletes keep a human confirmation step and are
   marked as consequential.
3. Tool descriptions never tell the agent to skip confirmation.
4. Tools that return user-generated text are marked as untrusted content.
5. Log and rate-limit tool calls like any other API.

## 7. Discovery files (only if the service exists)

Publish these only when the site really runs the thing they describe:

| Path | Purpose |
|---|---|
| `/.well-known/api-catalog` | Lists public APIs (RFC 9727) |
| `/.well-known/oauth-protected-resource` | OAuth metadata for an API or MCP server (RFC 9728) |
| `/.well-known/oauth-authorization-server` | OAuth server metadata (RFC 8414) |

Upstream also tracks agent catalogs (`ai-catalog.json`), A2A agent cards,
MCP server cards and agentic-commerce profiles. These are proposals that are
still moving; mention them only if the user runs agents, MCP servers or
agentic checkout, and check the current spec first.
