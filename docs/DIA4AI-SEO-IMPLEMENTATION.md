# Dia4AI SEO implementation and release policy

## Scope

The catalogue SEO dataset contains 52 records:
- 22 AI-assisted books in Learn Skills.
- 30 non-book products and services in Do Business.

Each record has a unique slug, primary/supporting/long-tail keywords, search intent, audience, SEO title, meta description, summary and prepared image alt text.

## Important keyword-research limitation

Keyword assignments are initial search-intent hypotheses based on product names and common language. They are not verified search-volume, ranking-difficulty, CPC or conversion-demand measurements. Do not claim a keyword is high-volume until it is validated with Google Search Console, Keyword Planner or another documented source. Record market, language, date and evidence for future changes.

## Page architecture

- Main collection: /shop
- Static catalogue directory: /shop/catalogue
- Planned/enquiry detail guides: /shop/{slug}
- Actual published commerce products: /products/{slug}

Static planned/enquiry pages have unique titles, descriptions, canonical URLs, FAQs, related links and WebPage/BreadcrumbList structured data. They remain noindex until each page has genuinely useful product-specific content and a verified availability state. The directory is also noindex while all its entries remain planned or enquiry-only.

Actual commerce product pages are generated only from published database records. Product/Offer structured data is emitted only when the product is an eligible downloadable product and checkout is explicitly enabled. Genuine sample files are served through a separate safe public route.

## Indexing and availability safeguards

All 52 static catalogue records remain indexable=false:
- Learn Skills books are Planned; they are not purchasable or downloadable.
- Do Business services are Enquiry; they are not checkout, payment collection or guaranteed fulfilment.

Do not set indexable=true until the item has:
1. A verified capability or actual published book edition.
2. A real delivery/fulfilment path and support owner.
3. Accurate scope, inputs, exclusions, pricing and availability.
4. Product-specific useful content, examples or genuine preview assets.
5. Quality, security, legal/rights and relevant professional-review gates completed.
6. Successful end-to-end acceptance tests.

A status change alone does not make a page indexable. Do not add Product/Offer schema or review/rating markup unless visible, verified product facts support it.

## Editorial requirements

- One clear primary keyword per page; do not target the same primary intent on multiple pages.
- Use supporting and long-tail phrases naturally in useful copy and FAQs.
- Do not keyword-stuff, fabricate search volume, reviews, certifications, testimonials, prices or capabilities.
- Prepared image alt text is not evidence that an image exists. Use it only with a real image.
- Local terms such as Nepal or Kathmandu should be used only when the service is genuinely offered there and the page includes relevant local information.
- Engineering, safety, legal and financial content must retain appropriate professional-review caveats.

## Automated checks

Run:
```bash
npm --workspace @smart-quiz/web run seo:validate
npm --workspace @smart-quiz/web run build
```

The validator checks catalogue coverage, division counts, unique slugs and primary keywords, unique metadata, title/description lengths, required SEO fields and noindex/availability defaults. The validator was executed against the current 52-record data set and all checks passed.

## Measurement and iteration

After a page is genuinely available and approved for indexing:
1. Verify sitemap submission and indexing in Google Search Console and Bing Webmaster Tools.
2. Review impressions, clicks, CTR, position and query-to-page mapping by market and device.
3. Compare actual query language with assigned keywords.
4. Improve content when impressions exist but CTR or engagement is weak.
5. Keep one canonical page for each search intent and consolidate duplicates.

No Search Console or Bing Webmaster Tools connection, keyword-volume feed or automatic indexing submission is enabled by this implementation.
