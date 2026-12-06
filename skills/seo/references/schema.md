# Structured data (JSON-LD)

Structured data tells machines what a page is about: who publishes it, what
the product costs, who wrote the article. It earns some Google rich results
and makes the site's identity clearer to AI systems. No AI engine has
documented a citation boost from it, so don't promise one.

## Rules

- Use JSON-LD in `<script type="application/ld+json">`. Google prefers it
  over Microdata and RDFa.
- Put it in the server-rendered HTML. JavaScript-injected markup can be
  picked up late, which matters most for prices and stock.
- Mark up only what is visible on the page and true. Markup that
  contradicts the page or describes hidden content breaks Google's
  guidelines.
- Every block has `@context` and `@type` (entries inside a `@graph` inherit
  the context). URLs are absolute. Dates are ISO 8601.
- Give site-wide entities a stable `@id` (such as
  `https://example.com/#organization`) and reference it from other blocks
  instead of repeating the entity.
- No placeholders in live markup. If a fact is missing, leave the property
  out and ask the owner.
- Validate by parsing the JSON, then ask the user to run Google's Rich
  Results Test and the Schema Markup Validator (validator.schema.org).

## Which types to use

| Page | Types |
|---|---|
| Every site, on the home page | `Organization` (or `Person` for a personal site) and `WebSite` |
| Article or blog post | `Article` or `BlogPosting`, with `author` as a `Person` |
| Product page | `Product` with `Offer`; `ProductGroup` for variants |
| Shop, office or clinic | `LocalBusiness` or a more specific subtype |
| Pages below the home page | `BreadcrumbList` |
| App or SaaS product | `SoftwareApplication` or `WebApplication` |
| Author or profile page | `ProfilePage` with a `Person` |
| Events, jobs, courses, videos | `Event`, `JobPosting`, `Course`, `VideoObject` |
| Forum thread or user Q&A | `DiscussionForumPosting`, `QAPage` |

Each Google rich result has its own required properties. Check Google's
documentation for the type before claiming a page is eligible.

## Don't recommend

- `HowTo`: Google dropped how-to rich results in 2023.
- `FAQPage` for rich results: Google stopped showing FAQ rich results
  from May 7, 2026. Leave existing FAQPage markup alone (Low at most);
  don't add it for a search benefit.
- `WebSite` `SearchAction` for the sitelinks search box: Google stopped
  showing it on November 21, 2024. Existing markup is harmless.
- Review or rating markup about the business itself on its own site
  (self-serving reviews on `Organization` or `LocalBusiness`): it isn't
  eligible for review stars.
- Fake, invented or undisclosed incentivized reviews, ever.
- Types Google retired from rich results: Book Actions, `CourseInfo`,
  `ClaimReview`, `EstimatedSalary`, `LearningVideo`, `SpecialAnnouncement`
  and `VehicleListing` (phase-out announced June 12, 2025), and Practice
  Problem (deprecated November 2025). `Dataset` markup now serves only
  Dataset Search. These are still valid schema.org types, so their presence
  is Low, not an error.

## Templates

Fill only with verified facts; delete any property you can't fill.

Organization and WebSite, on the home page:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://example.com/#organization",
      "name": "Example Co",
      "url": "https://example.com/",
      "logo": "https://example.com/logo.png",
      "sameAs": [
        "https://github.com/example",
        "https://www.linkedin.com/company/example"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "url": "https://example.com/",
      "name": "Example Co",
      "publisher": { "@id": "https://example.com/#organization" }
    }
  ]
}
```

Article:

```json
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "How we cut invoice processing time in half",
  "url": "https://example.com/blog/invoice-time",
  "datePublished": "2026-03-02",
  "dateModified": "2026-04-10",
  "image": "https://example.com/blog/invoice-time/cover.png",
  "author": {
    "@type": "Person",
    "name": "Sam Lee",
    "url": "https://example.com/team/sam-lee"
  },
  "publisher": { "@id": "https://example.com/#organization" }
}
```

Product:

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Standing Desk Pro",
  "image": "https://example.com/img/desk-pro.jpg",
  "description": "Electric standing desk with a 120 x 60 cm oak top.",
  "sku": "DESK-PRO-120",
  "brand": { "@type": "Brand", "name": "Example Co" },
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/desk-pro",
    "price": "499.00",
    "priceCurrency": "EUR",
    "availability": "https://schema.org/InStock"
  }
}
```

LocalBusiness:

```json
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://example.com/#business",
  "name": "Example Bakery",
  "url": "https://example.com/",
  "telephone": "+44 20 7946 0000",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "1 High Street",
    "addressLocality": "London",
    "postalCode": "N1 1AA",
    "addressCountry": "GB"
  },
  "openingHoursSpecification": [{
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    "opens": "08:00",
    "closes": "17:00"
  }]
}
```

BreadcrumbList:

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Blog", "item": "https://example.com/blog" },
    { "@type": "ListItem", "position": 2, "name": "Invoice time", "item": "https://example.com/blog/invoice-time" }
  ]
}
```

## Where it goes in common stacks

- Plain HTML, Hugo, Jekyll, Eleventy: a `<script type="application/ld+json">`
  in the base layout or the page template, filled from page front matter.
- Next.js: a `<script type="application/ld+json">` rendered in the page or
  layout component with the JSON serialized via `JSON.stringify`, escaping
  `<` so page content can't close the script tag.
- Astro, SvelteKit, Nuxt: the same script tag in the layout or head
  component.
- WordPress and other CMSs: check what the SEO plugin already emits before
  adding more, to avoid duplicate or conflicting entities.
