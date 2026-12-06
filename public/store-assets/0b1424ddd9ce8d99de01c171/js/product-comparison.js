(() => {
 let writes = Promise.resolve();
 const channel = 'BroadcastChannel' in window ? new BroadcastChannel('store-product-comparison') : null;

 window.storePage.register(scope => {
  scope.listenDocument('DOMContentLoaded', () => {
   const page = document.body.classList.contains('cmp-page');
   const bar = document.querySelector('.cmp-bar');
   if (!page && !bar) return;
   const source = page ? document.body : bar;
   const count = source.querySelector('[data-cmp-count]');
   const heading = page ? source.querySelector('[data-cmp-heading]') : null;
   const headings = heading ? JSON.parse(heading.dataset.cmpHeading) : null;
   const open = bar?.querySelector('[data-cmp-open]');
   const confirm = document.querySelector('.cmp-confirm');
   const scroll = page ? document.querySelector('.cmp-scroll') : null;
   const limit = Number(bar?.dataset.cmpLimit);
   const lang = () => document.documentElement.lang === 'en' ? 'en' : 'ar';
   const text = (ar, en) => lang() === 'en' ? en : ar;
   let ids = (source.dataset.cmpIds || '').split(',').filter(Boolean).map(Number);
   let refresh, lastToggle;
   scope.cleanup(() => refresh?.abort());
   scope.onSuspend(() => { if (confirm?.open) confirm.close(); });

   function showMessage(message) {
    if(message)window.storeNotice.show(message,'error');
   }

   function comparisonUrl() {
    const current = new URL(location.href);
    const query = new URLSearchParams();
    for (const key of ['slug', 'id', 'type', 'q', 'cat', 'page', 'min', 'max', 'sort', 'lang']) {
     if (current.searchParams.has(key)) query.set(key, current.searchParams.get(key));
    }
    const back = current.pathname + (query.size ? '?' + query : '');
    return '/compare?' + new URLSearchParams({lang:lang(),back});
   }

   function endpoint() {
    const params = new URLSearchParams({lang:lang()});
    if (page) {
     params.set('view', 'page');
     params.set('back', source.dataset.cmpBack);
    }
    return '/api/product-comparison?' + params;
   }

   function paintButtons(root = document) {
    const buttons = root.matches?.('.store-card-compare') ? [root] : root.querySelectorAll('.store-card-compare');
    for (const button of buttons) {
     const selected = ids.includes(Number(button.dataset.productId));
     button.setAttribute('aria-pressed', String(selected));
     button.setAttribute('aria-label', selected ? text('إزالة المنتج من المقارنة', 'Remove product from comparison') : text('إضافة المنتج للمقارنة', 'Add product to comparison'));
    }
   }

   function paint() {
    if (heading) {
     const title = headings[Math.min(ids.length,3)].replace('{count}',ids.length);
     if (heading.textContent !== title) heading.textContent = title;
    }
    if (count) count.textContent = ids.length;
    source.dataset.cmpIds = ids.join(',');
    if (bar) {
     bar.hidden = ids.length === 0;
     open.href = comparisonUrl();
     paintButtons();
    }
   }

   function update(result) {
    if (!scope.active) return;
    const changed = ids.join(',') !== result.ids.join(',');
    ids = result.ids;
    if (changed && scroll && typeof result.markup === 'string') {
     const focused = document.activeElement?.closest('[data-cmp-remove]');
     const previousIndex = [...scroll.querySelectorAll('[data-cmp-remove]')].indexOf(focused);
     const {scrollLeft, scrollTop} = scroll;
     scroll.innerHTML = result.markup;
     scroll.scrollLeft = scrollLeft;
     scroll.scrollTop = scrollTop;
     if (focused) {
      const buttons = scroll.querySelectorAll('[data-cmp-remove]');
      const next = buttons[Math.min(previousIndex, buttons.length - 1)] || scroll.querySelector('.cmp-empty a');
      next?.focus({preventScroll:true});
     }
    }
    paint();
   }

   function announceChange(result) {
    window.dispatchEvent(new CustomEvent('store:comparison-change', {detail:result.ids}));
    channel?.postMessage('changed');
   }

   function mutate(action, id, button) {
    button?.setAttribute('aria-busy', 'true');
    writes = writes.then(async () => {
     refresh?.abort();
     const result = await window.storeProgress.request(endpoint(), {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id})},response=>{
      if (!response.ok) throw Error();
      return response.json();
     });
     update(result);
     announceChange(result);
     if (scope.active) showMessage(result.limitReached ? text(`يمكن مقارنة ${limit} منتجات كحد أقصى.`, `You can compare up to ${limit} products.`) : '');
    }).catch(() => {
     if (scope.active) window.storeNotice.show('comparisonFailed','error');
    }).finally(() => button?.removeAttribute('aria-busy'));
    return writes;
   }

   async function sync() {
    await writes;
    if (!scope.active) return;
    refresh?.abort();
    refresh = new AbortController();
    const {signal} = refresh;
    try {
     const response = await window.storeProgress.fetch(endpoint(), {signal});
     if (!response.ok || signal.aborted) return;
     const result = await response.json();
     if (!signal.aborted) update(result);
    } catch {}
   }

   scope.listenDocument('click', event => {
    const button = event.target.closest?.('.store-card-compare,[data-cmp-remove]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    if (button.hasAttribute('aria-busy')) return;
    const id = Number(button.dataset.cmpRemove || button.dataset.productId);
    if (!Number.isSafeInteger(id) || id <= 0) return;
    if (bar) lastToggle = button;
    void mutate(page || ids.includes(id) ? 'remove' : 'add', id, button);
   }, true);

   if (bar) {
    scope.listen(bar.querySelector('[data-cmp-clear]'), 'click', () => {
     confirm.returnValue = '';
     confirm.showModal();
    });
    scope.listen(confirm, 'close', () => {
     if (confirm.returnValue === 'clear') void mutate('clear').then(() => {
      if (scope.active && bar.hidden) (lastToggle?.isConnected ? lastToggle : document.querySelector('.store-card-compare'))?.focus({preventScroll:true});
     });
    });
    scope.listen(open, 'click', event => {
     const url = comparisonUrl();
     open.href = url;
     if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
     event.preventDefault();
     void writes.then(() => { if (scope.active && ids.length) location.assign(url); });
    });
    if (scope.MutationObserver) {
     const observer = new scope.MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
       if (node.nodeType === Node.ELEMENT_NODE) paintButtons(node);
      }
     });
     observer.observe(document.body, {childList:true,subtree:true});
    }
    scope.listenWindow('store:language-change', paint);
    scope.listenWindow('store:comparison-change', event => {
     if (event.detail) update({ids:event.detail});
    });
   } else {
    const backLink = document.querySelector('.cmp-header .profile-header-back');
    scope.listen(scroll, 'click', async event => {
     const button = event.target.closest?.('[data-cmp-cart]');
     if (!button) return;
     try {
      await window.storeCartSuccess.add(button, button.dataset.cmpCart, 1);
     } catch (error) {
      if (scope.active) window.storeNotice.cartError('cartFailed',error);
     }
    });
    scope.listenWindow('pagehide', () => window.storePage.suspend());
    scope.listen(backLink, 'click', event => {
     if (!document.referrer || history.length < 2 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
     const from = new URL(document.referrer);
     const back = new URL(backLink.href);
     if (back.pathname === '/profile.php') return;
     const samePage = from.origin === location.origin && from.pathname === back.pathname &&
      [...back.searchParams].every(([key, value]) => key === 'lang' || from.searchParams.get(key) === value);
     if (samePage && new URL(location.href).searchParams.has('back')) {
      event.preventDefault();
      history.back();
     }
    });
    scope.listenDocument('keydown', event => {
     if (event.key === 'Escape' && !event.defaultPrevented) backLink.click();
    });
   }

   scope.listen(channel, 'message', () => {
    window.dispatchEvent(new Event('store:comparison-change'));
    void sync();
   });
   scope.listenWindow('pageshow', event => { if (event.persisted) void sync(); });
   scope.listenDocument('visibilitychange', () => { if (!document.hidden) void sync(); });
   paint();
  });
 });
})();
