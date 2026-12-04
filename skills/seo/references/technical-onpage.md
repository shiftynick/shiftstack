# Technical and on-page SEO checklist

The basics that decide whether pages get crawled, indexed and shown well.
Character counts below are display heuristics; Google publishes no title or
description length limits, so say "may be truncated", never "too long for
Google".

## Crawlability

- robots.txt exists, returns 200 or 404 (never 5xx), and doesn't block
  important pages or the CSS and JavaScript needed to render them. Rules are
  in [agent-readiness.md](agent-readiness.md).
- Important pages are reachable through plain `<a href>` links, within about
  three clicks of the home page. Pages with no internal links (orphans) are
  findings.
- Status codes are honest: 200 for real pages, 301 or 308 for permanent
  moves, 404 or 410 for gone pages. A "not found" page served with 200 is a
  soft 404.
- Redirects go straight to the final URL. Chains and loops are findings.
- `http://` redirects to `https://`, and one host (`www` or bare) redirects
  to the other, each in a single hop.
- Very large HTML pages risk having content or JSON-LD cut off. Google caps
  how much HTML it reads (upstream cites the first 2MB for Googlebot); keep
  inline images, CSS and scripts out of the HTML.

## Indexing

- No accidental `noindex`, in `<meta name="robots">` or the `X-Robots-Tag`
  header. Staging settings left on in production are a classic Critical.
- Each indexable page has one canonical tag with an absolute URL, usually
  pointing to itself. Canonicals don't point to redirects, 404s or
  `noindex` pages.
- The canonical, robots meta, title and JSON-LD are the same in the raw HTML
  and the rendered page. Set them in the server HTML: Google doesn't render
  JavaScript on non-200 pages, and a `noindex` in the raw HTML can stick even
  if JavaScript removes it.
- Duplicate URLs resolve to one version: trailing slash, upper and lower
  case, tracking parameters, `index.html`.
- Paginated lists give each page its own crawlable URL. Google ignores
  `rel=next/prev`.
- Thin or near-duplicate template pages (location pages, tag pages) are
  either made substantial or kept out of the index.

## Sitemap

- Exists, is listed in robots.txt, and returns valid XML.
- Lists only canonical, indexable URLs that return 200, as absolute URLs.
- `lastmod` reflects real content changes, or is left out.
- At most 50,000 URLs or 50MB uncompressed per file; larger sites use a
  sitemap index.

## Page metadata

- `<title>`: present, unique per page, describes the page, leads with the
  topic. About 30 to 60 characters avoids truncation.
- `<meta name="description">`: present on key pages, unique, summarizes the
  page in about 120 to 160 characters. Templated descriptions that just
  repeat the title are weak.
- One `<h1>` that states the page topic, and headings in a logical order.
- `<html lang="...">`, `<meta charset="utf-8">`, and
  `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Open Graph (`og:title`, `og:description`, `og:image`, `og:url`) and
  `twitter:card` on shareable pages. `og:url` matches the canonical.
- Images have descriptive `alt` text (empty `alt=""` for decorative ones),
  explicit `width` and `height`, and modern formats where practical. The
  hero image is not lazy-loaded.
- Link text says where the link goes; "click here" and empty icon links are
  findings.
- URLs are short, readable, lowercase and hyphenated.

## HTTPS and security

- Valid certificate, HTTPS everywhere, no mixed content.
- HTTPS is a light ranking signal. Security headers (HSTS, CSP and so on)
  are good practice but not ranking factors; don't overstate them.

## Mobile

- Google indexes the mobile version. Mobile pages carry the same main
  content, metadata, links and structured data as desktop.
- No intrusive interstitials that cover the content on load.

## JavaScript rendering

- Public content is server-rendered or statically generated. Client-only
  rendering is fine behind a login.
- Compare raw HTML with the rendered DOM. If main content, links or metadata
  exist only after rendering, that is High for AI crawlers that don't run
  JavaScript, even when Google renders it.
- Dynamic rendering (a separate version for bots) is a workaround Google
  doesn't recommend; flag it as technical debt.

## Internationalization (only if the site has several languages or regions)

- Each language version has `hreflang` annotations for every version,
  including itself, and the annotations are reciprocal.
- Codes are valid (`en`, `en-GB`, `pt-BR`); `x-default` points to the
  fallback page.
- `hreflang` URLs are the canonical URLs and return 200.
- Don't redirect by IP or browser language without a way to reach the other
  versions.

## Core Web Vitals (pointers only)

You can't measure field data from the source or one fetch. Point out likely
causes, then send the user to PageSpeed Insights and the Search Console Core
Web Vitals report. Thresholds are at the 75th percentile of real visits:

| Metric | Good | Common causes in code |
|---|---|---|
| LCP (Largest Contentful Paint) | 2.5s or less | Huge or lazy-loaded hero image, render-blocking CSS and fonts, slow server response |
| INP (Interaction to Next Paint) | 200ms or less | Heavy JavaScript on the main thread, large hydration, long event handlers |
| CLS (Cumulative Layout Shift) | 0.1 or less | Images and embeds without dimensions, late banners, web fonts swapping |

INP replaced FID in March 2024; don't mention FID. Lab tools (Lighthouse)
estimate; field data (CrUX, shown in PageSpeed Insights) decides.

## Integrity

Flag hidden text, keyword stuffing, cloaking (different content for bots),
sneaky redirects, and pages that hijack the back button. These invite manual
actions, so rate them High or Critical.

## Optional

- IndexNow: lets the site notify Bing and other participating engines of
  changes. Google doesn't use it. Worth it for sites that change often.
- Submit the sitemap in Search Console and Bing Webmaster Tools.
