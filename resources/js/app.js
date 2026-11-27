/**
 * SAFIR — homepage interactions (dummy, front-end only).
 *
 * Shared pieces wired together here:
 *  - toast()                         toast notifications (optionally with an action button)
 *  - overlays                        search / cart / account / quick view dialogs
 *  - cart                            cart state (+ localStorage), header badge, cart drawer
 *  - scrollToCollectionAndFilter()   one helper for every "go to Koleksi Pilihan + pick a tab" link
 *  - nav                             active pill, click routing and scroll-spy
 */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Money helpers ---------------- */
const parseRupiah = (text) => Number(String(text).replace(/[^\d]/g, '')) || 0;
const formatRupiah = (n) => `Rp ${Math.round(n).toLocaleString('id-ID')}`;

/* ---------------- Toast ---------------- */
const TOAST_MS = 2500;

function toast(message, action) {
    const region = $('[data-toast-region]');
    if (!region || !message) return;

    // Avoid stacking duplicates of the same message.
    $$('[data-toast-item]', region).forEach((el) => el.dataset.message === message && el.remove());

    const el = document.createElement('div');
    el.dataset.toastItem = '';
    el.dataset.message = message;
    el.setAttribute('role', 'status');
    el.className =
        'pointer-events-auto flex max-w-md items-center gap-4 rounded-2xl border border-white/15 bg-neutral-900/85 px-5 py-3 text-center text-sm text-white shadow-2xl shadow-black/25 backdrop-blur-md ' +
        '-translate-y-3 opacity-0 transition duration-300 ease-out';

    const text = document.createElement('span');
    text.textContent = message;
    el.appendChild(text);

    if (action) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shrink-0 rounded-full bg-white px-3 py-1 text-xs font-medium text-neutral-900 transition hover:bg-neutral-200';
        btn.textContent = action.label;
        btn.addEventListener('click', () => {
            el.remove();
            action.onClick();
        });
        el.appendChild(btn);
    }

    region.appendChild(el);
    while (region.children.length > 3) region.firstElementChild.remove(); // max 3 on screen

    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('-translate-y-3', 'opacity-0')));
    setTimeout(
        () => {
            el.classList.add('-translate-y-3', 'opacity-0');
            setTimeout(() => el.remove(), 350);
        },
        action ? TOAST_MS + 1500 : TOAST_MS,
    );
}

/* ---------------- Smooth scroll ---------------- */
function scrollToTarget(selector) {
    const target = $(selector);
    if (!target) return false;
    target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    return true;
}

const scrollToTop = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });

/* ---------------- Koleksi Pilihan filter (state + helper) ---------------- */
const FILTER_ALIASES = {
    semua: 'semua',
    baju: 'baju',
    outer: 'outer',
    'jaket travel': 'jaket-travel',
    'jaket-travel': 'jaket-travel',
    celana: 'celana',
    aksesoris: 'aksesoris',
};
const normalizeFilter = (category = 'semua') => FILTER_ALIASES[String(category).trim().toLowerCase()] ?? 'semua';

let applyCollectionFilter = () => {};

/**
 * Smooth-scroll to "Koleksi Pilihan" and activate a filter tab.
 * Accepts a key or label: 'semua' | 'baju' | 'outer' | 'jaket-travel' / 'Jaket Travel' | 'celana' | 'aksesoris'.
 * Returns false when the section isn't on this page (so links can fall back to their href).
 */
function scrollToCollectionAndFilter(category = 'semua') {
    if (!$('#koleksi-pilihan')) return false;
    applyCollectionFilter(normalizeFilter(category));
    nav.lockSpy();
    return scrollToTarget('#koleksi-pilihan');
}
window.scrollToCollectionAndFilter = scrollToCollectionAndFilter;

