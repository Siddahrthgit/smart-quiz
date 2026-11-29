import { Router, type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

type LeadStatus = "new" | "qualified" | "contacted" | "replied" | "customer" | "not_fit";
type CampaignStatus = "draft" | "ready_for_approval" | "approved" | "paused" | "completed";
type Lead = {
  id: string; companyName: string; industry: string; country: string; website: string;
  businessEmail: string; businessPhone: string; sourceUrl: string; need: string; productFit: string;
  score: number; status: LeadStatus; doNotContact: boolean; verifiedAt: string; createdAt: string; updatedAt: string;
};
type Campaign = {
  id: string; name: string; channel: string; audience: string; product: string; objective: string;
  adCopy: string; landingUrl: string; budgetLimitMinor: number | null; status: CampaignStatus;
  createdAt: string; updatedAt: string;
};
type GrowthState = { leads: Lead[]; campaigns: Campaign[] };
const emptyState: GrowthState = { leads: [], campaigns: [] };
const router = Router();
const dataPath = () => path.resolve(process.env.GROWTH_DATA_FILE || path.join(process.cwd(), "data", "dia-growth.json"));

function requireGrowthAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const secret = process.env.JWT_SECRET;
  const allowed = (process.env.ADMIN_EMAILS || "").split(",").map((v) => v.trim().toLowerCase()).filter(Boolean);
  if (!header?.startsWith("Bearer ") || !secret || allowed.length === 0) {
    return res.status(403).json({ message: "Growth Engine access is not configured for an admin account." });
  }
  try {
    const decoded = jwt.verify(header.slice(7), secret);
    const email = typeof decoded !== "string" && typeof decoded.email === "string" ? decoded.email.toLowerCase() : "";
    if (!email || !allowed.includes(email)) return res.status(403).json({ message: "Admin access required." });
    return next();
  } catch {
    return res.status(401).json({ message: "A valid sign-in is required." });
  }
}

function readState(): GrowthState {
  const file = dataPath();
  if (!fs.existsSync(file)) return structuredClone(emptyState);
  const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<GrowthState>;
  if (!Array.isArray(parsed.leads) || !Array.isArray(parsed.campaigns)) throw new Error("Growth data has an invalid shape.");
  return { leads: parsed.leads as Lead[], campaigns: parsed.campaigns as Campaign[] };
}

function writeState(state: GrowthState) {
  const file = dataPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(state, null, 2), { mode: 0o600 });
  fs.renameSync(temporary, file);
}

