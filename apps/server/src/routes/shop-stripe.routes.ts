import {Router,Request,Response} from "express";
import crypto from "node:crypto";
import {requireAuth} from "../middleware/auth.middleware";
import {attachShopStripeSession,completeShopStripeOrder,getShopOrderForUser,findShopOrderByPidx} from "../data/shop.store";
import rateLimit from "express-rate-limit";

const router=Router();
const limiter=rateLimit({windowMs:15*60*1000,limit:12,standardHeaders:"draft-8",legacyHeaders:false});
function uid(req:Request){return (req as Request & {user?:{id?:string}}).user?.id;}
function checkoutEnabled(){return process.env.SHOP_CHECKOUT_ENABLED==="true";}
function stripeConfig(){const secret=process.env.STRIPE_SECRET_KEY;const webhook=process.env.STRIPE_WEBHOOK_SECRET;return secret&&webhook?{secret,webhook}:undefined;}
function publicUrl(){const raw=(process.env.IIA_PUBLIC_URL||"https://dia4ai.com").replace(/\/+$/,"");const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password||u.search||u.hash)throw new Error("Invalid public URL");return raw;}
function basicAuth(secret:string){return "Basic "+Buffer.from(secret+":").toString("base64");}

router.post("/checkout",requireAuth,limiter,async(req,res)=>{
 const id=uid(req);const orderId=typeof req.body?.orderId==="string"?req.body.orderId:"";if(!id)return res.status(401).json({message:"Unauthorized"});
 const order=getShopOrderForUser(orderId,id);const c=stripeConfig();
 if(!order||order.status!=="pending_payment")return res.status(404).json({message:"Pending Shop order not found."});
 if(order.currency!=="USD")return res.status(400).json({message:"Stripe Shop checkout is for USD orders."});
 if(!checkoutEnabled())return res.status(503).json({message:"Shop checkout is disabled until provider and fulfilment verification is approved."});
 if(!c)return res.status(503).json({message:"International checkout is not configured yet."});
 try{
  const body=new URLSearchParams();
  body.set("mode","payment");body.set("success_url",publicUrl()+"/shop?payment=return&session_id={CHECKOUT_SESSION_ID}");body.set("cancel_url",publicUrl()+"/shop?payment=cancelled");
  body.set("metadata[order_id]",order.id);
  order.items.forEach((item:any,index:number)=>{
    body.set(`line_items[${index}][quantity]`,String(item.quantity));
    body.set(`line_items[${index}][price_data][currency]`,"usd");
    body.set(`line_items[${index}][price_data][unit_amount]`,String(item.unit_amount_minor));
    body.set(`line_items[${index}][price_data][product_data][name]`,item.product_name_snapshot);
  });
  const response=await fetch("https://api.stripe.com/v1/checkout/sessions",{method:"POST",headers:{Authorization:basicAuth(c.secret),"Content-Type":"application/x-www-form-urlencoded","Idempotency-Key":"dia4ai-shop-"+order.id},body,signal:AbortSignal.timeout(12000)});
  const payload=await response.json().catch(()=>({})) as any;
  if(!response.ok||typeof payload.id!=="string"||typeof payload.url!=="string")return res.status(502).json({message:"International checkout could not be started."});
  const saved=attachShopStripeSession(order.id,payload.id);if(!saved)return res.status(409).json({message:"Stripe session could not be reserved safely."});
  return res.json({payment_url:payload.url,order_id:order.id,amount:order.total_minor,currency:"USD"});
 }catch(error){console.error("Shop Stripe checkout failed",error instanceof Error?error.message:"unknown");return res.status(502).json({message:"International checkout is temporarily unavailable."});}
});

export function stripeWebhookHandler(req:Request,res:Response){
 const c=stripeConfig();if(!c?.webhook)return res.status(503).json({message:"Stripe webhook verification is not configured."});
 const signature=String(req.headers["stripe-signature"]||"");const raw=Buffer.isBuffer(req.body)?req.body:Buffer.from("");
 const parts=signature.split(",");const timestamp=parts.find(x=>x.startsWith("t="))?.slice(2);const signatures=parts.filter(x=>x.startsWith("v1=")).map(x=>x.slice(3));
 if(!timestamp||!signatures.length)return res.status(400).json({message:"Invalid Stripe signature."});
 const age=Math.abs(Date.now()/1000-Number(timestamp));if(!Number.isFinite(age)||age>300)return res.status(400).json({message:"Expired Stripe signature."});
 const expected=crypto.createHmac("sha256",c.webhook).update(timestamp+".").update(raw).digest("hex");
 if(!signatures.some(sig=>sig.length===expected.length&&crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(expected))))return res.status(400).json({message:"Invalid Stripe signature."});
 try{
  const event=JSON.parse(raw.toString("utf8"));const type=String(event.type||"");const session=event.data?.object;
  if(["checkout.session.completed","checkout.session.async_payment_succeeded"].includes(type)){
   if(session?.payment_status!=="paid"||session?.currency!=="usd")return res.status(400).json({message:"Payment not confirmed."});
   const orderId=typeof session?.metadata?.order_id==="string"?session.metadata.order_id:"";
   if(!orderId||!session.id||!Number.isSafeInteger(session.amount_total))return res.status(400).json({message:"Incomplete checkout event."});
   // The store re-checks the persisted order, provider and session reference before fulfilment.
   const order=completeShopStripeOrder(orderId,session.id,session.amount_total);
   if(!order)return res.status(409).json({message:"Order verification failed."});
  }
  return res.json({received:true});
 }catch(error){console.error("Stripe Shop webhook processing failed",error instanceof Error?error.message:"unknown");return res.status(400).json({message:"Invalid Stripe event."});}
}
export default router;
