# Dia4AI SEO implementation and release policy

## Scope

The SEO catalogue contains 52 records:
- 22 AI-written books in Learn Skills.
- 30 non-book products and services in Do Business.

Each record owns a unique URL slug, primary keyword, supporting keywords, long-tail phrases, search intent, audience, SEO title, meta description, product summary and prepared image alt text.

## Important keyword-research limitation

The keyword assignments are initial search-intent hypotheses based on product names and common language used to describe the work. They are not verified search-volume, ranking-difficulty, CPC or conversion-demand measurements. Do not publish claims such as "high-volume keyword" until validated using Google Search Console, Google Keyword Planner or another documented source. Keep the research date, market, language and evidence with any later keyword revisions.

## URL and page architecture

- Shop directory: `/shop/catalogue`.
- Individual product guide: `/shop/{slug}`.
- Each product page has a canonical URL, unique title/description, keyword metadata, Open Graph and Twitter metadata, visible FAQs, related-product links and WebPage/BreadcrumbList structured data.
- The directory links to all 52 product pages so crawlers and users can discover them.
- The sitemap includes the homepage, Shop and directory, plus only product pages whose `indexable` flag is explicitly set to `true`.

## Indexing and availability safeguards

All current catalogue products remain `indexable: false`:
- Learn Skills books are `Planned`; they are not purchasable or downloadable.
- Do Business services are `Enquiry`; this is not checkout, payment collection or guaranteed fulfilment.

Do not set `indexable: true` until the individual product has:
1. A verified capability or actual published book edition.
2. A real delivery/fulfilment path and support owner.
3. Accurate scope, inputs, exclusions, pricing and availability.
4. Product-specific useful content, examples or preview assets.
5. Quality, security, legal/rights and relevant professional-review gates completed.
6. A successful end-to-end acceptance test.

A status change alone does not make a product indexable. Do not add Product/Offer schema or review/rating markup unless visible, verified product facts support it. Current pages use WebPage and BreadcrumbList structured data only.

## Editorial requirements

- One clear primary keyword per page; do not force the same keyword onto multiple pages.
- Use supporting and long-tail phrases naturally in useful copy, headings and FAQs.
- Do not keyword-stuff, generate doorway pages, fabricate search volume, reviews, certifications, testimonials, pricing or capabilities.
- Add image alt text only to real images; the `imageAlt` field is prepared copy and must not be used to imply an image exists.
- Local terms such as Nepal or Kathmandu should be used only when the service is genuinely offered in that market and the page has relevant local information.
- Engineering, safety, legal and financial content must retain appropriate professional-review caveats.

## Automated checks

Run:
```bash
npm --workspace @smart-quiz/web run seo:validate
npm --workspace @smart-quiz/web run build
```

The validator checks catalogue coverage, division counts, unique slugs and primary keywords, unique metadata, title/description lengths, keyword coverage, required SEO fields and the noindex/availability safety defaults.

## Measurement and iteration

After a product page is genuinely available and indexed:
1. Verify sitemap submission and indexing in Google Search Console and Bing Webmaster Tools.
2. Review impressions, clicks, CTR, average position and query-to-page mapping by country and device.
3. Compare actual query language with the assigned primary and long-tail keywords.
4. Improve page content when impressions exist but CTR or engagement is weak.
5. Keep one canonical page for each search intent; consolidate duplicates rather than creating near-identical pages.

No Search Console or Bing Webmaster Tools connection, keyword-volume feed or automatic indexing submission is enabled by this implementation.
