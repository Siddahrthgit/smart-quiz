import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.middleware";
import { userCanWriteWorkspace } from "../data/store";
import {
  createCustomProjectRequest, getCustomProjectRequest, listCustomProjectRequests,
  listMarketplaceCategories, listPublishedProducts, getPublishedProductBySlug,
  getPublishedProductById, createPurchase, listLibraryForUser,
  listProjectDeliverablesForUser, getProjectAssistantProfile,
  createOperatorProposal, updateCustomRequestStatus, acceptProposal, activatePurchaseEntitlement,
} from "../services/project-marketplace.repository";

const router = Router();
const customRequestLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 8, standardHeaders: "draft-8", legacyHeaders: false,
  message: { message: "Too many project requests. Please try again later." } });
const purchaseLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: "draft-8", legacyHeaders: false,
  message: { message: "Too many purchase attempts. Please wait before trying again." } });

function userId(req: any): string | undefined { return typeof req.user?.id === "string" ? req.user.id : undefined; }
function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
function stringArray(value: unknown, maxItems = 20): string[] | undefined {
  if (!Array.isArray(value) || value.length > maxItems || value.some((item) => typeof item !== "string" || !item.trim() || item.length > 120)) return undefined;
  return value.map((item: string) => item.trim());
}
function operator(req:any): boolean {
  const id=userId(req); const configured=(process.env.ADMIN_USER_IDS||"").split(",").map(x=>x.trim()).filter(Boolean);
  return !!id && configured.includes(id);
}

router.get("/categories", (_req,res)=>res.json({categories:listMarketplaceCategories()}));
router.get("/projects",(req,res)=>{
  const limit=Math.min(50,Math.max(1,Number.parseInt(String(req.query.limit??"20"),10)||20));
  const offset=Math.max(0,Number.parseInt(String(req.query.offset??"0"),10)||0);
  const category=typeof req.query.category==="string"?req.query.category.slice(0,80):undefined;
  const search=typeof req.query.search==="string"?req.query.search.trim().slice(0,100):undefined;
  return res.json(listPublishedProducts({category,search,limit,offset}));
});
router.get("/projects/:slug",(req,res)=>{
  const product=getPublishedProductBySlug(req.params.slug);
  if(!product) return res.status(404).json({message:"Published project not found."});
  let manifest:unknown={}; try{manifest=JSON.parse(String(product.manifestJson??"{}"));}catch{}
  return res.json({project:{id:product.id,slug:product.slug,title:product.title,summary:product.summary,
    priceMinor:product.priceMinor,currency:product.currency,category:product.category,categoryLabel:product.categoryLabel,
    version:product.version,changeSummary:product.changeSummary,validationStatus:product.validationStatus,previewManifest:manifest}});
});

router.post("/projects/:id/purchase",requireAuth,purchaseLimiter,(req,res)=>{
  const id=userId(req); if(!id)return res.status(401).json({message:"Unauthorized"});
  const product=getPublishedProductById(req.params.id); if(!product)return res.status(404).json({message:"Published project not found."});
  const workspaceId=typeof req.body?.workspaceId==="string"?req.body.workspaceId:id;
  if(!userCanWriteWorkspace(id,workspaceId))return res.status(403).json({message:"Workspace write access denied."});
  const key=typeof req.body?.idempotencyKey==="string"?req.body.idempotencyKey.trim():"";
  if(!/^[A-Za-z0-9_-]{8,100}$/.test(key))return res.status(400).json({message:"Provide an idempotencyKey of 8–100 safe characters."});
  const purchase=createPurchase({userId:id,workspaceId,productId:product.id,idempotencyKey:key});
  if(!purchase)return res.status(404).json({message:"Published project not found."});
  return res.status(202).json({purchase,paymentStatus:"pending",message:"Purchase intent recorded. Payment provider confirmation is still required; no entitlement has been granted."});
});

router.get("/library",requireAuth,(req,res)=>{
  const id=userId(req); if(!id)return res.status(401).json({message:"Unauthorized"});
  return res.json({projects:listLibraryForUser(id)});
});
router.get("/projects/:id/deliverables",requireAuth,(req,res)=>{
  const id=userId(req); if(!id)return res.status(401).json({message:"Unauthorized"});
  const workspaceId=typeof req.query.workspaceId==="string"?req.query.workspaceId:"";
  if(!workspaceId)return res.status(400).json({message:"workspaceId is required."});
  const deliverables=listProjectDeliverablesForUser(workspaceId,id);
  if(!deliverables)return res.status(404).json({message:"Project workspace not found."});
  return res.json({deliverables});
});
router.get("/projects/:id/assistant",requireAuth,(req,res)=>{
  const id=userId(req); if(!id)return res.status(401).json({message:"Unauthorized"});
  const workspaceId=typeof req.query.workspaceId==="string"?req.query.workspaceId:"";
  if(!workspaceId)return res.status(400).json({message:"workspaceId is required."});
  const profile=getProjectAssistantProfile(workspaceId,id);
  if(!profile)return res.status(404).json({message:"Project assistant is not provisioned for this workspace."});
  let knowledgeScope={},allowlist=[],config={}; try{knowledgeScope=JSON.parse(profile.knowledgeScopeJson);allowlist=JSON.parse(profile.capabilityAllowlistJson);config=JSON.parse(profile.configJson);}catch{}
  return res.json({assistant:{id:profile.id,instructionVersion:profile.instructionVersion,knowledgeScope,capabilityAllowlist:allowlist,config}});
});

