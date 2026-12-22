import { Router, Request } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.middleware";
import { resolveKhaltiApiBaseUrl } from "../payments/khalti-config";
import { validateKhaltiLookup, type KhaltiLookupPayload } from "../payments/khalti-verification";
import {
  attachShopPayment, completeShopKhaltiOrder, findShopOrderByPidx,
  getShopOrderForUser, listShopOrdersForUser
} from "../data/shop.store";

const router = Router();
const limiter = rateLimit({ windowMs: 15*60*1000, limit: 12, standardHeaders: "draft-8", legacyHeaders: false });

function userId(req: Request) { return (req as Request & { user?: { id?: string } }).user?.id; }
function checkoutEnabled() { return process.env.SHOP_CHECKOUT_ENABLED === "true"; }
function config() {
  const secretKey = process.env.KHALTI_SECRET_KEY;
  const apiBase = resolveKhaltiApiBaseUrl();
  return secretKey && apiBase ? { secretKey, apiBase } : undefined;
}
function publicUrl() {
  const raw = (process.env.IIA_PUBLIC_URL || "https://dia4ai.com").replace(/\/+$/, "");
  const parsed = new URL(raw);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.search || parsed.hash) throw new Error("Invalid public URL");
  return raw;
}
async function lookup(pidx: string) {
  const c = config();
  if (!c) throw new Error("Khalti checkout is not configured.");
  const response = await fetch(c.apiBase+"/epayment/lookup/", {
    method:"POST", headers:{Authorization:"key "+c.secretKey,"Content-Type":"application/json"},
    body:JSON.stringify({pidx}), signal:AbortSignal.timeout(12000)
  });
  const payload = await response.json().catch(()=>({})) as KhaltiLookupPayload;
  if (!response.ok) throw new Error("Khalti lookup failed");
  return payload;
}

router.post("/khalti/initiate", requireAuth, limiter, async (req,res)=>{
  const uid=userId(req); const orderId=typeof req.body?.orderId==="string"?req.body.orderId:"";
  if(!uid) return res.status(401).json({message:"Unauthorized"});
  const order=getShopOrderForUser(orderId,uid);
  const c=config();
  if(!order || order.status!=="pending_payment") return res.status(404).json({message:"Pending Shop order not found."});
  if(order.currency!=="NPR") return res.status(400).json({message:"Khalti checkout supports NPR Shop orders. Use an approved international provider for USD."});
  if(!checkoutEnabled()) return res.status(503).json({message:"Shop checkout is disabled until provider and fulfilment verification is approved."});
  if(!c) return res.status(503).json({message:"Khalti checkout is not configured."});
  let origin:string; try{origin=publicUrl();}catch{return res.status(500).json({message:"Public HTTPS URL is not configured safely."});}
  try{
    const response=await fetch(c.apiBase+"/epayment/initiate/",{
      method:"POST",headers:{Authorization:"key "+c.secretKey,"Content-Type":"application/json"},
      body:JSON.stringify({return_url:origin+"/api/shop/payments/khalti/return",website_url:origin,amount:order.total_minor,purchase_order_id:order.id,purchase_order_name:"Dia4AI Shop order"}),
      signal:AbortSignal.timeout(12000)
    });
    const payload=await response.json().catch(()=>({})) as any;
    let paymentUrl:URL|undefined; try{paymentUrl=new URL(payload.payment_url);}catch{}
    if(!response.ok || typeof payload.pidx!=="string" || !paymentUrl || paymentUrl.protocol!=="https:" || !["test-pay.khalti.com","pay.khalti.com"].includes(paymentUrl.hostname)) {
      return res.status(502).json({message:"Khalti could not start checkout."});
    }
    const saved=attachShopPayment(order.id,payload.pidx);
    if(!saved) return res.status(409).json({message:"Payment reference could not be reserved safely."});
    return res.json({payment_url:paymentUrl.toString(),order_id:order.id,amount:order.total_minor,currency:order.currency});
  }catch(error){ console.error("Shop Khalti initiation failed",error instanceof Error?error.message:"unknown"); return res.status(502).json({message:"Khalti checkout is temporarily unavailable."});}
});

router.get("/khalti/return", async (req,res)=>{
  const pidx=typeof req.query.pidx==="string"?req.query.pidx.slice(0,200):"";
  if(!pidx) return res.redirect(303,"/shop?payment=invalid");
  try{
    const order=findShopOrderByPidx(pidx);
    if(!order) return res.redirect(303,"/shop?payment=unrecognized");
    const payment=await lookup(pidx);
    const verification=validateKhaltiLookup(payment,{pidx,purchaseOrderId:order.id,amount:order.total_minor});
    if(!verification.ok) return res.redirect(303,"/shop?payment=verification_failed");
    if(verification.status==="Completed"){
      const paid=completeShopKhaltiOrder(order.id,pidx,verification.transactionId||"",order.total_minor);
      return res.redirect(303,paid?"/shop?payment=completed":"/shop?payment=verification_failed");
    }
    return res.redirect(303,"/shop?payment="+encodeURIComponent(verification.status));
  }catch(error){console.error("Shop Khalti return verification failed",error instanceof Error?error.message:"unknown");return res.redirect(303,"/shop?payment=verification_unavailable");}
});

router.get("/orders", requireAuth, (req,res)=>{
  const uid=userId(req); if(!uid) return res.status(401).json({message:"Unauthorized"});
  return res.json({orders:listShopOrdersForUser(uid)});
});

export default router;