function stringField(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function safeHttpUrl(value: string) {
  if (!value) return true;
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:"; }
  catch { return false; }
}
function validEmail(value: string) { return !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

router.use(requireGrowthAdmin);

router.get("/", (_req, res) => {
  try {
    const state = readState();
    const counts = state.leads.reduce<Record<string, number>>((all, lead) => {
      all[lead.status] = (all[lead.status] || 0) + 1;
      return all;
    }, {});
    return res.set("Cache-Control", "no-store").json({
      generatedAt: new Date().toISOString(),
      summary: {
        leads: state.leads.length,
        qualified: counts.qualified || 0,
        customers: counts.customer || 0,
        suppressed: state.leads.filter((lead) => lead.doNotContact).length,
        campaigns: state.campaigns.length,
        awaitingApproval: state.campaigns.filter((campaign) => campaign.status === "ready_for_approval").length,
      },
      leads: state.leads.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      campaigns: state.campaigns.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      controls: { automaticAdSpend: false, automaticPublishing: false, automaticOutreach: false },
    });
  } catch (error) {
    console.error("Growth Engine read failed:", error instanceof Error ? error.message : "unknown error");
    return res.status(503).json({ message: "Growth Engine data is unavailable." });
  }
});

router.post("/leads", (req, res) => {
  const companyName = stringField(req.body?.companyName, 160);
  const industry = stringField(req.body?.industry, 100);
  const country = stringField(req.body?.country, 100);
  const website = stringField(req.body?.website, 500);
  const businessEmail = stringField(req.body?.businessEmail, 254).toLowerCase();
  const businessPhone = stringField(req.body?.businessPhone, 50);
  const sourceUrl = stringField(req.body?.sourceUrl, 500);
  const need = stringField(req.body?.need, 1000);
  const productFit = stringField(req.body?.productFit, 160);
  const score = Number(req.body?.score ?? 0);
  if (!companyName || !industry || !country || !sourceUrl || !need || !productFit) {
    return res.status(400).json({ message: "Company, industry, country, source URL, identified need and product match are required." });
  }
  if (!safeHttpUrl(website) || !safeHttpUrl(sourceUrl) || !validEmail(businessEmail) || !Number.isInteger(score) || score < 0 || score > 100) {
    return res.status(400).json({ message: "Check the URLs, business email and lead score (0–100)." });
  }
  try {
    const state = readState();
    const duplicate = state.leads.find((lead) => lead.companyName.toLowerCase() === companyName.toLowerCase() && lead.country.toLowerCase() === country.toLowerCase());
    if (duplicate) return res.status(409).json({ message: "A lead for this company and country already exists.", leadId: duplicate.id });
    const now = new Date().toISOString();
    const lead: Lead = {
      id: randomUUID(), companyName, industry, country, website, businessEmail, businessPhone, sourceUrl,
      need, productFit, score, status: "new", doNotContact: Boolean(req.body?.doNotContact),
      verifiedAt: stringField(req.body?.verifiedAt, 40), createdAt: now, updatedAt: now,
    };
    state.leads.push(lead);
    writeState(state);
    return res.status(201).json({ lead });
  } catch (error) {
    console.error("Growth lead save failed:", error instanceof Error ? error.message : "unknown error");
    return res.status(503).json({ message: "Could not save the lead." });
  }
});

router.patch("/leads/:id", (req, res) => {
  const allowed: LeadStatus[] = ["new", "qualified", "contacted", "replied", "customer", "not_fit"];
  const status = req.body?.status as LeadStatus | undefined;
  if (status !== undefined && !allowed.includes(status)) return res.status(400).json({ message: "Invalid lead status." });
  if (req.body?.doNotContact !== undefined && typeof req.body.doNotContact !== "boolean") {
    return res.status(400).json({ message: "doNotContact must be true or false." });
  }
  try {
    const state = readState();
    const lead = state.leads.find((item) => item.id === req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    if (status) lead.status = status;
    if (typeof req.body?.doNotContact === "boolean") lead.doNotContact = req.body.doNotContact;
    lead.updatedAt = new Date().toISOString();
    writeState(state);
    return res.json({ lead });
  } catch {
    return res.status(503).json({ message: "Could not update the lead." });
  }
});

router.post("/campaigns", (req, res) => {
  const name = stringField(req.body?.name, 160);
  const channel = stringField(req.body?.channel, 60);
  const audience = stringField(req.body?.audience, 300);
  const product = stringField(req.body?.product, 160);
  const objective = stringField(req.body?.objective, 500);
  const adCopy = stringField(req.body?.adCopy, 5000);
  const landingUrl = stringField(req.body?.landingUrl, 500);
  const budget = req.body?.budgetLimitMinor == null || req.body.budgetLimitMinor === "" ? null : Number(req.body.budgetLimitMinor);
  if (!name || !channel || !audience || !product || !objective) {
    return res.status(400).json({ message: "Campaign name, channel, audience, product and objective are required." });
  }
  if (!safeHttpUrl(landingUrl) || (budget !== null && (!Number.isSafeInteger(budget) || budget < 0))) {
    return res.status(400).json({ message: "Landing URL or budget limit is invalid." });
  }
  try {
    const state = readState();
    const now = new Date().toISOString();
    const campaign: Campaign = {
      id: randomUUID(), name, channel, audience, product, objective, adCopy, landingUrl,
      budgetLimitMinor: budget, status: "draft", createdAt: now, updatedAt: now,
    };
    state.campaigns.push(campaign);
    writeState(state);
    return res.status(201).json({ campaign });
  } catch {
    return res.status(503).json({ message: "Could not save the campaign." });
  }
});

router.patch("/campaigns/:id", (req, res) => {
  const allowed: CampaignStatus[] = ["draft", "ready_for_approval", "approved", "paused", "completed"];
  const status = req.body?.status as CampaignStatus | undefined;
  if (!status || !allowed.includes(status)) return res.status(400).json({ message: "Invalid campaign status." });
  try {
    const state = readState();
    const campaign = state.campaigns.find((item) => item.id === req.params.id);
    if (!campaign) return res.status(404).json({ message: "Campaign not found." });
    // Approval is recorded for audit; no ad platform connection or spend is triggered here.
    campaign.status = status;
    campaign.updatedAt = new Date().toISOString();
    writeState(state);
    return res.json({ campaign });
  } catch {
    return res.status(503).json({ message: "Could not update the campaign." });
  }
});

export default router;
