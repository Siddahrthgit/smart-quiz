# IIA competitor database — quality audit
Audit date: 25 October 2026
Branch: `research/iia-competitor-database-2026-10`

## Verdict
The source file has 1,000 rows and no duplicate normalized company/product names or duplicate normalized URLs among populated URL fields. However, it is not a fully verified list of 1,000 direct AI implementation businesses. Treat it as a discovery longlist. The companion `iia-competitor-database-audited-1000.csv` adds per-record quality flags without silently rewriting the source facts.

## Automated checks
- Data rows: 1000
- Duplicate normalized names: 0
- Duplicate normalized populated URLs: 0
- Missing official website/product URL: 393
- URLs explicitly marked not independently live-checked: 607
- Pricing marked unknown/not checked: 993
- Missing capability evidence text: 85
- Scores outside 0–10: 156; source does not document a scoring scale, so all scores should be treated as uncalibrated heuristics, not a comparable market ranking.
- Capability descriptions containing ambiguous check/cross glyphs or “Limited” annotations: 17
- Suspected irrelevant/copied description text requiring manual review: 1
- Records with title patterns suggesting articles, news, research, educational resources, or directories rather than a company/product: 68 candidates flagged for manual entity-type review. This is a heuristic and includes some false positives.
- Rows tagged “Direct or close”: 183
- Rows categorized explicitly as “AI implementation / services”: 1

## Material findings
1. The category/tier scheme is inconsistent with the requested market: only 1 record is explicitly categorized as AI implementation/services, while 183 are tagged “Direct or close.” Many of those are software products that could substitute for IIA but are not service-delivery businesses.
2. “Rank” in the source is sequential row order, not a demonstrated competitive ranking. The audited CSV relabels it as “Record ID (original row order; not competitive rank).”
3. The numeric fit-score scale is undocumented and includes negative values and values above 10. The audited CSV retains supplied scores for traceability but flags out-of-range values and warns that scores are not calibrated.
4. Many product descriptions carry ❌ / ✅ Limited suffixes with no legend. They are preserved but flagged as ambiguous rather than interpreted as verified tests.
5. At least one description contains apparent unrelated/copied text (including references to “Johnny Work management” and “Markdown task files”). It is flagged for manual correction rather than silently rewritten.
6. Pricing is not assumed free when unknown. Only records with a pricing status explicitly indicating a verified official pricing page are treated as verified in the original data.
7. The 19-row service pricing benchmark is sourced from a third-party comparison that says it read prices from vendors' own sites on 22 October 2026. Those offer prices were not all re-opened independently during this pass; keep them as research leads, not binding quotes.

## Row-level audit
Use `iia-competitor-database-audited-1000.csv` to filter by Audit flags and Audit priority. “High” means it deserves earlier manual review; it is not a judgment about the company's quality.

## Sources added for implementation-provider discovery
- [AI Team Record: 100 providers](https://aiteamrecord.com/providers/) — explicitly labels provider types and warns that a profile is not an endorsement; many entries are not independently verified.
- [AI implementation partners directory](https://aiteamrecord.com/providers/ai-implementation-partners/) — focused provider list with service descriptions and due-diligence questions.
- [The Expert Roster: AI automation agencies](https://theexpertroster.com/ai-automation-agencies) — 361 agency-model providers listed in its October 2026 snapshot; says 195 are verified based on its own evidence rubric.
- [AI implementation companies directory](https://aiimplementationcompanies.com/) — 64 firms reviewed, updated 20 October 2026; featured partner disclosure noted.
- [Administrate agency directory](https://administrate.dev/agencies) — broad agency discovery directory; not all listings are dedicated AI implementation firms.
- [Gigabit published AI agency pricing comparison](https://gigabit.agency/compare/ai-agencies-with-published-prices/) — 16 providers with defined offers/prices per its 22 October 2026 review; one listed provider is the page publisher.

## What this audit does not claim
- It does not claim all 1,000 company websites were live-tested.
- It does not claim all 1,000 firms are active or independent legal entities.
- It does not claim all service lines or case studies were confirmed on official provider websites.
- It does not claim unknown pricing is free or infer project fees.
- It does not rank providers by revenue, customer satisfaction or market share.


## Official platform pricing re-check — 25 October 2026
A current official-page re-check was completed for seven high-priority platforms. The detailed results and source-by-source caveats are in `iia-official-platform-pricing-refresh.csv`. Key corrections:
- Make's official page is reachable, but the text view did not expose the current plan amounts. Prior amounts are not treated as currently re-verified.
- n8n currently text-displays Starter €20/mo, Pro €50/mo and Business €667/mo billed annually, with 2.5K / 10K / 40K monthly workflow executions.
- Botpress's official page reflects a newer model: Free $0 (100 conversations), Plus $150/mo (250 conversations/mo), Team $750/mo (1,500 conversations/mo), Enterprise custom. Its official May 2026 pricing update also lists a Built For You service at $1,650/mo.
- Clay currently shows Free, Launch $167/mo, Growth $446/mo and Enterprise custom in its monthly view.
- Bardeen currently shows Basic $10/mo, Premium $50/mo, Premium annual $480/year, with credit allowances on each plan.
- Relevance AI currently shows Pro $29/mo monthly ($19/mo effective on annual billing) and Team $349/mo monthly ($234/mo effective annually); action allowances are part of the comparison.
- Voiceflow's current page offers business pricing by request and does not disclose a public business amount.

These checks are page snapshots, not guarantees of future prices. Reconfirm immediately before commercial use.
