// Reconnect the shared tiles after every internal page replacement as well as
// direct product loads; the page scope removes listeners before navigation.
window.storePage.register(scope => {
 const shareButton = document.querySelector('.pdp-product-actions .pdp-share');
 scope.listen(shareButton, 'click', async () => {
  const english = document.documentElement.lang === 'en';
  const share = {url:new URL(shareButton.dataset.sharePath, location.origin).href};
  try {
   if (navigator.share && (!navigator.canShare || navigator.canShare(share))) {
    await navigator.share(share);
    return;
   }
  } catch (error) {
   if (error.name === 'AbortError') return;
  }
  if (!scope.active || !shareButton.isConnected) return;
  try {
   await navigator.clipboard.writeText(share.url);
   if (scope.active && shareButton.isConnected) window.storeNotice.show(english ? 'Product link copied' : 'تم نسخ رابط المنتج');
  } catch {
   if (scope.active && shareButton.isConnected) window.prompt(english ? 'Copy the product link:' : 'انسخ رابط المنتج:', share.url);
  }
 });
 document.querySelectorAll('.pdp-details').forEach(section => {
  const tabs = [...section.querySelectorAll('.pdp-details-tab')];
  const specifications = section.querySelector('.pdp-specifications');
  const warranty = section.querySelector('.pdp-warranty');
  const additional = section.querySelector('.pdp-additional');
  // Eager requests also run while the panel is hidden, including internal navigation.
  // Decode the same DOM image ahead of interaction; opening never waits on a promise.
  const artwork = additional?.querySelector('img');
  const additionalLabel = additional?.querySelector('.pdp-additional-label');
  const centerArtwork = () => {
   if (!additional || additional.hidden || !additionalLabel || !artwork) return;
   const gap = parseFloat(getComputedStyle(additionalLabel.parentElement).rowGap) || 0;
   additional.style.setProperty('--additional-label-offset', `${(additionalLabel.getBoundingClientRect().height + gap) / 2}px`);
   const imageBox = artwork.getBoundingClientRect();
   const labelBox = additionalLabel.getBoundingClientRect();
   const ratio = Number(artwork.getAttribute('width')) / Number(artwork.getAttribute('height'));
   const imageWidth = Math.min(imageBox.width, imageBox.height * ratio);
   const imageHeight = imageWidth / ratio;
   const imageRight = imageBox.left + (imageBox.width + imageWidth) / 2;
   const imageTop = imageBox.top + (imageBox.height - imageHeight) / 2;
   const labelStyle = getComputedStyle(additionalLabel);
   // Position the white strip immediately above the visible image, not its full-width box.
   additional.style.setProperty('--additional-caption-x', `${imageRight - labelBox.right + parseFloat(labelStyle.paddingRight)}px`);
   additional.style.setProperty('--additional-caption-y', `${imageTop - labelBox.bottom + parseFloat(labelStyle.paddingBottom)}px`);
  };
  if (additionalLabel && scope.ResizeObserver) {
   new scope.ResizeObserver(centerArtwork).observe(additionalLabel);
  }
  scope.listen(window, 'resize', centerArtwork);
  document.fonts?.ready.then(() => { if (scope.active) centerArtwork(); });
  const prepareArtwork = () => { artwork?.decode?.().catch(() => {}); };
  if (artwork) {
   artwork.loading = 'eager';
   prepareArtwork();
   scope.listen(artwork, 'load', prepareArtwork);
  }
  const cells = [...section.querySelectorAll('.pdp-specifications th > span, .pdp-specifications td > bdi')];
  const updateScrollableCells = () => {
   cells.forEach(cell => {
    if (cell.closest('.pdp-specifications').hidden || cell.closest('tr').hidden) {
     cell.removeAttribute('tabindex');
     return;
    }
    if (cell.scrollHeight > cell.clientHeight || cell.scrollWidth > cell.clientWidth) cell.tabIndex = 0;
    else cell.removeAttribute('tabindex');
   });
  };
  const resetTables = new Map();
  // Specifications end their preview at AI; warranty keeps its existing preview.
  [specifications, warranty].filter(Boolean).forEach(panel => {
   const table = panel.querySelector('table');
   if (!table || panel.querySelector('.pdp-table-toggle')) return;
   const rows = [...table.querySelectorAll('tbody > tr')];
   const aiRowIndex = panel === specifications
    ? rows.findIndex(row => row.querySelector('th [data-copy-ar="الذكاء الاصطناعي"]'))
    : -1;
   // Products without an AI field still get a comfortable seven-row preview.
   const previewRows = panel === specifications ? (aiRowIndex >= 0 ? aiRowIndex + 1 : 7) : 4;
   if (rows.length <= previewRows) return;
   const frame = document.createElement('div');
   frame.className = 'pdp-table-frame';
   frame.id = `${panel.id}-frame`;
   table.before(frame);
   frame.append(table);
   panel.classList.add('is-expandable');
   const toggle = document.createElement('button');
   toggle.type = 'button';
   toggle.className = 'pdp-table-toggle';
   toggle.setAttribute('aria-controls', frame.id);
   panel.append(toggle);
   const render = expanded => {
    rows.forEach((row, index) => { row.hidden = !expanded && index >= previewRows; });
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.dataset.copyAr = expanded ? 'عرض أقل' : 'إظهار المزيد';
    toggle.dataset.copyEn = expanded ? 'Show less' : 'Show more';
    toggle.textContent = document.documentElement.lang === 'en' ? toggle.dataset.copyEn : toggle.dataset.copyAr;
    scope.requestAnimationFrame(updateScrollableCells);
   };
   resetTables.set(panel, () => render(false));
   render(false);
   scope.listen(toggle, 'click', () => {
    const expanded = toggle.getAttribute('aria-expanded') !== 'true';
    if (expanded) { render(true); return; }
    // Return to the heading and tabs before hiding rows. Collapsing at the
    // bottom first lets the browser clamp/anchor the page and causes a jump.
    const header = document.querySelector('header.customer-checkout-header--catalog');
    const headerStyle = header && getComputedStyle(header);
    const headerHeight = headerStyle && ['fixed', 'sticky'].includes(headerStyle.position)
     ? header.getBoundingClientRect().height : 0;
    const start = window.scrollY;
    const target = Math.max(0, Math.min(
     start + section.getBoundingClientRect().top - headerHeight - 12,
     document.documentElement.scrollHeight - window.innerHeight
    ));
    const finish = () => {
     render(false);
     frame.scrollTop = 0;
     cells.filter(cell => panel.contains(cell)).forEach(cell => { cell.scrollTop = 0; cell.scrollLeft = 0; });
     toggle.disabled = false;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(target - start) < 1) {
     window.scrollTo({top:target, behavior:'instant'});
     finish();
     return;
    }
    toggle.disabled = true;
    let started;
    const returnToTable = time => {
     started ??= time;
     const progress = Math.min(1, (time - started) / 360);
     const eased = 1 - Math.pow(1 - progress, 3);
     window.scrollTo({top:start + (target - start) * eased, behavior:'instant'});
     if (progress < 1) scope.requestAnimationFrame(returnToTable);
     else finish();
    };
    scope.requestAnimationFrame(returnToTable);
   });
  });
  if (scope.ResizeObserver) {
   const observer = new scope.ResizeObserver(updateScrollableCells);
   cells.forEach(cell => observer.observe(cell));
  }
  if (scope.MutationObserver) {
   [specifications, warranty].filter(Boolean).forEach(panel => {
    new scope.MutationObserver(updateScrollableCells).observe(panel, {childList:true, subtree:true, characterData:true});
   });
  }
  scope.listen(window, 'resize', updateScrollableCells);
  document.fonts?.ready.then(() => { if (scope.active) updateScrollableCells(); });
  const panels = {
   'pdpTab-specifications': specifications,
   'pdpTab-additional': additional,
   'pdpTab-warranty': warranty,
   'pdpTab-reviews': section.querySelector('#pdpReviews')
  };
  const select = tab => {
   tabs.forEach(button => {
    const open = button === tab;
    button.setAttribute('aria-pressed', String(open));
    button.setAttribute('aria-expanded', String(open));
    const panel = panels[button.id];
    if (panel) {
     button.setAttribute('aria-controls', panel.id);
     panel.hidden = !open;
     if (!open) resetTables.get(panel)?.();
    }
   });
   if (tab?.id === 'pdpTab-additional') centerArtwork();
   scope.requestAnimationFrame(updateScrollableCells);
  };
  // Direct loads and internal navigation always start with specifications closed.
  select(null);
  let scrollFrame;
  const cancelScroll = () => { scope.cancelAnimationFrame(scrollFrame); };
  scope.listen(window, 'wheel', cancelScroll, {passive:true});
  scope.listen(window, 'touchstart', cancelScroll, {passive:true});
  scope.listen(window, 'keydown', event => {
   if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) cancelScroll();
  });
  scope.listen(document.querySelector('.pdp-more-link'), 'click', event => {
   event.preventDefault();
   cancelScroll();
   const header = document.querySelector('header.customer-checkout-header--catalog');
   const headerStyle = header && getComputedStyle(header);
   const offset = headerStyle && ['fixed', 'sticky'].includes(headerStyle.position)
    ? header.getBoundingClientRect().height : 0;
   const start = window.scrollY;
   const target = Math.max(0, Math.min(
    start + section.getBoundingClientRect().top - offset - 12,
    document.documentElement.scrollHeight - window.innerHeight
   ));
   const finish = () => {
    const tab = section.querySelector('#pdpTab-specifications');
    select(tab);
    tab?.focus({preventScroll:true});
   };
   if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({top:target, behavior:'instant'});
    finish();
    return;
   }
   const duration = Math.min(1300, Math.max(850, Math.abs(target - start) * .5));
   let started;
   const scrollToDetails = time => {
    started ??= time;
    const progress = Math.min(1, (time - started) / duration);
    const eased = progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
    window.scrollTo({top:start + (target - start) * eased, behavior:'instant'});
    if (progress < 1) scrollFrame = scope.requestAnimationFrame(scrollToDetails);
    else finish();
   };
   scrollFrame = scope.requestAnimationFrame(scrollToDetails);
  });
  if (location.hash === '#pdpReviews') select(section.querySelector('#pdpTab-reviews'));
  tabs.forEach((tab, index) => {
   scope.listen(tab, 'click', () => {
    cancelScroll();
    select(tab.getAttribute('aria-pressed') !== 'true' ? tab : null);
   });
   scope.listen(tab, 'keydown', event => {
    const rtl = getComputedStyle(section).direction === 'rtl';
    let next;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (event.key === 'ArrowRight') next = index + (rtl ? -1 : 1);
    if (event.key === 'ArrowLeft') next = index + (rtl ? 1 : -1);
    if (next === undefined) return;
    event.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    cancelScroll();
    select(target);
    target.focus();
   });
  });
 });
});

