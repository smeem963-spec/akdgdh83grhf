// Synchronous facade for the reference UI, hydrated by the server and persisted in Netlify Database.
(() => {
 const values=Object.create(null),confirmed=Object.create(null);
 let writes=Promise.resolve(),pending=0,revision=0;
 const keys={taqadam_favorites:'wishlist',taqadam_addresses:'addresses',taqadam_default_address:'defaultAddress'};
 function syncAddresses(addresses,defaultAddress){
  values.taqadam_addresses=confirmed.taqadam_addresses=JSON.stringify(addresses);
  values.taqadam_default_address=confirmed.taqadam_default_address=defaultAddress;
  const address=addresses.find(item=>item.id===defaultAddress);
  delete values.taqadam_checkout_address;
  if(address){const location=address.formatted||[address.city,address.district,address.street,address.building,address.postal].filter(Boolean).join('، ');
   values.taqadam_checkout_address=JSON.stringify({...address,address:[location,address.shortAddress,address.notes].filter(Boolean).join(' — ')});
  }
 }
 window.storeStorage={
  get revision(){return revision;},
  // All preference mutations share the navigation barrier, including note writes.
  mutate(work){
   pending++;revision++;
   const result=window.storeProgress.run(()=>writes.catch(()=>{}).then(work));
   writes=result.then(()=>{},()=>{}).finally(()=>{pending--;revision++;});
   return result;
  },
  hydrate(p){const before=JSON.stringify(Object.keys(keys).map(key=>values[key]));values.taqadam_favorites=JSON.stringify(p.wishlist||[]);syncAddresses(p.addresses||[],p.defaultAddress||'');
   for(const key of Object.keys(keys))confirmed[key]=values[key];
   if(before!==JSON.stringify(Object.keys(keys).map(key=>values[key])))revision++;
  },
  getItem(k){return values[k]??null},
  saveAddresses(addresses,defaultAddress){
   return this.mutate(async()=>{
    const response=await window.storeProgress.fetch('/api/preferences',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({addresses,defaultAddress})});
    if(!response.ok||(await response.json()).success!==true)throw Error('Address save failed');
    syncAddresses(addresses,defaultAddress);
   });
  },
  confirmFavoriteRemoval(id){
   const key='taqadam_favorites';
   const withoutFavorite=list=>JSON.stringify(JSON.parse(list||'[]').filter(value=>Number(value)!==id));
   values[key]=withoutFavorite(values[key]);confirmed[key]=withoutFavorite(confirmed[key]);
   window.dispatchEvent(new CustomEvent('favorites:updated',{detail:{ids:JSON.parse(values[key]).map(String)}}));
  },
  setItem(k,v){
   const key=keys[k],value=String(v),val=key==='defaultAddress'?v:key?JSON.parse(v):undefined;
   values[k]=value;if(!key)return Promise.resolve(true);
   revision++;pending++;
   const previous=writes;
   writes=window.storeProgress.run(()=>previous.catch(()=>{}).then(async()=>{
    const r=await window.storeProgress.fetch('/api/preferences',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({[key]:val}),keepalive:true});
    if(!r.ok||(await r.json()).success!==true)throw Error('save');
    confirmed[k]=value;return true;
   })).catch(()=>{
    if(values[k]===value){
     values[k]=confirmed[k];revision++;
     if(key==='wishlist'){
      const ids=JSON.parse(values[k]||'[]').map(String);
      window.dispatchEvent(new CustomEvent('favorites:updated',{detail:{ids}}));
      document.querySelectorAll('.product-wishlist').forEach(button=>window.paintWishlistButton?.(button));
     }
    }
    if(key!=='wishlist')window.storeNotice.error(key==='defaultAddress'?'addressDefaultFailed':'addressFailed');
    return false;
   }).finally(()=>{pending--;});
   return writes;
  },
  removeItem(k){delete values[k]},
  hasPending(){return pending>0},
  flush(){return writes}
 };
})();

// Serialize durable cart changes so rapid actions cannot overwrite a newer quantity.
(() => {
 const originalFetch = window.fetch.bind(window);
 let writes = Promise.resolve(), pending = 0, revision = 0, lastSnapshot;
 const badgeHolds = new Set();
 let badgesDirty = false;
 function renderBadges() {
  if (badgeHolds.size || !badgesDirty) return;
  badgesDirty = false;
  const count = window.storeCart.count;
  document.documentElement.toggleAttribute('data-cart-filled', count > 0);
  window.updateCartBadges?.(count);
 }
 window.storeCart = {
  get revision(){return revision;},
  hasPending: () => pending > 0, flush: () => writes,
  productIds: [], count: 0,
  holdBadges() {
   const hold = Symbol();
   badgeHolds.add(hold);
   return () => { badgeHolds.delete(hold); renderBadges(); };
  },
  sync(snapshot) {
   if (!snapshot?.success || !snapshot.item_subtotals) return;
   const signature=JSON.stringify(snapshot);if(signature!==lastSnapshot){lastSnapshot=signature;revision++;}
   this.productIds = Object.keys(snapshot.item_subtotals);
   this.count = Math.max(0, Number(snapshot.cart_count) || 0);
   badgesDirty = true;
   renderBadges();
   window.dispatchEvent(new Event('store:cart-change'));
  }
 };
 window.fetch = function(input, init) {
  const url = new URL(input instanceof Request ? input.url : input, document.baseURI);
  if (url.origin !== location.origin || !/^\/(?:(?:add_to_cart|update_cart|update_cart_variant)\.php|api\/favorites\/\d+\/remove|api\/orders\/[a-z0-9-]+\/reorder)$/.test(url.pathname)) return originalFetch(input, init);
  const {beforeCartSync, ...options} = init || {};
  revision++;pending++;
  const result = writes.catch(() => {}).then(async () => {
   const response = await originalFetch(input, {...options, keepalive:true});
   if (response.ok) {
    try {
     const snapshot = await response.clone().json();
     if (snapshot?.success && snapshot.added_item) {
      try { beforeCartSync?.(); } catch {}
     }
     window.storeCart.sync(snapshot);
    } catch {}
   }
   return response;
  });
  writes = result.then(() => {}, () => {}).finally(() => { pending--; });
  return result;
 };
})();
