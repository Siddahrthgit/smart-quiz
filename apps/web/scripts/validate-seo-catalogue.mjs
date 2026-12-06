import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const catalogueUrl = new URL('../data/seo-products.json', import.meta.url);
const products = JSON.parse(await readFile(fileURLToPath(catalogueUrl), 'utf8'));

assert.equal(products.length, 52, 'Expected all 52 catalogue products to have SEO records');
assert.equal(products.filter((item) => item.division === 'Learn Skills').length, 22, 'Expected 22 Learn Skills books');
assert.equal(products.filter((item) => item.division === 'Do Business').length, 30, 'Expected 30 Do Business services');

const slugs = new Set();
const primaryKeywords = new Set();
const metaTitles = new Set();
const metaDescriptions = new Set();
for (const item of products) {
  assert.match(item.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `Invalid slug: ${item.slug}`);
  assert.ok(!slugs.has(item.slug), `Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  assert.ok(item.name && item.category && item.summary, `Missing product content: ${item.slug}`);
  assert.ok(item.primaryKeyword, `Missing primary keyword: ${item.slug}`);
  assert.ok(item.searchIntent && item.audience && item.imageAlt, `Missing SEO intent, audience or prepared image alt text: ${item.slug}`);
  assert.ok(!primaryKeywords.has(item.primaryKeyword.toLowerCase()), `Duplicate primary keyword: ${item.primaryKeyword}`);
  primaryKeywords.add(item.primaryKeyword.toLowerCase());
  assert.ok(!metaTitles.has(item.metaTitle.toLowerCase()), `Duplicate SEO title: ${item.metaTitle}`);
  metaTitles.add(item.metaTitle.toLowerCase());
  assert.ok(!metaDescriptions.has(item.metaDescription.toLowerCase()), `Duplicate meta description: ${item.slug}`);
  metaDescriptions.add(item.metaDescription.toLowerCase());

  assert.ok(Array.isArray(item.secondaryKeywords) && item.secondaryKeywords.length >= 3, `Insufficient secondary keywords: ${item.slug}`);
  assert.ok(Array.isArray(item.longTailKeywords) && item.longTailKeywords.length >= 2, `Insufficient long-tail keywords: ${item.slug}`);
  assert.ok(item.metaTitle.length >= 25 && item.metaTitle.length <= 60, `SEO title length out of range: ${item.slug} (${item.metaTitle.length})`);
  assert.ok(item.metaDescription.length >= 100 && item.metaDescription.length <= 160, `SEO description length out of range: ${item.slug} (${item.metaDescription.length})`);
  assert.equal(item.indexable, false, `Unverified catalogue item must remain noindex: ${item.slug}`);
  assert.equal(item.status, item.division === 'Learn Skills' ? 'Planned' : 'Enquiry', `Unexpected availability state: ${item.slug}`);
}
console.log(`SEO catalogue validation passed: ${products.length} products, ${slugs.size} unique slugs, ${primaryKeywords.size} unique primary keywords.`);