router.post("/custom-requests",requireAuth,customRequestLimiter,(req,res)=>{
  const id=userId(req); if(!id)return res.status(401).json({message:"Unauthorized"});
  const body=req.body??{}; const title=typeof body.title==="string"?body.title.trim():"";
  const field=typeof body.field==="string"?body.field.trim():""; const brief=typeof body.brief==="string"?body.brief.trim():"";
  const workspaceId=typeof body.workspaceId==="string"?body.workspaceId:id;
  if(!userCanWriteWorkspace(id,workspaceId))return res.status(403).json({message:"Workspace write access denied."});
  if(!title||title.length>140||!field||field.length>100||!brief||brief.length>8000)return res.status(400).json({message:"Provide a title (1–140 characters), field (1–100 characters), and project brief (1–8,000 characters)."});
  const categoryId=typeof body.categoryId==="string"?body.categoryId:undefined;
  if(categoryId&&!listMarketplaceCategories().some(c=>c.id===categoryId))return res.status(400).json({message:"Choose a valid category or omit it for a customer-defined field."});
  const deliverables=body.deliverables===undefined?[]:stringArray(body.deliverables);
  const preferredFormats=body.preferredFormats===undefined?[]:stringArray(body.preferredFormats);
  if(!deliverables||!preferredFormats)return res.status(400).json({message:"Deliverables and preferredFormats must be arrays of up to 20 short text values."});
  const budgetMinor=body.budgetMinor===undefined||body.budgetMinor===null?undefined:body.budgetMinor;
  if(budgetMinor!==undefined&&(!Number.isSafeInteger(budgetMinor)||budgetMinor<0))return res.status(400).json({message:"budgetMinor must be a non-negative integer."});
  const budgetCurrency=typeof body.budgetCurrency==="string"?body.budgetCurrency.toUpperCase():"NPR";
  if(!/^[A-Z]{3}$/.test(budgetCurrency))return res.status(400).json({message:"budgetCurrency must be a three-letter ISO currency code."});
  const targetDate=typeof body.targetDate==="string"?body.targetDate:undefined;
  if(targetDate&&!isValidIsoDate(targetDate))return res.status(400).json({message:"targetDate must use a valid YYYY-MM-DD calendar date."});
  const constraints=body.constraints&&typeof body.constraints==="object"&&!Array.isArray(body.constraints)?body.constraints:{};
  if(JSON.stringify(constraints).length>4000)return res.status(400).json({message:"Project constraints are too large."});
  const request=createCustomProjectRequest({requesterUserId:id,workspaceId,title,field,categoryId,brief,
    intendedUse:typeof body.intendedUse==="string"?body.intendedUse.trim().slice(0,1000):"",constraints,deliverables,preferredFormats,budgetMinor,budgetCurrency,targetDate});
  return res.status(201).json({request,notice:"Request submitted for feasibility review. This is not an acceptance, quote, or commitment to deliver."});
});
router.get("/custom-requests",requireAuth,(req,res)=>{const id=userId(req);if(!id)return res.status(401).json({message:"Unauthorized"});return res.json({requests:listCustomProjectRequests(id)});});
router.get("/custom-requests/:id",requireAuth,(req,res)=>{const id=userId(req);if(!id)return res.status(401).json({message:"Unauthorized"});const request=getCustomProjectRequest(req.params.id,id);if(!request)return res.status(404).json({message:"Project request not found."});return res.json({request});});

router.post("/custom-requests/:id/proposals/:proposalId/accept",requireAuth,(req,res)=>{
  const id=userId(req); if(!id)return res.status(401).json({message:"Unauthorized"});
  const accepted=acceptProposal(req.params.proposalId,id);
  if(!accepted)return res.status(404).json({message:"Proposal not found."});
  if((accepted as any).error==="expired")return res.status(409).json({message:"This proposal has expired."});
  return res.json({proposal:accepted,notice:"Proposal accepted. Payment and fulfilment remain separate controlled steps."});
});

router.post("/operator/requests/:id/status",requireAuth,(req,res)=>{
  if(!operator(req))return res.status(403).json({message:"Operator access denied."});
  const status=typeof req.body?.status==="string"?req.body.status:"";
  const request=updateCustomRequestStatus(req.params.id,status,userId(req)!);
  if(!request)return res.status(400).json({message:"Invalid request or lifecycle state."});
  return res.json({request});
});
router.post("/operator/requests/:id/proposals",requireAuth,(req,res)=>{
  if(!operator(req))return res.status(403).json({message:"Operator access denied."});
  const body=req.body??{}; const amount=body.amountMinor;
  if(!Number.isSafeInteger(amount)||amount<0)return res.status(400).json({message:"amountMinor must be a non-negative integer."});
  const scope=body.scope&&typeof body.scope==="object"?body.scope:{}; const deliverables=Array.isArray(body.deliverables)?body.deliverables:[]; const milestones=Array.isArray(body.milestones)?body.milestones:[];
  const revision=Number.isSafeInteger(body.revision)&&body.revision>0?body.revision:1;
  const proposal=createOperatorProposal({requestId:req.params.id,revision,scope,deliverables,milestones,amountMinor:amount,currency:typeof body.currency==="string"?body.currency.toUpperCase():"NPR",terms:typeof body.terms==="string"?body.terms.trim().slice(0,10000):"",expiresAt:typeof body.expiresAt==="string"?body.expiresAt:undefined});
  if(!proposal)return res.status(404).json({message:"Request not found."});
  updateCustomRequestStatus(req.params.id,"proposal_ready",userId(req)!);
  return res.status(201).json({proposal});
});

export default router;