function initCategoryFilter() {
    const tabsWrap = $('[data-filter-tabs]');
    const grid = $('[data-filter-grid]');
    if (!tabsWrap || !grid) return;

    const tabs = $$('[data-filter]', tabsWrap);
    const items = $$('[data-filter-item]', grid);
    const empty = $('[data-filter-empty]');
    const activeClass = tabsWrap.dataset.activeClass.split(' ');
    const idleClass = tabsWrap.dataset.idleClass.split(' ');
    let current = 'semua';

    applyCollectionFilter = (key) => {
        if (key === current) return;
        current = key;

        tabs.forEach((tab) => {
            const on = tab.dataset.filter === key;
            tab.classList.remove(...(on ? idleClass : activeClass));
            tab.classList.add(...(on ? activeClass : idleClass));
            tab.setAttribute('aria-pressed', String(on));
        });

        let shown = 0;
        items.forEach((item) => {
            const match = key === 'semua' || item.dataset.filterItem === key;
            item.hidden = !match;
            if (!match) return;
            // A filtered-in card counts as revealed (it may never have scrolled into view).
            item.classList.add('is-revealed');
            if (!prefersReducedMotion()) {
                item.animate(
                    [
                        { opacity: 0, transform: 'translate3d(0, 16px, 0)' },
                        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                    ],
                    { duration: 450, delay: shown * 60, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
                );
            }
            shown++;
        });
        if (empty) empty.hidden = shown > 0;
    };

    tabs.forEach((tab) => tab.addEventListener('click', () => applyCollectionFilter(tab.dataset.filter)));
}

/** Any element with [data-activate-filter] routes through the single helper. */
function initCollectionLinks() {
    $$('[data-activate-filter]').forEach((el) =>
        el.addEventListener('click', (e) => {
            if (scrollToCollectionAndFilter(el.dataset.activateFilter)) e.preventDefault();
        }),
    );
}

/** Plain [data-scroll-to] links (filter links are handled above). */
function initScrollLinks() {
    $$('[data-scroll-to]:not([data-activate-filter])').forEach((el) =>
        el.addEventListener('click', (e) => {
            // Only hijack the click when the target is on this page; otherwise follow the href.
            if (scrollToTarget(el.dataset.scrollTo)) e.preventDefault();
        }),
    );
}

/* ---------------- Mobile menu ---------------- */
function initMobileMenu() {
    const toggle = $('[data-menu-toggle]');
    const menu = $('[data-menu]');
    if (!toggle || !menu) return () => {};

    const setOpen = (open) => {
        menu.dataset.open = String(open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
        $('[data-icon-open]', toggle)?.classList.toggle('hidden', open);
        $('[data-icon-close]', toggle)?.classList.toggle('hidden', !open);
    };

    toggle.addEventListener('click', () => setOpen(menu.dataset.open !== 'true'));
    document.addEventListener('click', (e) => {
        if (menu.dataset.open === 'true' && !e.target.closest('[data-header]')) setOpen(false);
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && setOpen(false));

    return () => setOpen(false);
}

/* ---------------- Navbar: routing + scroll-spy ---------------- */
const NAV_ROUTES = {
    beranda: { top: true },
    koleksi: { target: '#produk-terbaru' },
    pria: { filter: 'baju' },
    wanita: { filter: 'outer' },
    'travel-gear': { filter: 'jaket-travel' },
    'tentang-kami': { target: '#tentang-kami' },
};

const nav = {
    setActive: () => {},
    // While a programmatic smooth scroll runs, scroll-spy must not overwrite the clicked item.
    spyLocked: false,
    lockSpy() {
        this.spyLocked = true;
        clearTimeout(this._unlock);
        // Released by the scroll listener once scrolling settles; fallback if nothing scrolls.
        this._unlock = setTimeout(() => (this.spyLocked = false), 400);
    },
};

function initNav(closeMenu) {
    const links = $$('[data-nav]');

    nav.setActive = (key) => {
        links.forEach((link) => {
            const { activeClass, idleClass } = link.dataset;
            if (!activeClass) return; // the wordmark has no pill styling
            const isActive = link.dataset.nav === key;
            link.classList.remove(...(isActive ? idleClass : activeClass).split(' '));
            link.classList.add(...(isActive ? activeClass : idleClass).split(' '));
            if (isActive) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
    };

    links.forEach((link) =>
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const key = link.dataset.nav;
            const route = NAV_ROUTES[key] ?? {};
            nav.setActive(key);
            closeMenu();
            nav.lockSpy();

            if (route.top) scrollToTop();
            else if (route.filter && scrollToCollectionAndFilter(route.filter)) nav.lockSpy();
            else if (route.target && scrollToTarget(route.target)) nav.lockSpy();
            else toast(`Section ${link.dataset.navLabel} segera hadir`);
        }),
    );

    // Release the spy lock once a smooth scroll has settled.
    let settle;
    window.addEventListener(
        'scroll',
        () => {
            if (!nav.spyLocked) return;
            clearTimeout(nav._unlock);
            clearTimeout(settle);
            settle = setTimeout(() => (nav.spyLocked = false), 180);
        },
        { passive: true },
    );

    // Scroll-spy: sections marked [data-spy="<nav key>"] switch the pill (Beranda / Koleksi / Tentang Kami).
    const spied = $$('[data-spy]');
    if (!spied.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
        (entries) => {
            if (nav.spyLocked) return;
            entries.forEach((entry) => entry.isIntersecting && nav.setActive(entry.target.dataset.spy));
        },
        // A thin band ~40% down the viewport decides which section is "current".
        { rootMargin: '-40% 0px -59% 0px', threshold: 0 },
    );
    spied.forEach((s) => io.observe(s));
}

/* ---------------- Overlays (search / cart / account / quick view) ---------------- */
function initOverlays(closeMenu) {
    let current = null;
    let returnFocus = null;

    const close = () => {
        if (!current) return;
        current.dataset.open = 'false';
        current = null;
        document.documentElement.classList.remove('overflow-hidden');
        returnFocus?.focus?.({ preventScroll: true });
    };

    const open = (name, trigger) => {
        const overlay = $(`[data-overlay="${name}"]`);
        if (!overlay) return;
        if (current && current !== overlay) close();
        closeMenu();
        current = overlay;
        returnFocus = trigger ?? document.activeElement;
        overlay.dataset.open = 'true';
        document.documentElement.classList.add('overflow-hidden');
        overlay.dispatchEvent(new CustomEvent('overlay:open'));
        setTimeout(() => $('[data-autofocus]', overlay)?.focus({ preventScroll: true }), 120);
    };

    $$('[data-open-overlay]').forEach((btn) =>
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            open(btn.dataset.openOverlay, btn);
        }),
    );
    $$('[data-close-overlay], [data-overlay-backdrop]').forEach((el) => el.addEventListener('click', close));

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (current) close();
        else closeMenu();
    });

    // Account: dummy login form.
    $$('[data-dummy-form]').forEach((f) =>
        f.addEventListener('submit', (e) => {
            e.preventDefault();
            toast(f.dataset.toast);
        }),
    );

    return { open, close };
}