window.storePage.register(scope => {
 const panel=document.getElementById('pdpReviews');
 if(!panel)return;
 const compose=document.getElementById('prCompose'),all=document.getElementById('prAll');
 let returnFocus,submission=0;
 const open=dialog=>{returnFocus=document.activeElement;dialog.showModal();};
 const closeDialogs=()=>{++submission;returnFocus=null;[compose,all].forEach(dialog=>{if(dialog?.open)dialog.close();});};
 scope.cleanup(closeDialogs);scope.onSuspend(closeDialogs);
 document.querySelectorAll('[data-pr-write]').forEach(button=>scope.listen(button,'click',()=>open(compose)));
 scope.listen(panel.querySelector('[data-pr-more]'),'click',()=>open(all));
 [compose,all].forEach(dialog=>{
  scope.listen(dialog.querySelector('[data-pr-close]'),'click',()=>dialog.close());
  scope.listen(dialog,'close',()=>{if(![compose,all].some(item=>item.open)&&returnFocus?.isConnected)returnFocus.focus();});
 });
 const tabs=[...panel.querySelectorAll('[role=tab]')];
 const select=tab=>tabs.forEach(button=>{
  const selected=button===tab;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;
  document.getElementById(button.getAttribute('aria-controls')).hidden=!selected;
 });
 tabs.forEach((tab,index)=>{
  scope.listen(tab,'click',()=>select(tab));
  scope.listen(tab,'keydown',event=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
   event.preventDefault();const target=tabs[event.key==='Home'?0:event.key==='End'?1:1-index];select(target);target.focus();
  });
 });
 const form=document.getElementById('prForm'),message=form.querySelector('.pr-message'),submit=form.querySelector('[type=submit]');
 const controller=new AbortController();scope.cleanup(()=>controller.abort());
 scope.listen(form,'submit',async event=>{
  event.preventDefault();if(submit.disabled||!form.reportValidity())return;
  const version=++submission;
  submit.disabled=true;message.style.color='';
  try{
   const {response,result}=await window.storeProgress.request('/api/reviews',{method:'POST',credentials:'same-origin',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),product_id:form.dataset.productId})},async response=>({response,result:await response.json()}));
   if(!scope.active||version!==submission)return;
   if(!response.ok||!result.success)throw Error(result.message||result.error||'تعذر إضافة التقييم. حاول مجددًا.');
   form.reset();
   message.textContent='';
   compose.close();
   window.storeNotice.show('reviewSaved');
  }catch(error){if(scope.active&&error.name!=='AbortError')window.storeNotice.error('reviewFailed',error);}
  finally{if(scope.active){submit.disabled=false;message.textContent='';}}
 });
});
