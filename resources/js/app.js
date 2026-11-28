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

/* ---------------- Micro-animation helper (transform only) ---------------- */
function pop(el, scales = [1.05, 1], duration = 200) {
    if (!el || prefersReducedMotion() || !el.animate) return;
    el.animate(
        scales.map((s) => ({ transform: `scale(${s})` })),
        { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
}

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

    // On the homepage the sections exist and we smooth-scroll; on other pages (e.g. /keranjang) the
    // links simply follow their href (/?kategori=…#koleksi-pilihan etc.).
    const isHome = Boolean($('[data-spy="beranda"]'));

    links.forEach((link) =>
        link.addEventListener('click', (e) => {
            const key = link.dataset.nav;
            const route = NAV_ROUTES[key] ?? {};
            const target = route.filter ? '#koleksi-pilihan' : route.target;
            if (!isHome || (target && !$(target))) return; // let the browser navigate

            e.preventDefault();
            nav.setActive(key);
            closeMenu();
            nav.lockSpy();

            if (route.top) scrollToTop();
            else if (route.filter) scrollToCollectionAndFilter(route.filter);
            else scrollToTarget(route.target);
            nav.lockSpy();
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

/* ---------------- Local storage helpers ---------------- */
const store = {
    get(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            /* storage unavailable (private mode) — state still works for this visit */
        }
    },
    has(key) {
        try {
            return localStorage.getItem(key) !== null;
        } catch {
            return false;
        }
    },
    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch {
            /* ignore */
        }
    },
};

/*
 * =====================================================================
 *  SAFIR state engine (localStorage) — one source of truth for all pages
 * ---------------------------------------------------------------------
 *  safir_cart              cart lines  { id, name, variant, size, price, compare, category, image, qty, checked }
 *  safir_checkout_draft    active checkout (items, voucherCode, discountPercent, address…, courier…, paymentMethod)
 *  safir_orders            order history (seeded from config/safir.php, new orders prepended on payment)
 *  safir_active_order_id   order shown on /pesanan-berhasil and /lacak-pesanan
 *  (+ safir:wishlist for hearts)
 *  Defaults are seeded only when a key has never existed.
 * =====================================================================
 */
const STATE_KEYS = {
    cart: 'safir_cart',
    draft: 'safir_checkout_draft',
    orders: 'safir_orders',
    activeOrder: 'safir_active_order_id',
};
// Keys used by earlier builds — migrated once, then removed.
const LEGACY_KEYS = { cart: 'safir:cart', voucher: 'safir:voucher', payment: 'safir:payment', orderStatus: 'safir:orders', lastOrder: 'safir_last_order' };

/* ---------------- Product variants (dummy catalog data) ---------------- */
const PRODUCT_COLORS = {
    'Voyager Parka — Navy': 'Navy',
    'Linen Overshirt — Sand': 'Sand',
    'Trail Cargo Pants — Olive': 'Olive',
    'Weekender Duffel 40L': 'Sand',
    'Oxford Shirt — White': 'Putih',
    'Merino Travel Tee': 'Charcoal',
    'Utility Field Jacket': 'Khaki',
    'Packable Down Jacket': 'Hitam',
    'Tapered Chino — Stone': 'Stone',
    'Convertible Hiking Pants': 'Charcoal',
    'Bucket Hat — Sand': 'Sand',
    'Anti-Theft Sling Bag': 'Navy',
};
const COLOR_OPTIONS = ['Navy', 'Olive', 'Charcoal', 'Sand', 'Khaki', 'Stone', 'Hitam', 'Putih'];
const APPAREL_SIZES = ['S', 'M', 'L', 'XL'];
const defaultColor = (name) => PRODUCT_COLORS[name] ?? 'Standar';

/* ---------------- Wishlist (persisted by product name) ---------------- */
const WISHLIST_KEY = 'safir:wishlist';
const wishlist = {
    all: () => new Set(store.get(WISHLIST_KEY, [])),
    has(name) {
        return this.all().has(name);
    },
    set(name, on) {
        const list = this.all();
        if (on) list.add(name);
        else list.delete(name);
        store.set(WISHLIST_KEY, [...list]);
        document.dispatchEvent(new CustomEvent('wishlist:change', { detail: { name, on } }));
    },
};

/* ---------------- Cart (state + badge + drawer) ---------------- */
const CART_KEY = STATE_KEYS.cart;

/** Reference cart (matches the /keranjang design) — only seeded when safir_cart has never existed. */
const SEED_CART = [
    { name: 'Voyager Parka — Navy', category: 'Jaket Travel', price: 1290000, compare: 1590000, color: 'Navy', size: 'M', qty: 1, stock: 4 },
    { name: 'Trail Cargo Pants — Olive', category: 'Celana', price: 489000, compare: 589000, color: 'Olive', size: 'L', qty: 1 },
    { name: 'Merino Travel Tee', category: 'Baju', price: 359000, compare: 429000, color: 'Charcoal', size: 'M', qty: 2 },
];

const cart = {
    items: [],
    listeners: [],
    loaded: false,
    load() {
        if (this.loaded) return;
        this.loaded = true;
        if (!store.has(CART_KEY) && store.has(LEGACY_KEYS.cart)) {
            // Migrate the cart saved by an earlier build.
            store.set(CART_KEY, store.get(LEGACY_KEYS.cart, []));
            store.remove(LEGACY_KEYS.cart);
        }
        if (!store.has(CART_KEY)) {
            const images = new Map(catalogProducts().map((el) => [el.dataset.name, el.dataset.image]));
            this.items = SEED_CART.map((i) => ({ ...i, id: this.makeId(i.name, i.color, i.size), image: images.get(i.name) ?? '', selected: true }));
            this.persist();
            return;
        }
        this.items = this.fromStorage(store.get(CART_KEY, []));
    },
    /** Storage format uses `variant` + `checked`; in memory the code works with `color` + `selected`. */
    fromStorage(raw) {
        return (Array.isArray(raw) ? raw : [])
            .filter((i) => i && i.id && i.qty > 0)
            .map(({ variant, checked, ...i }) => ({ ...i, color: i.color ?? variant, selected: checked ?? i.selected ?? true }));
    },
    toStorage() {
        return this.items.map(({ color, selected, ...i }) => ({ ...i, variant: color, checked: selected !== false }));
    },
    persist() {
        store.set(CART_KEY, this.toStorage());
    },
    save() {
        this.persist();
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
    /**
     * Item shape: { id, name, size, color, price, compare, category, image, qty, selected, stock? }
     * (older items stored before color/compare existed still work — missing fields fall back below).
     */
    makeId: (name, color, size) => `${name}__${color ?? ''}__${size}`,
    add({ name, size, color = defaultColor(name), price, compare = price, category = '', image, stock }) {
        const id = this.makeId(name, color, size);
        const existing = this.items.find((i) => i.id === id);
        if (existing) {
            existing.qty += 1;
            existing.selected = true;
        } else {
            this.items.push({ id, name, size, color, price, compare, category, image, qty: 1, selected: true, stock });
        }
        this.lastAddedId = id; // lets the /keranjang list highlight the row it just rendered
        this.save();
    },
    update(id, patch) {
        const item = this.items.find((i) => i.id === id);
        if (!item) return;
        Object.assign(item, patch);
        this.save();
    },
    /** Change color/size; merges into an existing line with the same variant. Returns the new id. */
    changeVariant(id, { color, size }) {
        const item = this.items.find((i) => i.id === id);
        if (!item) return id;
        const next = { color: color ?? item.color, size: size ?? item.size };
        const newId = this.makeId(item.name, next.color, next.size);
        const twin = this.items.find((i) => i.id === newId && i !== item);
        if (twin) {
            twin.qty += item.qty;
            this.items = this.items.filter((i) => i !== item);
        } else {
            Object.assign(item, next, { id: newId });
        }
        this.save();
        return newId;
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
    // The header badge lives on every page with the main navbar; the (legacy) drawer may be absent.
    const drawer = $('[data-overlay="cart"]') ?? document.createElement('div');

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
            // Pop whenever the number changes (bigger bounce when it goes up).
            if (lastCount !== null && count !== lastCount && count > 0) {
                pop(badge, count > lastCount ? [0.6, 1.25, 1] : [1.2, 1], count > lastCount ? 420 : 200);
            }
        }
        bagButton?.setAttribute('aria-label', count ? `Keranjang belanja, ${count} item` : 'Keranjang belanja');
        lastCount = count;
    };

    const renderDrawer = () => {
        if (!list || !template || !filled) return;
        const empty = cart.items.length === 0;
        emptyEls.forEach((el) => (el.hidden = !empty));
        filled.hidden = empty;
        if (titleCount) titleCount.textContent = `(${cart.count})`;
        if (subtotal) subtotal.textContent = formatRupiah(cart.subtotal);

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
    const buttons = $$('[data-wishlist]');
    const nameOf = (btn) => btn.closest('[data-product]')?.dataset.name ?? 'Produk';
    const paint = (btn, active) => {
        const name = nameOf(btn);
        btn.setAttribute('aria-pressed', String(active));
        btn.setAttribute('aria-label', active ? `Hapus ${name} dari wishlist` : `Tambahkan ${name} ke wishlist`);
    };

    // Restore hearts saved earlier (including items moved here from the /keranjang page).
    const saved = wishlist.all();
    buttons.forEach((btn) => saved.has(nameOf(btn)) && paint(btn, true));

    // Changes made elsewhere on the page (e.g. "Pindah ke Wishlist" on /keranjang) repaint matching hearts.
    document.addEventListener('wishlist:change', ({ detail }) =>
        buttons.filter((b) => nameOf(b) === detail.name).forEach((b) => paint(b, detail.on)),
    );
    // Changes made in another tab → repaint everything from storage.
    document.addEventListener('wishlist:sync', () => {
        const now = wishlist.all();
        buttons.forEach((b) => paint(b, now.has(nameOf(b))));
    });

    buttons.forEach((btn) =>
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // don't open the quick view
            const name = nameOf(btn);
            const active = btn.getAttribute('aria-pressed') !== 'true';
            wishlist.set(name, active);
            // The same product can appear in two sections — keep every heart for it in sync.
            buttons.filter((b) => nameOf(b) === name).forEach((b) => paint(b, active));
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
        cart.add({
            name: d.name,
            size,
            price: parseRupiah(d.price),
            compare: parseRupiah(d.compare),
            category: d.category,
            image: d.image,
        });
        overlays.close();
        // On /keranjang the list itself is the cart: the quick link scrolls to it; elsewhere it opens /keranjang.
        const cartPage = $('[data-cart-page]');
        toast('Ditambahkan ke keranjang', {
            label: cartPage ? 'Lihat' : 'Lihat Keranjang',
            onClick: () =>
                cartPage
                    ? $('[data-cp-items]', cartPage)?.closest('section')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
                    : (window.location.href = pageUrl('keranjang')),
        });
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
    const add = (el) => {
        const d = el.dataset;
        if (!d.name || seen.has(d.name)) return;
        seen.add(d.name);
        index.push({ el, name: d.name, category: d.category, price: d.price, image: d.image, haystack: `${d.name} ${d.category}`.toLowerCase() });
    };
    // 1) product cards on this page, 2) the shared catalog (layout JSON) so every page can search everything.
    $$('[data-product]').forEach(add);
    catalogProducts().forEach(add);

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

    // Without a catalog on the page (the layout always prints one), hand the query over to the homepage.
    const searchable = index.length > 0;
    const searchOnHome = (q) => {
        window.location.href = `${$('[data-header] a[data-nav="beranda"]')?.href ?? '/'}?cari=${encodeURIComponent(q)}`;
    };

    input.addEventListener('input', () => searchable && render());
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = input.value.trim();
        if (!searchable) return q ? searchOnHome(q) : undefined;
        render();
        if (matches[0]) choose(matches[0]);
        else if (q) toast('Produk tidak ditemukan');
    });

    $$('[data-search-term]', modal).forEach((btn) =>
        btn.addEventListener('click', () => {
            if (!searchable) return searchOnHome(btn.dataset.searchTerm);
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

    // Arriving from another page with ?cari=… → open the search with that query.
    const incoming = new URLSearchParams(window.location.search).get('cari');
    if (incoming && searchable) {
        overlays.open('search');
        input.value = incoming;
        render();
    }
}

/**
 * Cross-page routing: links from other pages land on `/?filter=baju` (also accepts `?kategori=` and labels
 * like `Jaket Travel`). On load we activate that tab, highlight the matching navbar item and smooth-scroll.
 */
const FILTER_NAV = { baju: 'pria', outer: 'wanita', 'jaket-travel': 'travel-gear' };

function initUrlFilter() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('filter') ?? params.get('kategori');
    if (!raw || !$('#koleksi-pilihan')) return;
    const key = normalizeFilter(raw);
    applyCollectionFilter(key);
    nav.lockSpy(); // the spy's first callback (hero in view) must not override the routed menu item
    nav.setActive(FILTER_NAV[key] ?? 'koleksi');
    // Let layout and fonts settle, then glide down from the top.
    setTimeout(() => scrollToCollectionAndFilter(key), 350);
}

/** Shared catalog (printed by the layout) as detached [data-product]-like elements for search + quick view. */
let catalogCache = null;
function catalogProducts() {
    if (catalogCache) return catalogCache;
    let data = [];
    try {
        data = JSON.parse($('[data-catalog]')?.textContent ?? '[]');
    } catch {
        data = [];
    }
    catalogCache = data.map((p) => {
        const el = document.createElement('article');
        Object.assign(el.dataset, p); // name, category, description, price, compare, image, badge, badgeClass, sizes
        return el;
    });
    return catalogCache;
}

/* ---------------- /keranjang page ---------------- */
const FREE_SHIPPING_MIN = 500000;
const SHIPPING_FEE = 25000;
const GIFT_WRAP_FEE = 15000;
const VOUCHERS = {
    SAFIR10: { pct: 0.1, desc: 'Diskon 10% pembelian pertama' },
    TRAVEL20: { pct: 0.2, desc: 'Diskon 20% koleksi travel' },
};


function initCartPage(overlays) {
    const page = $('[data-cart-page]');
    if (!page) return;

    const el = (name) => $(`[data-cp-${name}]`, page);
    const list = el('items');
    const template = el('item-template');
    const selectAll = el('select-all');
    const giftBox = el('gift');
    const voucherForm = el('voucher-form');

    // Voucher / gift wrap / payment category live in safir_checkout_draft so they survive reloads
    // and flow into /pengiriman and /pembayaran. SAFIR10 is active until the shopper removes it.
    const saved = checkoutDraft.read() ?? {};
    let voucher = 'voucherCode' in saved ? saved.voucherCode : store.get(LEGACY_KEYS.voucher, 'SAFIR10');
    if (voucher && !VOUCHERS[voucher]) voucher = '';
    store.remove(LEGACY_KEYS.voucher);
    let giftWrap = Boolean(saved.giftWrap);
    giftBox.checked = giftWrap;
    // Latest computed totals — shared by the summary and the Checkout Preview Modal.
    let lastTotal = { total: 0, count: 0, chosen: [] };

    const isSelected = (i) => i.selected !== false;

    /** Mirror the checked lines + voucher + gift wrap into safir_checkout_draft (keeps any delivery data). */
    const syncDraft = () => {
        const { chosen, subtotal, discount, voucher: code, gift } = lastTotal;
        checkoutDraft.merge({
            fromCart: true,
            items: chosen.map((i) => ({
                id: i.id,
                name: i.name,
                color: i.color ?? defaultColor(i.name),
                size: i.size,
                qty: i.qty,
                price: i.price,
                image: i.image,
            })),
            subtotal,
            discount,
            voucherCode: code || '',
            discountPercent: code ? Math.round(VOUCHERS[code].pct * 100) : 0,
            giftWrap: gift,
            paymentCategory: payment,
        });
    };

    const optionsFor = (current, all) => (all.includes(current) ? all : [current, ...all]);

    const fillSelect = (select, options, value) => {
        select.replaceChildren(
            ...options.map((o) => {
                const opt = document.createElement('option');
                opt.value = o;
                opt.textContent = o;
                opt.selected = o === value;
                return opt;
            }),
        );
    };

    /**
     * Smooth removal using only transform/opacity: the row fades + shrinks slightly (~200ms), then the rows
     * below glide up into place (FLIP) instead of jumping when the list re-renders.
     */
    const animateOut = (li, done) => {
        if (prefersReducedMotion()) return done();
        li.style.pointerEvents = 'none';
        li.animate(
            [
                { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
                { opacity: 0, transform: 'translate3d(-12px, 0, 0) scale(0.98)' },
            ],
            { duration: 200, easing: 'ease-in', fill: 'forwards' },
        ).finished.then(() => {
            const before = new Map($$('[data-cp-item]', list).map((row) => [row.dataset.id, row.getBoundingClientRect().top]));
            done(); // state change → list re-renders synchronously
            $$('[data-cp-item]', list).forEach((row) => {
                const old = before.get(row.dataset.id);
                const delta = old === undefined ? 0 : old - row.getBoundingClientRect().top;
                if (!delta) return;
                row.animate([{ transform: `translate3d(0, ${delta}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }], {
                    duration: 260,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                });
            });
        });
    };

    const renderRow = (item) => {
        const li = template.content.firstElementChild.cloneNode(true);
        li.dataset.id = item.id;
        const q = (name) => $(`[data-cp-${name}]`, li);

        const check = q('select');
        check.checked = isSelected(item);
        check.setAttribute('aria-label', `Pilih ${item.name}`);
        check.addEventListener('change', () => cart.update(item.id, { selected: check.checked }));

        const img = q('image');
        img.src = item.image;
        img.alt = item.name;
        q('category').textContent = item.category || '';
        q('name').textContent = item.name;
        q('price').textContent = formatRupiah(item.price);
        const compare = item.compare ?? item.price;
        q('compare').textContent = compare > item.price ? formatRupiah(compare) : '';

        if (item.stock) {
            q('stock').hidden = false;
            q('stock-text').textContent = `Sisa ${item.stock} stok`;
        }

        const color = q('color');
        fillSelect(color, optionsFor(item.color ?? defaultColor(item.name), COLOR_OPTIONS), item.color ?? defaultColor(item.name));
        color.setAttribute('aria-label', `Warna ${item.name}`);
        color.addEventListener('change', () => {
            cart.changeVariant(item.id, { color: color.value });
            toast(`Warna ${item.name} diubah ke ${color.value}`);
        });

        const size = q('size');
        fillSelect(size, item.size === 'One Size' ? ['One Size'] : optionsFor(item.size, APPAREL_SIZES), item.size);
        size.disabled = item.size === 'One Size';
        size.setAttribute('aria-label', `Ukuran ${item.name}`);
        size.addEventListener('change', () => {
            cart.changeVariant(item.id, { size: size.value });
            toast(`Ukuran ${item.name} diubah ke ${size.value}`);
        });

        q('qty').textContent = item.qty;
        const dec = q('dec');
        dec.disabled = item.qty <= 1;
        dec.classList.toggle('opacity-40', item.qty <= 1);
        dec.setAttribute('aria-label', `Kurangi jumlah ${item.name}`);
        dec.addEventListener('click', () => item.qty > 1 && cart.setQty(item.id, item.qty - 1));
        const inc = q('inc');
        inc.setAttribute('aria-label', `Tambah jumlah ${item.name}`);
        inc.addEventListener('click', () => {
            if (item.stock && item.qty >= item.stock) return toast(`Stok ${item.name} tersisa ${item.stock}`);
            cart.setQty(item.id, item.qty + 1);
        });

        q('line-total').textContent = formatRupiah(item.price * item.qty);

        q('wishlist').addEventListener('click', () =>
            animateOut(li, () => {
                wishlist.set(item.name, true);
                cart.remove(item.id);
                toast('Dipindahkan ke Wishlist');
            }),
        );
        q('remove').addEventListener('click', () =>
            animateOut(li, () => {
                cart.remove(item.id);
                toast(`${item.name} dihapus dari keranjang`);
            }),
        );
        return li;
    };

    const setShipText = (free, remaining) => {
        const p = el('ship-text');
        const strong = document.createElement('strong');
        strong.className = 'font-semibold';
        strong.textContent = 'Gratis Ongkir';
        p.replaceChildren(
            ...(free
                ? ['Yeay! Kamu dapat ', strong, ' untuk pesanan ini.']
                : [`Tambah ${formatRupiah(remaining)} lagi untuk dapat `, strong]),
        );
    };

    const render = () => {
        const items = cart.items;
        const empty = items.length === 0;
        el('content').hidden = empty;
        el('empty').hidden = !empty;

        const chosen = items.filter(isSelected);
        const count = chosen.reduce((n, i) => n + i.qty, 0);
        el('count').textContent = `${count} item`;
        if (empty) {
            lastTotal = { total: 0, count: 0, chosen: [] };
            return;
        }

        // Rows (restore keyboard focus to the same control after re-rendering).
        const active = document.activeElement;
        const activeRow = active?.closest?.('[data-cp-item]')?.dataset.id;
        const activeAttr = activeRow && [...active.attributes].find((a) => a.name.startsWith('data-cp-'))?.name;
        list.replaceChildren(...items.map(renderRow));
        if (activeRow && activeAttr) {
            const again = $$('[data-cp-item]', list).find((li) => li.dataset.id === activeRow);
            $(`[${activeAttr}]`, again ?? document.createElement('div'))?.focus({ preventScroll: true });
        }

        // Briefly highlight a row that was just added (e.g. from "Mungkin Kamu Suka").
        if (cart.lastAddedId) {
            const added = $$('[data-cp-item]', list).find((li) => li.dataset.id === cart.lastAddedId);
            cart.lastAddedId = null;
            if (added && !prefersReducedMotion()) {
                added.animate([{ backgroundColor: '#e4ecf4' }, { backgroundColor: 'rgba(228, 236, 244, 0)' }], {
                    duration: 1600,
                    easing: 'ease-out',
                });
            }
        }

        el('lines').textContent = items.length;
        selectAll.checked = chosen.length === items.length;
        selectAll.indeterminate = chosen.length > 0 && chosen.length < items.length;

        // Money
        const subtotal = chosen.reduce((n, i) => n + i.price * i.qty, 0);
        const savings = chosen.reduce((n, i) => n + Math.max(0, (i.compare ?? i.price) - i.price) * i.qty, 0);
        const discount = voucher ? Math.round(subtotal * VOUCHERS[voucher].pct) : 0;
        const gift = giftWrap && count > 0 ? GIFT_WRAP_FEE : 0;
        const freeShipping = subtotal >= FREE_SHIPPING_MIN;
        const shipping = count === 0 || freeShipping ? 0 : SHIPPING_FEE;
        const total = subtotal - discount + gift + shipping;

        // Free-shipping banner
        const progress = Math.min(1, subtotal / FREE_SHIPPING_MIN);
        setShipText(freeShipping, FREE_SHIPPING_MIN - subtotal);
        const bar = el('ship-bar');
        bar.style.transform = `scaleX(${progress})`; // GPU-friendly; transitions via duration-500 ease-out
        bar.classList.toggle('is-free', freeShipping && count > 0); // shimmer sweep while free shipping is on
        el('ship-progress').setAttribute('aria-valuenow', String(Math.round(progress * 100)));

        // Summary
        el('sum-count').textContent = count;
        el('subtotal').textContent = formatRupiah(subtotal);
        el('savings').textContent = `-${formatRupiah(savings)}`;
        el('voucher-row').hidden = !voucher;
        el('voucher-label').textContent = voucher;
        el('discount').textContent = `-${formatRupiah(discount)}`;
        el('gift-row').hidden = !gift;

        const shipValue = el('ship-value');
        el('ship-strike').hidden = !(freeShipping && count > 0);
        shipValue.textContent = freeShipping && count > 0 ? 'Gratis' : formatRupiah(shipping);
        shipValue.classList.toggle('text-[#1e3454]', freeShipping && count > 0);
        shipValue.classList.toggle('text-neutral-900', !(freeShipping && count > 0));

        const totalEl = el('total');
        const totalText = formatRupiah(total);
        if (totalEl.textContent !== totalText) {
            const changed = totalEl.dataset.ready === '1';
            totalEl.textContent = totalText;
            totalEl.dataset.ready = '1';
            if (changed) pop(totalEl); // scale 1.05 → 1 in 200ms
        }
        lastTotal = { total, count, chosen, subtotal, discount, voucher, gift, shipping };
        syncDraft();

        // Voucher banner
        el('voucher-active').hidden = !voucher;
        if (voucher) {
            el('voucher-code').textContent = voucher;
            el('voucher-desc').textContent = VOUCHERS[voucher].desc;
        }
    };

    selectAll.addEventListener('change', () => {
        cart.items.forEach((i) => (i.selected = selectAll.checked));
        cart.save();
    });

    giftBox.addEventListener('change', () => {
        giftWrap = giftBox.checked;
        render();
        toast(giftWrap ? 'Bungkus hadiah ditambahkan (+Rp 15.000)' : 'Bungkus hadiah dibatalkan');
    });

    voucherForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = voucherForm.code.value.trim().toUpperCase();
        if (!VOUCHERS[code]) return toast('Kode voucher tidak valid');
        voucher = code;
        checkoutDraft.merge({ voucherCode: voucher, discountPercent: Math.round(VOUCHERS[voucher].pct * 100) });
        voucherForm.code.value = '';
        render();
        toast(`Voucher ${code} berhasil dipakai`);
    });

    el('voucher-remove').addEventListener('click', () => {
        const old = voucher;
        voucher = '';
        checkoutDraft.merge({ voucherCode: '', discountPercent: 0 });
        render();
        toast(`Voucher ${old} dilepas`);
    });

    // ----- Payment method (selectable pills, remembered) -----
    const paymentWrap = el('payments');
    const paymentOn = ['border-neutral-900', 'bg-neutral-900', 'text-white'];
    const paymentOff = ['border-neutral-200/80', 'bg-white', 'text-neutral-700', 'hover:border-neutral-400'];
    let payment = saved.paymentCategory ?? store.get(LEGACY_KEYS.payment, 'Virtual Account');
    store.remove(LEGACY_KEYS.payment);
    const paintPayment = () =>
        $$('[data-payment]', paymentWrap).forEach((btn) => {
            const on = btn.dataset.payment === payment;
            btn.classList.remove(...(on ? paymentOff : paymentOn));
            btn.classList.add(...(on ? paymentOn : paymentOff));
            btn.setAttribute('aria-checked', String(on));
        });
    if (!$(`[data-payment="${payment}"]`, paymentWrap)) payment = 'Virtual Account';
    paintPayment();
    $$('[data-payment]', paymentWrap).forEach((btn) =>
        btn.addEventListener('click', () => {
            if (payment === btn.dataset.payment) return;
            payment = btn.dataset.payment;
            checkoutDraft.merge({ paymentCategory: payment });
            paintPayment();
            pop(btn, [0.94, 1], 200);
        }),
    );

    // ----- Lanjut ke Checkout → /pengiriman (checked items + voucher snapshot in the draft) -----
    el('checkout').addEventListener('click', (e) => {
        if (!lastTotal.count) return toast('Pilih minimal 1 produk untuk checkout');
        syncDraft();
        e.currentTarget.disabled = true;
        window.location.href = pageUrl('pengiriman');
    });

    cart.onChange(render);
    render();
}

/* ---------------- Clipboard helper ---------------- */
async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        // Fallback for browsers/contexts without the async clipboard API.
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
            ok = document.execCommand('copy');
        } catch {
            ok = false;
        }
        ta.remove();
        return ok;
    }
}

/* ---------------- /pesanan-saya page ---------------- */
const ORDER_ICONS = {
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>',
    check: '<path d="M21.8 10A10 10 0 1 1 17 3.34"/><path d="m9 11 3 3L22 4"/>',
    x: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    pin: '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
};
const ORDER_STATUS = {
    'belum-bayar': { label: 'Belum Bayar', cls: 'bg-[#fdf0e6] text-[#c25e1a]', icon: 'clock' },
    dikemas: { label: 'Dikemas', cls: 'bg-amber-50 text-amber-700', icon: 'box' },
    dikirim: { label: 'Dikirim', cls: 'bg-[#e4ecf4] text-[#1e3454]', icon: 'truck' },
    selesai: { label: 'Selesai', cls: 'bg-emerald-50 text-emerald-700', icon: 'check' },
    dibatalkan: { label: 'Dibatalkan', cls: 'bg-neutral-100 text-neutral-600', icon: 'x' },
};
const svgIcon = (name, cls = 'h-3.5 w-3.5') =>
    `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ORDER_ICONS[name]}</svg>`;

/** Tiny element builder: h('p', 'class', 'text') — text is always set via textContent. */
function h(tag, className = '', text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

/** Vertical tracking timeline shared by /pesanan-saya and /pesanan-berhasil. steps: [{ title, time, state: done|current|todo }] */
function renderTrackTimeline(steps) {
    const ol = h('ol', 'mt-6');
    steps.forEach((s, i) => {
        const li = h('li', 'relative flex gap-4 pb-6 last:pb-0');
        if (i < steps.length - 1) {
            li.appendChild(h('span', `absolute top-4 left-[7px] h-full w-0.5 ${s.state === 'done' ? 'bg-neutral-900' : 'bg-neutral-200'}`));
        }
        const dot = {
            done: 'border-neutral-900 bg-neutral-900',
            current: 'border-[#1e3454] bg-[#1e3454] ring-4 ring-[#e4ecf4]',
            todo: 'border-neutral-300 bg-white',
        }[s.state];
        li.appendChild(h('span', `relative z-10 mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 ${dot}`));
        const txt = h('div');
        txt.append(
            h('p', `text-sm ${s.state === 'todo' ? 'text-neutral-400' : 'font-medium text-neutral-900'}`, s.title),
            h('p', 'mt-0.5 text-xs text-neutral-500', s.time),
        );
        li.appendChild(txt);
        ol.appendChild(li);
    });
    return ol;
}

/* ---------------- Last placed order (checkout → /pesanan-berhasil → /pesanan-saya) ---------------- */
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const pad2 = (n) => String(n).padStart(2, '0');
const dayMonth = (d) => `${d.getDate()} ${MONTHS_ID[d.getMonth()]}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayRange = (a, b) =>
    a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MONTHS_ID[a.getMonth()]}` : `${dayMonth(a)} – ${dayMonth(b)}`;
const PAYMENT_LABELS = { 'Virtual Account': 'BCA Virtual Account' };

/** Build the order snapshot saved when "Konfirmasi Pesanan (Preview)" is pressed on /keranjang. */
/** Current wall-clock time in WIB (Asia/Jakarta), as a local Date for easy date math. */
function nowWIB() {
    try {
        const parts = Object.fromEntries(
            new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
                .formatToParts(new Date())
                .map((p) => [p.type, p.value]),
        );
        return new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour) % 24, Number(parts.minute));
    } catch {
        return new Date();
    }
}

function buildPlacedOrder({ chosen, subtotal, discount, voucher, gift, shipping, total }, payment) {
    const now = nowWIB();
    const time = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const arriveFrom = addDays(now, 2);
    const arriveTo = addDays(now, 4);
    return {
        id: `SFR-${String(now.getFullYear()).slice(2)}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${String(Math.floor(1000 + Math.random() * 9000))}`,
        date: `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`,
        dateLabel: `${dayMonth(now)} ${now.getFullYear()}`,
        paidAt: `${dayMonth(now)} ${now.getFullYear()}, ${time} WIB`,
        paidShort: `${dayMonth(now)}, ${time}`,
        shipEta: `Est. ${dayMonth(addDays(now, 1))}`,
        arriveEta: `Est. ${dayRange(arriveFrom, arriveTo)}`,
        arriveRange: `${dayRange(arriveFrom, arriveTo)} ${arriveTo.getFullYear()}`,
        payment: PAYMENT_LABELS[payment] ?? payment,
        voucher: voucher || '',
        subtotal,
        discount,
        gift,
        shipping,
        total,
        items: chosen.map((i) => ({
            name: i.name,
            color: i.color ?? defaultColor(i.name),
            size: i.size,
            qty: i.qty,
            price: i.price,
            image: i.image,
        })),
    };
}

/* ---------------- safir_orders (order history) ---------------- */
const ORDERS_STATE_KEY = STATE_KEYS.orders;
const ACTIVE_ORDER_KEY = STATE_KEYS.activeOrder;

const orderStore = {
    seed() {
        try {
            return JSON.parse($('[data-orders-seed]')?.textContent ?? '[]');
        } catch {
            return [];
        }
    },
    /** All orders, newest first. Seeds the 5 reference orders the first time (and migrates older keys). */
    all() {
        if (!store.has(ORDERS_STATE_KEY)) {
            const list = this.seed();
            if (!list.length) return []; // no seed on this page — don't persist an empty history
            const legacyStatus = store.get(LEGACY_KEYS.orderStatus, null);
            if (legacyStatus && typeof legacyStatus === 'object') list.forEach((o) => legacyStatus[o.id] && Object.assign(o, legacyStatus[o.id]));
            const legacyLast = store.get(LEGACY_KEYS.lastOrder, null);
            if (legacyLast?.id && legacyLast.items?.length && !list.some((o) => o.id === legacyLast.id)) {
                list.unshift({
                    ...legacyLast,
                    status: 'dikemas',
                    discountLabel: legacyLast.voucher ? `Voucher ${legacyLast.voucher}` : 'Diskon',
                    note: 'Pembayaran diterima · pesanan sedang dikemas, dikirim maks. 1×24 jam',
                });
                store.set(ACTIVE_ORDER_KEY, legacyLast.id);
            }
            store.set(ORDERS_STATE_KEY, list);
            store.remove(LEGACY_KEYS.orderStatus);
            store.remove(LEGACY_KEYS.lastOrder);
        }
        const list = store.get(ORDERS_STATE_KEY, []);
        return Array.isArray(list) ? list : [];
    },
    save(list) {
        store.set(ORDERS_STATE_KEY, list);
    },
    get(id) {
        return id ? this.all().find((o) => o.id === id) ?? null : null;
    },
    add(order) {
        this.save([order, ...this.all().filter((o) => o.id !== order.id)]);
    },
    update(id, patch) {
        const list = this.all();
        const order = list.find((o) => o.id === id);
        if (!order) return null;
        Object.assign(order, patch);
        this.save(list);
        return order;
    },
    activeId() {
        return store.get(ACTIVE_ORDER_KEY, null);
    },
    setActive(id) {
        store.set(ACTIVE_ORDER_KEY, id);
    },
    /** Unique order id (SFR-YYMMDD-XXXX) based on the WIB date. */
    newId(now = nowWIB()) {
        const taken = new Set(this.all().map((o) => o.id));
        let id;
        do {
            id = `SFR-${String(now.getFullYear()).slice(2)}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${String(Math.floor(1000 + Math.random() * 9000))}`;
        } while (taken.has(id));
        return id;
    },
};

/** Resi SFX-XXXX-XXXX-XXXX (random digits). */
const newResi = () => `SFX-${Array.from({ length: 3 }, () => String(Math.floor(1000 + Math.random() * 9000))).join('-')}`;

/** Timeline entry for an order history (newest first): { date, time, title, desc }. */
function timelineEntry(title, desc, at = nowWIB()) {
    return { date: `${dayMonth(at)} ${at.getFullYear()}`, time: `${pad2(at.getHours())}:${pad2(at.getMinutes())} WIB`, title, desc };
}

/* ---------------- Checkout flow helpers ---------------- */
const CHECKOUT_DRAFT_KEY = STATE_KEYS.draft;

/**
 * safir_checkout_draft (flat, as stored):
 *   items[], subtotal, discount, voucherCode, discountPercent, giftWrap, fromCart, paymentCategory,
 *   addressKey, addressLabel, recipient, phone, phoneDisplay, fullAddress, successAddress, note, pin,
 *   courierKey, courierName, courierEstimate, shippingCost, paymentKey, paymentChoice, paymentMethod
 * The /pengiriman and /pembayaran code works with a nested view (voucher, voucherPct, gift, delivery{…}).
 */
const checkoutDraft = {
    read() {
        const d = store.get(CHECKOUT_DRAFT_KEY, null);
        return d && typeof d === 'object' ? d : null;
    },
    merge(patch) {
        const next = { ...(this.read() ?? {}), ...patch, updatedAt: Date.now() };
        store.set(CHECKOUT_DRAFT_KEY, next);
        return next;
    },
    clear() {
        store.remove(CHECKOUT_DRAFT_KEY);
    },
    toInternal(d) {
        if (!d) return null;
        const hasDelivery = Boolean(d.courierName || d.fullAddress);
        return {
            items: d.items ?? [],
            subtotal: d.subtotal,
            discount: d.discount,
            voucher: d.voucherCode ?? d.voucher ?? '',
            voucherPct: d.discountPercent != null ? d.discountPercent / 100 : d.voucherPct,
            gift: d.giftWrap ?? d.gift ?? 0,
            payment: d.paymentCategory ?? d.payment,
            paymentKey: d.paymentKey,
            paymentChoice: d.paymentChoice,
            fromCart: d.fromCart,
            delivery: hasDelivery
                ? {
                      addressKey: d.addressKey,
                      addressLabel: d.addressLabel,
                      recipient: d.recipient,
                      phone: d.phone,
                      phoneDisplay: d.phoneDisplay,
                      addressLine: d.fullAddress,
                      successAddress: d.successAddress,
                      courier: d.courierName,
                      courierKey: d.courierKey,
                      fee: d.shippingCost ?? 0,
                      etaLabel: d.courierEstimate,
                      note: d.note,
                      pin: d.pin,
                  }
                : d.delivery,
        };
    },
    deliveryPatch(dl) {
        return {
            addressKey: dl.addressKey ?? null,
            addressLabel: dl.addressLabel,
            recipient: dl.recipient,
            phone: dl.phone,
            phoneDisplay: dl.phoneDisplay,
            fullAddress: dl.addressLine,
            successAddress: dl.successAddress,
            courierKey: dl.courierKey,
            courierName: dl.courier,
            courierEstimate: dl.etaLabel,
            shippingCost: dl.fee,
            note: dl.note ?? '',
            pin: dl.pin,
        };
    },
};

/** Absolute URL for an app path, based on the SAFIR wordmark link (works with any base URL). */
function pageUrl(path) {
    const home = $('a[aria-label="SAFIR — Beranda"]')?.href ?? '/';
    return `${home.replace(/\/?$/, '/')}${path}`;
}

/* ---------------- /pengiriman page ---------------- */
function initShippingPage() {
    const page = $('[data-shipping-page]');
    if (!page) return;

    const json = (sel) => {
        try {
            return JSON.parse($(sel, page).textContent);
        } catch {
            return null;
        }
    };
    const addresses = json('[data-sp-addresses]') ?? {};
    const couriers = json('[data-sp-couriers]') ?? {};
    const q = (name) => $(`[data-sp-${name}]`, page);
    const field = (name) => $(`[data-sp-field="${name}"]`, page);

    // ----- Draft from /keranjang (fallback: reference order) -----
    const stored = checkoutDraft.read();
    const fromCart = Boolean(stored?.items?.length);
    const draft = fromCart ? checkoutDraft.toInternal(stored) : json('[data-sp-default-draft]');
    draft.subtotal ??= draft.items.reduce((n, i) => n + i.price * i.qty, 0);
    draft.voucherPct ??= draft.voucher ? VOUCHERS[draft.voucher]?.pct ?? 0 : 0;
    draft.discount ??= Math.round(draft.subtotal * draft.voucherPct);
    draft.gift ??= 0;

    if (fromCart) {
        q('qty').textContent = `${draft.items.reduce((n, i) => n + i.qty, 0)} item`;
        q('items').replaceChildren(
            ...draft.items.map((i) => {
                const li = h('li', 'flex items-center gap-3');
                const wrap = h('span', 'relative shrink-0');
                const thumb = h('span', 'block h-16 w-14 overflow-hidden rounded-xl bg-[#dcd8cf]');
                const img = h('img', 'h-full w-full object-cover');
                img.src = i.image;
                img.alt = i.name;
                thumb.appendChild(img);
                wrap.append(thumb, h('span', 'absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1 text-[10px] font-semibold text-white ring-2 ring-[#f4f3ef]', String(i.qty)));
                const mid = h('div', 'min-w-0 flex-1');
                mid.append(h('p', 'truncate text-sm font-medium text-neutral-900', i.name), h('p', 'mt-0.5 text-xs text-neutral-500', `${i.color} · ${i.size}`));
                li.append(wrap, mid, h('p', 'shrink-0 text-sm font-medium text-neutral-900', formatRupiah(i.price * i.qty)));
                return li;
            }),
        );
    }

    q('voucher-pill').hidden = !draft.voucher;
    q('voucher-name').textContent = `${draft.voucher} terpasang`;
    q('voucher-pct').textContent = `-${Math.round(draft.voucherPct * 100)}%`;
    q('subtotal').textContent = formatRupiah(draft.subtotal);
    q('discount-row').hidden = !draft.discount;
    q('discount-label').textContent = `Voucher ${draft.voucher}`;
    q('discount').textContent = `-${formatRupiah(draft.discount)}`;
    q('gift-row').hidden = !draft.gift;

    // ----- State -----
    let addressKey = 'rumah';
    let label = 'Rumah';
    let courierKey = 'express';
    let pin = { x: addresses.rumah?.pin?.[0] ?? 56, y: addresses.rumah?.pin?.[1] ?? 56 };
    let zoom = 1;

    const fee = () => couriers[courierKey]?.fee ?? 0;
    const total = () => draft.subtotal - draft.discount + draft.gift + fee();

    const courierSvg = (paths) =>
        `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

    const renderSummary = () => {
        const c = couriers[courierKey];
        const shipping = q('shipping');
        shipping.textContent = c.fee ? formatRupiah(c.fee) : 'Gratis';
        shipping.classList.toggle('text-[#1e3454]', !c.fee);
        shipping.classList.toggle('text-neutral-900', Boolean(c.fee));

        const totalEl = q('total');
        const text = formatRupiah(total());
        if (totalEl.textContent !== text) {
            totalEl.textContent = text;
            pop(totalEl);
        }

        q('courier-icon').innerHTML = courierSvg(c.icon);
        q('courier-title').textContent = c.deliver ? `${c.name} ke ${label}` : c.name;
        q('courier-eta').textContent = c.eta;
    };

    // ----- Radio-card helper (addresses + couriers) -----
    const ON = ['border-[1.5px]', 'border-neutral-900'];
    const OFF = ['border', 'border-neutral-200', 'hover:border-neutral-400'];
    const paintCards = (cards, isOn) =>
        cards.forEach((card) => {
            const on = isOn(card);
            card.classList.remove(...(on ? OFF : ON));
            card.classList.add(...(on ? ON : OFF));
            card.setAttribute('aria-checked', String(on));
            const radio = $('[data-sp-radio]', card);
            radio.classList.toggle('border-neutral-900', on);
            radio.classList.toggle('border-neutral-300', !on);
            radio.firstElementChild.classList.toggle('hidden', !on);
        });

    // ----- Map -----
    const map = q('map');
    const layer = q('map-layer');
    const pinEl = q('pin');
    const pinTitle = q('pin-title');
    const movePin = (x, y) => {
        pin = { x, y };
        pinEl.style.left = `${x}%`;
        pinEl.style.top = `${y}%`;
        layer.style.transformOrigin = `${x}% ${y}%`;
    };
    const setPinTitle = (text) => (pinTitle.textContent = text || 'Titik pengiriman');

    map.addEventListener('click', (e) => {
        if (e.target.closest('button, form, input')) return;
        const r = map.getBoundingClientRect();
        const x = Math.min(92, Math.max(8, ((e.clientX - r.left) / r.width) * 100));
        const y = Math.min(96, Math.max(30, ((e.clientY - r.top) / r.height) * 100));
        movePin(x, y);
        toast('Titik lokasi diperbarui');
    });

    $$('[data-sp-zoom]', page).forEach((btn) =>
        btn.addEventListener('click', () => {
            zoom = Math.min(2.5, Math.max(1, zoom + (btn.dataset.spZoom === 'in' ? 0.25 : -0.25)));
            layer.style.transformOrigin = `${pin.x}% ${pin.y}%`;
            layer.style.transform = `scale(${zoom})`;
        }),
    );

    q('locate').addEventListener('click', () => {
        const a = addresses[addressKey] ?? addresses.rumah;
        movePin(a.pin[0], a.pin[1]);
        zoom = 1;
        layer.style.transform = 'scale(1)';
        setPinTitle(a.street);
        toast('Lokasi saat ini berhasil ditemukan');
    });

    q('map-search').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = $('input', e.currentTarget);
        const query = input.value.trim();
        if (!query) return;
        // Deterministic dummy "geocoding": hash the query to a spot on the map.
        let hash = 0;
        for (const ch of query) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
        movePin(20 + (hash % 60), 40 + ((hash >> 8) % 50));
        setPinTitle(query);
        input.blur();
        toast(`Lokasi "${query}" ditandai di peta`);
    });

    // ----- Address form -----
    const textarea = field('full');
    const counter = q('counter');
    const updateCounter = () => (counter.textContent = `${textarea.value.length}/200`);
    textarea.addEventListener('input', () => {
        updateCounter();
        setPinTitle(textarea.value.split(',')[0].trim());
    });

    const labels = $$('[data-sp-label]', page);
    const LABEL_ON = ['border-neutral-900', 'bg-neutral-900', 'text-white'];
    const LABEL_OFF = ['border-neutral-200', 'bg-white', 'text-neutral-700', 'hover:border-neutral-400'];
    const setLabel = (value) => {
        label = value;
        labels.forEach((b) => {
            const on = b.dataset.spLabel === value;
            b.classList.remove(...(on ? LABEL_OFF : LABEL_ON));
            b.classList.add(...(on ? LABEL_ON : LABEL_OFF));
            b.setAttribute('aria-checked', String(on));
        });
        renderSummary();
    };
    labels.forEach((b) => b.addEventListener('click', () => setLabel(b.dataset.spLabel)));

    const addressCards = $$('[data-sp-address]', page);
    const selectAddress = (key) => {
        const a = addresses[key];
        if (!a) return;
        addressKey = key;
        paintCards(addressCards, (c) => c.dataset.spAddress === key);
        field('name').value = a.name;
        field('phone').value = a.phone;
        field('province').value = a.province;
        field('city').value = a.city;
        field('district').value = a.district;
        field('postcode').value = a.postcode;
        textarea.value = a.full;
        updateCounter();
        movePin(a.pin[0], a.pin[1]);
        setPinTitle(a.street);
        setLabel(a.label);
    };

    addressCards.forEach((card) => {
        card.addEventListener('click', () => card.dataset.spAddress !== addressKey && selectAddress(card.dataset.spAddress));
        card.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            selectAddress(card.dataset.spAddress);
        });
        $('[data-sp-edit]', card).addEventListener('click', (e) => {
            e.stopPropagation();
            if (card.dataset.spAddress !== addressKey) selectAddress(card.dataset.spAddress);
            textarea.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
            setTimeout(() => textarea.focus({ preventScroll: true }), 350);
        });
    });

    q('new').addEventListener('click', () => {
        addressKey = null;
        paintCards(addressCards, () => false);
        ['name', 'phone', 'postcode', 'note'].forEach((n) => (field(n).value = ''));
        textarea.value = '';
        updateCounter();
        setPinTitle('Alamat baru');
        setLabel('Lainnya');
        const form = q('form');
        form.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        setTimeout(() => field('name').focus({ preventScroll: true }), 350);
    });

    // ----- Couriers -----
    const courierCards = $$('[data-sp-courier]', page);
    const selectCourier = (key) => {
        courierKey = key;
        paintCards(courierCards, (c) => c.dataset.spCourier === key);
        renderSummary();
    };
    courierCards.forEach((card) => {
        card.addEventListener('click', () => selectCourier(card.dataset.spCourier));
        card.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            selectCourier(card.dataset.spCourier);
        });
    });

    // ----- Continue → save the full order → /pesanan-berhasil (later: /pembayaran) -----
    const flagInvalid = (el) => {
        el.classList.add('border-red-400', 'ring-2', 'ring-red-100');
        el.addEventListener('input', () => el.classList.remove('border-red-400', 'ring-2', 'ring-red-100'), { once: true });
    };

    /** Current address + courier as a delivery object (the shape /pembayaran and the order use). */
    const currentDelivery = () => {
        const c = couriers[courierKey];
        const full = textarea.value.trim();
        const district = field('district').value;
        const city = field('city').value;
        const province = field('province').value;
        const cityShort = city.replace(/^(Kota|Kab\.) /, '');
        const postcode = field('postcode').value.trim();
        const street = full.split(',')[0].trim();
        const rawPhone = field('phone').value.trim();
        const digits = rawPhone.replace(/\D/g, '').replace(/^0+/, '').replace(/^62/, '');
        const store_ = 'Safir Store Dago, Jl. Ir. H. Juanda No. 88, Bandung';
        return {
            addressKey,
            addressLabel: label,
            recipient: field('name').value.trim(),
            phone: `+62 ${rawPhone}`,
            phoneDisplay: digits ? `0${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`.replace(/-+$/, '') : '',
            addressLine: c.deliver ? `${street}, ${district}, ${cityShort}, ${province} ${postcode}`.trim() : store_,
            successAddress: c.deliver ? `${street}, ${district}, ${cityShort} ${postcode}`.trim() : store_,
            courier: c.name,
            courierKey,
            fee: c.fee,
            etaLabel: courierKey === 'express' ? 'Estimasi tiba 28–30 Okt 2026' : c.eta,
            note: field('note').value.trim(),
            pin,
            // raw form values so the form can be restored after a reload
            form: { full, district, city, province, postcode, phone: rawPhone, name: field('name').value.trim(), primary: field('primary').checked },
        };
    };

    /** Persist the whole shipping step into safir_checkout_draft (called on every change). */
    const saveDraft = () => {
        const dl = currentDelivery();
        checkoutDraft.merge({
            items: draft.items,
            subtotal: draft.subtotal,
            discount: draft.discount,
            voucherCode: draft.voucher || '',
            discountPercent: Math.round((draft.voucherPct || 0) * 100),
            giftWrap: draft.gift,
            fromCart: Boolean(stored?.fromCart),
            ...checkoutDraft.deliveryPatch(dl),
            addressForm: dl.form,
        });
    };

    // Live-save: address cards, labels, couriers and any form edit.
    addressCards.forEach((c) => c.addEventListener('click', () => setTimeout(saveDraft, 0)));
    courierCards.forEach((c) => c.addEventListener('click', () => setTimeout(saveDraft, 0)));
    labels.forEach((b) => b.addEventListener('click', () => setTimeout(saveDraft, 0)));
    q('new').addEventListener('click', () => setTimeout(saveDraft, 0));
    q('form').addEventListener('input', saveDraft);
    q('form').addEventListener('change', saveDraft);
    map.addEventListener('click', () => setTimeout(saveDraft, 0));

    // ----- Restore a previous visit (reload / back from /pembayaran) -----
    const savedDraft = fromCart ? stored : null;
    if (savedDraft?.courierName) {
        if (savedDraft.addressKey && addresses[savedDraft.addressKey]) {
            selectAddress(savedDraft.addressKey);
        } else {
            addressKey = null;
            paintCards(addressCards, () => false);
        }
        const f = savedDraft.addressForm;
        if (f) {
            field('name').value = f.name ?? '';
            field('phone').value = f.phone ?? '';
            if (f.province) field('province').value = f.province;
            if (f.city) field('city').value = f.city;
            if (f.district) field('district').value = f.district;
            field('postcode').value = f.postcode ?? '';
            textarea.value = f.full ?? '';
            field('primary').checked = f.primary !== false;
            updateCounter();
            setPinTitle(textarea.value.split(',')[0].trim());
        }
        field('note').value = savedDraft.note ?? '';
        if (savedDraft.addressLabel) setLabel(savedDraft.addressLabel);
        if (savedDraft.pin) movePin(savedDraft.pin.x, savedDraft.pin.y);
        if (couriers[savedDraft.courierKey]) selectCourier(savedDraft.courierKey);
    }

    q('continue').addEventListener('click', (e) => {
        const name = field('name').value.trim();
        const full = textarea.value.trim();
        if (!name || !full) {
            if (!name) flagInvalid(field('name'));
            if (!full) flagInvalid(textarea);
            const first = !name ? field('name') : textarea;
            first.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
            setTimeout(() => first.focus({ preventScroll: true }), 350);
            return toast(!name ? 'Nama penerima wajib diisi' : 'Alamat lengkap wajib diisi');
        }

        // Final shipping data → draft; the order itself is placed on /pembayaran.
        saveDraft();
        e.currentTarget.disabled = true;
        e.currentTarget.textContent = 'Memproses…';
        window.location.href = pageUrl('pembayaran');
    });

    renderSummary();
}

/* ---------------- /pembayaran page ---------------- */
const PAY_WINDOW_SECONDS = 15 * 60;
const BANK_APPS = {
    BCA: 'BCA mobile, KlikBCA',
    Mandiri: "Livin' by Mandiri",
    BNI: 'BNI Mobile Banking',
    BRI: 'BRImo',
    Permata: 'PermataMobile X',
    'CIMB Niaga': 'OCTO Mobile',
};

function initPaymentPage() {
    const page = $('[data-payment-page]');
    if (!page) return;

    const q = (name) => $(`[data-pp-${name}]`, page);
    let fallback = null;
    try {
        fallback = JSON.parse(q('default-draft').textContent);
    } catch {
        return;
    }

    // ----- Draft from /keranjang + /pengiriman (fallback: reference order) -----
    const stored = checkoutDraft.read();
    const fromStorage = Boolean(stored?.items?.length);
    const draft = fromStorage ? checkoutDraft.toInternal(stored) : fallback;
    draft.subtotal ??= draft.items.reduce((n, i) => n + i.price * i.qty, 0);
    draft.voucherPct ??= draft.voucher ? VOUCHERS[draft.voucher]?.pct ?? 0 : 0;
    draft.discount ??= Math.round(draft.subtotal * draft.voucherPct);
    draft.gift ??= 0;
    const defined = (o) => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== ''));
    const delivery = { ...fallback.delivery, ...defined(draft.delivery) };
    const total = draft.subtotal - draft.discount + draft.gift + (delivery.fee ?? 0);

    if (fromStorage) {
        q('recipient').textContent = `${delivery.recipient} · ${delivery.phoneDisplay}`;
        q('address').textContent = delivery.addressLine;
        q('courier').textContent = `${delivery.courier} · ${delivery.fee ? formatRupiah(delivery.fee) : 'Gratis'}`;
        q('eta').textContent = delivery.etaLabel;

        q('qty').textContent = `${draft.items.reduce((n, i) => n + i.qty, 0)} item`;
        q('items').replaceChildren(
            ...draft.items.map((i) => {
                const li = h('li', 'flex items-center gap-3');
                const wrap = h('span', 'relative shrink-0');
                const thumb = h('span', 'block h-16 w-14 overflow-hidden rounded-xl bg-[#dcd8cf]');
                const img = h('img', 'h-full w-full object-cover');
                img.src = i.image;
                img.alt = i.name;
                thumb.appendChild(img);
                wrap.append(thumb, h('span', 'absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1 text-[10px] font-semibold text-white ring-2 ring-[#f4f3ef]', String(i.qty)));
                const mid = h('div', 'min-w-0 flex-1');
                mid.append(h('p', 'truncate text-sm font-medium text-neutral-900', i.name), h('p', 'mt-0.5 text-xs text-neutral-500', `${i.color} · ${i.size}`));
                li.append(wrap, mid, h('p', 'shrink-0 text-sm font-medium text-neutral-900', formatRupiah(i.price * i.qty)));
                return li;
            }),
        );

        q('voucher-pill').hidden = !draft.voucher;
        q('voucher-name').textContent = `${draft.voucher} terpasang`;
        q('voucher-pct').textContent = `-${Math.round(draft.voucherPct * 100)}%`;
        q('subtotal').textContent = formatRupiah(draft.subtotal);
        q('discount-row').hidden = !draft.discount;
        q('discount-label').textContent = `Voucher ${draft.voucher}`;
        q('discount').textContent = `-${formatRupiah(draft.discount)}`;
        q('gift-row').hidden = !draft.gift;
        const shipping = q('shipping');
        shipping.textContent = delivery.fee ? formatRupiah(delivery.fee) : 'Gratis';
        shipping.classList.toggle('text-[#1e3454]', !delivery.fee);
        shipping.classList.toggle('text-neutral-900', Boolean(delivery.fee));
        q('total').textContent = formatRupiah(total);

        // Instalment amounts follow the real total.
        $$('[data-pp-tenor-amount]', page).forEach((el) => (el.textContent = `${formatRupiah(Math.ceil(total / Number(el.dataset.ppTenorAmount)))}/bln`));
        q('installment-sub').textContent = `Mulai ${formatRupiah(Math.ceil(total / 12))}/bulan, tenor 3–12 bulan`;
    }

    // ----- Method accordion + options -----
    const cards = $$('[data-pm]', page);
    const choice = { va: 'BCA', ewallet: 'GoPay', installment: '6' };
    let method = 'va';

    const cardLast4 = () => $('[data-pp-card="number"]', page).value.replace(/\D/g, '').slice(-4);
    const methodLabel = () =>
        ({
            va: `${choice.va} Virtual Account`,
            ewallet: choice.ewallet,
            qris: 'QRIS',
            card: cardLast4().length === 4 ? `Kartu •••• ${cardLast4()}` : 'Kartu Kredit / Debit',
            installment: `Cicilan 0% · ${choice.installment} bulan`,
        })[method];

    const renderMethod = () => {
        const label = methodLabel();
        const el = q('method');
        if (el.textContent !== label) {
            el.textContent = label;
            pop(el.parentElement.parentElement, [1.02, 1], 200);
        }
        const icon = $(`[data-pm="${method}"] [data-pm-icon] svg`, page);
        if (icon) q('method-icon').replaceChildren(icon.cloneNode(true));
        q('guide-title').textContent = `Cara bayar dengan ${choice.va} Virtual Account`;
        q('guide-step').textContent = `2. Bayar melalui ${BANK_APPS[choice.va] ?? `${choice.va} mobile`}, atau ATM ${choice.va} sebelum batas waktu.`;
        // Remember the choice in the checkout draft (survives a reload, read when the order is placed).
        if (fromStorage) checkoutDraft.merge({ paymentKey: method, paymentChoice: { ...choice }, paymentMethod: label });
    };

    const setOpen = (card, open) => {
        $('[data-pm-head]', card).setAttribute('aria-expanded', String(open));
        $('[data-pm-chevron]', card).classList.toggle('rotate-180', open);
        const panel = $('[data-pm-panel]', card);
        panel.classList.toggle('grid-rows-[1fr]', open);
        panel.classList.toggle('grid-rows-[0fr]', !open);
    };

    const selectMethod = (key) => {
        method = key;
        cards.forEach((card) => {
            const on = card.dataset.pm === key;
            card.classList.toggle('border-[1.5px]', on);
            card.classList.toggle('border-neutral-900', on);
            card.classList.toggle('border', !on);
            card.classList.toggle('border-neutral-200/80', !on);
            card.classList.toggle('hover:border-neutral-400', !on);
            const head = $('[data-pm-head]', card);
            head.setAttribute('aria-checked', String(on));
            const radio = $('[data-pm-radio]', card);
            radio.classList.toggle('border-neutral-900', on);
            radio.classList.toggle('border-neutral-300', !on);
            radio.firstElementChild.classList.toggle('hidden', !on);
            const icon = $('[data-pm-icon]', card);
            icon.classList.toggle('bg-[#e4ecf4]', on);
            icon.classList.toggle('text-[#1e3454]', on);
            icon.classList.toggle('bg-neutral-100', !on);
            icon.classList.toggle('text-neutral-700', !on);
            setOpen(card, on);
        });
        renderMethod();
    };

    cards.forEach((card) => {
        $('[data-pm-head]', card).addEventListener('click', () => {
            if (card.dataset.pm === method) {
                // Clicking the selected method just folds/unfolds its details.
                setOpen(card, $('[data-pm-head]', card).getAttribute('aria-expanded') !== 'true');
            } else {
                selectMethod(card.dataset.pm);
            }
        });

        const options = $$('[data-pm-option]', card);
        const ON = ['border-[1.5px]', 'border-[#1e3454]', 'bg-[#e4ecf4]/60'];
        const OFF = ['border', 'border-neutral-200', 'bg-white', 'hover:border-neutral-400'];
        options.forEach((opt) =>
            opt.addEventListener('click', () => {
                choice[card.dataset.pm] = opt.dataset.pmOption;
                options.forEach((o) => {
                    const on = o === opt;
                    o.classList.remove(...(on ? OFF : ON));
                    o.classList.add(...(on ? ON : OFF));
                    o.setAttribute('aria-checked', String(on));
                    $('[data-pm-check]', o)?.classList.toggle('hidden', !on);
                });
                renderMethod();
            }),
        );
    });

    // Card inputs: light formatting.
    const cardNumber = $('[data-pp-card="number"]', page);
    const cardExpiry = $('[data-pp-card="expiry"]', page);
    const cardCvv = $('[data-pp-card="cvv"]', page);
    cardNumber.addEventListener('input', () => {
        cardNumber.value = cardNumber.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
        renderMethod();
    });
    cardExpiry.addEventListener('input', () => {
        const v = cardExpiry.value.replace(/\D/g, '').slice(0, 4);
        cardExpiry.value = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
    });
    cardCvv.addEventListener('input', () => (cardCvv.value = cardCvv.value.replace(/\D/g, '').slice(0, 4)));

    // ----- Countdown -----
    const payBtn = q('pay');
    const timerEl = q('timer');
    let remaining = PAY_WINDOW_SECONDS;
    let expired = false;
    const tick = () => {
        const m = Math.floor(remaining / 60);
        const s = remaining % 60;
        timerEl.textContent = `${pad2(m)}:${pad2(s)}`;
        if (remaining <= 0) {
            clearInterval(timer);
            expired = true;
            timerEl.classList.add('text-red-600');
            payBtn.disabled = true;
            toast('Waktu pembayaran habis. Silakan ulangi dari halaman pengiriman.');
            return;
        }
        remaining -= 1;
    };
    const timer = setInterval(tick, 1000);
    tick();

    // ----- Terms checkbox gates the button -----
    const agree = q('agree');
    const syncPay = () => (payBtn.disabled = expired || !agree.checked);
    agree.addEventListener('change', () => {
        syncPay();
        if (!agree.checked) toast('Setujui Syarat & Ketentuan untuk melanjutkan pembayaran');
    });

    // ----- Pay → save order → /pesanan-berhasil -----
    payBtn.addEventListener('click', () => {
        if (payBtn.disabled) return;
        if (!agree.checked) return toast('Setujui Syarat & Ketentuan terlebih dahulu');
        if (method === 'card') {
            const digits = cardNumber.value.replace(/\D/g, '');
            if (digits.length < 16 || !/^\d{2}\/\d{2}$/.test(cardExpiry.value) || cardCvv.value.length < 3) {
                cardNumber.focus();
                return toast('Lengkapi data kartu (nomor, masa berlaku, CVV)');
            }
        }

        payBtn.disabled = true;
        q('pay-label').textContent = 'Memproses pembayaran...';
        q('pay-icon').innerHTML =
            '<svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
        clearInterval(timer);

        setTimeout(() => {
            const paidAt = nowWIB();
            const order = buildPlacedOrder(
                {
                    chosen: draft.items,
                    subtotal: draft.subtotal,
                    discount: draft.discount,
                    voucher: draft.voucher,
                    gift: draft.gift,
                    shipping: delivery.fee ?? 0,
                    total,
                },
                methodLabel(),
            );
            order.id = orderStore.newId(paidAt);
            Object.assign(order, {
                status: 'dikemas',
                note: 'Pembayaran diterima · pesanan sedang dikemas, dikirim maks. 1×24 jam',
                discountLabel: draft.voucher ? `Voucher ${draft.voucher}` : 'Diskon',
                resi: newResi(),
                createdAt: paidAt.toISOString(),
                recipient: delivery.recipient,
                phone: delivery.phone,
                addressLabel: delivery.addressLabel,
                address: delivery.successAddress,
                fullAddress: delivery.addressLine,
                courier: delivery.courier,
                courierKey: delivery.courierKey,
                courierNote: delivery.note,
                pin: delivery.pin,
                timeline: [
                    timelineEntry('Pesanan sedang dikemas', 'Dikemas dengan pouch linen Safir yang bisa dipakai ulang.', paidAt),
                    timelineEntry('Pembayaran diterima', `${methodLabel()} · ${formatRupiah(total)}`, paidAt),
                    timelineEntry('Pesanan dibuat', `No. pesanan #${order.id}`, paidAt),
                ],
            });

            // New order on top of safir_orders + mark it active for /pesanan-berhasil and /lacak-pesanan.
            orderStore.add(order);
            orderStore.setActive(order.id);

            // Purchased lines leave safir_cart (badge updates everywhere); the checkout draft is consumed.
            if (fromStorage && draft.fromCart) {
                const ids = new Set(draft.items.map((i) => i.id));
                cart.items = cart.items.filter((i) => !ids.has(i.id));
                cart.save();
            }
            checkoutDraft.clear();
            window.location.href = pageUrl('pesanan-berhasil');
        }, 700);
    });

    // Restore the method picked earlier (reload) — or pre-select the category chosen on /keranjang.
    const CATEGORY_TO_METHOD = { 'Virtual Account': 'va', 'Transfer Bank': 'va', 'E-Wallet': 'ewallet', QRIS: 'qris', 'Kartu Kredit': 'card', 'Cicilan 0%': 'installment' };
    const savedKey = draft.paymentKey ?? CATEGORY_TO_METHOD[draft.payment];
    if (fromStorage && savedKey && savedKey !== method && $(`[data-pm="${savedKey}"]`, page)) selectMethod(savedKey);
    if (fromStorage && draft.paymentChoice) {
        Object.entries(draft.paymentChoice).forEach(([key, value]) => {
            $(`[data-pm="${key}"] [data-pm-option="${value}"]`, page)?.click();
        });
        if (savedKey && savedKey !== method) selectMethod(savedKey);
    }

    renderMethod();
}

/* ---------------- /lacak-pesanan page ---------------- */
const TRACK_REF_ID = 'SFR-261026-0148';

/** "26 Okt 2026" → Date */
function parseDateLabel(label) {
    const [d, m, y] = String(label ?? '').split(' ');
    const month = MONTHS_ID.indexOf(m);
    return month < 0 ? new Date() : new Date(Number(y), month, Number(d));
}

const orderTotal = (o) => o.total ?? o.items.reduce((n, i) => n + i.price * i.qty, 0) - (o.discount || 0) + (o.gift || 0) + (o.shipping || 0);

/** History for orders that never stored one (seed orders), newest first — derived from the status. */
function defaultTimeline(o) {
    const d0 = parseDateLabel(o.dateLabel);
    const at = (days, time, title, desc) => ({ date: `${dayMonth(addDays(d0, days))} ${addDays(d0, days).getFullYear()}`, time: `${time} WIB`, title, desc });
    const created = at(0, '10:21', 'Pesanan dibuat', `No. pesanan #${o.id}`);
    const paid = at(0, '10:24', 'Pembayaran diterima', `${o.payment} · ${formatRupiah(orderTotal(o))}`);
    const packed = at(0, '16:40', 'Pesanan dikemas & siap dikirim', 'Dikemas dengan pouch linen Safir yang bisa dipakai ulang.');
    const departed = at(1, '08:15', 'Paket diberangkatkan dari Gudang Safir Jakarta', 'Menuju hub Bandung via jalur darat.');
    const transit = at(1, '14:05', 'Paket transit di Hub Bandung (Gedebage)', 'Paket akan diantar oleh kurir besok pagi.');
    switch (o.status) {
        case 'belum-bayar':
            return [at(0, '10:22', 'Menunggu pembayaran', o.note), created];
        case 'dikemas':
            return [at(0, '10:30', 'Pesanan sedang dikemas', 'Dikemas dengan pouch linen Safir yang bisa dipakai ulang.'), paid, created];
        case 'dikirim':
            return [transit, departed, packed, paid, created];
        case 'selesai':
            return [at(3, '11:40', 'Paket diterima', `${o.note}. Terima kasih telah berbelanja di SAFIR.`), at(3, '08:30', 'Paket diantar kurir', 'Kurir Safir Express menuju alamat tujuan.'), transit, departed, packed, paid, created];
        case 'dibatalkan':
            return [at(0, '12:00', 'Pesanan dibatalkan', o.note), created];
        default:
            return [created];
    }
}

function initTrackPage() {
    const page = $('[data-track-page]');
    if (!page) return;
    const q = (name) => $(`[data-tr-${name}]`, page);

    // Which order? ?order=<id> → safir_active_order_id → reference #SFR-261026-0148 (all looked up in safir_orders).
    const param = new URLSearchParams(window.location.search).get('order');
    const order = orderStore.get(param) ?? orderStore.get(orderStore.activeId()) ?? orderStore.get(TRACK_REF_ID);
    const id = order?.id ?? TRACK_REF_ID;
    if (order) orderStore.setActive(id);
    const resi = order?.resi ?? `SFX-${id.replace(/\D/g, '').padEnd(12, '0').slice(0, 4)}-${id.replace(/\D/g, '').padEnd(12, '0').slice(4, 8)}-${id.replace(/\D/g, '').padEnd(12, '0').slice(8, 12)}`;

    // The reference shipment in its original state is exactly what Blade renders — keep it pixel-identical.
    const isReference = !order || (id === TRACK_REF_ID && order.status === 'dikirim');

    if (!isReference) {
        const svg = (paths) =>
            `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
        const CHECK = '<path d="M20 6 9 17l-5-5"/>';
        const HOME = '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
        const status = order.status;
        const d0 = parseDateLabel(order.dateLabel);
        const dm = (n) => dayMonth(addDays(d0, n));
        const longDate = (n) => addDays(d0, n).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        const pickup = order.courierKey === 'pickup';

        // ----- Header -----
        q('crumb').textContent = `#${id}`;
        q('id').textContent = `#${id}`;
        q('date').textContent = order.dateLabel;
        q('badge-text').textContent = { 'belum-bayar': 'Menunggu Pembayaran', dikemas: 'Sedang Dikemas', dikirim: 'Dalam Perjalanan', selesai: 'Pesanan Selesai', dibatalkan: 'Dibatalkan' }[status] ?? 'Diproses';
        if (status === 'dibatalkan') {
            const badge = q('badge');
            badge.classList.remove('bg-[#e4ecf4]', 'text-[#1e3454]');
            badge.classList.add('bg-neutral-100', 'text-neutral-600');
            badge.firstElementChild?.classList.replace('bg-[#1e3454]', 'bg-neutral-500');
        }

        // ----- Hero -----
        const hero = {
            'belum-bayar': ['Batas pembayaran', order.note?.replace(/^Bayar sebelum /, '').split(' · ')[0] ?? '—', 'Selesaikan pembayaran agar pesananmu segera kami proses.'],
            dikemas: ['Estimasi tiba', pickup ? 'Siap diambil besok' : order.arriveRange ?? longDate(2), pickup ? 'Pesananmu sedang disiapkan dan bisa diambil di Safir Store Dago mulai pukul 10:00.' : 'Pesananmu sedang dikemas di Gudang Safir Jakarta dan akan dikirim maks. 1×24 jam.'],
            dikirim: ['Estimasi tiba', order.arriveRange ?? longDate(2), 'Paketmu sedang dalam perjalanan bersama kurir Safir Express.'],
            selesai: ['Diterima', (order.note ?? '').replace(/^Pesanan diterima pada /, '') || longDate(3), 'Paket sudah diterima. Terima kasih telah berbelanja di SAFIR.'],
            dibatalkan: ['Status', 'Pesanan dibatalkan', order.note ?? 'Pesanan ini dibatalkan.'],
        }[status];
        if (hero) {
            q('eta-label').textContent = hero[0];
            q('eta').textContent = hero[1];
            q('eta-sub').textContent = hero[2];
        }
        q('courier').textContent = order.courier ?? 'Safir Express';
        q('resi').textContent = status === 'belum-bayar' || status === 'dibatalkan' ? '—' : resi;

        // ----- Stepper (Dibuat · Dibayar · Dikemas · Dikirim · Tiba) -----
        const reached = { 'belum-bayar': 0, dikemas: 2, dikirim: 3, selesai: 4, dibatalkan: 0 }[status] ?? 0;
        const created = order.paidShort ?? `${dm(0)}, 10:21`;
        const times = [
            created,
            status === 'belum-bayar' ? 'Menunggu' : status === 'dibatalkan' ? 'Dibatalkan' : order.paidShort ?? `${dm(0)}, 10:24`,
            reached > 2 ? `${dm(0)}, 16:40` : reached === 2 ? 'Sedang diproses' : '—',
            reached >= 3 ? `${dm(1)}, 08:15` : order.shipEta ?? `Est. ${dm(1)}`,
            reached === 4 ? `${dm(3)}` : order.arriveEta ?? `Est. ${dm(2)}`,
        ];
        const icons = [CHECK, CHECK, ORDER_ICONS.box, ORDER_ICONS.truck, HOME];
        $$('[data-tr-step]', page).forEach((li, i) => {
            const state = i < reached || (status === 'selesai' && i === 4) ? 'done' : i === reached && status !== 'dibatalkan' && status !== 'belum-bayar' ? 'current' : i === 0 ? 'done' : 'todo';
            li.dataset.state = state;
            const dot = $('[data-tr-dot]', li);
            dot.className = `relative flex h-9 w-9 items-center justify-center rounded-full ${
                { done: 'bg-white text-[#1e3454]', current: 'bg-white text-[#1e3454] ring-4 ring-white/20', todo: 'border border-white/30 bg-white/15 text-white/70' }[state]
            }`;
            dot.innerHTML = svg(state === 'done' ? CHECK : icons[i]);
            const line = $('[data-tr-line]', li);
            if (line) {
                line.classList.toggle('bg-white', state === 'done');
                line.classList.toggle('bg-white/25', state !== 'done');
            }
            $('[data-tr-step-label]', li).classList.toggle('text-white/60', state === 'todo');
            const time = $('[data-tr-step-time]', li);
            time.textContent = times[i];
            time.classList.toggle('text-white/50', state === 'todo');
            time.classList.toggle('text-white/60', state !== 'todo');
        });

        // ----- Map -----
        const routeAll = q('route-all');
        const tip = q('tooltip');
        if (status === 'dikirim') {
            // same as the reference: travelled to the Bandung hub
        } else {
            q('route-done').setAttribute('hidden', '');
            q('route-todo').setAttribute('hidden', '');
            routeAll.removeAttribute('hidden');
            tip.classList.remove('-translate-x-[85%]');
            if (status === 'selesai') {
                routeAll.setAttribute('stroke', '#1e3454');
                routeAll.removeAttribute('stroke-dasharray');
                Object.assign(q('truck').style, { left: '93%', top: '27%' });
                tip.classList.add('-translate-x-full');
                Object.assign(tip.style, { left: '90%', top: '40%' });
                q('tooltip-title').textContent = 'Tiba di tujuan';
                q('tooltip-sub').textContent = order.note ?? 'Paket diterima';
            } else {
                q('origin-label').hidden = true;
                Object.assign(q('truck').style, { left: '14.4%', top: '73%' });
                Object.assign(tip.style, { left: '19%', top: '30%' });
                q('tooltip-title').textContent = 'Gudang Safir (Jakarta Barat)';
                q('tooltip-sub').textContent = { 'belum-bayar': 'Menunggu pembayaran', dibatalkan: 'Pesanan dibatalkan', dikemas: `Sedang dikemas · ${created}` }[status] ?? '';
            }
        }

        // ----- History -----
        const history = order.timeline ?? defaultTimeline(order);
        q('updated').textContent = history[0] ? `${history[0].date.replace(/ \d{4}$/, '')}, ${history[0].time.replace(' WIB', '')}` : created;
        q('history').replaceChildren(
            ...history.map((e, i) => {
                const li = h('li', 'relative flex gap-0 pb-6 last:pb-0');
                const when = h('div', 'w-24 shrink-0 pr-4 text-right');
                when.append(h('p', 'text-[11px] font-medium text-neutral-900', e.date), h('p', 'text-[10px] text-neutral-400', e.time));
                const rail = h('div', 'relative flex w-5 shrink-0 justify-center');
                if (i < history.length - 1) rail.appendChild(h('span', 'absolute top-3 bottom-[-1.5rem] w-px bg-neutral-200'));
                rail.appendChild(h('span', `relative mt-1 h-3 w-3 rounded-full ${i === 0 ? 'bg-[#1e3454] ring-4 ring-[#e4ecf4]' : 'border-2 border-neutral-300 bg-white'}`));
                const body = h('div', 'min-w-0 flex-1 pl-3');
                body.append(h('p', `text-sm ${i === 0 ? 'font-medium text-neutral-900' : 'text-neutral-800'}`, e.title), h('p', 'mt-0.5 text-xs text-neutral-500', e.desc ?? ''));
                li.append(when, rail, body);
                return li;
            }),
        );

        // ----- Package + address -----
        const qty = order.items.reduce((n, i) => n + i.qty, 0);
        q('weight').textContent = `${qty} item · ${(qty * 0.3).toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg`;
        q('items').replaceChildren(
            ...order.items.map((i) => {
                const li = h('li', 'flex items-center gap-3');
                const thumb = h('span', 'h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-[#dcd8cf]');
                const img = h('img', 'h-full w-full object-cover');
                img.src = i.image;
                img.alt = i.name;
                thumb.appendChild(img);
                const mid = h('div', 'min-w-0');
                mid.append(h('p', 'truncate text-sm font-medium text-neutral-900', i.name), h('p', 'mt-0.5 text-xs text-neutral-500', `${i.color} · ${i.size} · ${i.qty}×`));
                li.append(thumb, mid);
                return li;
            }),
        );
        q('total').textContent = formatRupiah(orderTotal(order));

        if (order.recipient || order.phone) {
            const phoneDigits = (order.phone ?? '').replace(/\D/g, '').replace(/^62/, '');
            const phone = phoneDigits ? `0${phoneDigits.slice(0, 3)}-${phoneDigits.slice(3, 7)}-${phoneDigits.slice(7)}` : '0812-3456-7890';
            q('recipient').textContent = `${order.recipient ?? 'Raka Pratama'} · ${phone}`;
        }
        if (order.fullAddress || order.address) q('address').textContent = order.fullAddress ?? order.address;

        // ----- Confirm button -----
        if (status === 'selesai') {
            const btn = q('confirm');
            btn.textContent = 'Pesanan Telah Diterima';
            btn.classList.remove('bg-[#e6e4de]', 'text-neutral-500');
            btn.classList.add('bg-emerald-50', 'text-emerald-700');
            q('confirm-hint').textContent = order.note ?? 'Pesanan sudah diterima.';
        } else if (status === 'dibatalkan') {
            q('confirm-hint').textContent = 'Pesanan ini dibatalkan.';
        }
    }

    // ----- Copy + share -----
    q('copy-id').addEventListener('click', async () => toast((await copyText(id)) ? 'Nomor pesanan disalin' : `Salin manual: ${id}`));
    q('copy-resi').addEventListener('click', async () => {
        const value = q('resi').textContent.trim();
        if (value === '—') return toast('Nomor resi tersedia setelah pesanan dikirim');
        toast((await copyText(value)) ? 'Nomor resi disalin' : `Salin manual: ${value}`);
    });
    q('share').addEventListener('click', async () => {
        const url = `${pageUrl('lacak-pesanan')}?order=${encodeURIComponent(id)}`;
        toast((await copyText(url)) ? 'Tautan pelacakan berhasil disalin' : url);
    });
}

/* ---------------- /pesanan-berhasil page ---------------- */
function initSuccessPage(overlays) {
    const page = $('[data-success-page]');
    if (!page) return;

    // The active order (set by /pembayaran) from safir_orders; fallback: reference order #SFR-261026-0148.
    let order = orderStore.get(orderStore.activeId());
    const fromCheckout = Boolean(order?.id && order.items?.length && order.paidAt && order.id !== TRACK_REF_ID);
    if (!fromCheckout) {
        try {
            order = JSON.parse($('[data-success-default]', page).textContent);
        } catch {
            return;
        }
    }

    const set = (sel, text) => $$(sel, page).forEach((el) => (el.textContent = text));

    // The Blade markup already shows the reference order; only re-render for a real checkout.
    if (fromCheckout) {
        set('[data-os-id]', `#${order.id}`);
        set('[data-os-paid]', order.paidAt);
        set('[data-os-total]', formatRupiah(order.total));
        set('[data-os-paidshort]', order.paidShort);
        set('[data-os-shipeta]', order.shipEta);
        set('[data-os-arriveeta]', order.arriveEta);
        set('[data-os-arriverange]', order.arriveRange);
        set('[data-os-method]', order.payment);
        set('[data-os-subtotal]', formatRupiah(order.subtotal));
        set('[data-os-qty]', `${order.items.reduce((n, i) => n + i.qty, 0)} item`);

        $('[data-os-discount-row]', page).hidden = !order.discount;
        set('[data-os-discount-label]', order.voucher ? `Voucher ${order.voucher}` : 'Diskon');
        set('[data-os-discount]', `-${formatRupiah(order.discount)}`);
        $('[data-os-gift-row]', page).hidden = !order.gift;
        set('[data-os-shipping]', order.shipping ? formatRupiah(order.shipping) : 'Gratis');
        // Set by /pengiriman (older snapshots keep the reference values).
        if (order.courier) set('[data-os-courier]', order.courier);
        if (order.recipient) set('[data-os-recipient]', order.recipient);
        if (order.address) set('[data-os-address]', order.address);

        $('[data-os-items]', page).replaceChildren(
            ...order.items.map((i) => {
                const li = h('li', 'flex items-center gap-4 py-4 last:pb-0');
                const thumb = h('span', 'h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#dcd8cf]');
                const img = h('img', 'h-full w-full object-cover');
                img.src = i.image;
                img.alt = i.name;
                thumb.appendChild(img);
                const mid = h('div', 'min-w-0 flex-1');
                mid.append(h('p', 'truncate text-sm font-medium text-neutral-900', i.name), h('p', 'mt-0.5 text-xs text-neutral-500', `${i.color} · ${i.size} · ${i.qty}×`));
                li.append(thumb, mid, h('p', 'shrink-0 text-sm font-medium text-neutral-900', formatRupiah(i.price * i.qty)));
                return li;
            }),
        );
    }

    // "Lacak Pesanan →" opens the tracking page for exactly this order.
    const trackLink = $('[data-os-track-link]', page);
    if (trackLink) trackLink.href = `${pageUrl('lacak-pesanan')}?order=${encodeURIComponent(order.id)}`;
    trackLink?.addEventListener('click', () => orderStore.setActive(order.id));

    $('[data-os-copy]', page)?.addEventListener('click', async () => {
        const ok = await copyText(order.id);
        toast(ok ? 'Nomor pesanan disalin' : `Salin manual: ${order.id}`);
    });

    $('[data-os-invoice]', page)?.addEventListener('click', () => toast(`Mengunduh Invoice #${order.id}.pdf...`));

    $('[data-os-track]', page)?.addEventListener('click', () => {
        const modal = $('[data-overlay="success-track"]');
        if (!modal) return;
        $('[data-m-eyebrow]', modal).textContent = `#${order.id}`;

        const summary = h('div', 'flex items-center justify-between gap-4 rounded-2xl bg-[#f4f3ef] px-4 py-3 text-sm');
        const left = h('div');
        left.append(
            h('p', 'text-xs text-neutral-500', 'Kurir · No. resi'),
            h('p', 'mt-0.5 font-medium text-neutral-900', `Safir Express · SFX${order.id.replace(/\D/g, '').slice(-8)}`),
        );
        const pill = h('span', `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${ORDER_STATUS.dikemas.cls}`);
        pill.innerHTML = svgIcon(ORDER_STATUS.dikemas.icon);
        pill.append(ORDER_STATUS.dikemas.label);
        summary.append(left, pill);

        const timeline = renderTrackTimeline([
            { title: 'Pesanan dibuat & pembayaran diterima', time: `${order.paidShort} WIB · ${order.payment}`, state: 'done' },
            { title: 'Dikemas di gudang Safir, Jakarta', time: 'Sedang diproses', state: 'current' },
            { title: 'Diserahkan ke kurir Safir Express', time: order.shipEta, state: 'todo' },
            { title: 'Dalam perjalanan ke Bandung', time: 'Menunggu pickup kurir', state: 'todo' },
            { title: 'Tiba di tujuan', time: order.arriveEta, state: 'todo' },
        ]);

        const address = h('div', 'mt-6 flex items-start gap-3 border-t border-neutral-100 pt-5');
        address.insertAdjacentHTML('afterbegin', svgIcon('pin', 'mt-0.5 h-4 w-4 shrink-0 text-neutral-500'));
        const box = h('div');
        box.append(h('p', 'text-xs text-neutral-500', 'Alamat pengiriman'), h('p', 'mt-0.5 text-sm text-neutral-900', 'Raka Pratama · Jl. Dago Asri No. 12, Coblong, Bandung 40135'));
        address.appendChild(box);

        $('[data-m-body]', modal).replaceChildren(summary, timeline, address);
        overlays.open('success-track', $('[data-os-track]', page));
    });
}

function initOrdersPage(overlays) {
    const page = $('[data-orders-page]');
    if (!page) return;

    // ----- State: everything comes from safir_orders (seeded once, new orders prepended by /pembayaran) -----
    let orders = orderStore.all();
    const persist = (o) => orderStore.update(o.id, { status: o.status, note: o.note, timeline: o.timeline });

    const subtotalOf = (o) => o.items.reduce((n, i) => n + i.price * i.qty, 0);
    const totalOf = (o) => subtotalOf(o) - (o.discount || 0) + (o.gift || 0) + (o.shipping || 0);
    const qtyOf = (o) => o.items.reduce((n, i) => n + i.qty, 0);
    const variantOf = (i) => (i.size && i.size !== 'One Size' ? `${i.color}, ${i.size}` : i.color);
    const short = (o) => o.dateLabel.replace(/ \d{4}$/, '');

    const today = new Date(`${page.dataset.today}T00:00:00`);
    const daysAgo = (o) => Math.round((today - new Date(`${o.date}T00:00:00`)) / 86400000);

    let tab = 'semua';
    let query = '';
    let range = '90';

    const list = $('[data-orders-list]', page);
    const empty = $('[data-orders-empty]', page);
    const template = $('[data-order-template]', page);
    const tabs = $$('[data-orders-tab]', page);

    const inRange = (o) => range === 'all' || daysAgo(o) <= Number(range);
    const matchesQuery = (o) => {
        if (!query) return true;
        const hay = `${o.id} #${o.id} ${o.items.map((i) => i.name).join(' ')}`.toLowerCase();
        return query.split(/\s+/).every((t) => hay.includes(t));
    };

    // ----- Buttons -----
    const btn = (label, kind, onClick) => {
        const cls = {
            outline: 'rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition hover:border-neutral-900',
            solid: 'rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 active:scale-[0.98]',
            link: 'px-2 py-2.5 text-xs text-neutral-600 underline underline-offset-4 transition hover:text-neutral-900',
        }[kind];
        const b = h('button', cls, label);
        b.type = 'button';
        b.addEventListener('click', onClick);
        return b;
    };

    // ----- Card rendering -----
    const renderCard = (o) => {
        const li = template.content.firstElementChild.cloneNode(true);
        li.dataset.id = o.id;
        const q = (n) => $(`[data-o-${n}]`, li);
        const st = ORDER_STATUS[o.status];

        q('id').textContent = `#${o.id}`;
        q('date').textContent = o.dateLabel;
        q('copy').setAttribute('aria-label', `Salin nomor pesanan ${o.id}`);
        q('copy').addEventListener('click', async () => {
            const ok = await copyText(o.id);
            toast(ok ? 'Nomor pesanan disalin' : `Salin manual: ${o.id}`);
        });

        const status = q('status');
        status.className += ` ${st.cls}`;
        status.innerHTML = svgIcon(st.icon);
        status.append(st.label);

        // Stacked thumbnails (max 3), first one on top.
        const thumbs = q('thumbs');
        o.items.slice(0, 3).forEach((item, i) => {
            const wrap = h('span', `relative block h-20 w-16 overflow-hidden rounded-xl border-2 border-white bg-[#dcd8cf] shadow-sm ${i ? '-ml-10' : ''}`);
            wrap.style.zIndex = String(10 - i);
            const img = h('img', 'h-full w-full object-cover');
            img.src = item.image;
            img.alt = i ? '' : item.name;
            img.loading = 'lazy';
            wrap.appendChild(img);
            thumbs.appendChild(wrap);
        });

        const first = o.items[0];
        q('title').textContent = first.name;
        q('sub').textContent =
            o.items.length > 1
                ? `+ ${o.items.length - 1} produk lainnya · ${qtyOf(o)} item`
                : `${variantOf(first)} · ${qtyOf(o)} item`;
        q('total').textContent = formatRupiah(totalOf(o));

        // Footer note + actions depend on the status.
        const note = q('note');
        const noteIcon = { dikirim: 'truck', 'belum-bayar': 'clock', dikemas: 'box' }[o.status];
        note.className += o.status === 'belum-bayar' ? ' font-medium text-[#b84a14]' : ' text-neutral-500';
        if (noteIcon) note.innerHTML = svgIcon(noteIcon);
        note.append(o.note);

        const actions = q('actions');
        if (o.status === 'belum-bayar') {
            actions.append(btn('Batalkan Pesanan', 'link', () => cancel(o)), btn('Bayar Sekarang', 'solid', () => openPay(o)));
        } else if (o.status === 'dikirim' || o.status === 'dikemas') {
            actions.append(btn('Lihat Detail', 'outline', () => openDetail(o)), btn('Lacak Pesanan', 'solid', () => trackOrder(o)));
        } else {
            actions.append(btn('Lihat Detail', 'outline', () => openDetail(o)), btn('Beli Lagi', 'solid', () => buyAgain(o)));
        }
        return li;
    };

    const render = ({ animate = false } = {}) => {
        const ranged = orders.filter(inRange);

        // Tab counters (within the selected time range).
        tabs.forEach((t) => {
            const key = t.dataset.ordersTab;
            const n = key === 'semua' ? ranged.length : ranged.filter((o) => o.status === key).length;
            const count = $('[data-orders-count]', t);
            if (count.textContent !== String(n) && count.dataset.ready) pop(count, [1.25, 1], 220);
            count.textContent = n;
            count.dataset.ready = '1';
            const on = key === tab;
            t.setAttribute('aria-selected', String(on));
            t.classList.toggle('border-neutral-900', on);
            t.classList.toggle('font-medium', on);
            t.classList.toggle('text-neutral-900', on);
            t.classList.toggle('border-transparent', !on);
            t.classList.toggle('text-neutral-500', !on);
            count.classList.toggle('bg-neutral-900', on);
            count.classList.toggle('text-white', on);
            count.classList.toggle('bg-neutral-100', !on);
            count.classList.toggle('text-neutral-600', !on);
        });

        // Sidebar "Pesanan Saya" badge = orders waiting for payment.
        const pending = orders.filter((o) => o.status === 'belum-bayar').length;
        const pendingEl = $('[data-orders-pending]');
        if (pendingEl) {
            pendingEl.hidden = pending === 0;
            pendingEl.textContent = pending;
        }

        const visible = ranged.filter((o) => (tab === 'semua' || o.status === tab) && matchesQuery(o));
        list.replaceChildren(...visible.map(renderCard));
        empty.hidden = visible.length > 0;
        $('[data-orders-empty-title]', empty).textContent = query
            ? `Tidak ada pesanan yang cocok dengan "${query}"`
            : 'Belum ada pesanan di sini';

        if (animate && !prefersReducedMotion()) {
            [...list.children].forEach((li, i) =>
                li.animate(
                    [
                        { opacity: 0, transform: 'translate3d(0, 12px, 0)' },
                        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                    ],
                    { duration: 380, delay: i * 50, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
                ),
            );
        }
    };

    const flashCard = (o) => {
        const li = $$('[data-order]', list).find((el) => el.dataset.id === o.id);
        if (li) pop($('[data-o-status]', li), [1.15, 1], 260);
    };

    // ----- Actions -----
    const setStatus = (o, status, note) => {
        // Keep the tracking history in sync with the status change.
        const history = o.timeline ?? defaultTimeline(o);
        const entries =
            status === 'dikemas'
                ? [timelineEntry('Pesanan sedang dikemas', 'Dikemas dengan pouch linen Safir yang bisa dipakai ulang.'), timelineEntry('Pembayaran diterima', `${o.payment} · ${formatRupiah(totalOf(o))}`)]
                : status === 'dibatalkan'
                  ? [timelineEntry('Pesanan dibatalkan', 'Dibatalkan oleh pembeli sebelum pembayaran.')]
                  : [];
        o.timeline = [...entries, ...history];
        o.status = status;
        o.note = note;
        persist(o);
        render();
        flashCard(o);
    };

    const cancel = (o) => {
        setStatus(o, 'dibatalkan', 'Dibatalkan oleh pembeli');
        toast('Pesanan berhasil dibatalkan');
    };

    const buyAgain = (o) => {
        const catalog = new Map(catalogProducts().map((el) => [el.dataset.name, el.dataset]));
        o.items.forEach((item) => {
            const c = catalog.get(item.name);
            for (let n = 0; n < item.qty; n++) {
                cart.add({
                    name: item.name,
                    size: item.size,
                    color: item.color,
                    price: c ? parseRupiah(c.price) : item.price,
                    compare: c ? parseRupiah(c.compare) : item.price,
                    category: c?.category ?? '',
                    image: item.image,
                });
            }
        });
        toast('Produk ditambahkan ke keranjang', {
            label: 'Lihat',
            onClick: () => (window.location.href = $('a[data-cart-button], [data-overlay="cart"] a[href$="/keranjang"]')?.href ?? '/keranjang'),
        });
    };

    // ----- Modals -----
    const modal = (name) => $(`[data-overlay="order-${name}"]`);
    const fillModal = (name, o, body, footer) => {
        const m = modal(name);
        $('[data-m-eyebrow]', m).textContent = `#${o.id}`;
        $('[data-m-body]', m).replaceChildren(...body);
        $('[data-m-footer]', m).replaceChildren(...footer);
        overlays.open(`order-${name}`);
    };
    const closeBtn = () => {
        const b = btn('Tutup', 'outline', () => overlays.close());
        b.classList.add('w-full');
        return b;
    };
    const infoRow = (icon, label, value) => {
        const row = h('div', 'flex items-start gap-3');
        row.insertAdjacentHTML('afterbegin', svgIcon(icon, 'mt-0.5 h-4 w-4 shrink-0 text-neutral-500'));
        const box = h('div');
        box.append(h('p', 'text-xs text-neutral-500', label), h('p', 'mt-0.5 text-sm text-neutral-900', value));
        row.appendChild(box);
        return row;
    };

    // Orders that have a full tracking page (/lacak-pesanan) go there; others keep the quick modal.
    // Every order has a full tracking page: remember it as active and open /lacak-pesanan?order=…
    const trackOrder = (o) => {
        orderStore.setActive(o.id);
        window.location.href = `${pageUrl('lacak-pesanan')}?order=${encodeURIComponent(o.id)}`;
    };

    const openDetail = (o) => {
        const items = h('ul', 'divide-y divide-neutral-100');
        o.items.forEach((i) => {
            const li = h('li', 'flex items-center gap-3 py-3 first:pt-0');
            const thumb = h('span', 'h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-[#dcd8cf]');
            const img = h('img', 'h-full w-full object-cover');
            img.src = i.image;
            img.alt = '';
            thumb.appendChild(img);
            const mid = h('div', 'min-w-0 flex-1');
            mid.append(h('p', 'truncate text-sm font-medium text-neutral-900', i.name), h('p', 'mt-0.5 text-xs text-neutral-500', `${variantOf(i)} · ${i.qty}×`));
            li.append(thumb, mid, h('p', 'shrink-0 text-sm font-semibold text-neutral-900', formatRupiah(i.price * i.qty)));
            items.appendChild(li);
        });

        const info = h('div', 'mt-5 space-y-4 rounded-2xl bg-[#f4f3ef] p-4');
        info.append(
            infoRow('pin', 'Alamat pengiriman', 'Raka Pratama · Jl. Senopati No. 21, Jakarta Selatan'),
            infoRow('card', 'Metode pembayaran', o.payment),
            infoRow(ORDER_STATUS[o.status].icon, `Status · ${o.dateLabel}`, `${ORDER_STATUS[o.status].label} — ${o.note}`),
        );

        const dl = h('dl', 'mt-5 space-y-2.5 text-sm');
        const row = (label, value, cls = 'text-neutral-900') => {
            const d = h('div', 'flex justify-between gap-4');
            d.append(h('dt', 'text-neutral-500', label), h('dd', `font-medium ${cls}`, value));
            dl.appendChild(d);
        };
        row(`Subtotal (${qtyOf(o)} item)`, formatRupiah(subtotalOf(o)));
        if (o.discount) row(o.discountLabel ?? 'Diskon', `-${formatRupiah(o.discount)}`, 'text-[#1e3454]');
        if (o.gift) row('Bungkus hadiah', formatRupiah(o.gift));
        row('Ongkos kirim', o.shipping ? formatRupiah(o.shipping) : 'Gratis', o.shipping ? 'text-neutral-900' : 'text-[#1e3454]');

        const total = h('div', 'flex items-baseline justify-between gap-4');
        total.append(h('span', 'text-sm text-neutral-500', 'Total belanja'), h('span', 'text-2xl font-semibold text-neutral-900', formatRupiah(totalOf(o))));

        const footer = [total];
        const actions = h('div', 'mt-4 flex gap-2');
        const primary =
            o.status === 'belum-bayar'
                ? btn('Bayar Sekarang', 'solid', () => openPay(o))
                : o.status === 'dikirim' || o.status === 'dikemas'
                  ? btn('Lacak Pesanan', 'solid', () => trackOrder(o))
                  : btn('Beli Lagi', 'solid', () => {
                        overlays.close();
                        buyAgain(o);
                    });
        const close = btn('Tutup', 'outline', () => overlays.close());
        close.classList.add('flex-1');
        primary.classList.add('flex-1');
        actions.append(close, primary);
        footer.push(actions);

        fillModal('detail', o, [items, info, dl], footer);
    };

    const openPay = (o) => {
        const va = o.va ?? '8808 0812 6102 4009';
        const card = h('div', 'rounded-2xl border border-neutral-200 p-5');
        const top = h('div', 'flex items-center justify-between gap-3');
        top.append(h('p', 'text-sm font-medium text-neutral-900', o.payment), h('span', 'rounded-full bg-[#fdf0e6] px-3 py-1 text-[11px] font-medium text-[#c25e1a]', 'Menunggu pembayaran'));
        const vaRow = h('div', 'mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#f4f3ef] px-4 py-3');
        const vaText = h('div');
        vaText.append(h('p', 'text-xs text-neutral-500', 'Nomor Virtual Account'), h('p', 'mt-0.5 font-mono text-lg font-semibold tracking-wider text-neutral-900', va));
        const copy = h('button', 'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 transition hover:border-neutral-900');
        copy.type = 'button';
        copy.innerHTML = svgIcon('copy');
        copy.append('Salin');
        copy.addEventListener('click', async () => toast((await copyText(va.replace(/\s/g, ''))) ? 'Nomor VA disalin' : `Salin manual: ${va}`));
        vaRow.append(vaText, copy);
        const amount = h('div', 'mt-4 flex items-baseline justify-between gap-4');
        amount.append(h('span', 'text-sm text-neutral-500', 'Jumlah tagihan'), h('span', 'text-2xl font-semibold text-neutral-900', formatRupiah(totalOf(o))));
        card.append(top, vaRow, amount);

        const deadline = h('p', 'mt-4 flex items-center gap-2 text-xs font-medium text-[#b84a14]');
        deadline.innerHTML = svgIcon('clock');
        deadline.append('Bayar sebelum 26 Okt, 23:59 WIB');

        const steps = h('ol', 'mt-4 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-neutral-500');
        ['Buka aplikasi BNI Mobile / ATM BNI.', 'Pilih Transfer › Virtual Account Billing.', 'Masukkan nomor VA di atas dan konfirmasi pembayaran.'].forEach((t) => steps.appendChild(h('li', '', t)));

        const confirm = btn('Simulasi Sudah Bayar', 'solid', () => {
            overlays.close();
            setStatus(o, 'dikemas', 'Pembayaran diterima · pesanan sedang dikemas, dikirim maks. 1×24 jam');
            toast('Pembayaran berhasil! Pesanan sedang dikemas.');
        });
        confirm.classList.add('w-full', 'py-3.5');

        fillModal('pay', o, [card, deadline, steps], [confirm]);
    };

    // ----- Controls -----
    tabs.forEach((t) =>
        t.addEventListener('click', () => {
            if (tab === t.dataset.ordersTab) return;
            tab = t.dataset.ordersTab;
            render({ animate: true });
        }),
    );
    $('[data-orders-search]', page).addEventListener('input', (e) => {
        query = e.target.value.trim().toLowerCase().replace(/^#/, '');
        render();
    });
    $('[data-orders-range]', page).addEventListener('change', (e) => {
        range = e.target.value;
        render({ animate: true });
    });

    render();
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

/* ---------------- "Mungkin Kamu Suka" auto-slider (/keranjang) ---------------- */
const REC_INTERVAL = 4500;

function initRecSlider() {
    const track = $('[data-rec-track]');
    if (!track) return;
    const slides = $$('[data-rec-slide]', track);
    const behavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');

    // One step = card width + gap (works for 1 / 2 / 4 visible cards).
    const step = () => (slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth);
    const maxScroll = () => track.scrollWidth - track.clientWidth;

    const go = (dir) => {
        const max = maxScroll();
        if (max <= 2) return; // everything already visible
        let left = track.scrollLeft + dir * step();
        if (dir > 0 && track.scrollLeft >= max - 4) left = 0; // loop back to the start
        else if (dir < 0 && track.scrollLeft <= 4) left = max; // …or wrap to the end
        track.scrollTo({ left, behavior: behavior() });
    };

    const autoplayAllowed = !prefersReducedMotion();
    let timer = null;
    let paused = false;
    let inView = false;

    const stop = () => {
        clearInterval(timer);
        timer = null;
    };
    const start = () => {
        stop();
        if (!autoplayAllowed || paused || !inView || document.hidden) return;
        timer = setInterval(() => go(1), REC_INTERVAL);
    };

    $('[data-rec-prev]')?.addEventListener('click', () => {
        go(-1);
        start(); // reset the timer after manual navigation
    });
    $('[data-rec-next]')?.addEventListener('click', () => {
        go(1);
        start();
    });

    if (!autoplayAllowed) return;

    const pauseOn = () => {
        paused = true;
        stop();
    };
    const resume = () => {
        paused = false;
        start();
    };
    track.addEventListener('mouseenter', pauseOn);
    track.addEventListener('mouseleave', resume);
    track.addEventListener('focusin', pauseOn);
    track.addEventListener('focusout', (e) => !track.contains(e.relatedTarget) && resume());
    track.addEventListener('touchstart', pauseOn, { passive: true });
    track.addEventListener('touchend', () => setTimeout(resume, 1500), { passive: true });
    document.addEventListener('visibilitychange', start);

    if ('IntersectionObserver' in window) {
        new IntersectionObserver(
            ([entry]) => {
                inView = entry.isIntersecting;
                start();
            },
            { threshold: 0.25 },
        ).observe(track);
    } else {
        inView = true;
        start();
    }
}

/* ---------------- Keep tabs in sync (cart + wishlist live in localStorage) ---------------- */
function initStorageSync() {
    window.addEventListener('storage', (e) => {
        if (e.key === CART_KEY) {
            cart.items = cart.fromStorage(store.get(CART_KEY, []));
            cart.listeners.forEach((fn) => fn(cart)); // re-render without writing back
        }
        if (e.key === WISHLIST_KEY) document.dispatchEvent(new CustomEvent('wishlist:sync'));
    });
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
                const group = entry.target.closest('[data-category-track], [data-reveal-group]');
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
    // State engine bootstrap: seed safir_cart / safir_orders once (and migrate legacy keys) on any page.
    cart.load();
    orderStore.all();

    const closeMenu = initMobileMenu();
    initNav(closeMenu);
    const overlays = initOverlays(closeMenu);
    initToastButtons();
    initCategoryFilter();
    initCollectionLinks();
    initScrollLinks();
    initWishlist();
    cart.load();
    initCart(overlays);
    initCartPage(overlays);
    initRecSlider();
    initOrdersPage(overlays);
    initSuccessPage(overlays);
    initShippingPage();
    initPaymentPage();
    initTrackPage();
    initStorageSync();
    const openQuickView = initQuickView(overlays);
    initSearch(overlays, openQuickView);
    initUrlFilter();
    initCategoryDots();
    initTestimonials();
    initNewsletter();
    initCountUp();
    initBackToTop();
    initReveal();
});
