window.storePage.register(scope => {
 const {setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,MutationObserver,ResizeObserver,IntersectionObserver}=scope;
// Clear transient state before the browser takes its back/forward snapshot.
// This changes the actual open state; no visibility timer or CSS mask is used.
scope.onSuspend(()=>{
 window.storeNotice.clear();
 document.querySelectorAll('#reviewModal,#pdpLightbox').forEach(node=>{
  node.classList.remove('show');node.hidden=true;node.setAttribute('aria-hidden','true');
 });
 const drawer=document.getElementById('catDrawer');
 drawer?.classList.remove('open');drawer?.setAttribute('aria-hidden','true');
 document.body.style.overflow='';
});
function updateDrawerCount(kind, count) {
    const badge = document.querySelector(`#catDrawer.store-drawer [data-sd-count="${kind}"]`);
    if (!badge) return;
    const text = count > 0 ? String(count) : '';
    if (badge.textContent !== text) badge.textContent = text;
    badge.toggleAttribute('data-compact', count > 999);
    badge.hidden = count === 0;
}
// Add to cart functionality
window.updateCartBadges = function(count) {
    count = Math.max(0, Number(count) || 0);
    const cartTab = '.home-bottom-nav__item:is([href$="cart.php"],[href*="cart.php?"])';
    document.documentElement.toggleAttribute('data-cart-filled', count > 0);
    document.querySelectorAll('.cart-title-quantity').forEach(node => { node.textContent = count; });
    let bottomBadge = document.querySelector(`${cartTab} .home-bottom-nav__badge`);
    if (!bottomBadge) {
        const bottomIcon = document.querySelector(`${cartTab} .home-bottom-nav__icon`);
        if (bottomIcon) {
            bottomBadge = document.createElement('span');
            bottomBadge.className = 'home-bottom-nav__badge';
            bottomIcon.appendChild(bottomBadge);
        }
    }
    updateDrawerCount('cart', count);
    document.querySelectorAll(`.cart-count, ${cartTab} .home-bottom-nav__badge`).forEach(b => {
        b.textContent = b.classList.contains('home-bottom-nav__badge') && count > 99 ? '99+' : count;
        b.style.display = count > 0 ? (b.classList.contains('home-bottom-nav__badge') ? 'flex' : '') : 'none';
    });
}

scope.listenDocument('DOMContentLoaded', function() {
    updateCartBadges(window.storeCart?.count ?? 0);
    // Product page hero image gallery (native scroll-snap slider + dots)
    (function() {
        const track = document.getElementById('heroTrack');
        const dotsWrap = document.getElementById('heroDots');
        if (!track) return;
        const slideCount = track.children.length;
        const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('span')) : [];
        if (slideCount <= 1) return;
        let current = 0;
        let requested = null;
        const slideOffset = index => {
            const first = track.children[0].getBoundingClientRect();
            const slide = track.children[index].getBoundingClientRect();
            return Math.min(slide.left - first.left, Math.max(0, track.scrollWidth - track.clientWidth));
        };

        function setActiveDot(index) {
            dots.forEach(d => d.classList.remove('active'));
            if (dots[index]) dots[index].classList.add('active');
            dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
        }
        function goTo(index) {
            current = ((index % slideCount) + slideCount) % slideCount;
            requested = current;
            track.scrollTo({ left: slideOffset(current), behavior: 'smooth' });
            setActiveDot(current);
        }
        dots.forEach(dot => {
            dot.addEventListener('click', function() { goTo(parseInt(this.getAttribute('data-index'), 10) || 0); });
            dot.addEventListener('keydown', function(event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    goTo(parseInt(this.getAttribute('data-index'), 10) || 0);
                }
            });
        });
        track.addEventListener('scroll', function() {
            // Adjacent cards share the viewport; page width is no longer a slide's width.
            if (requested !== null && Math.abs(track.scrollLeft - slideOffset(requested)) < 2) {
                current = requested;
                requested = null;
                setActiveDot(current);
                return;
            }
            if (requested !== null) return;
            let idx = current;
            for (let i = 0; i < slideCount; i++) {
                if (Math.abs(track.scrollLeft - slideOffset(i)) < Math.abs(track.scrollLeft - slideOffset(idx))) idx = i;
            }
            if (idx !== current) { current = idx; setActiveDot(current); }
        }, { passive: true });
        // A user gesture takes over from a dot's smooth scrolling request.
        ['pointerdown', 'touchstart', 'wheel'].forEach(type => {
            track.addEventListener(type, () => { requested = null; }, { passive: true });
        });
        setActiveDot(0);
    })();

    // Product image lightbox
    (function() {
        const lightbox = document.getElementById('pdpLightbox');
        const stage = document.getElementById('pdpLightboxStage');
        const lbImg = document.getElementById('pdpLightboxImg');
        const thumbsWrap = document.getElementById('pdpLightboxThumbs');
        const closeBtn = document.getElementById('pdpLightboxClose');
        const prevBtn = document.getElementById('pdpLightboxPrev');
        const nextBtn = document.getElementById('pdpLightboxNext');
        const heroZoom = document.getElementById('heroZoomBtn');
        const zoomBtn = document.getElementById('pdpLightboxZoom');
        const counter = document.getElementById('pdpLightboxCounter');
        const english = document.documentElement.lang === 'en';
        let opener = null;
        let previousOverflow = '';
        const track = document.getElementById('heroTrack');
        if (!lightbox || !lbImg || !track || !stage) return;

        // Anchor the toolbar and navigation to the compact white viewer.
        const content = lightbox.querySelector('.pdp-lightbox-content');
        if (content) {
            [closeBtn, zoomBtn, counter, prevBtn, nextBtn].forEach(control => {
                if (control) content.appendChild(control);
            });
        }
        if (zoomBtn) zoomBtn.textContent = '';
        if (closeBtn) closeBtn.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="m4 4 10 10M14 4 4 14"/></svg>';

        const getImages = () => Array.from(track.querySelectorAll('.hero-slide-item img')).map(img => img.src);
        const getAlt = () => { const first = track.querySelector('.hero-slide-item img'); return first ? (first.alt || '') : ''; };
        let images = getImages();
        let current = 0;
        let scale = 1;
        let translateX = 0;
        let translateY = 0;

        function maxZoomScale() {
            // Keep the complete image inside the stage, including after a resize.
            if (!lbImg.offsetWidth || !lbImg.offsetHeight) return 1.35;
            return Math.max(1, Math.min(1.35,
                stage.clientWidth * 0.88 / lbImg.offsetWidth,
                stage.clientHeight * 0.9 / lbImg.offsetHeight));
        }
        function updateTransform() {
            scale = Math.min(scale, maxZoomScale());
            const maxX = Math.max(0, (lbImg.offsetWidth * scale - stage.clientWidth) / 2);
            const maxY = Math.max(0, (lbImg.offsetHeight * scale - stage.clientHeight) / 2);
            translateX = Math.max(-maxX, Math.min(maxX, translateX));
            translateY = Math.max(-maxY, Math.min(maxY, translateY));
            if (zoomBtn) {
                zoomBtn.setAttribute('aria-pressed', String(scale > 1));
                zoomBtn.setAttribute('aria-label', english ? (scale > 1 ? 'Zoom out' : 'Zoom in') : (scale > 1 ? 'تصغير' : 'تكبير'));
            }
            lbImg.style.cursor = scale > 1 ? 'grab' : 'zoom-in';
            lbImg.style.transform = 'translate(' + translateX + 'px, ' + translateY + 'px) scale(' + scale + ')';
        }
        function resetZoom() { scale = 1; translateX = 0; translateY = 0; updateTransform(); }
        function setImage(index) {
            images = getImages();
            if (!images.length) return;
            current = ((index % images.length) + images.length) % images.length;
            lbImg.src = images[current];
            lbImg.alt = track.querySelectorAll('.hero-slide-item img')[current]?.alt || getAlt();
            if (counter) counter.textContent = (current + 1) + ' / ' + images.length;
            if (prevBtn) prevBtn.disabled = images.length <= 1;
            if (nextBtn) nextBtn.disabled = images.length <= 1;
            lbImg.animate?.([{opacity: 0}, {opacity: 1}], {duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180});
            resetZoom();
            buildThumbs();
        }
        function buildThumbs() {
            if (!thumbsWrap) return;
            const restoreThumbFocus = thumbsWrap.contains(document.activeElement);
            thumbsWrap.innerHTML = '';
            if (images.length <= 1) { thumbsWrap.style.display = 'none'; return; }
            thumbsWrap.style.display = 'flex';
            images.forEach((src, i) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'pdp-lightbox-thumb' + (i === current ? ' active' : '');
                btn.setAttribute('aria-label', (english ? 'Image ' : 'الصورة ') + (i + 1));
                btn.setAttribute('aria-current', i === current ? 'true' : 'false');
                const img = document.createElement('img');
                img.src = src;
                img.alt = '';
                btn.appendChild(img);
                btn.addEventListener('click', function() { setImage(i); });
                thumbsWrap.appendChild(btn);
                if (i === current) requestAnimationFrame(() => {
                    thumbsWrap.scrollLeft = btn.offsetLeft - thumbsWrap.clientWidth / 2 + btn.offsetWidth / 2;
                    if (restoreThumbFocus) btn.focus({preventScroll: true});
                });
            });
        }
        function openLightbox() {
            images = getImages();
            if (!images.length) return;
            opener = document.activeElement;
            previousOverflow = document.body.style.overflow;
            setImage(0);
            lightbox.hidden = false;
            lightbox.classList.add('show');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            closeBtn?.focus();
        }
        function closeLightbox() {
            lightbox.classList.remove('show');
            lightbox.hidden = true;
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = previousOverflow;
            resetZoom();
            if (opener?.isConnected) opener.focus({preventScroll: true});
        }

        scope.cleanup(() => { if (!lightbox.hidden) document.body.style.overflow = previousOverflow; });
        function toggleZoom() { if (scale > 1) resetZoom(); else { scale = maxZoomScale(); updateTransform(); } }
        if (zoomBtn) zoomBtn.addEventListener('click', toggleZoom);
        lbImg.addEventListener('load', updateTransform);
        lbImg.addEventListener('dragstart', e => e.preventDefault());
        scope.listenWindow('resize', updateTransform);
        if (heroZoom) heroZoom.addEventListener('click', openLightbox);
        Array.from(track.querySelectorAll('.hero-slide-item')).forEach(item => {
            item.tabIndex = 0;
            item.setAttribute('role', 'button');
            item.setAttribute('aria-label', english ? 'View product images' : 'عرض صور المنتج');
            item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(); } });
            item.addEventListener('click', openLightbox);
        });
        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
        if (prevBtn) prevBtn.addEventListener('click', function() { setImage(current - 1); });
        if (nextBtn) nextBtn.addEventListener('click', function() { setImage(current + 1); });
        lightbox.addEventListener('click', function(e) { if (e.target === lightbox || e.target.classList.contains('pdp-lightbox-backdrop')) closeLightbox(); });
        scope.listenDocument('keydown', function(e) {
            if (!lightbox.classList.contains('show')) return;
            if (e.key === 'Tab') {
                const controls = Array.from(lightbox.querySelectorAll('button:not(:disabled)')).filter(el => el.getClientRects().length);
                const first = controls[0], last = controls[controls.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
            }
            if (e.key === 'Escape') closeLightbox();
            else if (e.key === 'ArrowLeft') setImage(current + 1);
            else if (e.key === 'ArrowRight') setImage(current - 1);
        });

        // Zoom toggle on double click / double tap
        let lastTap = 0;
        lbImg.addEventListener('click', function(e) {
            const now = Date.now();
            if (now - lastTap < 300) {
                e.preventDefault();
                toggleZoom();
            }
            lastTap = now;
        });

        // Pan when zoomed (pointer for mouse, touch for pinch zoom)
        let panning = false;
        let startX = 0;
        let startY = 0;
        let pinchStartDist = 0;
        let pinchStartScale = 1;
        let pinchMidX = 0;
        let pinchMidY = 0;
        let initialTranslateX = 0;
        let initialTranslateY = 0;
        lbImg.addEventListener('pointerdown', function(e) {
            if (scale <= 1) return;
            panning = true;
            lbImg.setPointerCapture(e.pointerId);
            startX = e.clientX - translateX;
            startY = e.clientY - translateY;
            lbImg.style.cursor = 'grabbing';
        });
        lbImg.addEventListener('pointermove', function(e) {
            if (!panning) return;
            e.preventDefault();
            translateX = e.clientX - startX;
            translateY = e.clientY - startY;
            updateTransform();
        });
        lbImg.addEventListener('pointerup', function(e) { panning = false; lbImg.style.cursor = ''; });
        lbImg.addEventListener('pointercancel', function(e) { panning = false; lbImg.style.cursor = ''; });

        // Pinch-to-zoom with two fingers
        function getPinchDistance(touches) {
            const dx = touches[0].clientX - touches[1].clientX;
            const dy = touches[0].clientY - touches[1].clientY;
            return Math.sqrt(dx * dx + dy * dy);
        }
        function getPinchMid(touches) {
            return { x: (touches[0].clientX + touches[1].clientX) / 2, y: (touches[0].clientY + touches[1].clientY) / 2 };
        }
        stage.addEventListener('touchstart', function(e) {
            if (e.touches.length === 2) {
                panning = false;
                e.preventDefault();
                pinchStartDist = getPinchDistance(e.touches);
                pinchStartScale = scale;
                const mid = getPinchMid(e.touches);
                pinchMidX = mid.x;
                pinchMidY = mid.y;
                initialTranslateX = translateX;
                initialTranslateY = translateY;
            }
        }, { passive: false });
        stage.addEventListener('touchmove', function(e) {
            if (e.touches.length === 2) {
                e.preventDefault();
                const dist = getPinchDistance(e.touches);
                const ratio = dist / (pinchStartDist || dist || 1);
                let newScale = pinchStartScale * ratio;
                if (newScale < 1) newScale = 1;
                newScale = Math.min(newScale, maxZoomScale());
                scale = newScale;
                const mid = getPinchMid(e.touches);
                translateX = initialTranslateX + (mid.x - pinchMidX);
                translateY = initialTranslateY + (mid.y - pinchMidY);
                updateTransform();
            }
        }, { passive: false });
        stage.addEventListener('touchend', function(e) {
            if (scale < 1) { scale = 1; updateTransform(); }
            if (scale === 1) { translateX = 0; translateY = 0; updateTransform(); }
        });
    })();

    // Persistent wishlist (server-hydrated Netlify Database preferences)
    (function () {
        const STORAGE_KEY = 'taqadam_favorites';

        function getFavorites() {
            try {
                const saved = JSON.parse(window.storeStorage.getItem(STORAGE_KEY) || '[]');
                if (!Array.isArray(saved)) return [];
                return Array.from(new Set(saved.map(String).filter(id => /^\d+$/.test(id) && id !== '0')));
            } catch (e) {
                return [];
            }
        }

        async function saveFavorites(ids) {
            const clean = Array.from(new Set(ids.map(String).filter(id => /^\d+$/.test(id) && id !== '0'))).slice(0, 200);
            const saved=window.storeStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
            updateFavoritesBadges(clean);
            window.dispatchEvent(new CustomEvent('favorites:updated', { detail: { ids: clean } }));
            return await saved ? clean : null;
        }

        function updateFavoritesBadges(ids) {
            const count = ids.length;
            updateDrawerCount('favorites', count);
            document.querySelectorAll('.home-bottom-nav__item[href*="favorites.php"], .favorites-bottom-nav__item[href*="favorites.php"]').forEach(item => {
                const iconWrap = item.querySelector('.home-bottom-nav__icon, .favorites-bottom-nav__icon');
                if (!iconWrap) return;
                const badgeClass = item.classList.contains('favorites-bottom-nav__item')
                    ? 'favorites-bottom-nav__badge'
                    : 'home-bottom-nav__badge';
                let badge = iconWrap.querySelector('.' + badgeClass);
                if (count < 1) {
                    if (badge) badge.remove();
                    return;
                }
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = badgeClass;
                    badge.setAttribute('aria-label', 'عدد المنتجات المفضلة');
                    iconWrap.appendChild(badge);
                }
                badge.textContent = count > 99 ? '99+' : String(count);
                badge.style.display = 'flex';
            });
        }

        function paintButton(btn, active) {
            const icon = btn.querySelector('i');
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            if (!icon) return;
            icon.classList.toggle('fas', active);
            icon.classList.toggle('far', !active);
            icon.style.color = active ? '#e74c3c' : '';
        }

        let favorites = getFavorites();
        updateFavoritesBadges(favorites);
        scope.listenWindow('favorites:updated', event => updateFavoritesBadges(event.detail.ids));

    window.paintWishlistButton = function(btn) {
        const productId = String(btn.getAttribute('data-product-id') || '');
        if (!/^\d+$/.test(productId) || productId === '0') return;
        const favorites = getFavorites();
        paintButton(btn, favorites.includes(productId));
    };
    window.toggleWishlist = async function(btn) {
        if(btn.disabled)return;
        const productId = String(btn.getAttribute('data-product-id') || '');
        if (!/^\d+$/.test(productId) || productId === '0') return;
        let favorites = getFavorites();
        const wasFavorite = favorites.includes(productId);
        favorites = wasFavorite
            ? favorites.filter(id => id !== productId)
            : favorites.concat(productId);
        const buttons = [...document.querySelectorAll('.product-wishlist[data-product-id="'+productId+'"]')];
        buttons.forEach(button => { button.disabled = true; });
        try{favorites = await saveFavorites(favorites);}finally{buttons.forEach(button => { button.disabled = false; });}
        if (!scope.active) return;
        if (!favorites) { window.storeNotice.show(wasFavorite ? 'productRemoval' : 'favoriteFailed','error'); return; }
        buttons.forEach(button => paintButton(button, favorites.includes(productId)));

        if (!wasFavorite) window.storeNotice.show(favorites.includes(productId)?'favoriteAdded':'favoriteFailed',favorites.includes(productId)?'success':'error');

        if (wasFavorite && document.body.classList.contains('favorites-page')) {
            const card = btn.closest('.product-card');
            if (card) {
                card.style.transition = 'opacity .2s ease, transform .2s ease';
                card.style.opacity = '0';
                card.style.transform = 'scale(.96)';
                setTimeout(function () {
                    card.remove();
                    const remaining = document.querySelectorAll('.favorites-grid .product-card').length;
                    const count = document.getElementById('favoritesCount');
                    const empty = document.getElementById('favoritesEmpty');
                    if (count) count.textContent = remaining;
                    if (empty && remaining === 0) empty.hidden = false;
                }, 210);
            }
        }
    };

    document.querySelectorAll('.product-wishlist').forEach(btn => window.paintWishlistButton(btn));
    })();

    // Submit to full search page on Enter inside inline header search
    scope.listenDocument('keydown', function(ev){
        const el = ev.target;
        if (!(el && el.id === 'hdrSearch')) return;
        if (ev.key === 'Enter') {
            ev.preventDefault();
            const v = (el.value||'').trim();
            if (v.length > 0) scope.navigate('search.php?q=' + encodeURIComponent(v));
        }
    });
    
    // Legacy controls use the same persisted cart as the product page.
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', async function(e) {
            e.preventDefault();
            const pid = this.dataset.productId || this.closest('[data-product-id]')?.dataset.productId;
            await addProductToCart(this, pid, 1);
        });
    });



    document.querySelectorAll('.products-carousel').forEach(carousel => {
        const grid = carousel.querySelector('.products-grid');
        const prev = carousel.querySelector('.products-nav-prev');
        const next = carousel.querySelector('.products-nav-next');
        if (!grid || !prev || !next) return;
        let index = 0;
        const cards = () => Array.from(grid.querySelectorAll('.product-card'));
        const go = delta => {
            const items = cards();
            if (!items.length) return;
            index = Math.max(0, Math.min(items.length - 1, index + delta));
            items[index].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        };
        prev.addEventListener('click', function(e) { e.preventDefault(); e.stopPropagation(); go(-1); });
        next.addEventListener('click', function(e) { e.preventDefault(); e.stopPropagation(); go(1); });
    });

    window.scrollProductGrid = function(gridId, direction) {
        const grid = document.getElementById(gridId);
        if (!grid) return;
        const card = grid.querySelector('.product-card');
        const cardWidth = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(grid).columnGap || 0) : 240;
        const rtl = getComputedStyle(grid).direction === 'rtl';
        const scrollAmount = direction * cardWidth;
        grid.scrollBy({ left: rtl ? scrollAmount : -scrollAmount, behavior: 'smooth' });
    };

    window.openProductCard = function(card) {
        const productUrl = card.getAttribute('data-product-url');
        if (!productUrl) return;
        scope.navigate(productUrl);
    };

    // Card cart controls persist the product; required versions are chosen in the cart.
    async function addProductToCart(button, productId, quantity) {
        try {
            await window.storeCartSuccess.add(button, productId, quantity);
        } catch (error) {
            if (scope.active) window.storeNotice.cartError('cartFailed',error);
        }
    }
    window.openQuickCart = button => addProductToCart(button, button.dataset.productId, 1);

    // ================= Checkout interactions (global) =================
    const checkout = document.querySelector('.checkout-page');
    if (checkout) {
        // Inline validation helpers
        const inputWrapFor = (name) => checkout.querySelector(`.field-error[data-for="${name}"]`);
        const setError = (input, msg) => {
            const err = inputWrapFor(input.name);
            if (msg) {
                input.classList.add('invalid');
                input.classList.remove('valid');
                if (err) { err.textContent = msg; err.style.display = 'block'; }
                showStatus(input, 'err');
            } else {
                input.classList.remove('invalid');
                input.classList.add('valid');
                if (err) { err.textContent = ''; err.style.display = 'none'; }
                showStatus(input, 'ok');
            }
        };
        const showStatus = (input, type) => {
            const ic = checkout.querySelector(`.status-icon[data-status-for="${input.name}"]`);
            if (!ic) return;
            if (type === 'ok') ic.className = 'status-icon ok fas fa-check-circle';
            else if (type === 'err') ic.className = 'status-icon err fas fa-times-circle';
            else ic.className = 'status-icon';
        };
        const clearSilent = (input) => {
            const err = inputWrapFor(input.name);
            input.classList.remove('invalid');
            input.classList.remove('valid');
            if (err) { err.textContent=''; err.style.display='none'; }
            showStatus(input, '');
        };
        const normalizePhone = (v) => (v||'').replace(/[^0-9+]/g,'').replace(/^00/, '+');
        const isSaudiPhone = (v) => /^(?:\+?9665\d{8}|9665\d{8}|05\d{8})$/.test(v);
        const isSaudiNID = (v) => /^[12]\d{9}$/.test(v);

        const nameInput = checkout.querySelector('input[name="full_name"]');
        const addrInput = checkout.querySelector('input[name="address"]');
        const phoneInput = checkout.querySelector('input[name="whatsapp"]');
        const nidInput = checkout.querySelector('input[name="national_id"]');

        if (phoneInput) {
            phoneInput.addEventListener('input', function(){
                const raw = normalizePhone(this.value);
                this.value = raw; // keep normalized as user types
                if (raw && isSaudiPhone(raw)) { setError(phoneInput, ''); }
                else if (phoneInput.dataset.touched === '1') { setError(phoneInput, 'رقم سعودي صحيح (05xxxxxxxx أو +9665xxxxxxxx)'); }
                else { clearSilent(phoneInput); }
            });
            const validatePhone = () => {
                phoneInput.dataset.touched = '1';
                const raw = normalizePhone(phoneInput.value);
                if (!raw) { setError(phoneInput, 'أدخل رقم الواتساب'); return; }
                setError(phoneInput, isSaudiPhone(raw) ? '' : 'رقم سعودي صحيح (05xxxxxxxx أو +9665xxxxxxxx)');
            };
            phoneInput.addEventListener('blur', validatePhone);
        }
        if (nameInput) {
            // block digits as typed
            nameInput.addEventListener('input', function(){
                const cleaned = this.value.replace(/[0-9]/g,'');
                if (cleaned !== this.value) this.value = cleaned;
                if (this.value.trim().length >= 3) { setError(nameInput, ''); }
                else if (nameInput.dataset.touched === '1') { setError(nameInput, 'الاسم لا يقل عن 3 أحرف'); }
                else { clearSilent(nameInput); }
            });
            const validateName = () => { nameInput.dataset.touched = '1'; setError(nameInput, nameInput.value.trim().length>=3 ? '' : 'الاسم لا يقل عن 3 أحرف'); };
            nameInput.addEventListener('blur', validateName);
        }
        if (addrInput) {
            addrInput.addEventListener('input', function(){
                if (this.value.trim().length >= 5) { setError(addrInput, ''); }
                else if (addrInput.dataset.touched === '1') { setError(addrInput, 'العنوان لا يقل عن 5 أحرف'); }
                else { clearSilent(addrInput); }
            });
            const validateAddr = () => { addrInput.dataset.touched = '1'; setError(addrInput, addrInput.value.trim().length>=5 ? '' : 'العنوان لا يقل عن 5 أحرف'); };
            addrInput.addEventListener('blur', validateAddr);
        }
        if (nidInput) {
            nidInput.addEventListener('input', function(){ const v=this.value.replace(/\D/g,''); this.value=v; if (isSaudiNID(v)) { setError(nidInput, ''); } else if (nidInput.dataset.touched==='1') { setError(nidInput, 'رقم هوية سعودي من 10 أرقام يبدأ بـ 1 أو 2'); } else { clearSilent(nidInput); } });
            const validateNID = () => { nidInput.dataset.touched='1'; const v=(nidInput.value||'').replace(/\D/g,''); setError(nidInput, isSaudiNID(v)?'':'رقم هوية سعودي من 10 أرقام يبدأ بـ 1 أو 2'); };
            nidInput.addEventListener('blur', validateNID);
        }

        // Prevent submit if any invalid
        const form = checkout.querySelector('#checkoutForm');
        if (form) form.addEventListener('submit', function(e){
            let invalid = false;
            if (nameInput && nameInput.value.trim().length < 3) { setError(nameInput, 'الاسم لا يقل عن 3 أحرف'); invalid = true; }
            if (addrInput && addrInput.value.trim().length < 5) { setError(addrInput, 'العنوان لا يقل عن 5 أحرف'); invalid = true; }
            if (phoneInput) {
                const raw = normalizePhone(phoneInput.value);
                phoneInput.value = raw;
                if (!isSaudiPhone(raw)) { setError(phoneInput, 'رقم سعودي صحيح (05xxxxxxxx أو +9665xxxxxxxx)'); invalid = true; }
            }
            if (nidInput) {
                const v = (nidInput.value||'').replace(/\D/g,'');
                nidInput.value = v;
                if (!isSaudiNID(v)) { setError(nidInput, 'رقم هوية سعودي من 10 أرقام يبدأ بـ 1 أو 2'); invalid = true; }
            }
            if (invalid) { e.preventDefault(); e.stopPropagation(); }
        });

        const payTabs = checkout.querySelectorAll('.pay-tab');
        const payMode = checkout.querySelector('#payMode');
        const wrap = checkout.querySelector('#installmentsWrap');
        const downWrap = checkout.querySelector('#downPayments');
        const termsWrap = checkout.querySelector('#terms');
        const monthlyLine = checkout.querySelector('#monthlyLine');
        const toggleSchedule = checkout.querySelector('#toggleSchedule');
        const table = checkout.querySelector('#scheduleTable');
        const tbody = table ? table.querySelector('tbody') : null;
        let total = parseFloat(checkout.querySelector('input[name="grand_total"]').value || '0');
        const downInput = checkout.querySelector('#downPaymentInput');
        const monthsInput = checkout.querySelector('#monthsInput');
        const currencyIcon = '<img class="currency-icon" src="images/Saudi_Riyal_Symbol.svg" alt="SAR" loading="lazy">';
        const amountHtml = (value) => '<span class="schedule-amount">' + Math.round(value) + ' ' + currencyIcon + '</span>';

        const recalc = () => {
            total = parseFloat(checkout.querySelector('input[name="grand_total"]').value || '0');
            const dp = parseFloat(downInput.value || '0');
            const m = parseInt(monthsInput.value || '0');
            if (!total || !m || isNaN(dp)) {
                if (monthlyLine) monthlyLine.style.display = 'none';
                if (toggleSchedule) toggleSchedule.style.display = (m>0 && total>0) ? 'block' : 'none';
                if (table) table.style.display = 'none';
                return;
            }
            const rest = Math.max(0, total - dp);
            const monthly = rest / m;
            if (monthlyLine) { monthlyLine.innerHTML = '<span class="monthly-line-label">القسط الشهري:</span><span class="monthly-line-amount">' + amountHtml(monthly) + '</span>'; monthlyLine.style.display = dp < total ? 'block' : 'none'; }
            if (toggleSchedule) toggleSchedule.style.display = 'block';
            if (tbody) {
                tbody.innerHTML = '';
                // Helper to format YYYY/MM/DD
                const fmt = (d) => {
                    const y = d.getFullYear();
                    const mm = String(d.getMonth()+1).padStart(2,'0');
                    const dd = String(d.getDate()).padStart(2,'0');
                    return `${y}/${mm}/${dd}`;
                };
                // Row 0: down payment today
                const tr0 = document.createElement('tr');
                tr0.classList.add('dp-row');
                const td0a = document.createElement('td'); td0a.textContent = 'الدفعة المقدمة';
                const td0b = document.createElement('td'); td0b.textContent = fmt(new Date());
                const td0c = document.createElement('td'); td0c.innerHTML = amountHtml(dp);
                tr0.appendChild(td0a); tr0.appendChild(td0b); tr0.appendChild(td0c); tbody.appendChild(tr0);
                // Monthly rows starting next month
                const base = new Date();
                for (let i=1;i<=m;i++) {
                    const payDate = new Date(base.getTime());
                    payDate.setMonth(payDate.getMonth()+i);
                    const tr = document.createElement('tr');
                    const td1 = document.createElement('td');
                    const td2 = document.createElement('td');
                    const td3 = document.createElement('td');
                    td1.innerHTML = '<span class="schedule-term"><span class="schedule-term-label">قسط</span><span class="schedule-term-number">' + i + '</span></span>';
                    td2.textContent = fmt(payDate);
                    td3.innerHTML = amountHtml(monthly);
                    tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tbody.appendChild(tr);
                }
            }
        };

        payTabs.forEach(tab => tab.addEventListener('click', function(){
            payTabs.forEach(t=>t.classList.remove('active'));
            this.classList.add('active');
            const mode = this.dataset.mode || 'full';
            if (payMode) payMode.value = mode;
            if (mode === 'installments') { if (wrap) wrap.style.display = ''; }
            else { if (wrap) wrap.style.display = 'none'; }
        }));

        if (downWrap) downWrap.querySelectorAll('.chip').forEach(ch => ch.addEventListener('click', function(){
            downWrap.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
            this.classList.add('active');
            if (downInput) downInput.value = this.dataset.value || '';
            recalc();
        }));
        if (termsWrap) termsWrap.querySelectorAll('.chip').forEach(ch => ch.addEventListener('click', function(){
            termsWrap.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
            this.classList.add('active');
            if (monthsInput) monthsInput.value = this.dataset.months || '';
            recalc();
        }));
        // Defaults: first down payment chip + 24-month term
        if (downWrap && downInput && !downInput.value) {
            const c0 = downWrap.querySelector('.chip');
            if (c0) c0.click();
        }
        if (termsWrap && monthsInput && !monthsInput.value) {
            const c24 = termsWrap.querySelector('.chip[data-months="24"]') || termsWrap.querySelector('.chip:last-of-type');
            if (c24) c24.click();
        }
        if (toggleSchedule) toggleSchedule.addEventListener('click', function(e){
            e.preventDefault();
            if (!table) return;
            const visible = window.getComputedStyle(table).display !== 'none';
            table.style.display = visible ? 'none' : 'table';
            this.setAttribute('aria-expanded', (!visible).toString());
        });
        scope.listenDocument('taqadum:discount-changed', recalc);

        if (wrap) wrap.style.display = '';
        recalc();

        // Keep the submit button disabled until every field is valid and required options are chosen
        const submitBtn = checkout.querySelector('.checkout-submit');
        const refreshSubmitState = () => {
            if (!submitBtn) return;
            if (form && (form.dataset.reviewPending === '1' || form.dataset.reviewApproved === '1')) { submitBtn.disabled = true; return; }
            let ok = form ? form.checkValidity() : true;
            if (ok && payMode && payMode.value === 'installments') {
                ok = !!(downInput && downInput.value) && !!(monthsInput && monthsInput.value);
            }
            submitBtn.disabled = !ok;
        };
        if (form) {
            form.addEventListener('input', refreshSubmitState);
            form.addEventListener('change', refreshSubmitState);
        }
        payTabs.forEach(tab => tab.addEventListener('click', refreshSubmitState));
        if (downWrap) downWrap.addEventListener('click', refreshSubmitState);
        if (termsWrap) termsWrap.addEventListener('click', refreshSubmitState);
        refreshSubmitState();
    }

    // Product page add-to-cart button with quantity
    const pdpAddBtn = document.getElementById('pdpAddBtn');
    const pdpQty = document.getElementById('pdpQty');
    // Keep the hidden select as a value source; expose only one custom picker.
    if (pdpQty && pdpQty.closest('.store-purchase')) {
        const wrap = pdpQty.closest('.qty-select-wrap');
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'store-qty-trigger';
        trigger.setAttribute('aria-label', 'الكمية');
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.setAttribute('aria-controls', 'storeQtyOptions');
        const list = document.createElement('div');
        list.id = 'storeQtyOptions';
        list.className = 'store-qty-options';
        list.setAttribute('role', 'listbox');
        list.setAttribute('aria-label', 'الكمية');
        list.hidden = true;
        const close = (restoreFocus = false) => {
            list.hidden = true;
            list.removeAttribute('data-open');
            trigger.setAttribute('aria-expanded', 'false');
            if (restoreFocus) trigger.focus();
        };
        const sync = () => {
            trigger.textContent = pdpQty.value;
            Array.from(list.children).forEach(option => {
                option.setAttribute('aria-selected', String(option.dataset.value === pdpQty.value));
            });
        };
        Array.from(pdpQty.options).forEach(option => {
            const item = document.createElement('button');
            item.type = 'button';
            item.setAttribute('role', 'option');
            item.tabIndex = -1;
            item.dataset.value = option.value;
            item.textContent = option.textContent;
            item.addEventListener('click', () => {
                pdpQty.value = option.value;
                pdpQty.dispatchEvent(new Event('change', {bubbles: true}));
                close(true);
            });
            list.append(item);
        });
        const open = () => {
            // Set the final geometry before showing the list, including on narrow screens.
            const rect = wrap.getBoundingClientRect();
            const viewport = window.visualViewport;
            const viewportLeft = viewport?.offsetLeft || 0;
            const viewportTop = viewport?.offsetTop || 0;
            const viewportWidth = viewport?.width || document.documentElement.clientWidth;
            const width = Math.min(61, rect.width * 1.27, Math.max(0, viewportWidth - 16));
            const center = Math.min(
                viewportLeft + viewportWidth - 8 - width / 2,
                Math.max(viewportLeft + 8 + width / 2, rect.left + rect.width / 2)
            );
            list.style.width = `${width}px`;
            list.style.setProperty('--qty-menu-center', `${center - rect.left}px`);
            list.style.setProperty('--qty-menu-space', `${Math.max(0, rect.bottom - viewportTop - 10)}px`);
            list.setAttribute('data-open', '');
            list.hidden = false;
            trigger.setAttribute('aria-expanded', 'true');
            list.querySelector('[aria-selected="true"]')?.focus();
        };
        trigger.addEventListener('click', () => list.hidden ? open() : close());
        trigger.addEventListener('keydown', event => {
            if (['ArrowUp', 'ArrowDown'].includes(event.key)) {
                event.preventDefault();
                open();
            }
        });
        list.addEventListener('keydown', event => {
            const items = Array.from(list.children);
            const index = items.indexOf(document.activeElement);
            let next;
            if (event.key === 'ArrowDown') next = (index + 1) % items.length;
            if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
            if (event.key === 'Home') next = 0;
            if (event.key === 'End') next = items.length - 1;
            if (next !== undefined) {
                event.preventDefault();
                items[next].focus();
            }
            if (event.key === 'Escape') {
                event.preventDefault();
                close(true);
            }
            if (event.key === 'Tab') close(true);
        });
        scope.listenDocument('pointerdown', event => {
            if (!wrap.contains(event.target)) close();
        });
        wrap.addEventListener('focusout', event => {
            if (!wrap.contains(event.relatedTarget)) close();
        });
        pdpQty.addEventListener('change', sync);
        scope.listenWindow('pageshow', () => { close(); sync(); });
        scope.listenWindow('resize', () => close());
        scope.listenViewport('resize', () => close());
        pdpQty.hidden = true;
        wrap.append(trigger, list);
        sync();
    }
    if (pdpAddBtn) {
        const refreshPurchaseTotal = () => {
            const unitPrice = Number(pdpAddBtn.dataset.unitPrice);
            const qty = Number(pdpQty?.value || 1);
            const total = document.getElementById('pdpButtonTotal');
            if (total && Number.isFinite(unitPrice)) {
                total.textContent = (Math.round(unitPrice * 100) * qty / 100).toLocaleString('en-US', {useGrouping: false, maximumFractionDigits: 2});
            }
        };
        pdpQty?.addEventListener('change', refreshPurchaseTotal);
        scope.listenWindow('pageshow', refreshPurchaseTotal);
        refreshPurchaseTotal();
        pdpAddBtn.addEventListener('click', function(e){
            e.preventDefault();
            void addProductToCart(pdpAddBtn, pdpAddBtn.dataset.productId, pdpQty?.value || 1);
        });
    }
    // Cart page controls (legacy and new cart2)
    const cartEl = document.querySelector('.cart-page');
    if (cartEl) {
        const notify = (key, type) => { if (scope.active) window.storeNotice.show(key, type); };
        const quantityError = (qty,error) => {
            if (scope.active) {
                if(qty===0)window.storeNotice.error('productRemoval',error);
                else window.storeNotice.cartError('quantityFailed',error);
            }
        };
        let cartWrite = Promise.resolve();
        let finishCoupon;
        scope.onSuspend(()=>finishCoupon?.());
        scope.cleanup(()=>finishCoupon?.());
        const writeCart = (url, options, ready = null) => {
            const inlineCoupon = url === '/api/coupon';
            const finish = inlineCoupon ? (ready ? window.storeProgress.inline() : null) : window.storeProgress.begin();
            const signal = inlineCoupon ? null : AbortSignal.timeout(20000);
            if (inlineCoupon && finish) finishCoupon = finish;
            const result = cartWrite.then(async () => {
                try {
                    signal?.throwIfAborted();
                    const response = await fetch(url, {method:'POST', ...options, ...(signal ? {signal} : {})});
                    const data = await response.json();
                    if (!response.ok || data.success!==true) throw Object.assign(new Error('cart-write'), {reason:data.reason});
                    return data;
                } finally {
                    if (ready) await ready;
                }
            });
            cartWrite = result.catch(() => {});
            return (signal ? window.storeProgress.withSignal(result,signal) : result).finally(()=>{
                finish?.();
                if (finishCoupon === finish) finishCoupon = undefined;
            });
        };
        const updateQty = (pid, qty) => writeCart('/update_cart.php', {body:new URLSearchParams({id:pid,qty})});
        const coupon = cartEl.querySelector('.cart-coupon');
        const amounts = cartEl.querySelector('.cart-amounts');
        const checkoutBar = cartEl.querySelector('.cart-checkout-bar');
        const discountRow = cartEl.querySelector('.cart-discount-row');
        const discountRate = discountRow?.querySelector('.cart-discount-rate');
        const discountAmount = discountRow?.querySelector('.cart-discount-amount');
        let syncCoupon = () => {};
        if (coupon) {
            const toggle = coupon.querySelector('.cart-coupon-toggle');
            const panel = coupon.querySelector('.cart-coupon-panel');
            const form = coupon.querySelector('.cart-coupon-form');
            const input = form.elements.namedItem('code');
            const submit = form.querySelector('button');
            const buttonLabel = submit.querySelector('.cart-coupon-button-label');
            const languageSuffix = () => document.documentElement.lang === 'en' ? 'En' : 'Ar';
            let busy = false;
            let applied = form.dataset.code;
            const syncButton = () => {
                submit.disabled = busy || (!applied && !input.value.trim());
                form.setAttribute('aria-busy', String(busy));
            };
            const syncLabel = () => { buttonLabel.textContent = form.dataset[(applied ? 'remove' : 'apply') + languageSuffix()]; };
            const revealCartAmounts = () => {
                if (!amounts?.getClientRects().length || discountRow?.hidden) return;
                const bounds = amounts.getBoundingClientRect();
                const viewport = window.visualViewport;
                const viewportTop = viewport?.offsetTop ?? 0;
                const viewportBottom = viewportTop + (viewport?.height ?? document.documentElement.clientHeight);
                const headerBottom = document.querySelector('.store-jarir-header')?.getBoundingClientRect().bottom ?? 0;
                const toastBottom = document.querySelector('#store-notice[data-visible]')?.getBoundingClientRect().bottom ?? 0;
                const visibleTop = Math.max(viewportTop, headerBottom, toastBottom) + 8;
                const visibleBottom = Math.min(viewportBottom, checkoutBar?.getBoundingClientRect().top ?? viewportBottom) - 8;
                const distance = bounds.bottom > visibleBottom ? bounds.bottom - visibleBottom : Math.min(0, bounds.top - visibleTop);
                if (Math.abs(distance) < 1) return;
                const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
                window.scrollBy({top:distance, behavior});
            };
            scope.listenWindow('store:language-change', () => {
                const suffix = languageSuffix();
                const title = toggle.querySelector('span');
                title.textContent = title.dataset['title' + suffix];
                input.placeholder = input.dataset['placeholder' + suffix];
                input.setAttribute('aria-label', input.placeholder);
                syncLabel();

            });
            syncCoupon = data => {
                if (applied !== data.coupon_code) {
                    applied = data.coupon_code;
                    input.value = applied;
                }
                input.readOnly = Boolean(applied) || busy;
                syncLabel();
                syncButton();
            };
            toggle.addEventListener('click', () => {
                const open = toggle.getAttribute('aria-expanded') === 'false';
                if (!open && panel.contains(document.activeElement)) toggle.focus({preventScroll:true});
                toggle.setAttribute('aria-expanded', String(open));
                panel.inert = !open;
            });
            input.addEventListener('input', syncButton);
            form.addEventListener('submit', async event => {
                event.preventDefault();
                if (busy) return;
                const removing = Boolean(applied);
                if (!removing && !input.value.trim()) { notify('couponRequired','error'); return; }
                if (document.activeElement === input) input.blur();
                busy = true;
                input.readOnly = true;
                form.toggleAttribute('data-verifying', !removing);
                const ready = removing ? null : new Promise(resolve => window.setTimeout(resolve, 2500));
                syncButton();

                try {
                    const data = await writeCart('/api/coupon', {
                        headers:{'Content-Type':'application/json'},
                        body:JSON.stringify(removing ? {remove:true} : {code:input.value.trim()}),
                    }, ready);
                    if (!scope.active) return;
                    syncCartAmounts(data);
                    if (!removing && data.coupon_code) {
                        notify('couponApplied');
                        requestAnimationFrame(revealCartAmounts);
                    }
                } catch (error) {
                    if (!scope.active) return;
                    const reasons = {missing_coupon:'couponRequired',invalid_coupon:'couponInvalid',expired_coupon:'couponExpired',inapplicable_coupon:'couponInapplicable'};
                    window.storeNotice.error(removing ? 'couponRemoval' : reasons[error.reason] || 'couponFailed',error);
                } finally {
                    busy = false;
                    input.readOnly = Boolean(applied);
                    form.removeAttribute('data-verifying');
                    syncButton();
                }
            });
        }
        const syncCartAmounts = data => {
            cartEl.querySelectorAll('.cart-subtotal').forEach(node => node.innerHTML = data.subtotal_html);
            cartEl.querySelectorAll('.cart-total').forEach(node => node.innerHTML = data.grand_total_html);
            if (discountRow) {
                discountRate.textContent = data.discount_percent == null ? '' : `(${data.discount_percent}%)`;
                discountAmount.innerHTML = data.coupon_code ? data.discount_amount_html : '';
                discountRow.hidden = !data.coupon_code;
            }
            syncCoupon(data);
        };
        const onEmpty = (data) => {
            if (data && data.empty) {
                const empty = document.getElementById('emptyCart'); if (empty) empty.style.display = 'block';
                const items = document.querySelector('.cart-items'); if (items) items.style.display = 'none';
                if (coupon) coupon.hidden = true;
                document.querySelectorAll('.cart-amounts, .sum-box, .sum-actions, .cart2-summary-title').forEach(el=> el.style.display='none');
            }
        };
        let removalDialog = null;
        const confirmRemoval = pid => new Promise(resolve => {
            if (removalDialog) { resolve(false); return; }
            const trigger = document.activeElement;
            const dialog = document.createElement('dialog');
            removalDialog = dialog;
            dialog.className = 'store-cart-remove';
            dialog.setAttribute('aria-labelledby', 'storeCartRemoveTitle');
            dialog.setAttribute('aria-describedby', 'storeCartRemoveText');
            dialog.innerHTML = `
                <div class="store-cart-remove__header">
                    <h2 class="store-cart-remove__title" id="storeCartRemoveTitle">إزالة المنتج</h2>
                    <button type="button" class="store-cart-remove__close" aria-label="إغلاق" autofocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m4 4 16 16M20 4 4 20"/></svg></button>
                </div>
                <p class="store-cart-remove__text" id="storeCartRemoveText"><span>هل ترغب في إزالة هذا المنتج من سلة التسوق؟ يمكنك</span> <span>نقله إلى المفضلة للاحتفاظ به أو إزالته من السلة</span></p>
                <div class="store-cart-remove__actions">
                    <button type="button" class="store-cart-remove__action store-cart-remove__action--favorite" data-choice="favorite"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg><span>نقل إلى قائمة المفضلة</span></button>
                    <button type="button" class="store-cart-remove__action store-cart-remove__action--delete" data-choice="delete"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.5h16M9 6.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M6 6.5l.8 12.6A2 2 0 0 0 8.8 21h6.4a2 2 0 0 0 2-1.9L18 6.5M10 10.5v6M14 10.5v6"/></svg><span>حذف</span></button>
                </div>`;
            let busy = false, finished = false;
            const finish = confirmed => {
                if (finished) return;
                finished = true;
                dialog.close();
                dialog.remove();
                removalDialog = null;
                if (trigger?.isConnected) trigger.focus({preventScroll:true});
                resolve(confirmed);
            };
            scope.cleanup(() => finish(false));
            dialog.querySelector('.store-cart-remove__close').addEventListener('click', () => finish(false));
            dialog.addEventListener('cancel', event => { event.preventDefault(); if (!busy) finish(false); });
            dialog.addEventListener('click', async event => {
                const button = event.target.closest('[data-choice]');
                if (!button || busy) return;
                if (button.dataset.choice === 'delete') { finish(true); return; }
                busy = true;
                dialog.querySelectorAll('button').forEach(node => node.disabled = true);
                dialog.setAttribute('aria-busy', 'true');
                try {
                    const result = await window.storeProgress.run(async () => {
                        await window.storeStorage.flush();
                        if (!scope.active) return;
                        const response = await window.storeProgress.fetch('/api/preferences');
                        if (!response.ok) throw Error('preferences');
                        const prefs = await response.json();
                        const wishlist = [...new Set([...(prefs.wishlist || []).map(String), String(pid)])];
                        if (wishlist.length > 200) throw Error('wishlist full');
                        if (!scope.active) return;
                        const saved = await window.storeProgress.fetch('/api/preferences', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({wishlist})});
                        if (!saved.ok || (await saved.json()).success!==true) throw Error('wishlist');
                        return {prefs,wishlist};
                    });
                    if (!scope.active || !result) return;
                    const {prefs,wishlist} = result;
                    window.storeStorage.hydrate({...prefs, wishlist});
                    window.dispatchEvent(new CustomEvent('favorites:updated', {detail:{ids:wishlist}}));
                    finish(true);
                    if (!(prefs.wishlist || []).map(String).includes(String(pid))) notify('favoriteAdded');
                    else notify('favoriteExists','error');
                } catch (error) {
                    if (scope.active) window.storeNotice.error('favoriteFailed',error);
                } finally {
                    busy = false;
                    dialog.querySelectorAll('button').forEach(node => node.disabled = false);
                    dialog.removeAttribute('aria-busy');
                }
            });
            document.body.appendChild(dialog);
            dialog.showModal();
        });
        // Legacy +/- buttons (if present)
        cartEl.querySelectorAll('.qty-minus').forEach(btn => btn.addEventListener('click', function(){
            const row = this.closest('.cart-item'); if (!row) return; const pid = row.dataset.pid; const input = row.querySelector('.qty-input');
            let q = Math.max(0, (parseInt(input.value)||1) - 1);
            updateQty(pid, q).then(data => {
                if (!scope.active) return;
                if (q === 0) { row.remove(); }
                else { input.value = q; const se = row.querySelector('.item-subtotal'); if (se) se.innerHTML = (data.item_subtotal_html || data.item_subtotal_formatted || se.innerHTML); }
                const total = document.querySelector('.cart-total'); if (total && data) total.innerHTML = (data.grand_total_html || data.grand_total_formatted || total.innerHTML);
                const cartCount = document.querySelector('.cart-count'); if (cartCount && data) updateCartBadges(data.cart_count);
                const sumQty = document.querySelector('.summary-qty'); if (sumQty && data) sumQty.textContent = data.cart_count;
                if (data.empty) { const empty = document.getElementById('emptyCart'); if (empty) empty.style.display = 'block'; const grid = document.querySelector('.cart-grid'); if (grid) grid.style.display = 'none'; }
                if (q > 0) notify('quantitySaved');
            }).catch(error => quantityError(q,error));
        }));

        // New cart2: select quantity
        document.querySelectorAll('.cart2-item').forEach(item => {
            const pid = item.getAttribute('data-pid');
            const plus = item.querySelector('.cart-quantity-plus');
            const less = item.querySelector('.cart-quantity-less');
            const value = item.querySelector('.cart-quantity-value');
            if (plus && less && value) {
                let quantity = Number(value.textContent);
                let pending = false;
                const syncControls = () => {
                    plus.disabled = pending || quantity >= 99;
                    less.disabled = pending;
                    less.setAttribute('aria-label', quantity === 1 ? 'حذف المنتج' : 'تقليل الكمية');
                    less.innerHTML = quantity === 1 ? '<i class="fas fa-trash" aria-hidden="true"></i>' : '−';
                    value.textContent = quantity;
                    item.setAttribute('aria-busy', String(pending));
                };
                const changeQuantity = async q => {
                    if (pending) return;
                    pending = true;
                    if (q === 0 && !await confirmRemoval(pid)) { pending = false; return; }
                    if (!scope.active) return;
                    syncControls();
                    try {
                        const data = await updateQty(pid, q);
                        if (!scope.active) return;
                        quantity = q;
                        updateCartBadges(data.cart_count);
                        cartEl.querySelectorAll('.summary-qty').forEach(node => node.textContent = data.cart_count);
                        syncCartAmounts(data);
                        if (q === 0) item.remove();
                        if (q > 0) notify('quantitySaved');
                        onEmpty(data);
                    } catch (error) {
                        quantityError(q,error);
                    } finally {
                        pending = false;
                        if (scope.active) syncControls();
                    }
                };
                plus.addEventListener('click', () => changeQuantity(Math.min(99, quantity + 1)));
                less.addEventListener('click', () => changeQuantity(quantity - 1));
            }
            const select = item.querySelector('.qty-select');
            if (select) {
                select.addEventListener('change', function(){
                    const q = Math.max(0, parseInt(this.value)||0);
                    const previous = this.dataset.savedQuantity || this.querySelector('option[selected]')?.value || '1';
                    this.disabled = true;
                    updateQty(pid, q).then(data => {
                        if (!scope.active) return;
                        const rowSubtotal = item.querySelector('.item-subtotal');
                        if (rowSubtotal && data.item_subtotals && data.item_subtotals[pid]) rowSubtotal.innerHTML = data.item_subtotals[pid];
                        const cartCount = document.querySelector('.cart-count'); if (cartCount && data) updateCartBadges(data.cart_count);
                        const sumQty = document.querySelector('.summary-qty'); if (sumQty && data) sumQty.textContent = data.cart_count;
                        syncCartAmounts(data);
                        if (q === 0) item.remove();
                        else notify('quantitySaved');
                        this.dataset.savedQuantity = String(q);
                        onEmpty(data);
                    }).catch(error => {
                        if (!scope.active) return;
                        this.value = previous; quantityError(q,error); }).finally(() => { this.disabled = false; });
                });
            }

            // Remove button
            const removeBtn = item.querySelector('.remove-btn');
            if (removeBtn) removeBtn.addEventListener('click', async function(){
                if (this.disabled) return;
                this.disabled = true;
                if (!await confirmRemoval(pid) || !scope.active) { this.disabled = false; return; }
                updateQty(pid, 0).then(data => {
                    if (!scope.active) return;
                    item.remove();
                    const cartCount = document.querySelector('.cart-count'); if (cartCount && data) updateCartBadges(data.cart_count);
                    const sumQty = document.querySelector('.summary-qty'); if (sumQty && data) sumQty.textContent = data.cart_count;
                    syncCartAmounts(data);

                    onEmpty(data);
                }).catch(error => {
                    if (!scope.active) return;
                    quantityError(0,error); }).finally(() => { this.disabled = false; });
            });

            // Variant pills
            item.querySelectorAll('.variant-pills .pill').forEach(pill => {
                pill.addEventListener('click', function(){
                    const group = this.closest('.variant-pills');
                    if(this.classList.contains('active'))return;
                    const variant = this.dataset.variant || this.textContent.trim();
                    group.querySelectorAll('.pill').forEach(p => p.disabled = true);
                    writeCart('/update_cart_variant.php', {headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({id:pid,variant})})
                        .then(() => { if (!scope.active) return;
                            group.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
                            this.classList.add('active');
                            item.classList.remove('needs-variant');
                            notify('variantSaved');
                        })
                        .catch(error => {
                            if (!scope.active) return;
                            window.storeNotice.cartError('variantFailed',error);
                        })
                        .finally(() => { group.querySelectorAll('.pill').forEach(p => p.disabled = false); });
                });
            });
        });

        // Require device-version selection before checkout
        const checkoutLink = cartEl.querySelector('.sum-actions a[href*="checkout"]');
        if (checkoutLink) {
            let openingCheckout = false;
            checkoutLink.addEventListener('click', async function(e){
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                if (openingCheckout) return;
                openingCheckout = true;
                let queued;
                do {
                    queued = cartWrite;
                    await Promise.all([cartWrite, window.storeCart.flush()]);
                } while (queued !== cartWrite || window.storeCart.hasPending());
                openingCheckout = false;
                if (!scope.active || !window.storeCart.count) return;
                const missing = Array.from(document.querySelectorAll('.cart2-item')).filter(function(it){
                    const pills = it.querySelector('.variant-pills');
                    return pills && !pills.querySelector('.pill.active');
                });
                if (!missing.length) { location.assign(checkoutLink.href); return; }
                missing.forEach(it => it.classList.add('needs-variant'));
                missing[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
                window.storeNotice.show('variantRequired','error');
            });
        }

        // Highlight items missing a variant when redirected back from checkout
        if (/[?&]choose_variant=1/.test(location.search)) {
            document.querySelectorAll('.cart2-item').forEach(function(it){
                const pills = it.querySelector('.variant-pills');
                if (pills && !pills.querySelector('.pill.active')) it.classList.add('needs-variant');
            });
        }
        cartEl.querySelectorAll('.qty-plus').forEach(btn => btn.addEventListener('click', function(){
            const row = this.closest('.cart-item'); if (!row) return; const pid = row.dataset.pid; const input = row.querySelector('.qty-input');
            let q = Math.max(1, (parseInt(input.value)||1) + 1);
            updateQty(pid, q).then(data => {
                if (!scope.active) return;
                input.value = q; const se = row.querySelector('.item-subtotal'); if (se) se.innerHTML = (data.item_subtotal_html || data.item_subtotal_formatted || se.innerHTML);
                const total = document.querySelector('.cart-total'); if (total && data) total.innerHTML = (data.grand_total_html || data.grand_total_formatted || total.innerHTML);
                const cartCount = document.querySelector('.cart-count'); if (cartCount && data) updateCartBadges(data.cart_count);
                const sumQty = document.querySelector('.summary-qty'); if (sumQty && data) sumQty.textContent = data.cart_count;
                notify('quantitySaved');
            }).catch(error => quantityError(q,error));
        }));
        cartEl.querySelectorAll('.qty-input').forEach(inp => {
            inp.addEventListener('focus', function(){ this.dataset.prev = this.value; });
            inp.addEventListener('change', function(){
                const row = this.closest('.cart-item'); if (!row) return; const pid = row.dataset.pid; let q = Math.max(0, parseInt(this.value)||0);
                const prev = Math.max(0, parseInt(this.dataset.prev||this.value)||0);
                updateQty(pid, q).then(data => {
                    if (!scope.active) return;
                    if (q === 0) { row.remove(); }
                    else { this.value = q; const se = row.querySelector('.item-subtotal'); if (se) se.innerHTML = (data.item_subtotal_html || data.item_subtotal_formatted || se.innerHTML); }
                    const total = document.querySelector('.cart-total'); if (total && data) total.innerHTML = (data.grand_total_html || data.grand_total_formatted || total.innerHTML);
                    const cartCount = document.querySelector('.cart-count'); if (cartCount && data) updateCartBadges(data.cart_count);
                    const sumQty = document.querySelector('.summary-qty'); if (sumQty && data) sumQty.textContent = data.cart_count;
                    if (data.empty) { const empty = document.getElementById('emptyCart'); if (empty) empty.style.display = 'block'; const grid = document.querySelector('.cart-grid'); if (grid) grid.style.display = 'none'; }
                    if (q > 0 && q !== prev) notify('quantitySaved');
                }).catch(error => { if(scope.active)this.value=prev;quantityError(q,error); });
            });
        });
        cartEl.querySelectorAll('.remove-item').forEach(btn => btn.addEventListener('click', function(e){
            e.preventDefault();
            const row = this.closest('.cart-item'); if (!row) return; const pid = row.dataset.pid;
            updateQty(pid, 0).then(data => {
                if (!scope.active) return;
                row.remove();
                const total = document.querySelector('.cart-total'); if (total && data) total.innerHTML = (data.grand_total_html || data.grand_total_formatted || total.innerHTML);
                const cartCount = document.querySelector('.cart-count'); if (cartCount && data) updateCartBadges(data.cart_count);
                const sumQty = document.querySelector('.summary-qty'); if (sumQty && data) sumQty.textContent = data.cart_count;
                if (data.empty) { const empty = document.getElementById('emptyCart'); if (empty) empty.style.display = 'block'; const grid = document.querySelector('.cart-grid'); if (grid) grid.style.display = 'none'; }

            }).catch(error => quantityError(0,error));
        }));
    }
    
    // Off-canvas categories drawer
    const menuBtn = document.querySelector('.menu-btn') || document.getElementById('favoritesCategoriesBtn');
    const drawer = document.getElementById('catDrawer');
    const bottomCategoriesBtn = document.getElementById('bottomCategoriesBtn');
    const openDrawer = () => {
        if (!drawer) return;
        drawer.classList.add('open');
        drawer.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (bottomCategoriesBtn) {
            document.querySelectorAll('.home-bottom-nav__item').forEach(item => {
                item.classList.remove('is-active');
                item.removeAttribute('aria-current');
            });
            bottomCategoriesBtn.classList.add('is-active');
            bottomCategoriesBtn.setAttribute('aria-current', 'page');
        }
    };
    const closeDrawer = () => {
        if (!drawer) return;
        drawer.classList.remove('open');
        drawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (bottomCategoriesBtn) {
            bottomCategoriesBtn.classList.remove('is-active');
            bottomCategoriesBtn.removeAttribute('aria-current');
        }
        if (typeof window.setBottomNavActive === 'function') window.setBottomNavActive();
    };
    if (menuBtn && drawer) {
        menuBtn.addEventListener('click', openDrawer);
        const overlay = drawer.querySelector('.drawer-overlay');
        const btnClose = drawer.querySelector('.drawer-close');
        if (overlay) overlay.addEventListener('click', closeDrawer);
        if (btnClose) btnClose.addEventListener('click', closeDrawer);
        drawer.querySelectorAll('.drawer-categories a:not(.has-children)').forEach(a => a.addEventListener('click', closeDrawer));
        scope.listenDocument('keydown', (e) => {
            if (e.key === 'Escape') closeDrawer();
        });
    }
    
    // Search functionality
    // Header search -> open overlay
    const headerSearchLink = document.querySelector('.header-icons a[aria-label="بحث"], .header-icons a.header-icon[aria-label="بحث"], .header-icons a[href^="search.php"]');
    const searchIcon = document.querySelector('.header-icons .fa-search') || document.querySelector('.fa-search');
    const overlay = document.getElementById('searchOverlay');
    const closeSearch = document.getElementById('searchClose');
    const searchInput = document.getElementById('searchInput');
    const voiceBtn = document.getElementById('searchVoiceBtn');
    const suggest = document.getElementById('searchSuggest');
    const resultsBox = document.getElementById('searchResults');
    const resultsCountEl = document.getElementById('searchResultsCount');
    const resultsBody = document.getElementById('searchResultsBody');
    const filterToggle = document.getElementById('searchFilterToggle');
    const filtersWrap = document.getElementById('searchFilters');
    const filterCat = document.getElementById('searchFilterCategory');
    const filterMin = document.getElementById('searchFilterMin');
    const filterMax = document.getElementById('searchFilterMax');
    const filterApply = document.getElementById('searchFilterApply');
    const modalForm = overlay ? overlay.querySelector('form.search-page-form') : null;
    const searchHint = document.getElementById('searchHint');
    const searchPopular = document.getElementById('searchPopular');
    const searchChips = overlay ? overlay.querySelectorAll('.search-chip') : [];

    const showSearchHint = (show) => { if (searchHint) searchHint.style.display = show ? 'block' : 'none'; };
    const showSearchPopular = (show) => { if (searchPopular) searchPopular.style.display = show ? 'block' : 'none'; };
    const onSearchTyping = (v) => {
        const hasValue = v && v.trim().length > 0;
        showSearchHint(!hasValue);
        showSearchPopular(false);
        if (resultsBox) resultsBox.hidden = !hasValue;
    };
    const resetSearchPage = () => {
        if (suggest) suggest.style.display = 'none';
        if (resultsBox) resultsBox.hidden = true;
        if (searchInput) searchInput.value = '';
        if (resultsBody) resultsBody.innerHTML = '';
        if (resultsCountEl) resultsCountEl.textContent = '';
        if (filtersWrap) filtersWrap.hidden = true;
        showSearchHint(true);
        showSearchPopular(true);
    };
    // Inline header search elements
    const headerIcons = document.querySelector('.header-icons');
    let headerSearchEl = null;
    const openSearch = (e) => {
        if (e) e.preventDefault();
        const target = new URL('/search', window.location.origin);
        target.searchParams.set('return', window.location.pathname + window.location.search);
        if (window.openStoreSearch) window.openStoreSearch(target);
        else scope.navigate(target);
    };
    const hideSearch = () => {
        if (!overlay) return;
        overlay.classList.remove('show');
        overlay.setAttribute('aria-hidden','true');
        document.body.style.overflow = '';
        resetSearchPage();
    };
    const makeHeaderSearch = () => {
        if (headerSearchEl) return headerSearchEl;
        const wrap = document.createElement('div'); wrap.className = 'header-search-wrap';
        wrap.innerHTML = '<input class="header-search-input" type="text" id="hdrSearch" placeholder="ابحث عن منتج"><button class="header-search-cancel" title="إلغاء" aria-label="إلغاء">×</button>';
        headerSearchEl = wrap; return wrap;
    };
    const openInlineSearch = (e) => {
        if (e) e.preventDefault();
        if (!headerIcons) return openSearch(e);
        const el = makeHeaderSearch();
        if (!el.isConnected) headerIcons.insertBefore(el, headerIcons.firstChild);
        el.style.display = 'flex';
        const inp = el.querySelector('#hdrSearch'); if (inp) inp.focus();
        // ensure inline results (if existed من قبل) محذوفة لإيقاف العرض المضمّن
        const old = document.getElementById('inlineResults'); if (old && old.parentNode) old.parentNode.removeChild(old);
    };
    const closeInlineSearch = () => {
        if (!headerSearchEl) return;
        const inp = headerSearchEl.querySelector('#hdrSearch'); if (inp) inp.value='';
        headerSearchEl.style.display = 'none';
        const grid = document.getElementById('inlineGrid'); if (grid) grid.innerHTML='';
    };
    const searchTrigger = headerSearchLink || (searchIcon ? searchIcon.parentElement : null);
    if (searchTrigger) searchTrigger.addEventListener('click', function(e){
        openSearch(e);
    });
    if (closeSearch) closeSearch.addEventListener('click', hideSearch);
    if (overlay) overlay.addEventListener('click', (e)=>{ if (e.target === overlay) hideSearch(); });
    scope.listenDocument('keydown', (e)=>{ if (e.key==='Escape') hideSearch(); });

    if (voiceBtn) {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
            voiceBtn.style.display = 'none';
        } else {
            let rec = null;
            let listening = false;
            const stopRec = () => {
                if (rec) {
                    try { rec.stop(); } catch (e) {}
                }
            };
            voiceBtn.addEventListener('click', function(){
                if (!overlay || !overlay.classList.contains('show')) openSearch();
                if (!rec) {
                    rec = new SR();
                    rec.lang = document.documentElement.lang === 'en' ? 'en-GB' : 'ar-SA';
                    rec.interimResults = false;
                    rec.maxAlternatives = 1;
                    rec.onstart = function(){ listening = true; voiceBtn.classList.add('listening'); };
                    rec.onend = function(){ listening = false; voiceBtn.classList.remove('listening'); };
                    rec.onerror = function(){ listening = false; voiceBtn.classList.remove('listening'); };
                    rec.onresult = function(ev){
                        try {
                            const text = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) ? ev.results[0][0].transcript : '';
                            if (searchInput) searchInput.value = (text || '').trim();
                            if (searchInput && searchInput.value) {
                                const form = searchInput.form;
                                if (form) {
                                    if (typeof form.requestSubmit === 'function') form.requestSubmit();
                                    else {
                                        const btn = form.querySelector('button[type="submit"], .search-go');
                                        if (btn) btn.click();
                                    }
                                }
                            }
                        } catch (e) {}
                    };
                }
                if (listening) stopRec();
                else {
                    try { rec.start(); } catch (e) {}
                }
            });
        }
    }

    // Typeahead suggestions (simple client->server)
    let stTimer = null;
    const escapeHtml = (s) => {
        return String(s || '').replace(/[&<>'"]/g, (c) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[c]));
    };
    let srchState = { q:'', page:1, pageSize:20, loading:false, hasMore:false, reqId:0 };
    const getFilters = () => {
        return {
            cat: filterCat ? String(filterCat.value || '').trim() : '',
            min: filterMin ? String(filterMin.value || '').trim() : '',
            max: filterMax ? String(filterMax.value || '').trim() : ''
        };
    };
    const clearResults = () => {
        if (resultsBody) resultsBody.innerHTML = '';
        if (resultsCountEl) resultsCountEl.textContent = '';
        if (resultsBox) resultsBox.hidden = true;
        if (filtersWrap) filtersWrap.hidden = true;
        if (suggest) suggest.style.display='none';
        showSearchHint(true);
        showSearchPopular(true);
        srchState.page = 1;
        srchState.hasMore = false;
    };
    const ensureGrid = () => {
        if (!resultsBody) return null;
        let grid = resultsBody.querySelector('.search-results-list');
        if (!grid) {
            grid = document.createElement('div');
            grid.className = 'search-results-list';
            resultsBody.appendChild(grid);
        }
        return grid;
    };
    const renderResults = (items, append) => {
        if (!resultsBody) return;
        if (!append) resultsBody.innerHTML = '';
        if (!Array.isArray(items) || items.length === 0) {
            if (!append) resultsBody.innerHTML = '<div style="padding:10px;color:#6c757d;font-weight:800;">لا توجد نتائج</div>';
            return;
        }
        const grid = ensureGrid();
        if (!grid) return;
        items.forEach(it => {
            if (it && it.html) {
                const wrapper = document.createElement('div');
                wrapper.innerHTML = it.html.trim();
                let card = wrapper.firstElementChild;
                while (card && card.nodeType !== 1) { card = card.nextSibling; }
                if (card) grid.appendChild(card);
            } else {
                // Fallback for legacy responses
                const a = document.createElement('a');
                a.className = 'search-result-card';
                a.href = it.url || '#';
                const ph = String(it && it.price_html ? it.price_html : '').trim();
                const m = ph.match(/[0-9][0-9.,٬]*/);
                const amount = m ? m[0].replace(/[,٬]/g, '') : '';
                a.innerHTML = `
                    <div class="src-image">
                        <img src="${escapeHtml(it.image)}" alt="${escapeHtml(it.name)}" onerror="this.src='images/product-placeholder.svg'">
                    </div>
                    <div class="src-info">
                        <div class="src-title">${escapeHtml(it.name)}</div>
                        ${amount ? `<div class="src-price"><img class="currency-icon" src="images/Saudi_Riyal_Symbol.svg" alt="SAR" loading="lazy"> <span class="src-price-num">${escapeHtml(amount)}</span></div>` : ''}
                    </div>
                `;
                grid.appendChild(a);
            }
        });
        if (grid && typeof window.paintWishlistButton === 'function') {
            grid.querySelectorAll('.product-wishlist').forEach(btn => window.paintWishlistButton(btn));
        }
    };
    const fetchSuggest = (q, page, append) => {
        if (!q || q.trim().length < 2) { if (suggest) suggest.innerHTML=''; clearResults(); return; }
        if (srchState.loading) return;
        srchState.loading = true;
        const reqId = ++srchState.reqId;
        const f = getFilters();
        const p = new URLSearchParams();
        p.set('q', q.trim());
        p.set('page', String(page || 1));
        p.set('page_size', String(srchState.pageSize));
        if (f.cat) p.set('cat', f.cat);
        if (f.min) p.set('min', f.min);
        if (f.max) p.set('max', f.max);
        window.storeProgress.request('search_suggest.php?' + p.toString(),{},response=>response.json(),{block:false})
            .then(data => {
                if (!scope.active || reqId !== srchState.reqId) return;
                const items = Array.isArray(data) ? data : (data.items || []);
                const total = Array.isArray(data) ? items.length : (parseInt(data.total || 0, 10) || 0);
                srchState.hasMore = Array.isArray(data) ? false : !!data.has_more;
                showSearchHint(false);
                showSearchPopular(false);
                if (resultsBox) resultsBox.hidden = false;
                if (resultsCountEl && (q.trim().length >= 2)) resultsCountEl.textContent = total ? ('نتائج البحث (' + total + ')') : 'نتائج البحث (0)';
                renderResults(items, !!append);
                if (suggest) suggest.style.display='none';
            }).catch(()=>{
                if (!scope.active || reqId !== srchState.reqId) return;
                clearResults();
            }).finally(()=>{
                if (!scope.active || reqId !== srchState.reqId) return;
                srchState.loading = false;
            });
    };
    const startSearch = () => {
        const v = searchInput ? String(searchInput.value || '') : '';
        srchState.q = v;
        srchState.page = 1;
        srchState.hasMore = false;
        if (!v || v.trim().length < 2) { clearResults(); return; }
        showSearchHint(false);
        showSearchPopular(false);
        if (resultsBox) resultsBox.hidden = false;
        fetchSuggest(v, 1, false);
    };
    if (filterToggle && filtersWrap) {
        filterToggle.addEventListener('click', function(){
            if (resultsBox && resultsBox.hidden) resultsBox.hidden = false;
            filtersWrap.hidden = !filtersWrap.hidden;
        });
    }
    if (filterApply) {
        filterApply.addEventListener('click', function(){
            startSearch();
        });
    }
    if (resultsBody) {
        resultsBody.addEventListener('scroll', function(){
            if (!srchState.hasMore || srchState.loading) return;
            if (resultsBody.scrollTop + resultsBody.clientHeight >= resultsBody.scrollHeight - 120) {
                srchState.page += 1;
                fetchSuggest(srchState.q, srchState.page, true);
            }
        }, { passive: true });
    }
    if (modalForm) {
        modalForm.addEventListener('submit', function(e){
            e.preventDefault();
            startSearch();
        });
    }
    searchChips.forEach(chip => {
        chip.addEventListener('click', function(){
            const term = this.getAttribute('data-term');
            if (term && searchInput) {
                searchInput.value = term;
                onSearchTyping(term);
                startSearch();
                if (searchInput) searchInput.focus();
            }
        });
    });

    if (searchInput) searchInput.addEventListener('input', function(){
        clearTimeout(stTimer);
        const v = this.value;
        srchState.q = v;
        srchState.page = 1;
        srchState.hasMore = false;
        onSearchTyping(v);
        if (!v || v.trim().length < 2) {
            clearResults();
            return;
        }
        if (resultsBox) resultsBox.hidden = false;
        stTimer = setTimeout(()=> fetchSuggest(v, 1, false), 220);
    });

    // Inline header search typing -> render cards in page
    scope.listenDocument('input', function(ev){
        const el = ev.target;
        if (!(el && el.id === 'hdrSearch')) return;
        clearTimeout(stTimer);
        // لم نعد نعرض نتائج مضمّنة؛ فقط نسمح بالإرسال إلى صفحة البحث عند الضغط على Enter أو الأيقونة
    });
    scope.listenDocument('click', function(ev){
        if (!headerSearchEl || headerSearchEl.style.display!=='flex') return;
        const isInside = headerSearchEl.contains(ev.target) || (ev.target && ev.target.classList && ev.target.classList.contains('fa-search'));
        if (!isInside) closeInlineSearch();
        if (ev.target && ev.target.classList && ev.target.classList.contains('header-search-cancel')) { closeInlineSearch(); }
    });

    // Reviews horizontal carousel (product page)
    const carousel = document.querySelector('.reviews-carousel');
    if (carousel) {
        const track = carousel.querySelector('.reviews-track');
        const dotsWrap = carousel.querySelector('.reviews-dots');
        if (track && dotsWrap) {
            const slides = Array.from(track.children);
            let current = 0;
            const clamp = (n) => Math.max(0, Math.min(slides.length - 1, n));
            const setActiveDot = (i) => {
                dotsWrap.querySelectorAll('.dot').forEach((d,idx)=>{
                    if (idx === i) d.classList.add('active'); else d.classList.remove('active');
                });
            };
            const goTo = (i, behavior='smooth') => {
                current = clamp(i);
                const el = slides[current];
                if (el) track.scrollTo({ left: el.offsetLeft, behavior });
                setActiveDot(current);
            };
            // Build dots
            dotsWrap.innerHTML = '';
            slides.forEach((_,i)=>{
                const dot = document.createElement('span');
                dot.className = 'dot' + (i===0?' active':'');
                dot.addEventListener('click', ()=> goTo(i));
                dotsWrap.appendChild(dot);
            });
            // Sync on scroll (for swipe)
            let rafId = null;
            const onScroll = () => {
                if (rafId) return;
                rafId = requestAnimationFrame(() => {
                    rafId = null;
                    let minDist = Infinity; let idx = current;
                    const sl = track.scrollLeft;
                    slides.forEach((el,i)=>{
                        const dist = Math.abs(el.offsetLeft - sl);
                        if (dist < minDist) { minDist = dist; idx = i; }
                    });
                    if (idx !== current) { current = idx; setActiveDot(current); }
                });
            };
            track.addEventListener('scroll', onScroll, { passive: true });

            // Auto-advance
            let timer = null; const delay = 4000;
            const start = () => { if (timer) return; timer = setInterval(()=> goTo(current+1 >= slides.length ? 0 : current+1), delay); };
            const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
            start();
            carousel.addEventListener('mouseenter', stop);
            carousel.addEventListener('mouseleave', start);
            carousel.addEventListener('touchstart', stop, { passive: true });
            carousel.addEventListener('touchend', start, { passive: true });
        }
    }
    // Reviews modal (product page)
    const openReviewBtn = document.getElementById('openReview');
    const reviewModal = document.getElementById('reviewModal');
    const closeReviewBtn = document.getElementById('closeReview');
    const starsWrap = document.getElementById('reviewStars');
    const textArea = document.getElementById('reviewText');
    const charCount = document.getElementById('charCount');
    const sendReview = document.getElementById('sendReview');
    let selectedRating = 5;

    const openReview = () => { if (reviewModal) { reviewModal.hidden = false; reviewModal.setAttribute('aria-hidden','false'); reviewModal.classList.add('show'); } };
    const closeReview = () => { if (reviewModal) { reviewModal.classList.remove('show'); reviewModal.hidden = true; reviewModal.setAttribute('aria-hidden','true'); } };

    if (openReviewBtn && reviewModal) openReviewBtn.addEventListener('click', function(){
        if (this.dataset.login === '0') {
            scope.navigate('login.php?redirect=' + encodeURIComponent(window.location.href));
            return;
        }
        openReview();
    });
    if (closeReviewBtn && reviewModal) closeReviewBtn.addEventListener('click', closeReview);
    if (reviewModal) reviewModal.addEventListener('click', (e) => { if (e.target === reviewModal) closeReview(); });

    if (starsWrap) {
        const starEls = starsWrap.querySelectorAll('.star');
        const fillUntil = (n) => {
            starEls.forEach((s,i)=>{
                if (i < n) { s.classList.add('fas','filled'); s.classList.remove('far'); }
                else { s.classList.add('far'); s.classList.remove('fas','filled'); }
            });
        };
        fillUntil(selectedRating);
        starEls.forEach(star => star.addEventListener('click', function(){
            const v = parseInt(this.dataset.v)||1; selectedRating = v; fillUntil(v);
        }));
    }

    if (textArea && charCount) {
        const updateCount = () => { charCount.textContent = (textArea.value||'').length; };
        textArea.addEventListener('input', updateCount);
        updateCount();
    }

    if (sendReview) {
        sendReview.addEventListener('click', function(){
            var btn = this;
            var comment = textArea ? textArea.value.trim() : '';
            var anon = document.getElementById('anonChk');
            if (!comment) {
                window.storeNotice.show('reviewRequired','error');
                return;
            }
            btn.disabled = true;
            var formData = new FormData();
            formData.append('action', 'submit_review');
            formData.append('rating', selectedRating);
            formData.append('comment', comment);
            if (anon && anon.checked) formData.append('anonymous', '1');
            window.storeProgress.request('/api/reviews', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({...Object.fromEntries(formData),product_id:document.getElementById('pdpAddBtn')?.dataset.productId}) },
                async r => {const d=await r.json();if(!r.ok)throw new Error(d.error||'تعذر إكمال العملية');return d})
                .then(data => {
                    if (!scope.active) return;
                    if (!data.success) window.storeNotice.show('reviewFailed','error');
                    if (data.success) {
                        closeReview();
                        if (textArea) textArea.value = '';
                        if (charCount) charCount.textContent = '0';
                        window.storeNotice.show('reviewSaved');
                    }
                    btn.disabled = false;
                })
                .catch(error => {
                    if (!scope.active) return;
                    window.storeNotice.error('reviewFailed',error);
                    btn.disabled = false;
                });
        });
    }

    // Preserve the rating delivered by the server across visits and history restores.

    // Hide old price/discount row if invalid or not present
    document.querySelectorAll('.product-card').forEach(card => {
        const currentEl = card.querySelector('.current-price');
        const oldEl = card.querySelector('.price-sub .old-price');
        const row = card.querySelector('.price-sub');
        if (!currentEl || !row || !oldEl) return;

        const parseNum = (txt) => {
            const n = (txt || '').toString().replace(/[^0-9.]/g, '');
            return n ? parseFloat(n) : NaN;
        };
        const current = parseNum(currentEl.textContent);
        const old = parseNum(oldEl.textContent);
        if (isNaN(old) || isNaN(current) || old <= current) {
            row.remove();
        }
    });

    // Normalize currency: amount first then Saudi Riyal SVG icon (current price)
    document.querySelectorAll('.current-price').forEach(el => {
        if (el.querySelector('.currency-icon')) return; // already processed
        const txt = (el.textContent || '').trim();
        if (!txt) return;
        const amountMatch = txt.match(/[0-9][0-9.,٬]*/);
        if (!amountMatch) return;
        const amount = amountMatch[0].replace(/[,٬]/g, '');
        el.innerHTML = amount + ' ' + '<img class="currency-icon" src="images/Saudi_Riyal_Symbol.svg" alt="SAR" loading="lazy">';
    });

    // Normalize currency for old price as well
    document.querySelectorAll('.price-sub .old-price').forEach(el => {
        if (el.querySelector('.currency-icon')) return;
        const txt = (el.textContent || '').trim();
        if (!txt) return;
        const amountMatch = txt.match(/[0-9][0-9.,٬]*/);
        if (!amountMatch) return;
        const amount = amountMatch[0].replace(/[,٬]/g, '');
        el.innerHTML = amount + ' ' + '<img class="currency-icon" src="images/Saudi_Riyal_Symbol.svg" alt="SAR" loading="lazy">';
    });
});

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const id = this.getAttribute('href').slice(1);
        const target = id ? document.getElementById(id) : null;
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Highlight active bottom-nav item based on current page
window.setBottomNavActive = function() {
    const page = window.location.pathname.split('/').pop() || 'index.php';
    const navs = document.querySelectorAll('.home-bottom-nav');
    if (!navs.length) return;
    const map = {
        'index.php': 0,
        'category.php': 1,
        'favorites.php': 2,
        'cart.php': 3,
        'account.php': 4,
        'orders.php': 4,
        'search.php': -1,
        'product.php': -1
    };
    let activeIndex = map[page] ?? -1;
    if (activeIndex === -1 && (page === '' || page === '/')) activeIndex = 0;
    navs.forEach(nav => {
        const items = nav.querySelectorAll('.home-bottom-nav__item');
        items.forEach(item => {
            item.classList.remove('is-active');
            item.removeAttribute('aria-current');
        });
        if (activeIndex >= 0 && items[activeIndex]) {
            items[activeIndex].classList.add('is-active');
            items[activeIndex].setAttribute('aria-current', 'page');
        }
    });
};
window.setBottomNavActive();

});