/* ---------------- Cart (state + badge + drawer) ---------------- */
const CART_KEY = 'safir:cart';

const cart = {
    items: [],
    listeners: [],
    load() {
        try {
            const raw = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
            this.items = Array.isArray(raw) ? raw.filter((i) => i && i.id && i.qty > 0) : [];
        } catch {
            this.items = [];
        }
    },
    save() {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(this.items));
        } catch {
            /* storage unavailable (private mode) — cart still works for this visit */
        }
        this.listeners.forEach((fn) => fn(this));
    },
    onChange(fn) {
        this.listeners.push(fn);
    },
    get count() {
        return this.items.reduce((n, i) => n + i.qty, 0);
    },
    get subtotal() {
        return this.items.reduce((n, i) => n + i.price * i.qty, 0);
    },
    add({ name, size, price, image }) {
        const id = `${name}__${size}`;
        const existing = this.items.find((i) => i.id === id);
        if (existing) existing.qty += 1;
        else this.items.push({ id, name, size, price, image, qty: 1 });
        this.save();
    },
    setQty(id, qty) {
        const item = this.items.find((i) => i.id === id);
        if (!item) return;
        if (qty <= 0) this.items = this.items.filter((i) => i.id !== id);
        else item.qty = qty;
        this.save();
    },
    remove(id) {
        this.items = this.items.filter((i) => i.id !== id);
        this.save();
    },
    clear() {
        this.items = [];
        this.save();
    },
};

