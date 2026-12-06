import {Router} from "express";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import {randomUUID} from "node:crypto";
import {requireShopAdmin} from "../shop/shop-admin";
import {updateShopProduct} from "../data/shop.store";

const router=Router();router.use(requireShopAdmin);
const root=path.resolve(process.env.UPLOADS_DIR||path.join(process.cwd(),"uploads"),"shop-products");
fs.mkdirSync(root,{recursive:true});
const upload=multer({storage:multer.diskStorage({
 destination(_req,_file,cb){cb(null,root);},
 filename(_req,file,cb){cb(null,randomUUID()+"-"+file.originalname.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-120));}
}),limits:{fileSize:50*1024*1024}});
router.post("/:productId",upload.single("asset"),(req,res)=>{
 const file=req.file;if(!file)return res.status(400).json({message:"asset file is required."});
 try{
  const assetKey=path.relative(path.resolve(process.env.UPLOADS_DIR||path.join(process.cwd(),"uploads")),file.path);\n  const field=req.query.kind==="sample"?"sampleAssetKey":"assetKey";\n  const product=updateShopProduct(String(req.params.productId),{[field]:assetKey,status:"draft"});
  if(!product){fs.rmSync(file.path,{force:true});return res.status(404).json({message:"Product not found."});}
  return res.json({product,message:"Asset uploaded. Product remains draft until its metadata and fulfilment route are verified."});
 }catch(error){fs.rmSync(file.path,{force:true});return res.status(400).json({message:error instanceof Error?error.message:"Could not attach asset."});}
});
export default router;
