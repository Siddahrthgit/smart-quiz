'use client';
import {useEffect,useState} from "react";
import Link from "next/link";

export default function ShopAdminPage(){
 const [token,setToken]=useState(""); const [products,setProducts]=useState<any[]>([]); const [message,setMessage]=useState(""); const [error,setError]=useState("");
 const [form,setForm]=useState({slug:"",name:"",category:"",description:"",priceUsdCents:"100",priceNprPaisa:"10000",assetKey:"",externalUrl:"",sampleAssetKey:"",compatibility:"",limitations:"",licenseSummary:"",formats:"PDF",deliveryTerms:"",supportRefundTerms:"",productType:"download",fulfillmentStatus:"ready",status:"draft"});
 async function load(){
  const t=window.sessionStorage.getItem("iia_token")||"";setToken(t);
  if(!t){setError("Sign in with your admin account first.");return;}
  const r=await fetch("/api/shop/admin/products",{headers:{authorization:"Bearer "+t},cache:"no-store"});const p=await r.json().catch(()=>({}));
  if(!r.ok) setError(p.message||"Unable to load Shop products."); else setProducts(p.products||[]);
 }
 useEffect(()=>{load()},[]);
 async function upload(productId:string,kind:"asset"|"sample",file?:File){
  if(!file)return;setError("");setMessage("");
  const body=new FormData();body.append("asset",file);
  const r=await fetch("/api/shop/admin/assets/"+encodeURIComponent(productId)+"?kind="+kind,{method:"POST",headers:{authorization:"Bearer "+token},body});
  const p=await r.json().catch(()=>({}));if(!r.ok){setError(p.message||"Asset upload failed.");return;}
  setMessage(kind==="sample"?"Genuine sample uploaded. The product remains draft pending review.":"Product file uploaded. The product remains draft pending review.");load();
 }
 async function publish(productId:string){
  setError("");setMessage("");
  const r=await fetch("/api/shop/admin/products/"+encodeURIComponent(productId),{method:"PATCH",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify({status:"published"})});
  const p=await r.json().catch(()=>({}));if(!r.ok){setError(p.message||"Publication checks failed.");return;}
  setMessage("Product published after server-side validation.");load();
 }
 async function create(){
  setError("");setMessage("");
  const body={...form,priceUsdCents:Number(form.priceUsdCents),priceNprPaisa:Number(form.priceNprPaisa),compatibility:form.compatibility.split("\n").map(x=>x.trim()).filter(Boolean),limitations:form.limitations.split("\n").map(x=>x.trim()).filter(Boolean),formats:form.formats.split("\n").map(x=>x.trim()).filter(Boolean)};
  const r=await fetch("/api/shop/admin/products",{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify(body)});
  const p=await r.json().catch(()=>({}));if(!r.ok){setError(p.message||"Could not create product.");return;}setMessage("Product saved.");setForm({...form,slug:"",name:"",description:""});load();
 }
 return <main style={{maxWidth:1100,margin:"0 auto",padding:"40px 22px",fontFamily:"Arial",color:"#16120e"}}><nav><Link href="/">← Dia4AI</Link> · <Link href="/admin/analytics">Admin analytics</Link></nav>
 <header style={{margin:"30px 0"}}><p style={{letterSpacing:2,fontSize:11,fontWeight:800}}>PRIVATE SHOP ADMIN</p><h1>Product catalogue</h1><p>Publish only genuine deliverables or authorized fulfilment routes. Standard ready-made products are limited to USD $1–$2.</p></header>
 {error&&<p style={{color:"#a33"}}>{error}</p>}{message&&<p>{message}</p>}
 <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:18}}>
 <form onSubmit={e=>{e.preventDefault();create()}} style={{border:"1px solid #ddd",borderRadius:14,padding:18,display:"grid",gap:10}}>
 {Object.entries(form).map(([key,value])=>key==="productType"?<select key={key} value={String(value)} onChange={e=>setForm({...form,[key]:e.target.value})}><option>download</option><option>license</option><option>external</option></select>:key==="fulfillmentStatus"?<select key={key} value={String(value)} onChange={e=>setForm({...form,[key]:e.target.value})}><option>ready</option><option>partner</option><option>external</option></select>:key==="status"?<select key={key} value={String(value)} onChange={e=>setForm({...form,[key]:e.target.value})}><option>draft</option><option>published</option><option>paused</option></select>:["compatibility","limitations","formats","deliveryTerms","supportRefundTerms"].includes(key)?<textarea key={key} placeholder={key+" (one item per line)"} rows={3} value={String(value)} onChange={e=>setForm({...form,[key]:e.target.value})}/>:<input key={key} placeholder={key} value={String(value)} onChange={e=>setForm({...form,[key]:e.target.value})}/>)}
 <button type="submit">Save product</button></form>
 <div>{products.map(p=><article key={p.id} style={{border:"1px solid #ddd",borderRadius:14,padding:16,marginBottom:10}}><b>{p.name}</b><p>{p.category} · {p.status} · {p.productType}</p><small>{p.price?.USD/100} USD · {p.price?.NPR/100} NPR</small><p>{p.description}</p><div style={{display:"grid",gap:8,marginTop:10}}><label>Product file <input type="file" onChange={e=>upload(p.id,"asset",e.target.files?.[0])}/></label><label>Genuine sample <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={e=>upload(p.id,"sample",e.target.files?.[0])}/></label><button type="button" onClick={()=>publish(p.id)} disabled={p.status==="published"}>Publish after checks</button></div></article>)}</div>
 </section></main>
}