function initCart(overlays) {
    const badge = $('[data-cart-badge]');
    const bagButton = $('[data-cart-button]');
    const drawer = $('[data-overlay="cart"]');
    if (!drawer) return;

    const list = $('[data-cart-items]', drawer);
    const template = $('[data-cart-item-template]', drawer);
    const emptyEls = $$('[data-cart-empty]', drawer);
    const filled = $('[data-cart-filled]', drawer);
    const titleCount = $('[data-cart-title-count]', drawer);
    const subtotal = $('[data-cart-subtotal]', drawer);

    let lastCount = null;

    const renderBadge = () => {
        const count = cart.count;
        if (badge) {
            badge.hidden = count === 0;
            badge.textContent = count > 99 ? '99+' : String(count);
            if (lastCount !== null && count > lastCount && !prefersReducedMotion()) {
                badge.animate([{ transform: 'scale(0.6)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], {
                    duration: 420,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                });
            }
        }
        bagButton?.setAttribute('aria-label', count ? `Keranjang belanja, ${count} item` : 'Keranjang belanja');
        lastCount = count;
    };

    const renderDrawer = () => {
        const empty = cart.items.length === 0;
        emptyEls.forEach((el) => (el.hidden = !empty));
        filled.hidden = empty;
        titleCount.textContent = `(${cart.count})`;
        subtotal.textContent = formatRupiah(cart.subtotal);

        list.replaceChildren(
            ...cart.items.map((item) => {
                const li = template.content.firstElementChild.cloneNode(true);
                const img = $('[data-ci-image]', li);
                img.src = item.image;
                img.alt = item.name;
                $('[data-ci-name]', li).textContent = item.name;
                $('[data-ci-size]', li).textContent = `Ukuran: ${item.size}`;
                $('[data-ci-qty]', li).textContent = item.qty;
                $('[data-ci-price]', li).textContent = formatRupiah(item.price * item.qty);
                $('[data-ci-dec]', li).setAttribute('aria-label', `Kurangi jumlah ${item.name}`);
                $('[data-ci-inc]', li).setAttribute('aria-label', `Tambah jumlah ${item.name}`);
                $('[data-ci-remove]', li).setAttribute('aria-label', `Hapus ${item.name} dari keranjang`);
                $('[data-ci-dec]', li).addEventListener('click', () => cart.setQty(item.id, item.qty - 1));
                $('[data-ci-inc]', li).addEventListener('click', () => cart.setQty(item.id, item.qty + 1));
                $('[data-ci-remove]', li).addEventListener('click', () => cart.remove(item.id));
                return li;
            }),
        );
    };

    const render = () => {
        renderBadge();
        renderDrawer();
    };

    cart.onChange(render);
    cart.load();
    render();

    // Once the drawer is open, the "Ditambahkan · Lihat" toast has done its job — dismiss it.
    drawer.addEventListener('overlay:open', () =>
        $$('[data-toast-item]').forEach((el) => $('button', el) && el.remove()),
    );

    $('[data-cart-checkout]', drawer)?.addEventListener('click', () => {
        cart.clear();
        overlays.close();
        toast('Pesanan preview berhasil dibuat! Terima kasih telah berbelanja di SAFIR.');
    });
}

/* ---------------- Wishlist ---------------- */
function initWishlist() {
    $$('[data-wishlist]').forEach((btn) =>
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // don't open the quick view
            const name = btn.closest('[data-product]')?.dataset.name ?? 'Produk';
            const active = btn.getAttribute('aria-pressed') !== 'true';
            btn.setAttribute('aria-pressed', String(active));
            btn.setAttribute('aria-label', active ? `Hapus ${name} dari wishlist` : `Tambahkan ${name} ke wishlist`);
            if (!prefersReducedMotion()) {
                btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], {
                    duration: 320,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                });
            }
            toast(active ? `${name} ditambahkan ke Wishlist` : `${name} dihapus dari Wishlist`);
        }),
    );
}

