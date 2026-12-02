export type InspectionInput = {
  product: {
    name: string;
    category: string;
    description: string;
    productType: string;
    compatibility: string[];
    limitations: string[];
    licenseSummary: string;
    sampleAvailable: boolean;
  };
  usage?: {
    workload?: string;
    environment?: string;
    frequency?: string;
    budget?: number;
    mustHave?: string[];
  };
};

function contains(text: string, terms: string[]) {
  const hay = text.toLowerCase();
  return terms.some((term) => hay.includes(term.toLowerCase()));
}

/**
 * Conservative product-fit scoring. It deliberately scores only evidence
 * present in the catalogue; it does not invent reviews, prices, failure rates,
 * warranties or future costs. A later evidence connector can feed verified
 * sources into the same contract.
 */
export function inspectProduct(input: InspectionInput) {
  const p = input.product;
  const u = input.usage || {};
  const reasons: string[] = [];
  let score = 50;
  const missingRequirementFields: string[] = [];
  if (!u.workload?.trim()) missingRequirementFields.push("workload");
  if (!u.environment?.trim()) missingRequirementFields.push("environment");
  if (!u.frequency?.trim()) missingRequirementFields.push("frequency");
  if (!Number.isFinite(u.budget) || Number(u.budget) <= 0) missingRequirementFields.push("budget");
  if (!u.mustHave?.some((x) => typeof x === "string" && x.trim())) missingRequirementFields.push("mustHave");
  const suppliedRequirementCount = 5 - missingRequirementFields.length;

  if (p.sampleAvailable) { score += 10; reasons.push("A genuine sample/preview is available."); }
  else { score -= 8; reasons.push("No genuine sample is currently published."); }

  if (p.compatibility.length) { score += 10; reasons.push("Compatibility information is documented."); }
  else { score -= 10; reasons.push("Compatibility information is incomplete."); }

  if (p.limitations.length) { score += 5; reasons.push("Known limitations are disclosed."); }
  else { reasons.push("Limitations are not yet documented."); }

  if (p.licenseSummary.trim()) { score += 5; reasons.push("Licence/usage terms are documented."); }
  else { score -= 5; reasons.push("Licence terms need verification."); }

  const usageText = [u.workload, u.environment, u.frequency, ...(u.mustHave || [])].filter(Boolean).join(" ");
  if (usageText) {
    if (contains(usageText, p.compatibility)) { score += 10; reasons.push("The stated usage appears compatible with the published compatibility evidence."); }
    if (contains(usageText, p.limitations)) { score -= 18; reasons.push("The stated usage overlaps a published limitation; investigate before buying."); }
  } else {
    reasons.push("Usage conditions were not supplied, so the fit score is provisional.");
  }

  score = Math.max(0, Math.min(100, score));
  const verdict = suppliedRequirementCount < 3 ? "needs_review" : score >= 80 ? "strong_fit" : score >= 65 ? "consider" : score >= 45 ? "needs_review" : "avoid_until_verified";
  return {
    score,
    verdict,
    reasons,
    missingRequirementFields,
    checks: [
      "Exact model/version and compatibility",
      "Real workload and operating environment",
      "Known limitations and future operating cost",
      "Licence, warranty/support and fulfilment terms",
      "Evidence quality and recency",
    ],
    nextQuestions: [
      "What exact workload will you put on it?",
      "How frequently will you use it?",
      "What environment or constraints will it face?",
      "What is your maximum total ownership budget?",
    ],
    disclaimer: "This is a fit assessment from verified catalogue data, not a physical inspection or a guarantee of future performance.",
  };
}
