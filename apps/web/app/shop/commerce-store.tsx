'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

type Product = {
  id: string; slug: string; name: string; category: string; description: string;
  productType: 'download' | 'license' | 'external'; fulfillmentStatus: string;
  price: { USD: number; NPR: number }; currencyUpdatedAt: string;
  sampleAvailable: boolean; compatibility: string[]; limitations: string[]; licenseSummary: string;
};
type Cart = {
  cartId: string; count: number; subtotal: { USD: number; NPR: number };
  items: Array<{ cartItemId: string; productId: string; name: string; quantity: number;
    unitPrice: { USD: number; NPR: number }; lineTotal: { USD: number; NPR: number } }>;
};

function money(minor: number, currency: 'NPR' | 'USD') {
  return currency === 'NPR'
    ? new Intl.NumberFormat('en-NP',{style:'currency',currency:'NPR',maximumFractionDigits:2}).format(minor / 100)
    : new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(minor / 100);
}

export default function CommerceStore() {
  const [products,setProducts] = useState<Product[]>([]);
  const [checkoutEnabled,setCheckoutEnabled] = useState(false);
  const [cart,setCart] = useState<Cart | null>(null);
  const [currency,setCurrency] = useState<'NPR'|'USD'>('NPR');
  const [token,setToken] = useState('');
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState('');
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');
  const [category,setCategory] = useState('All');
  const [query,setQuery] = useState('');
  const [inspection,setInspection] = useState<any>(null);

  useEffect(() => {
    const saved = window.sessionStorage.getItem('iia_token') || '';
    setToken(saved);
    fetch('/api/shop/status').then(response=>response.json()).then(payload=>setCheckoutEnabled(payload.checkoutEnabled===true)).catch(()=>setCheckoutEnabled(false));
    fetch('/api/shop/products').then(async response => {
      const payload = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(payload.message || 'Product catalogue is unavailable.');
      setProducts(Array.isArray(payload.products) ? payload.products : []);
    }).catch(failure => setError(failure instanceof Error ? failure.message : 'Unable to load products.'))
      .finally(()=>setLoading(false));
  },[]);

  useEffect(() => {
    if (!token) return;
    fetch('/api/shop/cart',{headers:{Authorization:'Bearer '+token}})
      .then(async response=>{const payload=await response.json().catch(()=>({}));if(!response.ok)throw new Error(payload.message||'Could not load your cart.');setCart(payload);})
      .catch(failure=>setError(failure instanceof Error?failure.message:'Could not load your cart.'));
  },[token]);

  const categories = useMemo(()=>['All',...Array.from(new Set(products.map(item=>item.category))).sort()],[products]);
  const filtered = useMemo(()=>products.filter(item=>
    (category==='All'||item.category===category) &&
    (!query.trim() || (item.name+' '+item.description+' '+item.category).toLowerCase().includes(query.trim().toLowerCase()))
  ),[products,category,query]);

  async function mutateCart(url:string,method:string,body?:unknown) {
    if (!token) { setNotice('Please sign in to save products to your cart.'); return; }
    setBusy(url);setError('');setNotice('');
    try {
      const response=await fetch(url,{method,headers:{Authorization:'Bearer '+token,'content-type':'application/json'},body:body?JSON.stringify(body):undefined});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(payload.message||'Cart update failed.');
      setCart(payload);setNotice('Your cart has been updated.');
    } catch(failure) {setError(failure instanceof Error?failure.message:'Cart update failed.');}
    finally {setBusy('');}
  }

  async function inspect(productId:string) {
    if(!token){setNotice('Sign in to use Dia Product Inspector.');return;}
    setBusy('inspect:'+productId); setError(''); setNotice('');
    try {
      const response=await fetch('/api/shop/inspect',{method:'POST',headers:{Authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify({productId})});
      const payload=await response.json().catch(()=>({})); if(!response.ok) throw new Error(payload.message||'Inspection failed.');
      setInspection(payload); setNotice('Dia inspected the published product evidence.');
    } catch(failure){setError(failure instanceof Error?failure.message:'Inspection failed.');}
    finally{setBusy('');}
  }

  async function prepareOrder(productId?:string) {
    if(!token){setNotice('Sign in before checkout.');return;}
    setBusy(productId||'cart');setError('');setNotice('');
    try {
      const response=await fetch('/api/shop/orders',{method:'POST',headers:{
        Authorization:'Bearer '+token,'content-type':'application/json','Idempotency-Key':crypto.randomUUID()
      },body:JSON.stringify({currency,productId})});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(payload.message||'Could not prepare your order.');
      const paymentEndpoint=currency==='NPR'?'/api/shop/payments/khalti/initiate':'/api/shop/payments/stripe/checkout';
      const pay=await fetch(paymentEndpoint,{method:'POST',headers:{Authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify({orderId:payload.order.id})});
      const payPayload=await pay.json().catch(()=>({}));
      if(!pay.ok) throw new Error(payPayload.message||(currency==='NPR'?'Khalti checkout could not be started.':'International checkout could not be started.'));
      window.location.href=payPayload.payment_url; return;
    } catch(failure) {setError(failure instanceof Error?failure.message:'Could not prepare your order.');}
    finally {setBusy('');}
  }

  return <section className="commerce-store" id="digital-products">
    <div className="commerce-heading">
      <div><p className="eyebrow">DIA4AI DIGITAL STORE</p><h2>Buy products individually or together.</h2>
        <p>Verified ready-to-use apps, software licences and authorized digital products. Each app can include samples, resources and an in-product Dia assistant. Add products to your cart and review the full total before payment.</p></div>
      <div className="commerce-currency" aria-label="Display currency">
        <button type="button" className={currency==='NPR'?'active':''} onClick={()=>setCurrency('NPR')}>NPR</button>
        <button type="button" className={currency==='USD'?'active':''} onClick={()=>setCurrency('USD')}>USD</button>
      </div>
    </div>
    <div className="commerce-two-options">
      <div className="commerce-pro-card" aria-label="Dia Pro planned offer">
        <span className="commerce-pro-kicker">OPTION 1 · DIA PRO · PLANNED</span>
        <strong>Dia Product Guide · Builder · Best Suggestion</strong>
        <b>Planned offer · NPR 500 <small>/ 30 days</small></b>
        <span>Not currently available for purchase. The offer will open only after subscription access, checkout and entitlement verification pass acceptance tests.</span>
      </div>
      <div className="commerce-download-card">
        <span className="commerce-pro-kicker">OPTION 2 · INDIVIDUAL PRODUCTS</span>
        <strong>Ready-to-use apps + Dia assistant + resources</strong>
        <b>USD $1–$2 <small>per standard product</small></b>
        <span>Proposed affordability target only. Products will appear here only after real contents, samples, price, delivery and server-side payment verification are approved.</span>
      </div>
    </div>
    <div className="commerce-toolbar">
      <input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search apps, engineering tools, study products…" aria-label="Search downloadable products"/>
      <select value={category} onChange={event=>setCategory(event.target.value)} aria-label="Filter product category">
        {categories.map(value=><option key={value}>{value}</option>)}
      </select>
      <span>{filtered.length} verified listings</span>
    </div>
    {loading?<p className="commerce-state">Loading published products…</p>:filtered.length===0?
      <div className="commerce-empty"><b>No verified downloadable products are published yet.</b><p>We will only list products after the real file or authorized licence, sample, delivery method and product details have been checked. No placeholder products are offered for payment.</p></div>:
      <div className="commerce-grid">{filtered.map(product=><article className="commerce-product" key={product.id}>
        <div className="commerce-product-art"><span>{product.category}</span><strong>{product.productType==='download'?'DOWNLOAD':product.productType==='license'?'LICENSE':'PARTNER'}</strong></div>
        <div className="commerce-product-content"><h3>{product.name}</h3><p>{product.description}</p>
          <div className="commerce-price">{money(product.price[currency],currency)} <small>{currency}</small></div>
          <p className="commerce-license">{product.licenseSummary}</p>
          {product.sampleAvailable?<a className="commerce-sample" href={'/api/shop/products/'+encodeURIComponent(product.slug)+'/sample'} target="_blank" rel="noopener noreferrer">Open genuine sample ↗</a>:<span className="commerce-no-sample">Sample not published</span>}
          <div className="commerce-actions">
            {product.productType==='download' ? <button type="button" disabled={busy===product.id} onClick={()=>mutateCart('/api/shop/cart/items','POST',{productId:product.id,quantity:1})}>{busy===product.id?'Adding…':'Add to cart'}</button> : <button type="button" disabled>{product.productType==='license'?'Direct app purchase only':'Partner checkout unavailable'}</button>}<button type="button" onClick={()=>inspect(product.id)} disabled={Boolean(busy)}>Ask Dia to inspect</button>
            {product.productType==='license' && product.slug==='civil-qa-qc-workbench' ? <button type="button" className="commerce-buy" disabled={!token||!checkoutEnabled||Boolean(busy)} onClick={()=>prepareOrder(product.id)}>{!checkoutEnabled?'Checkout closed':busy===product.id?'Preparing…':'Buy app access'}</button> : product.productType==='download' ? <button type="button" className="commerce-buy" disabled={!token||!checkoutEnabled||Boolean(busy)} onClick={()=>prepareOrder(product.id)}>{!checkoutEnabled?'Checkout closed':busy===product.id?'Opening…':'Buy now'}</button> : <button type="button" className="commerce-buy" disabled>Partner checkout unavailable</button>}
          </div>
        </div>
      </article>)}</div>}
    <aside className="commerce-cart">
      <div className="commerce-cart-head"><div><p className="eyebrow">YOUR CART</p><h3>{cart?.count||0} items</h3></div><strong>{money(cart?.subtotal[currency]||0,currency)}</strong></div>
      {!token?<p> <Link href="/login">Sign in</Link> to keep your cart synced to your account.</p>:
        cart?.items.length?<div className="commerce-cart-items">{cart.items.map(item=><div className="commerce-cart-item" key={item.cartItemId}>
          <div><b>{item.name}</b><small>{money(item.unitPrice[currency],currency)} each</small></div>
          <div className="commerce-quantity"><button type="button" aria-label="Decrease quantity" onClick={()=>mutateCart('/api/shop/cart/items/'+item.cartItemId,'PATCH',{quantity:Math.max(0,item.quantity-1)})}>−</button><span>{item.quantity}</span><button type="button" aria-label="Increase quantity" onClick={()=>mutateCart('/api/shop/cart/items/'+item.cartItemId,'PATCH',{quantity:Math.min(10,item.quantity+1)})}>+</button><button type="button" onClick={()=>mutateCart('/api/shop/cart/items/'+item.cartItemId,'DELETE')}>Remove</button></div>
        </div>)}</div>:<p>Your cart is empty. Add a published product to get started.</p>}
      <button className="commerce-checkout" type="button" disabled={!checkoutEnabled||!cart?.count||Boolean(busy)} onClick={()=>prepareOrder()}>{!checkoutEnabled?'Checkout not open yet':currency==='NPR'?'Pay cart with Khalti':'Prepare USD cart order'}</button>
      <small>Checkout is not available until payment initiation, provider verification, entitlement creation, refunds and product delivery pass end-to-end acceptance tests. No payment should be requested before those controls are enabled.</small>
    </aside>

    {inspection?<section className="commerce-inspection"><div><p className="eyebrow">DIA PRODUCT INSPECTOR</p><h3>Fit score · {inspection.score}/100</h3><p>{inspection.verdict.replaceAll('_',' ')}</p></div><div><b>What Dia checked</b><ul>{inspection.reasons.map((x:string)=><li key={x}>{x}</li>)}</ul></div><div><b>Before buying</b><ul>{inspection.nextQuestions.map((x:string)=><li key={x}>{x}</li>)}</ul></div><small>{inspection.disclaimer}</small></section>:null}    {notice?<p className="commerce-notice" role="status">{notice}</p>:null}
    {error?<p className="commerce-error" role="alert">{error}</p>:null}
  </section>;
}