/* ---------------- Product quick view ---------------- */
function initQuickView(overlays) {
    const modal = $('[data-overlay="quickview"]');
    if (!modal) return () => {};

    const sizeBase =
        'min-w-12 rounded-full border px-4 py-2 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900';
    const sizeIdle = 'border-neutral-200 text-neutral-700 hover:border-neutral-900';
    const sizeActive = 'border-neutral-900 bg-neutral-900 text-white';
    let currentProduct = null;

    const selectSize = (btn) => {
        $$('[data-size]', modal).forEach((b) => {
            const on = b === btn;
            b.setAttribute('aria-checked', String(on));
            b.className = `${sizeBase} ${on ? sizeActive : sizeIdle}`;
        });
    };

    const fill = (product) => {
        currentProduct = product;
        const d = product.dataset;
        const img = $('[data-qv-image]', modal);
        img.src = d.image;
        img.alt = d.name;
        const badge = $('[data-qv-badge]', modal);
        badge.textContent = d.badge;
        badge.className = `absolute top-4 left-4 rounded-full px-3 py-1 text-[10px] font-semibold tracking-wider uppercase shadow-sm ${d.badgeClass}`;
        $('[data-qv-category]', modal).textContent = d.category;
        $('[data-qv-name]', modal).textContent = d.name;
        $('[data-qv-price]', modal).textContent = d.price;
        $('[data-qv-compare]', modal).textContent = d.compare;
        $('[data-qv-description]', modal).textContent = d.description;

        const sizes = d.sizes.split(',');
        const wrap = $('[data-qv-sizes]', modal);
        wrap.replaceChildren(
            ...sizes.map((size) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.dataset.size = size;
                b.setAttribute('role', 'radio');
                b.textContent = size;
                b.addEventListener('click', () => selectSize(b));
                return b;
            }),
        );
        // A single size (bags) is pre-selected; otherwise default to M.
        selectSize($(`[data-size="${sizes.length === 1 ? sizes[0] : 'M'}"]`, wrap) ?? wrap.firstElementChild);
    };

    /** Open the quick view for a [data-product] element (used by cards and live search). */
    const openQuickView = (product, trigger) => {
        fill(product);
        overlays.open('quickview', trigger ?? $('h3 button', product));
    };

    $$('[data-product]').forEach((product) =>
        $$('[data-quickview]', product).forEach((trigger) =>
            trigger.addEventListener('click', () => openQuickView(product)),
        ),
    );

    $('[data-qv-add]', modal)?.addEventListener('click', () => {
        if (!currentProduct) return;
        const d = currentProduct.dataset;
        const size = $('[data-size][aria-checked="true"]', modal)?.dataset.size ?? d.sizes.split(',')[0];
        cart.add({ name: d.name, size, price: parseRupiah(d.price), image: d.image });
        overlays.close();
        toast('Ditambahkan ke keranjang', { label: 'Lihat', onClick: () => overlays.open('cart', $('[data-cart-button]')) });
    });

    return openQuickView;
}

/* ---------------- Live search ---------------- */
function initSearch(overlays, openQuickView) {
    const modal = $('[data-overlay="search"]');
    const form = $('[data-search-form]');
    if (!modal || !form) return;

    const input = form.q;
    const results = $('[data-search-results]', modal);
    const list = $('[data-search-list]', modal);
    const empty = $('[data-search-empty]', modal);
    const popular = $('[data-search-popular]', modal);
    const template = $('[data-search-item-template]', modal);
    const MAX_RESULTS = 5;

    // Index every product card once (Produk Terbaru + Koleksi Pilihan), de-duplicated by name.
    const index = [];
    const seen = new Set();
    $$('[data-product]').forEach((el) => {
        const d = el.dataset;
        if (!d.name || seen.has(d.name)) return;
        seen.add(d.name);
        index.push({ el, name: d.name, category: d.category, price: d.price, image: d.image, haystack: `${d.name} ${d.category}`.toLowerCase() });
    });

    let matches = [];

    const choose = (product) => {
        overlays.close();
        openQuickView(product.el);
    };

    const render = () => {
        const q = input.value.trim().toLowerCase();
        if (!q) {
            results.hidden = true;
            popular.hidden = false;
            matches = [];
            return;
        }
        const terms = q.split(/\s+/);
        matches = index.filter((p) => terms.every((t) => p.haystack.includes(t))).slice(0, MAX_RESULTS);

        results.hidden = false;
        popular.hidden = true;
        empty.hidden = matches.length > 0;
        list.hidden = matches.length === 0;
        list.replaceChildren(
            ...matches.map((p) => {
                const li = template.content.firstElementChild.cloneNode(true);
                const img = $('[data-sr-image]', li);
                img.src = p.image;
                img.alt = '';
                $('[data-sr-name]', li).textContent = p.name;
                $('[data-sr-category]', li).textContent = p.category;
                $('[data-sr-price]', li).textContent = p.price;
                $('[data-sr-button]', li).addEventListener('click', () => choose(p));
                return li;
            }),
        );
    };

    input.addEventListener('input', render);
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        render();
        if (matches[0]) choose(matches[0]);
        else if (input.value.trim()) toast('Produk tidak ditemukan');
    });

    $$('[data-search-term]', modal).forEach((btn) =>
        btn.addEventListener('click', () => {
            input.value = btn.dataset.searchTerm;
            render();
            input.focus();
        }),
    );

    // Start fresh every time the modal opens.
    modal.addEventListener('overlay:open', () => {
        input.value = '';
        render();
    });
}

