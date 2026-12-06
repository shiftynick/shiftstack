# AI search visibility (GEO / AEO)

Goal: make a site's content reachable, easy to quote correctly, and clearly
tied to one identity, so AI answer engines can find it and cite it. Nothing
here can force an engine to cite a site; say so when reporting.

## How the engines find content

| Surface | What it reads | What to check |
|---|---|---|
| Google AI Overviews and AI Mode | Google's search index (`Googlebot`) | Normal indexing. The page must be indexed and allowed to show a snippet, and the Search Console Search generative AI setting must not be Exclude. |
| ChatGPT search | OpenAI's search crawler (`OAI-SearchBot`), plus user-triggered fetches (`ChatGPT-User`) | robots.txt and the CDN/WAF let these through. `GPTBot` is training only. |
| Claude search | `Claude-SearchBot`, plus user-triggered fetches (`Claude-User`) | Same. `ClaudeBot` is training only. |
| Perplexity | `PerplexityBot`, plus user-triggered fetches (`Perplexity-User`) | Same. |
| Microsoft Copilot | Bing's index (`Bingbot`) | Indexed in Bing, and no `NOARCHIVE` on pages the owner wants cited. Bing Webmaster Tools and IndexNow help. |

The full crawler table and robots.txt rules are in
[agent-readiness.md](agent-readiness.md).

Google's position, in its "AI features and your website" documentation, is
that the same SEO practices apply to AI Overviews and AI Mode and that no
special files or markup are needed. Its controls are the normal ones:
`noindex`, `nosnippet`, `data-nosnippet` and `max-snippet` limit what can
appear. `Google-Extended` does not affect Search or AI Overviews; it only
controls training and grounding for Gemini and other products outside
Search.

Search Console also has a Search generative AI setting (rolled out to all
sites by August 31, 2026): Include, Exclude, or Inherit from a parent
property. Include is the default. Exclude removes the site from AI
Overviews, AI Mode and Discover's AI features, so ask the owner to confirm
it when AI visibility matters; you can't see it from outside.

## Checklist

### 1. Reachable

- The AI search crawlers in the table above are not blocked, either in
  robots.txt or by a CDN or bot-protection rule. Some CDNs block AI crawlers
  by default; ask the owner to check the bot settings if fetches are
  challenged.
- Primary content is in the server-rendered HTML. Many AI crawlers don't run
  JavaScript, so a client-rendered page can look empty to them even when
  Google renders it fine.
- Key pages are indexed in Google and Bing. A page that isn't indexed won't
  appear in AI Overviews or Copilot.
- No `nosnippet` or very low `max-snippet` on pages the owner wants cited.
  For Bing, `NOARCHIVE` keeps a page out of Copilot answers and `NOCACHE`
  limits it to link, title and snippet. Announced, not yet in effect: Bing
  replaces both with `ai-training` and `ai-grounding` preferences from
  February 1, 2027 (see [agent-readiness.md](agent-readiness.md)).

### 2. Easy to quote correctly

These are reasoned practice, not documented ranking factors. Google says
there is no need to chunk or rewrite content specially for AI. Recommend them
because they make pages clearer for people too.

- Each key page answers its main question in the first paragraph or two.
- Sections start with a direct answer and make sense on their own, so a
  quoted passage isn't misleading out of context.
- Headings describe what the section answers. Question-shaped headings are
  fine where people really ask that question.
- Specific facts beat vague claims: numbers, names, dates, prices, limits.
  Claims cite their sources.
- Comparisons and specs live in real HTML tables or lists, not images.
- Pages show who wrote them and when they were published or updated, and the
  dates are honest.
- The page offers something not found everywhere else: first-hand
  experience, original data, real examples. Commodity content has little
  reason to be cited.

### 3. Clear identity (entity)

- One consistent name for the organization or person across the site, its
  schema and its profiles.
- An About page that states plainly who runs the site and what it does.
- Organization or Person JSON-LD on the home page, with `sameAs` links to
  the official profiles (see [schema.md](schema.md)). Authors get Person
  markup and an author page where readers expect one.
- Off-site profiles (GitHub, LinkedIn, YouTube, X, Google Business Profile,
  directories, Wikipedia or Wikidata if they exist) link back to the
  canonical domain and agree on the basic facts. Contradictions such as an old
  domain, a different name order or a stale product count are findings. These
  are fixed outside the codebase; list them separately.

### 4. Off-site presence

AI answers lean on third-party sources: reviews, forums, comparisons,
Wikipedia, video. You can't fix this in code. Note obvious gaps (no reviews
anywhere, no independent mentions) as strategy points, and never suggest fake
or paid-for-but-undisclosed mentions.

## Optional visibility spot check

If the harness has a web search tool, run 5 or 6 real queries:

- 1 or 2 brand queries: the brand name, "<brand> review".
- 2 category queries a buyer would use: "best <category> for <use>".
- 2 problem queries the site aims to answer.

For each, record whether the brand appeared, whether its own domain was
cited, which sources were cited instead, and any factual errors about it,
quoted exactly. Label the result "web search spot check": it is not what
ChatGPT, Perplexity or Google's AI features would answer, and AI answers vary
by session, place and model. Suggest the owner repeat the same queries in the
assistants themselves and re-run them a month after fixes ship. Never present
a numeric visibility score without a real measurement tool behind it.

## Manual follow-ups to suggest

- Search Console: indexing status, the queries pages appear for, the
  Search generative AI setting, and the Generative AI performance report
  (clicks, impressions and CTR from AI Overviews and AI Mode). A missing
  report usually means too few AI impressions, or an excluded property.
- Bing Webmaster Tools: Bing indexing, which feeds Copilot, and the AI
  Performance report (public preview since February 2026) for citations.
- Analytics: referrals from `chatgpt.com`, `perplexity.ai`, `claude.ai`,
  `copilot.microsoft.com` and `gemini.google.com`.

## Don't recommend

- llms.txt as a way to get cited. No major AI search engine has said it uses
  it, and Google has said Google Search doesn't. See
  [agent-readiness.md](agent-readiness.md) for when it is still worth adding.
- Rewriting pages into tiny chunks or keyword variants "for AI".
- Hidden text, bot-only content, or instructions to AI systems in the page,
  schema or llms.txt. These are spam, and engines treat them as such.
- Third-party AI-citation statistics as if they were rules. If you quote one,
  give its source and date.
