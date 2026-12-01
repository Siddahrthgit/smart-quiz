import { Router, Request } from "express";
import path from "node:path";
import fs from "node:fs";
import { requireAuth } from "../middleware/auth.middleware";
import { getShopDownloadGrant, incrementShopDownload } from "../data/shop.store";

const router = Router();
router.get("/:grantId", requireAuth, (req,res)=>{
  const uid=(req as Request & {user?:{id?:string}}).user?.id;
  if(!uid) return res.status(401).json({message:"Unauthorized"});
  const grantId=String(req.params.grantId||"");
  const grant=getShopDownloadGrant(grantId,uid);
  if(!grant || grant.order_status!=="fulfilled") return res.status(404).json({message:"Download grant not found or not paid."});
  const root=path.resolve(process.env.UPLOADS_DIR||path.join(process.cwd(),"uploads"));
  const file=path.resolve(root,String(grant.asset_key));
  if(file!==root && !file.startsWith(root+path.sep)) return res.status(403).json({message:"Invalid download asset."});
  if(!fs.existsSync(file) || !fs.statSync(file).isFile()) return res.status(404).json({message:"The purchased file is not available yet."});
  const updated=incrementShopDownload(grantId,uid);
  if(!updated) return res.status(410).json({message:"This download grant is expired or has reached its download limit."});
  res.setHeader("Cache-Control","private,no-store");
  res.download(file, path.basename(file), error=>{
    if(error) console.error("Protected Shop download failed",error.message);
  });
});
export default router;