/* ---------------- Category carousel dots ---------------- */
function initCategoryDots() {
    const track = $('[data-category-track]');
    const dots = $$('[data-category-dots] [data-dot]');
    if (!track || !dots.length) return;

    const on = ['w-6', 'bg-neutral-900'];
    const off = ['w-1.5', 'bg-neutral-300', 'hover:bg-neutral-400'];

    const setActive = (index) => {
        dots.forEach((dot, i) => {
            const active = i === index;
            dot.classList.remove(...(active ? off : on));
            dot.classList.add(...(active ? on : off));
            dot.setAttribute('aria-selected', String(active));
        });
    };

    const maxScroll = () => track.scrollWidth - track.clientWidth;
    let programmatic = false;
    let settleTimer;

    dots.forEach((dot, i) =>
        dot.addEventListener('click', () => {
            setActive(i);
            // Only the mobile/tablet scroller actually moves; on desktop the grid is static.
            if (maxScroll() > 4) {
                programmatic = true;
                track.scrollTo({
                    left: (maxScroll() * i) / (dots.length - 1),
                    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                });
            }
        }),
    );

    // Keep the dots in sync when the user swipes the scroller.
    track.addEventListener(
        'scroll',
        () => {
            clearTimeout(settleTimer);
            settleTimer = setTimeout(() => (programmatic = false), 150);
            if (programmatic || maxScroll() <= 4) return;
            setActive(Math.round((track.scrollLeft / maxScroll()) * (dots.length - 1)));
        },
        { passive: true },
    );
}

/* ---------------- Testimonial slider (+ auto-play) ---------------- */
const TESTIMONIAL_INTERVAL = 5000;

function initTestimonials() {
    const root = $('[data-testimonials]');
    const dataEl = $('[data-testimonial-data]', root ?? document);
    if (!root || !dataEl) return;

    const slides = JSON.parse(dataEl.textContent);
    const img = $('[data-testimonial-image]', root);
    const quote = $('[data-testimonial-quote]', root);
    const name = $('[data-testimonial-name]', root);
    const role = $('[data-testimonial-role]', root);
    const fades = $$('[data-testimonial-fade]', root);
    let index = 0;
    let busy = false;

    // Warm the cache so the swap doesn't flash an empty frame.
    slides.forEach((s) => (new Image().src = s.image));

    const render = (s) => {
        img.src = s.image;
        // Per-slide framing (object-position / zoom) travels with the image.
        // Keep the mid-crossfade opacity-0 so the existing fade-in timing is unchanged.
        const fading = img.classList.contains('opacity-0') ? ' opacity-0' : '';
        img.className = `${img.dataset.baseClass} ${s.imageClass ?? ''}${fading}`.trim();
        img.alt = `Foto ${s.name}`;
        quote.textContent = s.quote;
        name.textContent = s.name;
        role.textContent = s.role;
    };

    const go = (step) => {
        if (busy) return;
        index = (index + step + slides.length) % slides.length; // loops both ways
        if (prefersReducedMotion()) return render(slides[index]);

        busy = true;
        fades.forEach((el) => el.classList.add('opacity-0'));
        setTimeout(() => {
            render(slides[index]);
            requestAnimationFrame(() => fades.forEach((el) => el.classList.remove('opacity-0')));
            busy = false;
        }, 300);
    };

    // Auto-play: every 5s, only while the slider is on screen, the tab is visible and the
    // user isn't hovering/focusing it. Disabled entirely for reduced motion.
    const autoplayAllowed = !prefersReducedMotion();
    let timer = null;
    let hovered = false;
    let inView = false;

    const stop = () => {
        clearInterval(timer);
        timer = null;
    };
    const start = () => {
        stop();
        if (!autoplayAllowed || hovered || !inView || document.hidden) return;
        timer = setInterval(() => go(1), TESTIMONIAL_INTERVAL);
    };

    $('[data-testimonial-prev]', root)?.addEventListener('click', () => {
        go(-1);
        start(); // reset the interval after a manual change
    });
    $('[data-testimonial-next]', root)?.addEventListener('click', () => {
        go(1);
        start();
    });

    if (!autoplayAllowed) return;

    root.addEventListener('mouseenter', () => {
        hovered = true;
        stop();
    });
    root.addEventListener('mouseleave', () => {
        hovered = false;
        start();
    });
    root.addEventListener('focusin', () => {
        hovered = true;
        stop();
    });
    root.addEventListener('focusout', (e) => {
        if (root.contains(e.relatedTarget)) return;
        hovered = false;
        start();
    });
    document.addEventListener('visibilitychange', start);

    if ('IntersectionObserver' in window) {
        new IntersectionObserver(
            ([entry]) => {
                inView = entry.isIntersecting;
                start();
            },
            { threshold: 0.3 },
        ).observe(root);
    } else {
        inView = true;
        start();
    }
}

/* ---------------- Newsletter (dummy) ---------------- */
function initNewsletter() {
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    $$('[data-newsletter]').forEach((form) =>
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = form.elements.email;
            const email = input.value.trim();
            if (!EMAIL_RE.test(email)) {
                toast('Masukkan alamat email yang valid');
                input.focus();
                return;
            }
            input.value = '';
            toast(`Selamat bergabung! Voucher 10% telah dikirim ke ${email}`);
        }),
    );
}

/* ---------------- Count-up numbers (once, when visible) ---------------- */
function initCountUp() {
    const els = $$('[data-count-up]');
    if (!els.length || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

    const DURATION = 900;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    const run = (el) => {
        const to = Number(el.dataset.countTo);
        const decimals = Number(el.dataset.countDecimals ?? 0);
        const suffix = el.dataset.countSuffix ?? '';
        const final = el.textContent;
        const t0 = performance.now();
        const frame = (now) => {
            const p = Math.min(1, (now - t0) / DURATION);
            el.textContent = `${(to * easeOut(p)).toFixed(decimals)}${suffix}`;
            if (p < 1) requestAnimationFrame(frame);
            else el.textContent = final; // land exactly on the authored text
        };
        requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
        (entries) =>
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                io.unobserve(entry.target);
                run(entry.target);
            }),
        { threshold: 0.6 },
    );
    els.forEach((el) => io.observe(el));
}

/* ---------------- Back to top ---------------- */
function initBackToTop() {
    const btn = $('[data-back-to-top]');
    if (!btn) return;

    let ticking = false;
    const update = () => {
        ticking = false;
        const visible = window.scrollY > 600;
        if (btn.dataset.visible === String(visible)) return;
        btn.dataset.visible = String(visible);
        btn.tabIndex = visible ? 0 : -1;
    };
    window.addEventListener(
        'scroll',
        () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(update);
        },
        { passive: true },
    );
    update();

    btn.addEventListener('click', () => {
        nav.setActive('beranda');
        nav.lockSpy();
        scrollToTop();
    });
}

/* ---------------- Scroll reveal ---------------- */
function initReveal() {
    const items = $$('[data-reveal]');
    if (!items.length) return;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
        items.forEach((el) => el.classList.add('is-revealed'));
        return;
    }

    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver(
        (entries) =>
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                // Items inside a horizontal scroller reveal together (staggered by their own delay),
                // so cards that start off-screen sideways aren't still fading in while swiping.
                const group = entry.target.closest('[data-category-track]');
                const targets = group ? $$('[data-reveal]', group) : [entry.target];
                targets.forEach((el) => {
                    el.classList.add('is-revealed');
                    io.unobserve(el);
                });
            }),
        { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));
}

/* ---------------- Generic toast buttons ---------------- */
function initToastButtons() {
    $$('button[data-toast]').forEach((btn) => btn.addEventListener('click', () => toast(btn.dataset.toast)));
}

document.addEventListener('DOMContentLoaded', () => {
    const closeMenu = initMobileMenu();
    initNav(closeMenu);
    const overlays = initOverlays(closeMenu);
    initToastButtons();
    initCategoryFilter();
    initCollectionLinks();
    initScrollLinks();
    initWishlist();
    initCart(overlays);
    const openQuickView = initQuickView(overlays);
    initSearch(overlays, openQuickView);
    initCategoryDots();
    initTestimonials();
    initNewsletter();
    initCountUp();
    initBackToTop();
    initReveal();
});
