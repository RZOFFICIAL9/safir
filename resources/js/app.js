/**
 * SAFIR — storefront interactions (front-end state engine in localStorage).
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
    target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
    });
    return true;
}

const scrollToTop = () =>
    window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });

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
                    {
                        duration: 450,
                        delay: shown * 60,
                        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                        fill: 'backwards',
                    },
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
const LEGACY_KEYS = {
    cart: 'safir:cart',
    voucher: 'safir:voucher',
    payment: 'safir:payment',
    orderStatus: 'safir:orders',
    lastOrder: 'safir_last_order',
};

/* ---------------- Product variants (catalog data) ---------------- */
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
const WISHLIST_KEY = 'safir_wishlist';
const LEGACY_WISHLIST_KEY = 'safir:wishlist';
const wishlist = {
    all() {
        if (!store.has(WISHLIST_KEY) && store.has(LEGACY_WISHLIST_KEY)) {
            store.set(WISHLIST_KEY, store.get(LEGACY_WISHLIST_KEY, []));
            store.remove(LEGACY_WISHLIST_KEY);
        }
        const list = store.get(WISHLIST_KEY, []);
        return new Set(Array.isArray(list) ? list : []);
    },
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
    {
        name: 'Voyager Parka — Navy',
        category: 'Jaket Travel',
        price: 1290000,
        compare: 1590000,
        color: 'Navy',
        size: 'M',
        qty: 1,
        stock: 4,
    },
    {
        name: 'Trail Cargo Pants — Olive',
        category: 'Celana',
        price: 489000,
        compare: 589000,
        color: 'Olive',
        size: 'L',
        qty: 1,
    },
    {
        name: 'Merino Travel Tee',
        category: 'Baju',
        price: 359000,
        compare: 429000,
        color: 'Charcoal',
        size: 'M',
        qty: 2,
    },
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
            this.items = SEED_CART.map((i) => ({
                ...i,
                id: this.makeId(i.name, i.color, i.size),
                image: images.get(i.name) ?? '',
                selected: true,
            }));
            this.persist();
            return;
        }
        this.items = this.fromStorage(store.get(CART_KEY, []));
    },
    /** Storage format uses `variant` + `checked`; in memory the code works with `color` + `selected`. */
    fromStorage(raw) {
        return (Array.isArray(raw) ? raw : [])
            .filter((i) => i && i.id && i.qty > 0)
            .map(({ variant, checked, ...i }) => ({
                ...i,
                color: i.color ?? variant,
                selected: checked ?? i.selected ?? true,
            }));
    },
    toStorage() {
        return this.items.map(({ color, selected, ...i }) => ({
            ...i,
            variant: color,
            checked: selected !== false,
        }));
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
    add({ name, size, color = defaultColor(name), price, compare = price, category = '', image, stock, qty = 1 }) {
        const id = this.makeId(name, color, size);
        const existing = this.items.find((i) => i.id === id);
        if (existing) {
            existing.qty += qty;
            existing.selected = true;
        } else {
            this.items.push({
                id,
                name,
                size,
                color,
                price,
                compare,
                category,
                image,
                qty,
                selected: true,
                stock,
            });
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
    drawer.addEventListener('overlay:open', () => $$('[data-toast-item]').forEach((el) => $('button', el) && el.remove()));

    $('[data-cart-checkout]', drawer)?.addEventListener('click', () => {
        overlays.close();
        window.location.href = pageUrl('keranjang');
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
    document.addEventListener('wishlist:change', ({ detail }) => buttons.filter((b) => nameOf(b) === detail.name).forEach((b) => paint(b, detail.on)));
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

    const sizeBase = 'min-w-12 rounded-full border px-4 py-2 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900';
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

    $$('[data-product]').forEach((product) => $$('[data-quickview]', product).forEach((trigger) => trigger.addEventListener('click', () => openQuickView(product))));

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
                    ? $('[data-cp-items]', cartPage)
                          ?.closest('section')
                          ?.scrollIntoView({
                              behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                              block: 'start',
                          })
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
    const count = $('[data-search-count]', modal);
    const MAX_RESULTS = 8;
    let browseAll = false;

    // Index every product card once (Produk Terbaru + Koleksi Pilihan), de-duplicated by name.
    const index = [];
    const seen = new Set();
    const add = (el) => {
        const d = el.dataset;
        if (!d.name || seen.has(d.name)) return;
        seen.add(d.name);
        index.push({
            el,
            name: d.name,
            category: d.category,
            price: d.price,
            image: d.image,
            haystack: `${d.name} ${d.category}`.toLowerCase(),
        });
    };
    // 1) product cards on this page, 2) the shared catalog (layout JSON) so every page can search everything.
    $$('[data-product]').forEach(add);
    catalogProducts().forEach(add);

    let matches = [];

    const choose = (product) => {
        overlays.close();
        const slug = product.el.dataset.slug ?? catalogProducts().find((el) => el.dataset.name === product.name)?.dataset.slug;
        if (slug) window.location.href = pageUrl(`produk/${slug}`);
        else openQuickView(product.el);
    };

    const render = () => {
        const q = input.value.trim().toLowerCase();
        if (!q && !browseAll) {
            results.hidden = true;
            popular.hidden = false;
            matches = [];
            return;
        }
        const terms = q.split(/\s+/).filter(Boolean);
        const all = index.filter((p) => terms.every((t) => p.haystack.includes(t)));
        matches = q ? all.slice(0, MAX_RESULTS) : all;
        if (count) {
            count.hidden = matches.length === 0;
            count.textContent = q ? `${all.length} produk untuk "${input.value.trim()}"` : `Semua produk · ${all.length}`;
        }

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
                $$('[data-sr-price]', li).forEach((el) => (el.textContent = p.price));
                $('[data-sr-button]', li).addEventListener('click', () => choose(p));
                const add = $('[data-sr-add]', li);
                add?.setAttribute('aria-label', `Tambah ${p.name} ke keranjang`);
                add?.addEventListener('click', () => {
                    addCatalogToCart(p.el);
                    pop(add, [0.9, 1.05, 1], 260);
                });
                return li;
            }),
        );
    };

    // Without a catalog on the page (the layout always prints one), hand the query over to the homepage.
    const searchable = index.length > 0;
    const searchOnHome = (q) => {
        window.location.href = `${$('[data-header] a[data-nav="beranda"]')?.href ?? '/'}?cari=${encodeURIComponent(q)}`;
    };

    input.addEventListener('input', () => {
        browseAll = false;
        if (searchable) render();
    });
    $$('[data-search-all]').forEach((btn) =>
        btn.addEventListener('click', () => {
            browseAll = true;
            if (searchable) render();
        }),
    );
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
        browseAll = false; // "Lihat Semua Produk" turns it back on right after opening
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
const FILTER_NAV = {
    baju: 'pria',
    outer: 'wanita',
    'jaket-travel': 'travel-gear',
};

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
    SAFIR10: {
        type: 'pct',
        pct: 0.1,
        desc: 'Diskon 10% semua produk, tanpa minimum belanja',
    },
    SAFIR50K: {
        type: 'flat',
        amount: 50000,
        min: 500000,
        desc: 'Potongan Rp 50.000 · min. belanja Rp 500.000',
    },
};
/** Discount for a code at a given subtotal (0 when the code is unknown or the minimum isn't met). */
function voucherDiscount(code, subtotal) {
    const v = VOUCHERS[code];
    if (!v || subtotal <= 0 || (v.min && subtotal < v.min)) return 0;
    return v.type === 'flat' ? Math.min(v.amount, subtotal) : Math.round(subtotal * v.pct);
}
const voucherPercent = (code) => (VOUCHERS[code]?.type === 'pct' ? Math.round(VOUCHERS[code].pct * 100) : 0);
/** Pill text on /pengiriman + /pembayaran: "-10%" or "-Rp 50.000". */
const voucherBadge = (code, discount) => (VOUCHERS[code]?.type === 'pct' ? `-${voucherPercent(code)}%` : `-${formatRupiah(discount)}`);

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
    // Latest computed totals — shared by the summary, the voucher rules and the checkout draft.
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
            discountPercent: voucherPercent(code),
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
                {
                    opacity: 0,
                    transform: 'translate3d(-12px, 0, 0) scale(0.98)',
                },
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
        const nameLink = h('a', 'underline-offset-4 transition hover:underline', item.name);
        nameLink.href = productUrl(item.name);
        q('name').replaceChildren(nameLink);
        img.classList.add('cursor-pointer');
        img.title = `Lihat detail ${item.name}`;
        img.addEventListener('click', () => (window.location.href = productUrl(item.name)));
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
        p.replaceChildren(...(free ? ['Yeay! Kamu dapat ', strong, ' untuk pesanan ini.'] : [`Tambah ${formatRupiah(remaining)} lagi untuk dapat `, strong]));
    };

    const render = () => {
        const items = cart.items;
        const empty = items.length === 0;
        el('content').hidden = empty;
        el('empty').hidden = !empty;

        const chosen = items.filter(isSelected);
        const count = chosen.reduce((n, i) => n + i.qty, 0);
        el('count').textContent = `${count} item`;
        const checkoutBtn = el('checkout');
        checkoutBtn.disabled = count === 0;
        checkoutBtn.setAttribute('aria-disabled', String(count === 0));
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
        const discount = voucherDiscount(voucher, subtotal);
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
        el('voucher-row').hidden = !discount;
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
        lastTotal = {
            total,
            count,
            chosen,
            subtotal,
            discount,
            voucher,
            gift,
            shipping,
        };
        syncDraft();

        // Voucher banner
        el('voucher-active').hidden = !voucher;
        if (voucher) {
            el('voucher-code').textContent = voucher;
            const min = VOUCHERS[voucher].min ?? 0;
            el('voucher-desc').textContent = min && subtotal < min ? `Tambah ${formatRupiah(min - subtotal)} lagi untuk memakai voucher ini` : VOUCHERS[voucher].desc;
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

    const voucherError = el('voucher-error');
    const showVoucherError = (message) => {
        voucherError.textContent = message;
        voucherError.hidden = !message;
        voucherForm.classList.toggle('border-red-300', Boolean(message));
        voucherForm.classList.toggle('border-neutral-200/70', !message);
    };
    voucherForm.code.addEventListener('input', () => showVoucherError(''));
    voucherForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = voucherForm.code.value.trim().toUpperCase();
        if (!code) return showVoucherError('Masukkan kode voucher terlebih dahulu');
        const v = VOUCHERS[code];
        if (!v) return showVoucherError('Kode voucher tidak valid atau sudah kedaluwarsa');
        if (code === voucher) return showVoucherError(`Voucher ${code} sudah terpasang`);
        if (v.min && lastTotal.subtotal < v.min) return showVoucherError(`Minimal belanja ${formatRupiah(v.min)} untuk voucher ini`);
        showVoucherError('');
        voucher = code;
        checkoutDraft.merge({
            voucherCode: voucher,
            discountPercent: voucherPercent(voucher),
        });
        voucherForm.code.value = '';
        render();
        toast(`Voucher ${code} berhasil dipakai · hemat ${formatRupiah(lastTotal.discount)}`);
    });

    el('voucher-remove').addEventListener('click', () => {
        const old = voucher;
        voucher = '';
        checkoutDraft.merge({ voucherCode: '', discountPercent: 0 });
        showVoucherError('');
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
    'belum-bayar': {
        label: 'Belum Bayar',
        cls: 'bg-[#fdf0e6] text-[#c25e1a]',
        icon: 'clock',
    },
    dikemas: {
        label: 'Dikemas',
        cls: 'bg-amber-50 text-amber-700',
        icon: 'box',
    },
    dikirim: {
        label: 'Dikirim',
        cls: 'bg-[#e4ecf4] text-[#1e3454]',
        icon: 'truck',
    },
    selesai: {
        label: 'Selesai',
        cls: 'bg-emerald-50 text-emerald-700',
        icon: 'check',
    },
    dibatalkan: {
        label: 'Dibatalkan',
        cls: 'bg-neutral-100 text-neutral-600',
        icon: 'x',
    },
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

/* ---------------- Last placed order (checkout → /pesanan-berhasil → /pesanan-saya) ---------------- */
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const pad2 = (n) => String(n).padStart(2, '0');
const dayMonth = (d) => `${d.getDate()} ${MONTHS_ID[d.getMonth()]}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayRange = (a, b) => (a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MONTHS_ID[a.getMonth()]}` : `${dayMonth(a)} – ${dayMonth(b)}`);
const PAYMENT_LABELS = { 'Virtual Account': 'BCA Virtual Account' };

/** Current wall-clock time in WIB (Asia/Jakarta), as a local Date for easy date math. */
function nowWIB() {
    try {
        const parts = Object.fromEntries(
            new Intl.DateTimeFormat('en-CA', {
                timeZone: 'Asia/Jakarta',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
            })
                .formatToParts(new Date())
                .map((p) => [p.type, p.value]),
        );
        return new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour) % 24, Number(parts.minute));
    } catch {
        return new Date();
    }
}

/** Order snapshot placed on /pembayaran — every date comes from the current WIB time + the courier's promise. */
function buildPlacedOrder({ chosen, subtotal, discount, voucher, gift, shipping, total, courierKey = 'express' }, payment, now = nowWIB()) {
    const time = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const eta = courierEta(courierKey, now);
    return {
        id: `SFR-${String(now.getFullYear()).slice(2)}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${String(Math.floor(1000 + Math.random() * 9000))}`,
        date: `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`,
        dateLabel: `${dayMonth(now)} ${now.getFullYear()}`,
        paidAt: `${dayMonth(now)} ${now.getFullYear()}, ${time} WIB`,
        paidShort: `${dayMonth(now)}, ${time}`,
        shipEta: eta.shipEta,
        arriveEta: eta.arriveEta,
        arriveRange: eta.arriveRange,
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
        return id ? (this.all().find((o) => o.id === id) ?? null) : null;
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

/** Orders still in progress: Belum Bayar + Dikemas + Dikirim. */
function activeOrderCount() {
    return orderStore.all().filter((o) => ['belum-bayar', 'dikemas', 'dikirim', 'tiba'].includes(o.status)).length;
}

/** Resi SFX-XXXX-XXXX-XXXX (random digits). */
const newResi = () => `SFX-${Array.from({ length: 3 }, () => String(Math.floor(1000 + Math.random() * 9000))).join('-')}`;

/** Timeline entry for an order history (newest first): { date, time, title, desc }. */
function timelineEntry(title, desc, at = nowWIB()) {
    return {
        date: `${dayMonth(at)} ${at.getFullYear()}`,
        time: `${pad2(at.getHours())}:${pad2(at.getMinutes())} WIB`,
        title,
        desc,
    };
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
        const next = {
            ...(this.read() ?? {}),
            ...patch,
            updatedAt: Date.now(),
        };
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

/* ---------------- Wilayah Indonesia (Provinsi → Kota/Kab. → Kecamatan → Kode Pos) ---------------- */
const REGIONS = {
    'Jawa Barat': {
        'Kota Bandung': {
            Andir: '40181',
            Antapani: '40291',
            Arcamanik: '40293',
            'Bandung Wetan': '40115',
            Buahbatu: '40287',
            Cicendo: '40171',
            Cidadap: '40141',
            Coblong: '40135',
            Lengkong: '40261',
            Sukajadi: '40162',
            'Sumur Bandung': '40111',
        },
        'Kab. Bandung': {
            Baleendah: '40375',
            Bojongsoang: '40288',
            Cileunyi: '40622',
            Dayeuhkolot: '40257',
            Margahayu: '40226',
            Rancaekek: '40394',
            Soreang: '40911',
        },
        'Kota Cimahi': {
            'Cimahi Selatan': '40531',
            'Cimahi Tengah': '40525',
            'Cimahi Utara': '40511',
        },
        'Kota Bekasi': {
            'Bekasi Barat': '17134',
            'Bekasi Selatan': '17141',
            'Bekasi Timur': '17111',
            'Medan Satria': '17132',
        },
        'Kota Bogor': {
            'Bogor Barat': '16116',
            'Bogor Tengah': '16121',
            'Bogor Utara': '16151',
            'Tanah Sareal': '16161',
        },
        'Kota Depok': {
            Beji: '16421',
            Cimanggis: '16451',
            'Pancoran Mas': '16431',
            Sukmajaya: '16412',
        },
    },
    'DKI Jakarta': {
        'Jakarta Selatan': {
            Cilandak: '12430',
            'Kebayoran Baru': '12110',
            'Kebayoran Lama': '12240',
            'Mampang Prapatan': '12790',
            Pancoran: '12780',
            'Pasar Minggu': '12520',
            Setiabudi: '12910',
            Tebet: '12810',
        },
        'Jakarta Pusat': {
            Gambir: '10110',
            Kemayoran: '10620',
            Menteng: '10310',
            Senen: '10410',
            'Tanah Abang': '10250',
        },
        'Jakarta Barat': {
            Cengkareng: '11730',
            'Grogol Petamburan': '11450',
            'Kebon Jeruk': '11530',
            Palmerah: '11480',
            'Taman Sari': '11150',
        },
        'Jakarta Timur': {
            Cakung: '13910',
            'Duren Sawit': '13440',
            Jatinegara: '13310',
            Matraman: '13140',
            'Pulo Gadung': '13260',
        },
        'Jakarta Utara': {
            'Kelapa Gading': '14240',
            Pademangan: '14420',
            Penjaringan: '14440',
            'Tanjung Priok': '14310',
        },
    },
    Banten: {
        'Kota Tangerang': {
            Cipondoh: '15148',
            Ciledug: '15151',
            Karawaci: '15115',
            Pinang: '15145',
            Tangerang: '15111',
        },
        'Kota Tangerang Selatan': {
            Ciputat: '15411',
            Pamulang: '15417',
            'Pondok Aren': '15224',
            Serpong: '15310',
            'Serpong Utara': '15323',
        },
        'Kab. Tangerang': {
            Cikupa: '15710',
            Curug: '15810',
            'Kelapa Dua': '15811',
            Pagedangan: '15339',
        },
        'Kota Serang': {
            'Cipocok Jaya': '42121',
            Kasemen: '42191',
            Serang: '42111',
        },
        'Kota Cilegon': { Cilegon: '42411', Jombang: '42416' },
    },
    'DI Yogyakarta': {
        'Kota Yogyakarta': {
            Danurejan: '55211',
            Gedongtengen: '55271',
            Gondokusuman: '55225',
            Jetis: '55231',
            Kraton: '55131',
            Mergangsan: '55151',
            Umbulharjo: '55161',
        },
        'Kab. Sleman': {
            Depok: '55281',
            Gamping: '55294',
            Kalasan: '55571',
            Mlati: '55285',
            Ngaglik: '55581',
        },
        'Kab. Bantul': {
            Banguntapan: '55198',
            Bantul: '55711',
            Kasihan: '55181',
            Sewon: '55185',
        },
        'Kab. Kulon Progo': { Pengasih: '55652', Wates: '55611' },
        'Kab. Gunungkidul': { Playen: '55861', Wonosari: '55851' },
    },
};
/** Same Day, Instant Courier and Ambil di Toko only serve these cities. */
const BANDUNG_AREA = new Set(['Kota Bandung', 'Kab. Bandung']);
const BANDUNG_ONLY_COURIERS = ['sameday', 'instant', 'pickup'];
const cityShortName = (city) => String(city ?? '').replace(/^(Kota|Kab\.) /, '');

/** Express is free from Rp 500.000 (same rule as /keranjang), otherwise Rp 25.000. */
const courierFee = (key, subtotal, couriers) => (key === 'express' ? (subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE) : (couriers?.[key]?.fee ?? 0));

/* ---------------- Dynamic ETA (WIB, computed from "now") ---------------- */
const fullDay = (d) => `${dayMonth(d)} ${d.getFullYear()}`;
const CUTOFF_HOUR = 14;

/**
 * Delivery promise for a courier, computed from the current WIB time:
 *   Same Day / Instant → "Hari ini" (or "Besok" after 14:00) · Safir Express → +2…+4 calendar days · Pickup → tomorrow 10:00.
 * Returns the strings every page shows (card subtitle, summary line, success/track timeline, estimasi tiba).
 */
function courierEta(key, now = nowWIB()) {
    const late = now.getHours() >= CUTOFF_HOUR;
    const tomorrow = addDays(now, 1);
    if (key === 'sameday' || key === 'instant') {
        const day = late ? tomorrow : now;
        const word = late ? 'Besok' : 'Hari ini';
        const instant = key === 'instant';
        return {
            word,
            sub: instant
                ? late
                    ? `Tiba besok, ${dayMonth(day)} · 1–3 jam sejak kurir berangkat 09:00`
                    : 'Tiba hari ini dalam 1–3 jam · khusus area Bandung'
                : late
                  ? `Tiba besok, ${dayMonth(day)} sebelum 21:00 · lewat batas 14:00`
                  : 'Tiba hari ini sebelum 21:00 · pesan sebelum 14:00',
            eta: instant
                ? late
                    ? `Tiba besok, ${dayMonth(day)} · 1–3 jam sejak 09:00`
                    : 'Tiba hari ini, 1–3 jam setelah pembayaran'
                : `Tiba ${word.toLowerCase()}, ${dayMonth(day)} sebelum 21:00`,
            shipEta: instant ? (late ? `Besok, 09:00` : 'Setelah pembayaran') : `${word}, ${dayMonth(day)}`,
            arriveEta: instant ? `${word} · 1–3 jam` : `${word} sebelum 21:00`,
            arriveRange: `${word}, ${fullDay(day)}`,
            from: day,
            to: day,
        };
    }
    if (key === 'pickup') {
        return {
            word: 'Besok',
            sub: `Siap diambil besok, ${dayMonth(tomorrow)} mulai 10:00`,
            eta: `Siap diambil besok, ${dayMonth(tomorrow)} mulai 10:00 · Jl. Ir. H. Juanda No. 88`,
            shipEta: 'Disiapkan di toko',
            arriveEta: `Siap ${dayMonth(tomorrow)}, 10:00`,
            arriveRange: `Siap diambil ${fullDay(tomorrow)}, mulai 10:00`,
            from: tomorrow,
            to: tomorrow,
        };
    }
    const from = addDays(now, 2);
    const to = addDays(now, 4);
    return {
        word: dayRange(from, to),
        sub: `Estimasi tiba ${dayRange(from, to)} · 2–4 hari`,
        eta: `Estimasi tiba ${dayRange(from, to)} ${to.getFullYear()}`,
        shipEta: `Est. ${dayMonth(late ? tomorrow : now)}`,
        arriveEta: `Est. ${dayRange(from, to)}`,
        arriveRange: `${dayRange(from, to)} ${to.getFullYear()}`,
        from,
        to,
    };
}

/* ---------------- Saved addresses (safir_addresses) ---------------- */
const ADDRESSES_KEY = 'safir_addresses';
/** The two reference addresses (also printed by /pengiriman) — used where that page's JSON isn't available. */
const DEFAULT_ADDRESSES = {
    rumah: {
        label: 'Rumah',
        name: 'Raka Pratama',
        phone: '812 3456 7890',
        phoneDisplay: '0812-3456-7890',
        province: 'Jawa Barat',
        city: 'Kota Bandung',
        district: 'Coblong',
        postcode: '40135',
        street: 'Jl. Dago Asri No. 12',
        summary: 'Jl. Dago Asri No. 12, Coblong, Bandung, Jawa Barat 40135',
        full: 'Jl. Dago Asri No. 12, RT 03/RW 05, rumah pagar hitam dekat Masjid Al-Ikhlas',
        pin: [56, 63],
    },
    kantor: {
        label: 'Kantor',
        name: 'Raka Pratama',
        phone: '812 3456 7890',
        phoneDisplay: '0812-3456-7890',
        province: 'Jawa Barat',
        city: 'Kota Bandung',
        district: 'Sumur Bandung',
        postcode: '40111',
        street: 'Jl. Asia Afrika No. 8',
        summary: 'Jl. Asia Afrika No. 8, Sumur Bandung, Bandung, Jawa Barat 40111',
        full: 'Jl. Asia Afrika No. 8, Gedung Merdeka Office Lt. 5, sebelah Alun-Alun Bandung',
        pin: [32, 76],
    },
};
const addressBook = {
    read() {
        const d = store.get(ADDRESSES_KEY, null);
        return d && typeof d === 'object' && d.list ? d : { list: {}, primary: 'rumah' };
    },
    /** Reference addresses overlaid with the shopper's edits + new addresses (insertion order). */
    all(base = DEFAULT_ADDRESSES) {
        const { list } = this.read();
        return Object.fromEntries(Object.entries({ ...base, ...list }).map(([key, a]) => [key, { ...(base[key] ?? {}), ...a, key }]));
    },
    primary() {
        return this.read().primary ?? 'rumah';
    },
    save(key, address, makePrimary = false) {
        const d = this.read();
        d.list = { ...d.list, [key]: address };
        if (makePrimary) d.primary = key;
        store.set(ADDRESSES_KEY, d);
    },
};

/** "812 3456 7890" / "0812-3456-7890" / "+62812…" → "0812-3456-7890". */
function formatPhoneId(raw) {
    const digits = String(raw ?? '')
        .replace(/\D/g, '')
        .replace(/^62/, '')
        .replace(/^0+/, '');
    return digits ? `0${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`.replace(/-+$/, '') : '';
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
    const baseAddresses = json('[data-sp-addresses]') ?? {};
    const couriers = json('[data-sp-couriers]') ?? {};
    const q = (name) => $(`[data-sp-${name}]`, page);
    const field = (name) => $(`[data-sp-field="${name}"]`, page);

    // ----- Draft from /keranjang (fallback: reference order) -----
    const stored = checkoutDraft.read();
    const fromCart = Boolean(stored?.items?.length);
    const draft = fromCart ? checkoutDraft.toInternal(stored) : json('[data-sp-default-draft]');
    draft.subtotal ??= draft.items.reduce((n, i) => n + i.price * i.qty, 0);
    draft.voucherPct ??= voucherPercent(draft.voucher) / 100;
    draft.discount ??= voucherDiscount(draft.voucher, draft.subtotal);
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
                wrap.append(
                    thumb,
                    h(
                        'span',
                        'absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1 text-[10px] font-semibold text-white ring-2 ring-[#f4f3ef]',
                        String(i.qty),
                    ),
                );
                const mid = h('div', 'min-w-0 flex-1');
                mid.append(h('p', 'truncate text-sm font-medium text-neutral-900', i.name), h('p', 'mt-0.5 text-xs text-neutral-500', `${i.color} · ${i.size}`));
                li.append(wrap, mid, h('p', 'shrink-0 text-sm font-medium text-neutral-900', formatRupiah(i.price * i.qty)));
                return li;
            }),
        );
    }

    q('voucher-pill').hidden = !draft.voucher || !draft.discount;
    q('voucher-name').textContent = `${draft.voucher} terpasang`;
    q('voucher-pct').textContent = voucherBadge(draft.voucher, draft.discount);
    q('subtotal').textContent = formatRupiah(draft.subtotal);
    q('discount-row').hidden = !draft.discount;
    q('discount-label').textContent = `Voucher ${draft.voucher}`;
    q('discount').textContent = `-${formatRupiah(draft.discount)}`;
    q('gift-row').hidden = !draft.gift;

    // ----- Saved addresses: reference cards + edits/new ones from safir_addresses -----
    const ICONS = {
        Rumah: baseAddresses.rumah?.icon,
        Kantor: baseAddresses.kantor?.icon,
        Apartemen:
            '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
        Lainnya: '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    };
    const iconSvg = (paths) =>
        `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths ?? ICONS.Lainnya}</svg>`;
    const addresses = addressBook.all(baseAddresses);
    let primaryKey = addresses[addressBook.primary()] ? addressBook.primary() : 'rumah';
    const list = q('address-list');
    const fillCard = (card, a) => {
        $('[data-sp-card-label]', card).textContent = a.label;
        $('[data-sp-card-name]', card).textContent = `${a.name} · ${a.phoneDisplay}`;
        $('[data-sp-card-summary]', card).textContent = a.summary;
        $('[data-sp-card-icon]', card).innerHTML = iconSvg(ICONS[a.label]);
    };
    const template = $('[data-sp-address="kantor"]', page);
    Object.values(addresses).forEach((a) => {
        let card = $(`[data-sp-address="${a.key}"]`, list);
        if (!card && template) {
            card = template.cloneNode(true);
            card.dataset.spAddress = a.key;
            $('[data-sp-primary-badge]', card)?.remove();
            list.appendChild(card);
        }
        if (card) fillCard(card, a);
    });
    const badge = q('primary-badge');
    const paintPrimary = () => {
        const card = $(`[data-sp-address="${primaryKey}"]`, list);
        if (badge && card) $('[data-sp-card-head]', card).appendChild(badge);
    };
    paintPrimary();

    // ----- State -----
    let addressKey = primaryKey;
    let label = addresses[primaryKey]?.label ?? 'Rumah';
    let courierKey = 'express';
    let pin = {
        x: addresses[primaryKey]?.pin?.[0] ?? 56,
        y: addresses[primaryKey]?.pin?.[1] ?? 56,
    };
    let zoom = 1;

    const fee = () => courierFee(courierKey, draft.subtotal, couriers);
    const total = () => draft.subtotal - draft.discount + draft.gift + fee();

    const renderSummary = () => {
        const c = couriers[courierKey];
        const f = fee();
        const shipping = q('shipping');
        shipping.textContent = f ? formatRupiah(f) : 'Gratis';
        shipping.classList.toggle('text-[#1e3454]', !f);
        shipping.classList.toggle('text-neutral-900', Boolean(f));

        const totalEl = q('total');
        const text = formatRupiah(total());
        if (totalEl.textContent !== text) {
            totalEl.textContent = text;
            pop(totalEl);
        }

        q('courier-icon').innerHTML = iconSvg(c.icon);
        q('courier-title').textContent = c.deliver ? `${c.name} ke ${label}` : c.name;
        q('courier-eta').textContent = courierEta(courierKey).eta;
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
        const a = addresses[addressKey] ?? addresses[primaryKey] ?? addresses.rumah;
        movePin(a.pin?.[0] ?? 56, a.pin?.[1] ?? 56);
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
        // Offline map: the query is placed deterministically inside the visible area.
        let hash = 0;
        for (const ch of query) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
        movePin(20 + (hash % 60), 40 + ((hash >> 8) % 50));
        setPinTitle(query);
        input.blur();
        toast(`Lokasi "${query}" ditandai di peta`);
    });

    // ----- Cascading region selects: Provinsi → Kota/Kab. → Kecamatan → Kode pos -----
    const provinceSel = field('province');
    const citySel = field('city');
    const districtSel = field('district');
    const postcode = field('postcode');
    const fillSelect = (select, options, value) => {
        const chosen = options.includes(value) ? value : options[0];
        select.replaceChildren(
            ...options.map((o) => {
                const opt = document.createElement('option');
                opt.value = o;
                opt.textContent = o;
                opt.selected = o === chosen;
                return opt;
            }),
        );
        return chosen;
    };
    const setRegion = ({ province, city, district, postcode: code } = {}, { autoPostcode = false } = {}) => {
        const prov = fillSelect(provinceSel, Object.keys(REGIONS), province);
        const ct = fillSelect(citySel, Object.keys(REGIONS[prov]), city);
        const ds = fillSelect(districtSel, Object.keys(REGIONS[prov][ct]), district);
        postcode.value = autoPostcode || !code ? REGIONS[prov][ct][ds] : code;
        postcode.classList.remove('border-red-400', 'ring-2', 'ring-red-100');
    };
    provinceSel.addEventListener('change', () => {
        setRegion({ province: provinceSel.value }, { autoPostcode: true });
        applyCourierRules(true);
    });
    citySel.addEventListener('change', () => {
        setRegion({ province: provinceSel.value, city: citySel.value }, { autoPostcode: true });
        applyCourierRules(true);
    });
    districtSel.addEventListener('change', () =>
        setRegion(
            {
                province: provinceSel.value,
                city: citySel.value,
                district: districtSel.value,
            },
            { autoPostcode: true },
        ),
    );
    postcode.addEventListener('input', () => (postcode.value = postcode.value.replace(/\D/g, '').slice(0, 5)));

    // Nomor HP after the +62 prefix: drop a leading 0 (or a typed 62), digits only, grouped 812 3456 7890.
    const phoneInput = field('phone');
    const formatPhoneInput = () => {
        const digits = phoneInput.value
            .replace(/\D/g, '')
            .replace(/^62(?=8)/, '')
            .replace(/^0+/, '')
            .slice(0, 13);
        const next = digits.replace(/^(\d{3})(\d{1,4})?(\d*)$/, (m, a, b = '', c = '') => [a, b, c].filter(Boolean).join(' '));
        if (phoneInput.value !== next) phoneInput.value = next;
    };
    phoneInput.addEventListener('input', formatPhoneInput);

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
        setRegion(a);
        textarea.value = a.full;
        field('primary').checked = key === primaryKey;
        updateCounter();
        movePin(a.pin?.[0] ?? 56, a.pin?.[1] ?? 56);
        setPinTitle(a.street);
        setLabel(a.label);
        applyCourierRules(false);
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
            textarea.scrollIntoView({
                behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                block: 'center',
            });
            setTimeout(() => textarea.focus({ preventScroll: true }), 350);
        });
    });

    const startNewAddress = () => {
        addressKey = null;
        paintCards(addressCards, () => false);
        ['name', 'phone', 'note'].forEach((n) => (field(n).value = ''));
        field('primary').checked = false;
        textarea.value = '';
        setRegion({ province: provinceSel.value, city: citySel.value }, { autoPostcode: true });
        updateCounter();
        setPinTitle('Alamat baru');
        setLabel('Lainnya');
        applyCourierRules(false);
        const form = q('form');
        form.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
        });
        setTimeout(() => field('name').focus({ preventScroll: true }), 350);
    };
    q('new').addEventListener('click', startNewAddress);

    // ----- Couriers (Bandung-only services are disabled elsewhere; fees + ETA follow today's date) -----
    const courierCards = $$('[data-sp-courier]', page);
    const isBandung = () => BANDUNG_AREA.has(citySel.value);
    const courierDisabled = (key) => BANDUNG_ONLY_COURIERS.includes(key) && !isBandung();
    const paintCourierInfo = () =>
        courierCards.forEach((card) => {
            const key = card.dataset.spCourier;
            const off = courierDisabled(key);
            card.setAttribute('aria-disabled', String(off));
            card.tabIndex = off ? -1 : 0;
            card.classList.toggle('opacity-50', off);
            card.classList.toggle('cursor-not-allowed', off);
            card.classList.toggle('cursor-pointer', !off);
            const sub = $('[data-sp-courier-sub]', card);
            if (sub) sub.textContent = off ? 'Hanya tersedia untuk area Bandung' : courierEta(key).sub;
            const f = courierFee(key, draft.subtotal, couriers);
            const feeEl = $('[data-sp-courier-fee]', card);
            if (feeEl) {
                feeEl.textContent = f ? formatRupiah(f) : 'Gratis';
                feeEl.classList.toggle('text-neutral-900', Boolean(f));
                feeEl.classList.toggle('text-[#1e3454]', !f);
            }
            const strike = $('[data-sp-courier-strike]', card);
            if (strike) strike.hidden = Boolean(f);
        });
    const selectCourier = (key) => {
        if (courierDisabled(key)) return;
        courierKey = key;
        paintCards(courierCards, (c) => c.dataset.spCourier === key);
        renderSummary();
    };
    /** Re-check the courier list for the selected city; falls back to Safir Express outside Bandung. */
    function applyCourierRules(announce) {
        paintCourierInfo();
        if (courierDisabled(courierKey)) {
            const old = couriers[courierKey]?.name;
            courierKey = 'express';
            paintCards(courierCards, (c) => c.dataset.spCourier === 'express');
            if (announce) toast(`${old} hanya tersedia untuk area Bandung — beralih ke Safir Express`);
        }
        renderSummary();
    }
    courierCards.forEach((card) => {
        const choose = () => {
            if (courierDisabled(card.dataset.spCourier)) return toast(`${couriers[card.dataset.spCourier]?.name} hanya tersedia untuk area Bandung`);
            selectCourier(card.dataset.spCourier);
        };
        card.addEventListener('click', choose);
        card.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            choose();
        });
    });

    // ----- Validation helpers -----
    const flagInvalid = (el) => {
        el.classList.add('border-red-400', 'ring-2', 'ring-red-100');
        el.addEventListener('input', () => el.classList.remove('border-red-400', 'ring-2', 'ring-red-100'), { once: true });
    };
    const phoneTarget = () => field('phone').closest('span.flex') ?? field('phone');

    /** The form as a saved-address record. */
    const addressFromForm = () => {
        const full = textarea.value.trim();
        const street = full.split(',')[0].trim();
        const city = citySel.value;
        return {
            label,
            name: field('name').value.trim(),
            phone: field('phone').value.trim(),
            phoneDisplay: formatPhoneId(field('phone').value),
            province: provinceSel.value,
            city,
            district: districtSel.value,
            postcode: postcode.value.trim(),
            street,
            summary: `${street}, ${districtSel.value}, ${cityShortName(city)}, ${provinceSel.value} ${postcode.value.trim()}`,
            full,
            pin: [Math.round(pin.x), Math.round(pin.y)],
        };
    };

    /** Current address + courier as a delivery object (the shape /pembayaran and the order use). */
    const currentDelivery = () => {
        const c = couriers[courierKey];
        const full = textarea.value.trim();
        const district = districtSel.value;
        const city = citySel.value;
        const province = provinceSel.value;
        const code = postcode.value.trim();
        const street = full.split(',')[0].trim();
        const rawPhone = field('phone').value.trim();
        const digits = rawPhone.replace(/\D/g, '').replace(/^62/, '').replace(/^0+/, '');
        const storeAddress = 'Safir Store Dago, Jl. Ir. H. Juanda No. 88, Coblong, Bandung 40135';
        return {
            addressKey,
            addressLabel: label,
            recipient: field('name').value.trim(),
            phone: `+62 ${digits.replace(/(\d{3})(\d{4})(\d*)/, '$1 $2 $3').trim()}`,
            phoneDisplay: formatPhoneId(rawPhone),
            addressLine: c.deliver ? `${street}, ${district}, ${cityShortName(city)}, ${province} ${code}`.trim() : storeAddress,
            successAddress: c.deliver ? `${street}, ${district}, ${cityShortName(city)} ${code}`.trim() : storeAddress,
            courier: c.name,
            courierKey,
            fee: fee(),
            etaLabel: courierEta(courierKey).eta,
            note: field('note').value.trim(),
            pin,
            // raw form values so the form can be restored after a reload
            form: {
                full,
                district,
                city,
                province,
                postcode: code,
                phone: rawPhone,
                name: field('name').value.trim(),
                primary: field('primary').checked,
            },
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
    q('form').addEventListener('change', () => setTimeout(saveDraft, 0));
    map.addEventListener('click', () => setTimeout(saveDraft, 0));

    // ----- Initial state: primary address, or restore a previous visit (reload / back from /pembayaran) -----
    selectAddress(primaryKey);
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
            setRegion({
                province: f.province,
                city: f.city,
                district: f.district,
                postcode: f.postcode,
            });
            textarea.value = f.full ?? '';
            field('primary').checked = Boolean(f.primary);
            formatPhoneInput();
            updateCounter();
            setPinTitle(textarea.value.split(',')[0].trim());
        }
        field('note').value = savedDraft.note ?? '';
        if (savedDraft.addressLabel) setLabel(savedDraft.addressLabel);
        if (savedDraft.pin) movePin(savedDraft.pin.x, savedDraft.pin.y);
        applyCourierRules(false);
        if (couriers[savedDraft.courierKey]) selectCourier(savedDraft.courierKey);
    } else {
        applyCourierRules(false);
    }
    if (new URLSearchParams(window.location.search).get('alamat') === 'baru') startNewAddress();

    // ----- Continue → validate, remember the address, then /pembayaran -----
    q('continue').addEventListener('click', (e) => {
        const name = field('name').value.trim();
        const phoneDigits = field('phone').value.replace(/\D/g, '').replace(/^62/, '').replace(/^0+/, '');
        const full = textarea.value.trim();
        const checks = [
            [!name, field('name'), field('name'), 'Nama penerima wajib diisi'],
            [phoneDigits.length < 9 || phoneDigits.length > 13 || !phoneDigits.startsWith('8'), field('phone'), phoneTarget(), 'Nomor HP tidak valid (contoh: 812 3456 7890)'],
            [!/^\d{5}$/.test(postcode.value.trim()), postcode, postcode, 'Kode pos harus 5 digit'],
            [full.length < 10, textarea, textarea, 'Alamat lengkap wajib diisi (nama jalan, nomor, RT/RW)'],
        ];
        const failed = checks.filter(([bad]) => bad);
        if (failed.length) {
            failed.forEach(([, input, box]) => {
                flagInvalid(box);
                if (box !== input) input.addEventListener('input', () => box.classList.remove('border-red-400', 'ring-2', 'ring-red-100'), { once: true });
            });
            const [, first, , message] = failed[0];
            first.scrollIntoView({
                behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                block: 'center',
            });
            setTimeout(() => first.focus({ preventScroll: true }), 350);
            return toast(message);
        }

        // New address → saved as a new card; edits to an existing card are remembered too.
        const isNew = !addressKey;
        const key = addressKey ?? `alamat-${Date.now().toString(36)}`;
        const makePrimary = field('primary').checked;
        addressBook.save(key, addressFromForm(), makePrimary);
        if (makePrimary) primaryKey = key;
        addressKey = key;
        saveDraft();
        if (isNew) flash.set(`Alamat "${label}" tersimpan di Alamat Tersimpan`);

        e.currentTarget.disabled = true;
        e.currentTarget.textContent = 'Memproses…';
        window.location.href = pageUrl('pembayaran');
    });

    renderSummary();
}

/* ---------------- QRIS code (SVG) ---------------- */
/** A clean QR-style symbol (finder + timing patterns, seeded modules) for the payment payload. */
function qrSvg(payload, n = 29) {
    let seed = 0;
    for (const ch of payload) seed = (seed * 131 + ch.charCodeAt(0)) >>> 0;
    const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const grid = Array.from({ length: n }, () => Array(n).fill(false));
    const reserved = Array.from({ length: n }, () => Array(n).fill(false));
    const finder = (r0, c0) => {
        for (let r = -1; r <= 7; r++)
            for (let c = -1; c <= 7; c++) {
                const rr = r0 + r;
                const cc = c0 + c;
                if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
                reserved[rr][cc] = true;
                const ring = r === 0 || r === 6 || c === 0 || c === 6;
                const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
                grid[rr][cc] = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (ring || core);
            }
    };
    finder(0, 0);
    finder(0, n - 7);
    finder(n - 7, 0);
    for (let i = 8; i < n - 8; i++) {
        grid[6][i] = grid[i][6] = i % 2 === 0;
        reserved[6][i] = reserved[i][6] = true;
    }
    // alignment pattern
    const a = n - 9;
    for (let r = -2; r <= 2; r++)
        for (let c = -2; c <= 2; c++) {
            reserved[a + r][a + c] = true;
            grid[a + r][a + c] = Math.max(Math.abs(r), Math.abs(c)) !== 1;
        }
    const mid = Math.floor(n / 2);
    for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++) {
            if (reserved[r][c]) continue;
            if (Math.abs(r - mid) <= 2 && Math.abs(c - mid) <= 2) continue; // logo window
            grid[r][c] = rand() > 0.52;
        }
    let path = '';
    grid.forEach((row, r) => row.forEach((on, c) => on && (path += `M${c + 2} ${r + 2}h1v1h-1z`)));
    const size = n + 4;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" class="h-auto w-full" role="img" aria-label="Kode QRIS SAFIR OFFICIAL STORE" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${path}" fill="#111"/><rect x="${mid - 0.5}" y="${mid - 0.5}" width="5" height="5" rx="1" fill="#1e3454"/><text x="${mid + 2}" y="${mid + 3.1}" text-anchor="middle" font-family="Georgia, serif" font-size="3.2" fill="#fff">S</text></svg>`;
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
    draft.voucherPct ??= voucherPercent(draft.voucher) / 100;
    draft.discount ??= voucherDiscount(draft.voucher, draft.subtotal);
    draft.gift ??= 0;
    const defined = (o) => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== ''));
    const delivery = { ...fallback.delivery, ...defined(draft.delivery) };
    const total = draft.subtotal - draft.discount + draft.gift + (delivery.fee ?? 0);
    // Delivery promise is always re-computed from the current WIB time (never a stale date).
    delivery.etaLabel = courierEta(delivery.courierKey).eta;
    q('eta').textContent = delivery.etaLabel;

    if (fromStorage) {
        q('recipient').textContent = `${delivery.recipient} · ${delivery.phoneDisplay}`;
        q('address').textContent = delivery.addressLine;
        q('courier').textContent = `${delivery.courier} · ${delivery.fee ? formatRupiah(delivery.fee) : 'Gratis'}`;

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
                wrap.append(
                    thumb,
                    h(
                        'span',
                        'absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1 text-[10px] font-semibold text-white ring-2 ring-[#f4f3ef]',
                        String(i.qty),
                    ),
                );
                const mid = h('div', 'min-w-0 flex-1');
                mid.append(h('p', 'truncate text-sm font-medium text-neutral-900', i.name), h('p', 'mt-0.5 text-xs text-neutral-500', `${i.color} · ${i.size}`));
                li.append(wrap, mid, h('p', 'shrink-0 text-sm font-medium text-neutral-900', formatRupiah(i.price * i.qty)));
                return li;
            }),
        );

        q('voucher-pill').hidden = !draft.voucher || !draft.discount;
        q('voucher-name').textContent = `${draft.voucher} terpasang`;
        q('voucher-pct').textContent = voucherBadge(draft.voucher, draft.discount);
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
    }

    // Instalment amounts always follow the real total (draft or reference order).
    $$('[data-pp-tenor-amount]', page).forEach((el) => (el.textContent = `${formatRupiah(Math.ceil(total / Number(el.dataset.ppTenorAmount)))}/bln`));
    q('installment-sub').textContent = `Mulai ${formatRupiah(Math.ceil(total / 12))}/bulan, tenor 3–12 bulan`;
    q('pay-label').textContent = `Bayar Sekarang · ${formatRupiah(total)}`;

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
        if (fromStorage)
            checkoutDraft.merge({
                paymentKey: method,
                paymentChoice: { ...choice },
                paymentMethod: label,
            });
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
        cardNumber.value = cardNumber.value
            .replace(/\D/g, '')
            .slice(0, 16)
            .replace(/(\d{4})(?=\d)/g, '$1 ');
        renderMethod();
    });
    cardExpiry.addEventListener('input', () => {
        const v = cardExpiry.value.replace(/\D/g, '').slice(0, 4);
        cardExpiry.value = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
    });
    cardCvv.addEventListener('input', () => (cardCvv.value = cardCvv.value.replace(/\D/g, '').slice(0, 3)));

    // ----- Countdown (also drives the countdown inside the payment modal) -----
    let modalTick = null;
    const payBtn = q('pay');
    const timerEl = q('timer');
    let remaining = PAY_WINDOW_SECONDS;
    let expired = false;
    const tick = () => {
        const m = Math.floor(remaining / 60);
        const s = remaining % 60;
        timerEl.textContent = `${pad2(m)}:${pad2(s)}`;
        modalTick?.();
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

    // ----- Pay → payment instructions modal → "Cek Status Pembayaran" → order saved → /pesanan-berhasil -----
    const flag = (el) => {
        el.classList.add('border-red-400', 'ring-2', 'ring-red-100');
        el.addEventListener('input', () => el.classList.remove('border-red-400', 'ring-2', 'ring-red-100'), { once: true });
    };
    /** Validates a card form ({ number, expiry, cvv } inputs). Returns the digits or null (and flags the field). */
    const validateCard = ({ number, expiry, cvv }) => {
        const digits = number.value.replace(/\D/g, '');
        const [mm, yy] = expiry.value.split('/').map(Number);
        const now = nowWIB();
        const expiredCard = !mm || mm > 12 || yy === undefined || 2000 + yy < now.getFullYear() || (2000 + yy === now.getFullYear() && mm < now.getMonth() + 1);
        const problems = [
            [digits.length < 16, number, 'Nomor kartu harus 16 digit'],
            [!/^\d{2}\/\d{2}$/.test(expiry.value) || expiredCard, expiry, 'Masa berlaku kartu tidak valid atau sudah lewat'],
            [!/^\d{3}$/.test(cvv.value), cvv, 'CVV harus 3 digit (di balik kartu)'],
        ].filter(([bad]) => bad);
        if (!problems.length) return digits;
        problems.forEach(([, el]) => flag(el));
        problems[0][1].focus();
        toast(problems[0][2]);
        return null;
    };
    const cardBrand = (digits) => (/^4/.test(digits) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(digits) ? 'Mastercard' : /^35/.test(digits) ? 'JCB' : 'Kartu');

    const orderCreatedAt = { at: null };
    /** Save the paid order into safir_orders, mark it active, clear bought lines + draft, then redirect. */
    const placeOrder = (paymentLabel, extra = {}) => {
        const paidAt = nowWIB();
        const createdAt = orderCreatedAt.at ?? paidAt;
        const order = buildPlacedOrder(
            {
                chosen: draft.items,
                subtotal: draft.subtotal,
                discount: draft.discount,
                voucher: draft.voucher,
                gift: draft.gift,
                shipping: delivery.fee ?? 0,
                total,
                courierKey: delivery.courierKey,
            },
            paymentLabel,
            paidAt,
        );
        order.id = orderStore.newId(paidAt);
        const pickup = delivery.courierKey === 'pickup';
        Object.assign(order, extra, {
            status: 'dikemas',
            note: pickup ? `Pembayaran diterima · ${order.arriveRange}` : `Pembayaran diterima · dikemas & dikirim maks. 1×24 jam · ${order.arriveEta}`,
            discountLabel: draft.voucher ? `Voucher ${draft.voucher}` : 'Diskon',
            resi: newResi(),
            createdAt: createdAt.toISOString(),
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
                timelineEntry(
                    pickup ? 'Pesanan sedang disiapkan di Safir Store Dago' : 'Pesanan sedang dikemas',
                    'Dikemas dengan pouch linen Safir yang bisa dipakai ulang.',
                    paidAt,
                ),
                timelineEntry('Pembayaran terverifikasi', `${paymentLabel} · ${formatRupiah(total)}`, paidAt),
                timelineEntry('Pesanan dibuat', `No. pesanan #${order.id}`, createdAt),
            ],
        });

        order.pointsEarned = memberPoints.earn(total);
        orderStore.add(order);
        orderStore.setActive(order.id);
        if (order.pointsEarned) flash.set(`+${order.pointsEarned} poin Safir ditambahkan · total ${memberPoints.label()}`);
        if (fromStorage && draft.fromCart) {
            const ids = new Set(draft.items.map((i) => i.id));
            cart.items = cart.items.filter((i) => !ids.has(i.id));
            cart.save();
        }
        checkoutDraft.clear();
        clearInterval(timer);
        window.location.href = pageUrl('pesanan-berhasil');
    };

    /** "Memverifikasi pembayaran..." for 1.2s on `button`, then place the order (unless the sheet was closed). */
    const verifyThenPlace = (session, button, label, paymentLabel, extra) => {
        if (expired) return toast('Batas waktu pembayaran habis. Silakan ulangi dari halaman pengiriman.');
        setBusy(button, label);
        setTimeout(() => {
            if (!sheet.alive(session)) return;
            placeOrder(paymentLabel, extra);
        }, 1200);
    };

    // Small building blocks for the modal.
    const statusPill = (text) => h('span', 'shrink-0 rounded-full bg-[#fdf0e6] px-3 py-1 text-[11px] font-medium text-[#c25e1a]', text);
    const deadlineAt = () => {
        const d = new Date(nowWIB().getTime() + remaining * 1000);
        return `${pad2(d.getHours())}:${pad2(d.getMinutes())} WIB`;
    };
    const countdownRow = () => {
        const row = h('p', 'mt-4 flex items-center gap-2 text-xs font-medium text-[#b84a14]');
        row.innerHTML = svgIcon('clock');
        const text = h('span', 'tabular-nums');
        row.appendChild(text);
        const paint = () =>
            (text.textContent =
                remaining > 0 ? `Bayar dalam ${pad2(Math.floor(remaining / 60))}:${pad2(remaining % 60)} · sebelum ${deadlineAt()}` : 'Batas waktu pembayaran habis');
        paint();
        modalTick = paint;
        return row;
    };
    const amountRow = () => {
        const row = h('div', 'mt-4 flex items-center justify-between gap-4');
        const left = h('div');
        left.append(h('p', 'text-xs text-neutral-500', 'Total pembayaran'), h('p', 'mt-0.5 text-2xl font-semibold text-neutral-900 tabular-nums', formatRupiah(total)));
        const copy = h('button', 'shrink-0 text-xs font-medium text-neutral-600 underline-offset-4 transition hover:text-neutral-900 hover:underline', 'Salin jumlah');
        copy.type = 'button';
        copy.addEventListener('click', async () => toast((await copyText(String(total))) ? 'Jumlah pembayaran disalin' : `Jumlah: ${total}`));
        row.append(left, copy);
        return row;
    };
    const steps = (list) => {
        const ol = h('ol', 'mt-4 list-decimal space-y-1.5 rounded-xl bg-[#f4f3ef] py-4 pr-4 pl-9 text-xs leading-relaxed text-neutral-600');
        list.forEach((t) => ol.appendChild(h('li', '', t)));
        return ol;
    };
    const secureNote = (text) => {
        const p = h('p', 'mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-neutral-400');
        p.innerHTML =
            '<svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
        p.append(text);
        return p;
    };
    const fullBtn = (label, onClick) => {
        const b = uiBtn(label, 'solid', onClick);
        b.classList.add('w-full', 'py-3.5');
        return b;
    };
    const verifyingScreen = (title, sub) => {
        const wrap = h('div', 'flex flex-col items-center py-8 text-center');
        const ring = h('span', 'flex h-16 w-16 items-center justify-center rounded-full bg-[#e4ecf4] text-[#1e3454]');
        ring.innerHTML = SPINNER.replace('h-4 w-4', 'h-7 w-7');
        wrap.append(ring, h('p', 'mt-5 text-base font-medium text-neutral-900', title), h('p', 'mt-1.5 max-w-xs text-xs leading-relaxed text-neutral-500', sub));
        return wrap;
    };

    const VA_PREFIX = {
        BCA: '3901',
        Mandiri: '8902',
        BNI: '8808',
        BRI: '8877',
        Permata: '8625',
        'CIMB Niaga': '5919',
    };
    const BANK_CODES = {
        BCA: 'BCA',
        Mandiri: 'MAND',
        BNI: 'BNI',
        BRI: 'BRI',
        Permata: 'PERM',
        'CIMB Niaga': 'CIMB',
    };
    const phoneDigits = () => (delivery.phone ?? '').replace(/\D/g, '').replace(/^62/, '').replace(/^0+/, '');
    const vaNumber = (bank) => `${VA_PREFIX[bank] ?? '8808'}${`0${phoneDigits()}`.padEnd(12, '7').slice(0, 12)}`.replace(/(\d{4})(?=\d)/g, '$1 ');

    const openPaymentModal = () => {
        orderCreatedAt.at ??= nowWIB();
        modalTick = null;
        const label = methodLabel();

        if (method === 'va') {
            const bank = choice.va;
            const va = vaNumber(bank);
            const box = h('div', 'rounded-2xl border border-neutral-200 p-5');
            const top = h('div', 'flex items-center justify-between gap-3');
            const name = h('p', 'flex items-center gap-2.5 text-sm font-medium text-neutral-900');
            name.append(
                h('span', 'rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#1e3454] ring-1 ring-neutral-200/80', BANK_CODES[bank] ?? bank),
                `${bank} Virtual Account`,
            );
            top.append(name, statusPill('Menunggu pembayaran'));
            const vaRow = h('div', 'mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#f4f3ef] px-4 py-3');
            const vaText = h('div', 'min-w-0');
            vaText.append(
                h('p', 'text-xs text-neutral-500', 'Nomor Virtual Account'),
                h('p', 'mt-0.5 font-mono text-lg font-semibold tracking-wider text-neutral-900 tabular-nums', va),
            );
            const copy = h(
                'button',
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 transition hover:border-neutral-900',
            );
            copy.type = 'button';
            copy.innerHTML = svgIcon('copy');
            copy.append('Salin Nomor VA');
            copy.addEventListener('click', async () => toast((await copyText(va.replace(/\s/g, ''))) ? `Nomor VA ${bank} disalin` : `Salin manual: ${va}`));
            vaRow.append(vaText, copy);
            box.append(top, vaRow, amountRow(), countdownRow());
            const app = BANK_APPS[bank] ?? `${bank} mobile`;
            const guide = steps([
                `Buka ${app} atau ATM ${bank}, pilih Transfer › Virtual Account.`,
                `Masukkan nomor VA ${va}.`,
                `Pastikan tertera SAFIR OFFICIAL STORE dengan nominal ${formatRupiah(total)}, lalu konfirmasi dengan PIN.`,
            ]);
            const check = fullBtn('Cek Status Pembayaran', () => verifyThenPlace(session, check, 'Memverifikasi pembayaran...', label, { va }));
            const session = sheet.open({
                eyebrow: `${bank} Virtual Account`,
                title: 'Selesaikan Pembayaran',
                body: [box, guide],
                footer: [check, secureNote('Pembayaran terverifikasi otomatis 1–5 menit setelah transfer')],
                trigger: payBtn,
            });
            return;
        }

        if (method === 'qris') {
            const ref = `${Date.now().toString(36).toUpperCase()}${phoneDigits().slice(-4)}`;
            const box = h('div', 'rounded-2xl border border-neutral-200 p-5 text-center');
            const merchant = h('div', 'flex items-center justify-between gap-3 text-left');
            const m = h('div', 'min-w-0');
            m.append(
                h('p', 'text-sm font-semibold tracking-wide text-neutral-900', 'SAFIR OFFICIAL STORE'),
                h('p', 'mt-0.5 text-[11px] text-neutral-400', `NMID: ID1026${phoneDigits().slice(-7).padStart(7, '3')}48 · A01`),
            );
            merchant.append(m, statusPill('Menunggu scan'));
            const qr = h('div', 'mx-auto mt-5 w-full max-w-[220px] rounded-2xl bg-white p-3 ring-1 ring-neutral-200');
            qr.innerHTML = qrSvg(`SAFIR|${ref}|${total}`);
            box.append(merchant, qr, h('p', 'mt-3 text-[11px] text-neutral-500', 'Scan dengan aplikasi m-banking atau e-wallet apa pun yang mendukung QRIS'));
            const amount = amountRow();
            amount.classList.add('text-left');
            box.append(amount, countdownRow());
            const check = fullBtn('Cek Status Pembayaran', () => verifyThenPlace(session, check, 'Memverifikasi pembayaran...', 'QRIS', { qrisRef: ref }));
            const session = sheet.open({
                eyebrow: 'QRIS',
                title: 'Scan untuk Membayar',
                body: [box],
                footer: [check, secureNote('Status diperbarui otomatis setelah pembayaran berhasil')],
                trigger: payBtn,
            });
            return;
        }

        if (method === 'ewallet') {
            const wallet = choice.ewallet;
            const wrap = h('div', 'flex flex-col items-center rounded-2xl border border-neutral-200 px-5 py-7 text-center');
            const ring = h('span', 'relative flex h-16 w-16 items-center justify-center rounded-full bg-[#e4ecf4] text-[#1e3454]');
            ring.appendChild(h('span', 'absolute inset-0 animate-ping rounded-full bg-[#e4ecf4]'));
            const icon = h('span', 'relative');
            icon.innerHTML =
                '<svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/></svg>';
            ring.appendChild(icon);
            const phone = formatPhoneId(delivery.phone) || CUSTOMER.phone;
            wrap.append(
                ring,
                h('p', 'mt-5 text-base font-medium text-neutral-900', `Menunggu konfirmasi di aplikasi ${wallet}...`),
                h(
                    'p',
                    'mt-1.5 max-w-xs text-xs leading-relaxed text-neutral-500',
                    `Notifikasi pembayaran sudah dikirim ke akun ${wallet} ${phone}. Buka aplikasi ${wallet}, lalu konfirmasi pembayaran ke SAFIR OFFICIAL STORE.`,
                ),
            );
            const amount = amountRow();
            amount.classList.add('w-full', 'border-t', 'border-neutral-100', 'pt-4', 'text-left');
            wrap.append(amount, countdownRow());
            const confirmBtn = fullBtn('Konfirmasi Pembayaran', () => verifyThenPlace(session, confirmBtn, 'Memverifikasi pembayaran...', wallet, { walletPhone: phone }));
            const session = sheet.open({
                eyebrow: wallet,
                title: 'Konfirmasi di Aplikasi',
                body: [wrap],
                footer: [confirmBtn, secureNote(`Tidak menerima notifikasi? Pastikan aplikasi ${wallet} sudah versi terbaru`)],
                trigger: payBtn,
            });
            return;
        }

        if (method === 'card') {
            const digits = cardNumber.value.replace(/\D/g, '');
            const paymentLabel = `${cardBrand(digits)} •••• ${digits.slice(-4)}`;
            const session = sheet.open({
                eyebrow: paymentLabel,
                title: 'Verifikasi 3D Secure',
                body: [
                    verifyingScreen(
                        'Memverifikasi 3D Secure...',
                        `Bank penerbit sedang mengonfirmasi transaksi ${formatRupiah(total)} ke SAFIR OFFICIAL STORE. Jangan tutup halaman ini.`,
                    ),
                ],
                footer: [],
                trigger: payBtn,
            });
            setTimeout(() => sheet.alive(session) && placeOrder(paymentLabel, { cardLast4: digits.slice(-4) }), 1200);
            return;
        }

        // Cicilan 0%: card details are entered here, then 3D Secure.
        const tenor = Number(choice.installment);
        const plan = h('div', 'flex items-center justify-between gap-4 rounded-2xl bg-[#f4f3ef] px-4 py-3.5');
        const planText = h('div');
        planText.append(
            h('p', 'text-xs text-neutral-500', `Cicilan 0% · ${tenor} bulan`),
            h('p', 'mt-0.5 text-lg font-semibold text-neutral-900 tabular-nums', `${formatRupiah(Math.ceil(total / tenor))}/bulan`),
        );
        plan.append(planText, h('span', 'rounded-full bg-[#e4ecf4] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#1e3454] uppercase', 'Bunga 0%'));
        const fieldCls =
            'w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 tabular-nums transition placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none';
        const input = (labelText, attrs) => {
            const l = h('label', 'block');
            l.appendChild(h('span', 'mb-1.5 block text-xs text-neutral-500', labelText));
            const el = h('input', fieldCls);
            Object.assign(el, attrs);
            el.setAttribute('inputmode', 'numeric');
            l.appendChild(el);
            return [l, el];
        };
        const [numL, num] = input('Nomor kartu kredit', {
            type: 'text',
            placeholder: '1234 5678 9012 3456',
            maxLength: 19,
            autocomplete: 'cc-number',
        });
        const [expL, exp] = input('Masa berlaku', {
            type: 'text',
            placeholder: 'MM/YY',
            maxLength: 5,
            autocomplete: 'cc-exp',
        });
        const [cvvL, cvv] = input('CVV', {
            type: 'password',
            placeholder: '•••',
            maxLength: 3,
            autocomplete: 'cc-csc',
        });
        num.addEventListener(
            'input',
            () =>
                (num.value = num.value
                    .replace(/\D/g, '')
                    .slice(0, 16)
                    .replace(/(\d{4})(?=\d)/g, '$1 ')),
        );
        exp.addEventListener('input', () => {
            const v = exp.value.replace(/\D/g, '').slice(0, 4);
            exp.value = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
        });
        cvv.addEventListener('input', () => (cvv.value = cvv.value.replace(/\D/g, '').slice(0, 3)));
        const grid = h('div', 'mt-4 grid grid-cols-2 gap-3');
        numL.classList.add('col-span-2');
        grid.append(numL, expL, cvvL);
        const note = h('p', 'mt-3 text-xs text-neutral-500', 'Berlaku untuk kartu kredit BCA, Mandiri, BNI, BRI, dan CIMB Niaga. Tanpa biaya admin.');
        const payInstallment = fullBtn(`Bayar dengan Cicilan ${tenor} Bulan`, () => {
            const digits = validateCard({ number: num, expiry: exp, cvv });
            if (!digits) return;
            const paymentLabel = `Cicilan 0% · ${tenor} bulan (${cardBrand(digits)} •••• ${digits.slice(-4)})`;
            sheet
                .body()
                .replaceChildren(
                    verifyingScreen(
                        'Memverifikasi 3D Secure...',
                        `Bank penerbit sedang mengonfirmasi cicilan ${tenor}× ${formatRupiah(Math.ceil(total / tenor))}. Jangan tutup halaman ini.`,
                    ),
                );
            sheet.setFooter([]);
            setTimeout(
                () =>
                    sheet.alive(session) &&
                    placeOrder(paymentLabel, {
                        cardLast4: digits.slice(-4),
                        tenor,
                    }),
                1200,
            );
        });
        const session = sheet.open({
            eyebrow: 'Cicilan 0%',
            title: 'Detail Kartu Kredit',
            body: [plan, grid, note],
            footer: [payInstallment, secureNote('Data kartu dienkripsi dan tidak disimpan oleh Safir')],
            trigger: payBtn,
        });
        setTimeout(() => num.focus({ preventScroll: true }), 200);
    };

    payBtn.addEventListener('click', () => {
        if (payBtn.disabled) return;
        if (!agree.checked) return toast('Setujui Syarat & Ketentuan terlebih dahulu');
        if (
            method === 'card' &&
            !validateCard({
                number: cardNumber,
                expiry: cardExpiry,
                cvv: cardCvv,
            })
        )
            return;
        openPaymentModal();
    });

    // Restore the method picked earlier (reload) — or pre-select the category chosen on /keranjang.
    const CATEGORY_TO_METHOD = {
        'Virtual Account': 'va',
        'Transfer Bank': 'va',
        'E-Wallet': 'ewallet',
        QRIS: 'qris',
        'Kartu Kredit': 'card',
        'Cicilan 0%': 'installment',
    };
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

/** Shipping weight per item type (kg): outer/jaket 0.5 · celana 0.4 · baju 0.2 · aksesoris 0.15 (tas besar lebih berat). */
const ITEM_WEIGHTS = { 'Jaket Travel': 0.5, Outer: 0.5, Celana: 0.4, Baju: 0.2, Aksesoris: 0.15 };
const ITEM_WEIGHT_OVERRIDES = { 'Weekender Duffel 40L': 0.95, 'Anti-Theft Sling Bag': 0.35 };
function packageWeight(items) {
    const categories = new Map(catalogProducts().map((el) => [el.dataset.name, el.dataset.category]));
    const kg = items.reduce((n, i) => n + (catalogByName(i.name)?.weight ?? ITEM_WEIGHT_OVERRIDES[i.name] ?? ITEM_WEIGHTS[i.category ?? categories.get(i.name)] ?? 0.3) * i.qty, 0);
    return Math.round(kg * 100) / 100;
}

/** History for orders that never stored one (seed orders), newest first — derived from the status. */
function defaultTimeline(o) {
    const d0 = parseDateLabel(o.dateLabel);
    const at = (days, time, title, desc) => ({
        date: `${dayMonth(addDays(d0, days))} ${addDays(d0, days).getFullYear()}`,
        time: `${time} WIB`,
        title,
        desc,
    });
    const created = at(0, '10:21', 'Pesanan dibuat', `No. pesanan #${o.id}`);
    const paid = at(0, '10:24', 'Pembayaran diterima', `${o.payment} · ${formatRupiah(orderTotal(o))}`);
    const packed = at(0, '16:40', 'Pesanan dikemas & siap dikirim', 'Dikemas dengan pouch linen Safir yang bisa dipakai ulang.');
    const departed = at(1, '08:15', 'Paket diberangkatkan dari Gudang Safir Jakarta', 'Menuju hub Bandung via jalur darat.');
    const transit = at(1, '14:05', 'Paket transit di Hub Bandung (Gedebage)', 'Paket akan diantar oleh kurir besok pagi.');
    if (o.courierKey === 'pickup') {
        const ready = at(1, '10:00', 'Siap diambil di Safir Store Dago', 'Jl. Ir. H. Juanda No. 88, Bandung · tunjukkan nomor pesanan saat pengambilan.');
        const prepared = at(0, '16:40', 'Pesanan disiapkan di Safir Store Dago', 'Dikemas dengan pouch linen Safir yang bisa dipakai ulang.');
        if (o.status === 'dikirim' || o.status === 'tiba') return [ready, prepared, paid, created];
        if (o.status === 'selesai') return [at(1, '15:20', 'Pesanan diambil di Safir Store Dago', 'Terima kasih telah berbelanja di SAFIR.'), ready, prepared, paid, created];
    }
    switch (o.status) {
        case 'belum-bayar':
            return [at(0, '10:22', 'Menunggu pembayaran', o.note), created];
        case 'dikemas':
            return [at(0, '10:30', 'Pesanan sedang dikemas', 'Dikemas dengan pouch linen Safir yang bisa dipakai ulang.'), paid, created];
        case 'dikirim':
            return [transit, departed, packed, paid, created];
        case 'selesai':
            return [
                at(3, '11:40', 'Paket diterima', `${o.note}. Terima kasih telah berbelanja di SAFIR.`),
                at(3, '08:30', 'Paket diantar kurir', 'Kurir Safir Express menuju alamat tujuan.'),
                transit,
                departed,
                packed,
                paid,
                created,
            ];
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
    const resi =
        order?.resi ??
        `SFX-${id.replace(/\D/g, '').padEnd(12, '0').slice(0, 4)}-${id.replace(/\D/g, '').padEnd(12, '0').slice(4, 8)}-${id.replace(/\D/g, '').padEnd(12, '0').slice(8, 12)}`;

    // The reference shipment in its original state is exactly what Blade renders — keep it pixel-identical.
    const isReference = !order || (id === TRACK_REF_ID && order.status === 'dikirim');

    if (!isReference) {
        const svg = (paths) =>
            `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
        const CHECK = '<path d="M20 6 9 17l-5-5"/>';
        const HOME =
            '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
        const status = order.status;
        const d0 = parseDateLabel(order.dateLabel);
        const dm = (n) => dayMonth(addDays(d0, n));
        const longDate = (n) =>
            addDays(d0, n).toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            });
        const pickup = order.courierKey === 'pickup';

        // ----- Header -----
        q('crumb').textContent = `#${id}`;
        q('id').textContent = `#${id}`;
        q('date').textContent = order.dateLabel;
        q('badge-text').textContent =
            {
                'belum-bayar': 'Menunggu Pembayaran',
                dikemas: 'Sedang Dikemas',
                dikirim: 'Dalam Perjalanan',
                selesai: 'Pesanan Selesai',
                dibatalkan: 'Dibatalkan',
            }[status] ?? 'Diproses';
        if (status === 'dibatalkan') {
            const badge = q('badge');
            badge.classList.remove('bg-[#e4ecf4]', 'text-[#1e3454]');
            badge.classList.add('bg-neutral-100', 'text-neutral-600');
            badge.firstElementChild?.classList.replace('bg-[#1e3454]', 'bg-neutral-500');
        }

        // ----- Hero -----
        const hero = {
            'belum-bayar': ['Batas pembayaran', order.note?.replace(/^Bayar sebelum /, '').split(' · ')[0] ?? '—', 'Selesaikan pembayaran agar pesananmu segera kami proses.'],
            dikemas: [
                pickup ? 'Siap diambil' : 'Estimasi tiba',
                order.arriveRange ?? longDate(2),
                pickup
                    ? 'Siap diambil di Safir Store Dago (Jl. Ir. H. Juanda No. 88) mulai pukul 10:00 · tunjukkan nomor pesanan saat pengambilan.'
                    : ['sameday', 'instant'].includes(order.courierKey)
                      ? `Pesananmu sedang disiapkan di Safir Store Dago dan segera diantar ${order.courier}.`
                      : 'Pesananmu sedang dikemas di Gudang Safir Jakarta dan akan dikirim maks. 1×24 jam.',
            ],
            dikirim: pickup
                ? ['Siap diambil', 'Siap diambil di Safir Store Dago', 'Jl. Ir. H. Juanda No. 88, Bandung · buka 10:00–21:00. Tunjukkan nomor pesanan saat pengambilan.']
                : ['Estimasi tiba', order.arriveRange ?? longDate(2), `Paketmu sedang dalam perjalanan bersama kurir ${order.courier ?? 'Safir Express'}.`],
            selesai: [
                pickup ? 'Diambil' : 'Diterima',
                (order.note ?? '').replace(/^Pesanan diterima pada /, '') || longDate(3),
                pickup ? 'Pesanan sudah diambil di Safir Store Dago. Terima kasih telah berbelanja di SAFIR.' : 'Paket sudah diterima. Terima kasih telah berbelanja di SAFIR.',
            ],
            dibatalkan: ['Status', 'Pesanan dibatalkan', order.note ?? 'Pesanan ini dibatalkan.'],
        }[status];
        if (hero) {
            q('eta-label').textContent = hero[0];
            q('eta').textContent = hero[1];
            q('eta-sub').textContent = hero[2];
        }
        q('courier').textContent = pickup ? 'Ambil di Safir Store Dago' : (order.courier ?? 'Safir Express');
        q('resi').textContent = status === 'belum-bayar' || status === 'dibatalkan' ? '—' : pickup ? `AMB-${id.replace(/\D/g, '').slice(-6)}` : resi;
        if (pickup) {
            const label = q('resi').previousSibling;
            if (label?.nodeType === Node.TEXT_NODE) label.textContent = 'Kode ambil: ';
            const steps = $$('[data-tr-step-label]', page);
            if (steps[3]) steps[3].textContent = 'Siap Diambil';
            if (steps[4]) steps[4].textContent = 'Diambil';
        }

        // ----- Stepper (Dibuat · Dibayar · Dikemas · Dikirim · Tiba) -----
        const reached =
            {
                'belum-bayar': 0,
                dikemas: 2,
                dikirim: 3,
                selesai: 4,
                dibatalkan: 0,
            }[status] ?? 0;
        const created = order.paidShort ?? `${dm(0)}, 10:21`;
        const times = [
            created,
            status === 'belum-bayar' ? 'Menunggu' : status === 'dibatalkan' ? 'Dibatalkan' : (order.paidShort ?? `${dm(0)}, 10:24`),
            reached > 2 ? `${dm(0)}, 16:40` : reached === 2 ? 'Sedang diproses' : '—',
            reached >= 3 ? `${dm(1)}, 08:15` : (order.shipEta ?? `Est. ${dm(1)}`),
            reached === 4 ? (order.receivedShort ?? `${dm(3)}`) : (order.arriveEta ?? `Est. ${dm(2)}`),
        ];
        const icons = [CHECK, CHECK, ORDER_ICONS.box, ORDER_ICONS.truck, HOME];
        $$('[data-tr-step]', page).forEach((li, i) => {
            const state =
                i < reached || (status === 'selesai' && i === 4)
                    ? 'done'
                    : i === reached && status !== 'dibatalkan' && status !== 'belum-bayar'
                      ? 'current'
                      : i === 0
                        ? 'done'
                        : 'todo';
            li.dataset.state = state;
            const dot = $('[data-tr-dot]', li);
            dot.className = `relative flex h-9 w-9 items-center justify-center rounded-full ${
                {
                    done: 'bg-white text-[#1e3454]',
                    current: 'bg-white text-[#1e3454] ring-4 ring-white/20',
                    todo: 'border border-white/30 bg-white/15 text-white/70',
                }[state]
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
                q('tooltip-title').textContent = pickup ? 'Diambil di Safir Store Dago' : 'Tiba di tujuan';
                q('tooltip-sub').textContent = order.note ?? 'Paket diterima';
            } else {
                q('origin-label').hidden = true;
                Object.assign(q('truck').style, { left: '14.4%', top: '73%' });
                Object.assign(tip.style, { left: '19%', top: '30%' });
                q('tooltip-title').textContent = pickup ? 'Safir Store Dago (Bandung)' : 'Gudang Safir (Jakarta Barat)';
                q('tooltip-sub').textContent =
                    {
                        'belum-bayar': 'Menunggu pembayaran',
                        dibatalkan: 'Pesanan dibatalkan',
                        dikemas: `Sedang dikemas · ${created}`,
                    }[status] ?? '';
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

    // ----- Package weight (per item type) — also for the reference shipment -----
    if (order) {
        const qty = order.items.reduce((n, i) => n + i.qty, 0);
        q('weight').textContent = `${qty} item · ${packageWeight(order.items).toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg`;
    }

    // ----- Konfirmasi Pesanan Diterima: only while the parcel is Dikirim / Tiba → status Selesai (persisted) -----
    const confirmBtn = q('confirm');
    if (order && (order.status === 'dikirim' || order.status === 'tiba')) {
        confirmBtn.disabled = false;
        confirmBtn.classList.remove('cursor-not-allowed', 'bg-[#e6e4de]', 'text-neutral-500');
        confirmBtn.classList.add('bg-neutral-900', 'text-white', 'transition', 'hover:bg-neutral-800', 'active:scale-[0.99]');
        q('confirm-hint').textContent = 'Tekan setelah paket kamu terima dalam kondisi baik';
        confirmBtn.addEventListener('click', () => {
            const body = h(
                'p',
                'text-sm leading-relaxed text-neutral-600',
                `Pastikan semua produk pesanan #${id} sudah kamu terima dan sesuai. Setelah dikonfirmasi, status menjadi Selesai dan retur tetap bisa diajukan hingga 14 hari.`,
            );
            const cancelBtn = uiBtn('Belum', 'outline', () => sheet.close());
            cancelBtn.classList.add('flex-1');
            const yes = uiBtn('Ya, Sudah Diterima', 'solid', () => {
                setBusy(yes, 'Menyimpan…');
                const at = nowWIB();
                const latest = orderStore.get(id) ?? order;
                orderStore.update(id, {
                    status: 'selesai',
                    note: `Pesanan diterima pada ${fullDay(at)}`,
                    receivedShort: `${dayMonth(at)}, ${pad2(at.getHours())}:${pad2(at.getMinutes())}`,
                    timeline: [
                        timelineEntry('Pesanan diterima', 'Dikonfirmasi oleh pembeli. Terima kasih telah berbelanja di SAFIR.', at),
                        ...(latest.timeline ?? defaultTimeline(latest)),
                    ],
                });
                flash.set('Terima kasih! Pesanan ditandai Selesai.');
                setTimeout(() => (window.location.href = `${pageUrl('lacak-pesanan')}?order=${encodeURIComponent(id)}`), 500);
            });
            yes.classList.add('flex-1');
            const actions = h('div', 'flex gap-2');
            actions.append(cancelBtn, yes);
            sheet.open({
                eyebrow: `#${id}`,
                title: 'Pesanan sudah diterima?',
                body: [body],
                footer: [actions],
                trigger: confirmBtn,
            });
        });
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

    if (order.recipient) set('[data-os-name]', firstName(order.recipient));

    $('[data-os-invoice]', page)?.addEventListener('click', () => {
        const text = (sel) => $(sel, page)?.textContent.trim() ?? '';
        printInvoice({
            ...order,
            recipient: order.recipient ?? text('[data-os-recipient]'),
            phoneDisplay: formatPhoneId(order.phone) || CUSTOMER.phone,
            address: order.fullAddress ?? order.address ?? text('[data-os-address]'),
            courier: order.courier ?? text('[data-os-courier]'),
            arriveRange: order.arriveRange ?? text('[data-os-arriverange]'),
        });
    });

    // "Lihat detail tracking" → the full tracking page for this order (same data as the stepper above).
    $('[data-os-track]', page)?.addEventListener('click', () => {
        orderStore.setActive(order.id);
        window.location.href = `${pageUrl('lacak-pesanan')}?order=${encodeURIComponent(order.id)}`;
    });
}

/* ---------------- Printable invoice (opens a clean page + window.print → "Simpan sebagai PDF") ---------------- */
const escapeHtml = (v) =>
    String(v ?? '').replace(
        /[&<>"']/g,
        (c) =>
            ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
            })[c],
    );

function invoiceHtml(o) {
    const e = escapeHtml;
    const ymd = (o.date ?? '').replace(/-/g, '') || o.id.replace(/\D/g, '').slice(0, 6);
    const invoiceNo = `INV/${ymd}/SFR/${o.id.replace(/\D/g, '').slice(-8)}`;
    const subtotal = o.subtotal ?? o.items.reduce((n, i) => n + i.price * i.qty, 0);
    const total = o.total ?? subtotal - (o.discount || 0) + (o.gift || 0) + (o.shipping || 0);
    const rows = o.items
        .map(
            (i) =>
                `<tr><td><strong>${e(i.name)}</strong></td><td>${e([i.color, i.size].filter(Boolean).join(' · '))}</td><td class="c">${e(i.qty)}</td><td class="r">${e(formatRupiah(i.price))}</td><td class="r">${e(formatRupiah(i.price * i.qty))}</td></tr>`,
        )
        .join('');
    const line = (label, value, cls = '') => `<tr class="${cls}"><td>${e(label)}</td><td class="r">${e(value)}</td></tr>`;
    return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Invoice ${e(invoiceNo)} — SAFIR</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f3ef;font:13px/1.55 "Plus Jakarta Sans",Helvetica,Arial,sans-serif;color:#171717}
.page{max-width:780px;margin:32px auto;background:#fff;padding:48px 52px;border-radius:20px}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;border-bottom:1px solid #e5e5e5;padding-bottom:24px}
.logo{font-family:"Playfair Display",Georgia,serif;font-size:30px;letter-spacing:.2em;text-transform:uppercase;margin:0}
.muted{color:#737373}.small{font-size:11px}
h1{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#737373;margin:0 0 6px;font-weight:600}
.stamp{display:inline-block;margin-top:10px;border:2px solid #1e3454;color:#1e3454;border-radius:8px;padding:4px 14px;font-weight:700;letter-spacing:.2em;font-size:13px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin:24px 0}
.grid h2{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#a3a3a3;margin:0 0 6px;font-weight:600}
.grid p{margin:0}
table{width:100%;border-collapse:collapse}
.items th{background:#f4f3ef;text-align:left;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#525252;padding:10px 12px}
.items td{padding:12px;border-bottom:1px solid #f0f0f0;vertical-align:top}
.c{text-align:center}.r{text-align:right}
.sum{width:320px;margin:20px 0 0 auto}.sum td{padding:6px 0}.sum .total td{border-top:1px solid #e5e5e5;padding-top:12px;font-size:16px;font-weight:700}
.disc td:last-child{color:#1e3454}
.foot{margin-top:36px;padding-top:18px;border-top:1px solid #e5e5e5}
@media print{body{background:#fff}.page{margin:0;padding:0;max-width:none;border-radius:0}@page{size:A4;margin:16mm}}
</style></head><body><div class="page">
<div class="top"><div><p class="logo">Safir</p><p class="small muted" style="margin:6px 0 0">PT Safir Lintas Nusantara<br>Jl. Senopati No. 21, Kebayoran Baru, Jakarta Selatan 12190<br>halo@safir.id · ${e(CS_WHATSAPP_DISPLAY)}</p></div>
<div style="text-align:right"><h1>Invoice</h1><p style="margin:0;font-weight:600">${e(invoiceNo)}</p><p class="small muted" style="margin:2px 0 0">No. Pesanan #${e(o.id)}</p><span class="stamp">LUNAS</span></div></div>
<div class="grid">
<div><h2>Ditagihkan kepada</h2><p><strong>${e(o.recipient || CUSTOMER.name)}</strong></p><p class="muted">${e(o.phoneDisplay)}</p><p class="muted">${e(CUSTOMER.email)}</p></div>
<div><h2>Alamat pengiriman</h2><p class="muted">${e(o.address)}</p><p class="small muted" style="margin-top:6px">${e(o.courier)}${o.resi ? ` · Resi ${e(o.resi)}` : ''}</p></div>
<div><h2>Pembayaran</h2><p><strong>${e(o.payment)}</strong></p><p class="muted">Dibayar ${e(o.paidAt)}</p><p class="small muted">Estimasi tiba ${e(o.arriveRange)}</p></div>
</div>
<table class="items"><thead><tr><th>Produk</th><th>Varian</th><th class="c">Qty</th><th class="r">Harga</th><th class="r">Subtotal</th></tr></thead><tbody>${rows}</tbody></table>
<table class="sum">
${line('Subtotal', formatRupiah(subtotal))}
${o.discount ? line(o.voucher ? `Voucher ${o.voucher}` : 'Diskon', `-${formatRupiah(o.discount)}`, 'disc') : ''}
${o.gift ? line('Bungkus hadiah', formatRupiah(o.gift)) : ''}
${line('Ongkos kirim', o.shipping ? formatRupiah(o.shipping) : 'Gratis')}
${line('Total dibayar', formatRupiah(total), 'total')}
</table>
<p class="small muted r" style="margin:6px 0 0">Harga sudah termasuk PPN 11%</p>
<div class="foot small muted">Invoice ini diterbitkan secara elektronik dan sah tanpa tanda tangan. Simpan nomor pesanan untuk retur (gratis 14 hari setelah tiba) atau klaim garansi jahitan 1 tahun. Terima kasih telah berbelanja di SAFIR.</div>
</div></body></html>`;
}

function printInvoice(order) {
    const html = invoiceHtml(order);
    const w = window.open('', '_blank');
    if (w) {
        w.document.open();
        w.document.write(html);
        w.document.close();
        w.focus();
        setTimeout(() => w.print(), 400);
        toast('Invoice dibuka — pilih "Simpan sebagai PDF" untuk mengunduh');
        return;
    }
    // Pop-up blocked → print from a hidden frame on this page instead.
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
        frame.contentWindow.focus();
        frame.contentWindow.print();
        setTimeout(() => frame.remove(), 60000);
    }, 400);
}

function initOrdersPage(overlays) {
    const page = $('[data-orders-page]');
    if (!page) return;

    // ----- State: everything comes from safir_orders (seeded once, new orders prepended by /pembayaran) -----
    let orders = orderStore.all();
    const persist = (o) => orderStore.update(o.id, { ...o });

    const subtotalOf = (o) => o.items.reduce((n, i) => n + i.price * i.qty, 0);
    const totalOf = (o) => subtotalOf(o) - (o.discount || 0) + (o.gift || 0) + (o.shipping || 0);
    const qtyOf = (o) => o.items.reduce((n, i) => n + i.qty, 0);
    const variantOf = (i) => (i.size && i.size !== 'One Size' ? `${i.color}, ${i.size}` : i.color);
    const short = (o) => o.dateLabel.replace(/ \d{4}$/, '');

    const today = (() => {
        const d = nowWIB();
        return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    })();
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
        q('sub').textContent = o.items.length > 1 ? `+ ${o.items.length - 1} produk lainnya · ${qtyOf(o)} item` : `${variantOf(first)} · ${qtyOf(o)} item`;
        q('total').textContent = formatRupiah(totalOf(o));

        // Footer note + actions depend on the status.
        const note = q('note');
        const noteIcon = {
            dikirim: 'truck',
            'belum-bayar': 'clock',
            dikemas: 'box',
        }[o.status];
        note.className += o.status === 'belum-bayar' ? ' font-medium text-[#b84a14]' : ' text-neutral-500';
        if (noteIcon) note.innerHTML = svgIcon(noteIcon);
        note.append(o.note);

        const actions = q('actions');
        if (o.status === 'belum-bayar') {
            actions.append(
                btn('Batalkan Pesanan', 'link', () => cancel(o)),
                btn('Bayar Sekarang', 'solid', () => openPay(o)),
            );
        } else if (o.status === 'dikirim' || o.status === 'dikemas') {
            actions.append(
                btn('Lihat Detail', 'outline', () => openDetail(o)),
                btn('Lacak Pesanan', 'solid', () => trackOrder(o)),
            );
        } else {
            actions.append(
                btn('Lihat Detail', 'outline', () => openDetail(o)),
                btn('Beli Lagi', 'solid', () => buyAgain(o)),
            );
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

        // Sidebar "Pesanan Saya" badge = active orders (Belum Bayar + Dikemas + Dikirim).
        const pending = orders.filter((o) => ['belum-bayar', 'dikemas', 'dikirim', 'tiba'].includes(o.status)).length;
        const pointsEl = $('[data-member-points]');
        if (pointsEl) pointsEl.textContent = memberPoints.label();
        const pendingEl = $('[data-orders-pending]');
        if (pendingEl) {
            pendingEl.hidden = pending === 0;
            pendingEl.textContent = pending;
        }

        const visible = ranged.filter((o) => (tab === 'semua' || o.status === tab) && matchesQuery(o));
        list.replaceChildren(...visible.map(renderCard));
        empty.hidden = visible.length > 0;
        $('[data-orders-empty-title]', empty).textContent = query ? `Tidak ada pesanan yang cocok dengan "${query}"` : 'Belum ada pesanan di sini';

        if (animate && !prefersReducedMotion()) {
            [...list.children].forEach((li, i) =>
                li.animate(
                    [
                        { opacity: 0, transform: 'translate3d(0, 12px, 0)' },
                        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                    ],
                    {
                        duration: 380,
                        delay: i * 50,
                        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                        fill: 'backwards',
                    },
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
                ? [
                      timelineEntry('Pesanan sedang dikemas', 'Dikemas dengan pouch linen Safir yang bisa dipakai ulang.'),
                      timelineEntry('Pembayaran terverifikasi', `${o.payment} · ${formatRupiah(totalOf(o))}`),
                  ]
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
        top.append(
            h('p', 'text-sm font-medium text-neutral-900', o.payment),
            h('span', 'rounded-full bg-[#fdf0e6] px-3 py-1 text-[11px] font-medium text-[#c25e1a]', 'Menunggu pembayaran'),
        );
        const vaRow = h('div', 'mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#f4f3ef] px-4 py-3');
        const vaText = h('div');
        vaText.append(h('p', 'text-xs text-neutral-500', 'Nomor Virtual Account'), h('p', 'mt-0.5 font-mono text-lg font-semibold tracking-wider text-neutral-900', va));
        const copy = h(
            'button',
            'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 transition hover:border-neutral-900',
        );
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
        deadline.append(o.payDeadline ?? (o.note ?? '').split(' · ')[0] ?? 'Selesaikan pembayaran sebelum batas waktu');

        const bank = String(o.payment ?? '').replace(/ Virtual Account$/, '');
        const app = BANK_APPS[bank] ?? `${bank} Mobile`;
        const steps = h('ol', 'mt-4 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-neutral-500');
        [
            `Buka ${app} atau ATM ${bank}.`,
            'Pilih Transfer › Virtual Account.',
            `Masukkan nomor VA di atas, pastikan nominal ${formatRupiah(totalOf(o))}, lalu konfirmasi dengan PIN.`,
        ].forEach((t) => steps.appendChild(h('li', '', t)));

        const confirm = btn('Cek Status Pembayaran', 'solid', () => {
            setBusy(confirm, 'Memverifikasi pembayaran...');
            setTimeout(() => {
                const paidAt = nowWIB();
                const time = `${pad2(paidAt.getHours())}:${pad2(paidAt.getMinutes())}`;
                const eta = courierEta(o.courierKey ?? 'express', paidAt);
                Object.assign(o, {
                    paidAt: `${dayMonth(paidAt)} ${paidAt.getFullYear()}, ${time} WIB`,
                    paidShort: `${dayMonth(paidAt)}, ${time}`,
                    shipEta: eta.shipEta,
                    arriveEta: eta.arriveEta,
                    arriveRange: eta.arriveRange,
                    resi: o.resi ?? newResi(),
                    courier: o.courier ?? 'Safir Express',
                });
                o.pointsEarned = memberPoints.earn(totalOf(o));
                overlays.close();
                setStatus(o, 'dikemas', `Pembayaran diterima · dikemas & dikirim maks. 1×24 jam · ${eta.arriveEta}`);
                toast(`Pembayaran terverifikasi! +${o.pointsEarned} poin Safir`);
            }, 1200);
        });
        confirm.classList.add('w-full', 'py-3.5', 'inline-flex', 'items-center', 'justify-center', 'gap-2');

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

/* ---------------- Product links (cards on the homepage → /produk/{slug}) ---------------- */
function initWishlistCounter() {
    const paint = () =>
        $$('[data-wishlist-count]').forEach((el) => {
            const n = wishlist.all().size;
            el.textContent = n;
            el.hidden = n === 0;
        });
    paint();
    document.addEventListener('wishlist:change', paint);
    document.addEventListener('wishlist:sync', paint);
}

function initProductLinks() {
    $$('[data-product-link]').forEach((el) =>
        el.addEventListener('click', (e) => {
            if (e.target.closest('button, a')) return; // wishlist heart etc.
            window.location.href = el.dataset.productLink;
        }),
    );
}

/* ---------------- Product catalog (/produk/{slug}) ---------------- */
/**
 * Front-end product catalog — the single source the product page renders from (name, price, colours, sizes,
 * stock per size, weight, description, specs, gallery). Image paths are relative to /images.
 * Slugs not listed here fall back to the server-rendered data (config/safir.php).
 */
const SWATCH = { Navy: '#1e3454', Hitam: '#171717', Olive: '#556147', Sand: '#c9bea9', Charcoal: '#3f3f46', Stone: '#a8a29e', Khaki: '#b5a27f', Putih: '#f5f5f4' };
const APPAREL_DETAIL_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const EDITORIAL = ['features/packing-flatlay.jpg', 'features/komunitas-airport.jpg', 'hero-safir.jpg'];

const PRODUCT_CATALOG = {
    'voyager-parka-navy': {
        name: 'Voyager Parka — Navy',
        category: 'Jaket Travel',
        price: 1290000,
        compare: 1490000,
        colors: ['Navy', 'Hitam', 'Olive', 'Sand'],
        sizes: APPAREL_DETAIL_SIZES,
        stock: { S: 6, M: 4, L: 9, XL: 2, XXL: 0 },
        weight: 0.48,
        description:
            'Voyager Parka dirancang untuk perjalanan panjang lintas cuaca. Lapisan luar nylon ripstop dengan rating tahan air 10.000 mm, jahitan di-seal, dan hood yang bisa disimpan di kerah. Enam saku tersembunyi menjaga paspor, ponsel, dan dompet tetap aman.',
        specs: {
            'Bahan luar': 'Nylon ripstop 40D + DWR',
            'Lapisan dalam': 'Mesh polyester breathable',
            'Fitur utama': 'Hood adjustable, 6 saku, ventilasi ketiak',
            Berat: '480 gram (ukuran M)',
            Fit: 'Regular fit, panjang sedang',
            Asal: 'Dirancang di Jakarta, Indonesia',
        },
        gallery: [
            'products/voyager-parka-navy.jpg',
            'hero-safir.jpg',
            'features/signature-voyager-jacket.jpg',
            'features/komunitas-airport.jpg',
            'features/packing-flatlay.jpg',
            'testimonials/raka-pratama.jpg',
            'categories/outer.jpg',
        ],
    },
    'trail-cargo-pants-olive': {
        name: 'Trail Cargo Pants — Olive',
        category: 'Celana',
        price: 489000,
        compare: 589000,
        colors: ['Olive', 'Hitam', 'Khaki'],
        sizes: APPAREL_DETAIL_SIZES,
        stock: { S: 5, M: 8, L: 3, XL: 6, XXL: 2 },
        weight: 0.42,
        description:
            'Trail Cargo Pants memakai nylon-spandex 4-way stretch yang cepat kering, dengan pinggang elastis dan enam saku — dua di antaranya ber-resleting untuk paspor dan ponsel. Nyaman dipakai hiking pagi hari lalu lanjut makan malam di kota.',
        specs: {
            'Bahan luar': 'Nylon-spandex 4-way stretch',
            'Lapisan dalam': 'Kantong mesh',
            'Fitur utama': 'Pinggang elastis, 6 saku, 2 saku resleting',
            Berat: '420 gram (ukuran M)',
            Fit: 'Tapered fit',
            Asal: 'Dirancang di Jakarta, Indonesia',
        },
        gallery: [
            'products/trail-cargo-pants-olive.jpg',
            'categories/celana.jpg',
            'features/packing-flatlay.jpg',
            'features/komunitas-airport.jpg',
            'hero-safir.jpg',
            'products/convertible-hiking-pants.jpg',
            'testimonials/raka-pratama.jpg',
        ],
    },
    'merino-travel-tee': {
        name: 'Merino Travel Tee',
        category: 'Baju',
        price: 359000,
        compare: 429000,
        colors: ['Charcoal', 'Navy', 'Putih', 'Olive'],
        sizes: APPAREL_DETAIL_SIZES,
        stock: { S: 10, M: 7, L: 4, XL: 5, XXL: 1 },
        weight: 0.16,
        description:
            'Kaos merino wool 150 gsm yang lembut, anti bau, dan tetap segar dipakai berhari-hari. Cepat kering setelah dicuci di wastafel hotel — satu kaos cukup untuk long weekend.',
        specs: {
            'Bahan luar': 'Merino wool 150 gsm',
            'Lapisan dalam': 'Tanpa lapisan',
            'Fitur utama': 'Jahitan flatlock, label cetak tanpa gatal',
            Berat: '160 gram (ukuran M)',
            Fit: 'Regular fit',
            Asal: 'Dirancang di Jakarta, Indonesia',
        },
        gallery: ['products/merino-travel-tee.jpg', 'categories/baju.jpg', ...EDITORIAL, 'testimonials/raka-pratama.jpg', 'features/signature-voyager-jacket.jpg'],
    },
    'anti-theft-sling-bag': {
        name: 'Anti-Theft Sling Bag',
        category: 'Aksesoris',
        price: 399000,
        compare: 479000,
        colors: ['Navy', 'Hitam'],
        sizes: ['One Size'],
        stock: { 'One Size': 7 },
        weight: 0.35,
        description:
            'Tas selempang dengan ritsleting tersembunyi di sisi punggung, bahan polyester 600D anti sobek, dan kantong RFID untuk kartu. Muat tablet 8 inci, paspor, dan power bank.',
        specs: {
            'Bahan luar': 'Polyester 600D anti sobek',
            'Lapisan dalam': 'Nylon 210D + kantong RFID',
            'Fitur utama': 'Ritsleting tersembunyi, strap reversible',
            Berat: '350 gram',
            Fit: 'One size · 30 × 18 × 8 cm',
            Asal: 'Dirancang di Jakarta, Indonesia',
        },
        gallery: [
            'products/anti-theft-sling-bag.jpg',
            'features/komunitas-airport.jpg',
            'features/packing-flatlay.jpg',
            'hero-safir.jpg',
            'products/weekender-duffel-40l.jpg',
            'testimonials/raka-pratama.jpg',
        ],
    },
    'bucket-hat-sand': {
        name: 'Bucket Hat — Sand',
        category: 'Aksesoris',
        price: 189000,
        compare: 229000,
        colors: ['Sand', 'Olive', 'Hitam'],
        sizes: ['One Size'],
        stock: { 'One Size': 3 },
        weight: 0.09,
        description: 'Topi bucket nylon ripstop dengan perlindungan UV 50+, tali dagu yang bisa dilepas, dan brim 7 cm. Bisa dilipat masuk saku tanpa kehilangan bentuk.',
        specs: {
            'Bahan luar': 'Nylon ripstop UPF 50+',
            'Lapisan dalam': 'Sweatband katun',
            'Fitur utama': 'Tali dagu lepas-pasang, packable',
            Berat: '90 gram',
            Fit: 'One size · lingkar 58 cm',
            Asal: 'Dirancang di Jakarta, Indonesia',
        },
        gallery: ['products/bucket-hat-sand.jpg', 'features/packing-flatlay.jpg', 'hero-safir.jpg', 'features/komunitas-airport.jpg', 'testimonials/raka-pratama.jpg'],
    },
    'linen-overshirt-sand': {
        name: 'Linen Overshirt — Sand',
        category: 'Outer',
        price: 549000,
        compare: 649000,
        colors: ['Sand', 'Putih', 'Olive'],
        sizes: APPAREL_DETAIL_SIZES,
        stock: { S: 4, M: 6, L: 5, XL: 3, XXL: 0 },
        weight: 0.39,
        description:
            'Overshirt linen-cotton yang breathable untuk cuaca tropis. Dipakai terbuka sebagai outer ringan atau dikancingkan sebagai kemeja — makin lembut setiap kali dicuci.',
        specs: {
            'Bahan luar': 'Linen-cotton blend 55/45',
            'Lapisan dalam': 'Tanpa lapisan',
            'Fitur utama': 'Kancing tanduk, 4 saku',
            Berat: '390 gram (ukuran M)',
            Fit: 'Relaxed fit',
            Asal: 'Dirancang di Jakarta, Indonesia',
        },
        gallery: [
            'products/linen-overshirt-sand.jpg',
            'categories/outer.jpg',
            'features/packing-flatlay.jpg',
            'features/komunitas-airport.jpg',
            'hero-safir.jpg',
            'categories/baju.jpg',
            'testimonials/raka-pratama.jpg',
        ],
    },
    'packable-down-jacket': {
        name: 'Packable Down Jacket',
        category: 'Jaket Travel',
        price: 1490000,
        compare: 1790000,
        colors: ['Hitam', 'Navy', 'Olive'],
        sizes: APPAREL_DETAIL_SIZES,
        stock: { S: 3, M: 5, L: 5, XL: 2, XXL: 1 },
        weight: 0.34,
        description:
            'Jaket bulu angsa 700 fill power yang hangat sampai suhu 0°C, namun bisa dilipat ke dalam sakunya sendiri. Teman wajib untuk musim dingin di Jepang, Korea, atau Eropa.',
        specs: {
            'Bahan luar': 'Nylon 20D + DWR',
            'Lapisan dalam': 'Bulu angsa 700 fill power',
            'Fitur utama': 'Packable ke saku, ritsleting YKK',
            Berat: '340 gram (ukuran M)',
            Fit: 'Regular fit',
            Asal: 'Dirancang di Jakarta, Indonesia',
        },
        gallery: [
            'products/packable-down-jacket.jpg',
            'features/komunitas-airport.jpg',
            'hero-safir.jpg',
            'features/signature-voyager-jacket.jpg',
            'features/packing-flatlay.jpg',
            'categories/outer.jpg',
        ],
    },
};

/** Same rule as Laravel's Str::slug for our ASCII names: "Voyager Parka — Navy" → "voyager-parka-navy". */
const slugify = (name) =>
    String(name ?? '')
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
const productUrl = (name) => pageUrl(`produk/${slugify(name)}`);
const catalogByName = (name) => PRODUCT_CATALOG[slugify(name)] ?? null;

/* ---------------- /produk/{slug} page ---------------- */
const REVIEWS_KEY = 'safir_reviews';

function initProductPage(overlays) {
    const page = $('[data-product-page]');
    if (!page) return;
    let data;
    try {
        data = JSON.parse($('[data-pd-data]', page).textContent);
    } catch {
        return;
    }
    const q = (name) => $(`[data-pd-${name}]`, page);

    // ----- Product data: front-end catalog for this {slug} (server JSON as fallback) -----
    const imgBase = `${String(data.image).split('/images/')[0]}/images/`;
    const entry = PRODUCT_CATALOG[data.slug];
    if (entry) {
        Object.assign(data, {
            name: entry.name,
            category: entry.category,
            price: entry.price,
            compare: entry.compare,
            image: imgBase + entry.gallery[0],
            gallery: entry.gallery.map((p) => imgBase + p),
            colors: entry.colors.map((name) => ({ name, hex: SWATCH[name] ?? '#a3a3a3' })),
            sizes: entry.sizes,
            defaultSize: entry.sizes.includes('M') ? 'M' : entry.sizes[0],
            stock: entry.stock,
            weight: entry.weight,
            description: entry.description,
            specs: entry.specs,
        });
    }
    data.stock ??= Object.fromEntries(data.sizes.map((s) => [s, 10]));

    // ----- Render the product info from the data (breadcrumb, title, price, options, specs) -----
    const MAX_PER_ORDER = 10;
    const save = Math.max(0, data.compare - data.price);
    document.title = `${data.name} — SAFIR`;
    q('crumb-name').textContent = data.name;
    q('crumb-cat').textContent = data.category;
    q('crumb-cat').href = `${pageUrl('')}?filter=${slugify(data.category)}`;
    q('category').textContent = data.category;
    q('name').textContent = data.name;
    q('price').textContent = formatRupiah(data.price);
    q('compare').textContent = formatRupiah(data.compare);
    q('compare').hidden = !save;
    q('save').textContent = `Hemat ${formatRupiah(save)}`;
    q('save').hidden = !save;
    q('installment').textContent = `atau cicilan 0% mulai ${formatRupiah(Math.ceil(data.price / 12))}/bulan dengan Kartu Kredit tertentu`;
    if (data.description) q('desc').replaceChildren(h('p', '', data.description));
    if (data.specs) {
        q('specs').replaceChildren(
            ...Object.entries(data.specs).map(([k, v]) => {
                const row = h('div', 'flex justify-between gap-6 py-3');
                row.append(h('dt', 'text-neutral-500', k), h('dd', 'text-right font-medium text-neutral-900', v));
                return row;
            }),
        );
    }

    const colorsWrap = q('colors');
    colorsWrap.replaceChildren(
        ...data.colors.map((c, i) => {
            const b = h('button', `h-8 w-8 rounded-full ring-offset-2 transition ${i === 0 ? 'ring-[1.5px] ring-neutral-900' : 'ring-1 ring-neutral-200 hover:ring-neutral-400'}`);
            b.type = 'button';
            b.dataset.pdColor = c.name;
            b.setAttribute('role', 'radio');
            b.setAttribute('aria-checked', String(i === 0));
            b.setAttribute('aria-label', c.name);
            b.style.backgroundColor = c.hex;
            return b;
        }),
    );
    q('color-name').textContent = data.colors[0]?.name ?? '';

    const sizesWrap = q('sizes');
    sizesWrap.classList.toggle('grid-cols-5', data.sizes.length > 1);
    sizesWrap.classList.toggle('grid-cols-2', data.sizes.length === 1);
    sizesWrap.replaceChildren(
        ...data.sizes.map((s) => {
            const out = !data.stock[s];
            const b = h(
                'button',
                'h-11 rounded-xl border text-xs font-medium transition md:text-sm disabled:cursor-not-allowed disabled:border-neutral-100 disabled:text-neutral-300 disabled:line-through',
            );
            b.type = 'button';
            b.dataset.pdSize = s;
            b.setAttribute('role', 'radio');
            b.textContent = s;
            b.disabled = out;
            if (out) b.title = `Ukuran ${s} sedang habis`;
            return b;
        }),
    );
    q('size-note').textContent = data.sizes.length > 1 ? 'Model tinggi 180 cm, berat 72 kg menggunakan ukuran M' : 'Satu ukuran — dimensi lengkap ada di Panduan Ukuran';

    // ----- State -----
    let color = data.colors[0]?.name ?? defaultColor(data.name);
    let size = data.stock[data.defaultSize] ? data.defaultSize : (data.sizes.find((s) => data.stock[s]) ?? data.defaultSize);
    let qty = 1;
    let photo = 0;

    // ----- Gallery (thumbs, +N, dots) + lightbox -----
    const main = q('main');
    const thumbsWrap = q('thumbs');
    const THUMB = 'aspect-square w-[calc((100%-3rem)/5)] overflow-hidden rounded-2xl border-[1.5px] bg-[#e9e6e0] transition sm:w-full';
    const VISIBLE = 4;
    thumbsWrap.replaceChildren(
        ...data.gallery.slice(0, VISIBLE).map((src, i) => {
            const b = h('button', THUMB);
            b.type = 'button';
            b.dataset.pdThumb = String(i);
            b.setAttribute('role', 'tab');
            b.setAttribute('aria-label', `Foto ${i + 1}`);
            const img = h('img', 'h-full w-full object-cover');
            img.src = src;
            img.alt = '';
            img.loading = 'lazy';
            b.appendChild(img);
            return b;
        }),
    );
    let moreBtn = null;
    if (data.gallery.length > VISIBLE) {
        moreBtn = h(
            'button',
            'flex aspect-square w-[calc((100%-3rem)/5)] items-center justify-center rounded-2xl border-[1.5px] bg-[#f4f3ef] text-xs font-medium text-neutral-600 transition hover:bg-[#ebe9e3] sm:w-full',
            `+${data.gallery.length - VISIBLE}`,
        );
        moreBtn.type = 'button';
        moreBtn.dataset.pdMore = '';
        moreBtn.setAttribute('aria-label', `Lihat ${data.gallery.length - VISIBLE} foto lainnya`);
        thumbsWrap.appendChild(moreBtn);
    }
    const dotsWrap = q('dots');
    dotsWrap.replaceChildren(
        ...data.gallery.map((_, i) => {
            const d = h('button', 'h-1.5 rounded-full transition-all duration-300');
            d.type = 'button';
            d.dataset.pdDot = String(i);
            d.setAttribute('aria-label', `Foto ${i + 1}`);
            return d;
        }),
    );

    const zoom = $('[data-overlay="pd-zoom"]');
    const zoomImg = zoom ? $('[data-pd-zoom-img]', zoom) : null;
    const zoomCount = zoom ? $('[data-pd-zoom-count]', zoom) : null;
    const showPhoto = (i, { instant = false } = {}) => {
        photo = (i + data.gallery.length) % data.gallery.length;
        const src = data.gallery[photo];
        if (main.getAttribute('src') !== src) {
            if (instant || prefersReducedMotion()) main.src = src;
            else {
                main.style.opacity = '0';
                setTimeout(() => {
                    main.src = src;
                    main.style.opacity = '1';
                }, 150);
            }
        }
        main.alt = `${data.name} — foto ${photo + 1}`;
        $$('[data-pd-thumb]', thumbsWrap).forEach((t) => {
            const on = Number(t.dataset.pdThumb) === photo;
            t.setAttribute('aria-selected', String(on));
            t.classList.toggle('border-neutral-900', on);
            t.classList.toggle('border-transparent', !on);
            t.classList.toggle('opacity-75', !on);
            t.classList.toggle('hover:opacity-100', !on);
        });
        if (moreBtn) {
            const on = photo >= VISIBLE;
            moreBtn.classList.toggle('border-neutral-900', on);
            moreBtn.classList.toggle('border-transparent', !on);
            moreBtn.textContent = on ? `${photo + 1}/${data.gallery.length}` : `+${data.gallery.length - VISIBLE}`;
        }
        $$('[data-pd-dot]', dotsWrap).forEach((d) => {
            const on = Number(d.dataset.pdDot) === photo;
            d.setAttribute('aria-current', String(on));
            d.classList.toggle('w-5', on);
            d.classList.toggle('bg-neutral-900', on);
            d.classList.toggle('w-1.5', !on);
            d.classList.toggle('bg-neutral-400', !on);
        });
        if (zoomImg) {
            zoomImg.src = src;
            zoomImg.alt = main.alt;
            zoomCount.textContent = `${photo + 1} / ${data.gallery.length}`;
        }
    };
    showPhoto(0, { instant: true });
    thumbsWrap.addEventListener('click', (e) => {
        const t = e.target.closest('[data-pd-thumb]');
        if (t) return showPhoto(Number(t.dataset.pdThumb));
        // "+N" walks through the photos that have no thumbnail (5th, 6th, 7th, then back to the 5th).
        if (e.target.closest('[data-pd-more]')) showPhoto(photo >= VISIBLE && photo < data.gallery.length - 1 ? photo + 1 : VISIBLE);
    });
    dotsWrap.addEventListener('click', (e) => {
        const d = e.target.closest('[data-pd-dot]');
        if (d) showPhoto(Number(d.dataset.pdDot));
    });
    const openZoom = (trigger) => {
        showPhoto(photo, { instant: true });
        overlays.open('pd-zoom', trigger);
    };
    q('zoom').addEventListener('click', (e) => openZoom(e.currentTarget));
    main.addEventListener('click', () => openZoom(q('zoom')));
    main.classList.add('cursor-zoom-in');
    if (zoom) {
        $$('[data-pd-zoom-nav]', zoom).forEach((b) => b.addEventListener('click', () => showPhoto(photo + Number(b.dataset.pdZoomNav), { instant: true })));
        // Click on the empty area around the photo closes the lightbox.
        $('[data-pd-zoom-stage]', zoom)?.addEventListener('click', (e) => e.target === e.currentTarget && overlays.close());
    }
    document.addEventListener('keydown', (e) => {
        if (zoom?.dataset.open !== 'true') return;
        if (e.key === 'ArrowRight') showPhoto(photo + 1, { instant: true });
        if (e.key === 'ArrowLeft') showPhoto(photo - 1, { instant: true });
    });
    let touchX = null;
    const onSwipeStart = (e) => (touchX = e.touches[0].clientX);
    const onSwipeEnd = (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) showPhoto(photo + (dx < 0 ? 1 : -1), { instant: true });
        touchX = null;
    };
    [main, zoomImg].filter(Boolean).forEach((el) => {
        el.addEventListener('touchstart', onSwipeStart, { passive: true });
        el.addEventListener('touchend', onSwipeEnd);
    });

    // ----- Colour -----
    colorsWrap.addEventListener('click', (e) => {
        const b = e.target.closest('[data-pd-color]');
        if (!b) return;
        color = b.dataset.pdColor;
        $$('[data-pd-color]', colorsWrap).forEach((o) => {
            const on = o === b;
            o.setAttribute('aria-checked', String(on));
            o.classList.toggle('ring-[1.5px]', on);
            o.classList.toggle('ring-neutral-900', on);
            o.classList.toggle('ring-1', !on);
            o.classList.toggle('ring-neutral-200', !on);
            o.classList.toggle('hover:ring-neutral-400', !on);
        });
        q('color-name').textContent = color;
        pop(b, [0.9, 1.05, 1], 220);
        paintStock();
    });

    // ----- Stock (per size, minus what is already in the cart) -----
    const inCart = () => cart.items.find((i) => i.id === cart.makeId(data.name, color, size))?.qty ?? 0;
    const available = () => Math.max(0, Math.min(MAX_PER_ORDER, (data.stock[size] ?? 0) - inCart()));
    const stockEl = q('stock');
    const qtyEl = q('qty-value');
    function paintStock() {
        const left = data.stock[size] ?? 0;
        const avail = available();
        if (qty > Math.max(1, avail)) qty = Math.max(1, avail);
        const label = size === 'One Size' ? '' : ` untuk ukuran ${size}`;
        let text;
        let tone;
        if (!left) [text, tone] = [`Stok habis${label}`, 'bg-neutral-300'];
        else if (!avail) [text, tone] = [`Semua stok${label} (${left} pcs) sudah ada di keranjangmu`, 'bg-amber-500'];
        else if (left <= 5) [text, tone] = [`Sisa ${left} stok${label} — segera checkout${inCart() ? ` · ${inCart()} sudah di keranjangmu` : ''}`, 'bg-[#c25e1a]'];
        else [text, tone] = [`Stok tersedia${label} · maks. ${Math.min(MAX_PER_ORDER, avail)} pcs per pesanan`, 'bg-emerald-500'];
        stockEl.replaceChildren(h('span', `h-1.5 w-1.5 shrink-0 rounded-full ${tone}`), text);
        qtyEl.textContent = qty;
        $('[data-pd-qty="-1"]', page).disabled = qty <= 1;
        $('[data-pd-qty="1"]', page).disabled = qty >= avail;
        q('add').disabled = !avail;
        q('buy').disabled = !left;
        q('add').textContent = left ? (avail ? 'Tambah ke Keranjang' : 'Sudah di Keranjang') : 'Stok Habis';
    }

    // ----- Size ↔ size guide row -----
    const SIZE_ON = ['border-neutral-900', 'bg-neutral-900', 'text-white'];
    const SIZE_OFF = ['border-neutral-200', 'bg-white', 'text-neutral-700', 'hover:border-neutral-900'];
    const selectSize = (value) => {
        size = value;
        $$('[data-pd-size]', sizesWrap).forEach((o) => {
            const on = o.dataset.pdSize === value;
            o.classList.remove(...(on ? SIZE_OFF : SIZE_ON));
            o.classList.add(...(on ? SIZE_ON : SIZE_OFF));
            o.setAttribute('aria-checked', String(on));
        });
        q('size-name').textContent = value;
        $$('[data-pd-guide-row]', page).forEach((row) => {
            const on = row.dataset.pdGuideRow === value;
            row.classList.toggle('bg-[#e4ecf4]/60', on);
            row.classList.toggle('font-medium', on);
            row.classList.toggle('text-neutral-900', on);
            row.classList.toggle('text-neutral-600', !on);
        });
        qty = 1;
        paintStock();
    };
    sizesWrap.addEventListener('click', (e) => {
        const b = e.target.closest('[data-pd-size]');
        if (b && !b.disabled) selectSize(b.dataset.pdSize);
    });
    selectSize(size);

    // ----- Quantity (1 … stock available, max 10 per order) -----
    $$('[data-pd-qty]', page).forEach((b) =>
        b.addEventListener('click', () => {
            const next = qty + Number(b.dataset.pdQty);
            const avail = available();
            if (next > avail) return toast(avail >= MAX_PER_ORDER ? `Maksimal ${MAX_PER_ORDER} pcs per pesanan` : `Stok tersisa ${avail} pcs untuk pilihan ini`);
            qty = Math.max(1, next);
            paintStock();
            pop(qtyEl, [1.2, 1], 180);
        }),
    );
    cart.onChange(paintStock);

    // ----- Cart / Buy now -----
    const line = () => ({ name: data.name, size, color, price: data.price, compare: data.compare, category: data.category, image: data.image, qty });
    q('add').addEventListener('click', (e) => {
        if (qty > available()) return paintStock();
        cart.add(line());
        pop(e.currentTarget, [0.97, 1], 180);
        toast(`${data.name} (${color}, ${size}) ×${qty} ditambahkan ke keranjang`, {
            label: 'Lihat Keranjang',
            onClick: () => (window.location.href = pageUrl('keranjang')),
        });
    });
    q('buy').addEventListener('click', (e) => {
        if (!data.stock[size]) return toast(`Ukuran ${size} sedang habis`);
        qty = Math.min(qty, data.stock[size], MAX_PER_ORDER);
        const item = line();
        const id = cart.makeId(item.name, item.color, item.size);
        // Buy now = only this line goes to checkout; it is also kept in the cart (selected) until paid.
        const existing = cart.items.find((i) => i.id === id);
        if (existing) existing.qty = qty;
        cart.items.forEach((i) => (i.selected = i.id === id));
        if (!existing) cart.items.push({ id, ...item, selected: true });
        cart.save();
        checkoutDraft.merge({
            fromCart: true,
            items: [{ id, name: item.name, color: item.color, size: item.size, qty, price: item.price, image: item.image }],
            subtotal: item.price * qty,
            discount: 0,
            voucherCode: '',
            discountPercent: 0,
            giftWrap: 0,
        });
        setBusy(e.currentTarget, 'Memproses…');
        e.currentTarget.classList.add('inline-flex', 'items-center', 'justify-center', 'gap-2');
        window.location.href = pageUrl('pengiriman');
    });

    // ----- Wishlist (safir_wishlist) -----
    const hearts = $$('[data-pd-wishlist]', page);
    const paintHearts = () => {
        const on = wishlist.has(data.name);
        hearts.forEach((b) => {
            b.setAttribute('aria-pressed', String(on));
            b.setAttribute('aria-label', on ? 'Hapus dari wishlist' : 'Simpan ke wishlist');
        });
    };
    hearts.forEach((b) =>
        b.addEventListener('click', () => {
            const on = !wishlist.has(data.name);
            wishlist.set(data.name, on);
            paintHearts();
            pop(b, [0.8, 1.15, 1], 300);
            toast(on ? `${data.name} disimpan ke wishlist` : `${data.name} dihapus dari wishlist`);
        }),
    );
    document.addEventListener('wishlist:sync', paintHearts);
    paintHearts();

    // ----- Accordions -----
    const PLUS = '<path d="M12 5v14M5 12h14"/>';
    const MINUS = '<path d="M5 12h14"/>';
    $$('[data-pd-acc]', page).forEach((acc) => {
        const head = $('[data-pd-acc-head]', acc);
        head.addEventListener('click', () => {
            const open = head.getAttribute('aria-expanded') !== 'true';
            head.setAttribute('aria-expanded', String(open));
            const panel = $('[data-pd-acc-panel]', acc);
            panel.classList.toggle('grid-rows-[1fr]', open);
            panel.classList.toggle('grid-rows-[0fr]', !open);
            $('[data-pd-acc-icon]', acc).innerHTML =
                `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${open ? MINUS : PLUS}</svg>`;
        });
    });

    // ----- Tabs -----
    const reviewsSection = $('#ulasan', page);
    const smooth = (el) => el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    const setTab = (key) => {
        $$('[data-pd-tab]', page).forEach((t) => {
            const on = t.dataset.pdTab === key;
            t.setAttribute('aria-selected', String(on));
            t.classList.toggle('border-neutral-900', on);
            t.classList.toggle('font-medium', on);
            t.classList.toggle('text-neutral-900', on);
            t.classList.toggle('border-transparent', !on);
            t.classList.toggle('text-neutral-500', !on);
        });
        $$('[data-pd-panel]', page).forEach((p) => (p.hidden = p.dataset.pdPanel !== key));
    };
    $$('[data-pd-tab]', page).forEach((t) =>
        t.addEventListener('click', () => {
            if (t.dataset.pdTab === 'reviews') return smooth(reviewsSection);
            setTab(t.dataset.pdTab);
        }),
    );
    q('to-guide').addEventListener('click', () => {
        setTab('spec');
        smooth($('#panduan-ukuran', page));
    });
    q('to-reviews').addEventListener('click', (e) => {
        e.preventDefault();
        smooth(reviewsSection);
    });

    // ----- Reviews (seed + safir_reviews) -----
    const stored = () => {
        const all = store.get(REVIEWS_KEY, {});
        return Array.isArray(all?.[data.slug]) ? all[data.slug] : [];
    };
    const list = q('reviews');
    const template = q('review-template');
    const starSvg = q('star-template').innerHTML;
    const renderReviews = () => {
        const mine = stored();
        const reviews = [...mine, ...data.reviews];
        list.replaceChildren(
            ...reviews.map((r) => {
                const li = template.content.firstElementChild.cloneNode(true);
                const s = $('[data-r-stars]', li);
                s.innerHTML = starSvg.repeat(r.rating) + `<span class="text-neutral-200">${starSvg.repeat(5 - r.rating)}</span>`;
                s.lastElementChild.classList.add('flex', 'gap-0.5');
                $('[data-r-date]', li).textContent = r.date;
                $('[data-r-title]', li).textContent = r.title;
                $('[data-r-body]', li).textContent = r.body;
                $('[data-r-name]', li).textContent = r.name;
                $('[data-r-variant]', li).textContent = r.variant;
                return li;
            }),
        );
        // Stats: seed distribution + the shopper's own reviews.
        const dist = { ...data.distribution };
        mine.forEach((r) => (dist[r.rating] = (dist[r.rating] ?? 0) + 1));
        const total = Object.values(dist).reduce((a, b) => a + Number(b), 0);
        const avg = total ? Object.entries(dist).reduce((n, [k, v]) => n + Number(k) * Number(v), 0) / total : 0;
        $$('[data-pd-avg]', page).forEach((el) => (el.textContent = avg.toFixed(1)));
        $$('[data-pd-review-count]', page).forEach((el) => (el.textContent = total));
        Object.entries(dist).forEach(([k, v]) => {
            const bar = $(`[data-pd-bar="${k}"]`, page);
            if (bar) bar.style.width = `${total ? ((v / total) * 100).toFixed(1) : 0}%`;
            const count = $(`[data-pd-bar-count="${k}"]`, page);
            if (count) count.textContent = v;
        });
    };
    renderReviews();

    q('write').addEventListener('click', (e) => {
        let rating = 5;
        const fieldCls =
            'w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 transition placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none';
        const starsRow = h('div', 'flex items-center gap-1.5');
        starsRow.setAttribute('role', 'radiogroup');
        starsRow.setAttribute('aria-label', 'Rating');
        const ratingText = h('span', 'ml-2 text-xs text-neutral-500');
        const LABELS = ['', 'Sangat buruk', 'Kurang', 'Cukup', 'Bagus', 'Sempurna'];
        const paintStars = () => {
            $$('button', starsRow).forEach((b, i) => {
                b.classList.toggle('text-neutral-900', i < rating);
                b.classList.toggle('text-neutral-200', i >= rating);
                b.setAttribute('aria-checked', String(i + 1 === rating));
            });
            ratingText.textContent = LABELS[rating];
        };
        for (let i = 1; i <= 5; i++) {
            const b = h('button', 'transition hover:scale-110');
            b.type = 'button';
            b.setAttribute('role', 'radio');
            b.setAttribute('aria-label', `${i} bintang`);
            b.innerHTML = starSvg.replace('h-3.5 w-3.5', 'h-7 w-7');
            b.addEventListener('click', () => {
                rating = i;
                paintStars();
            });
            starsRow.appendChild(b);
        }
        starsRow.appendChild(ratingText);
        paintStars();

        const label = (text, el) => {
            const l = h('label', 'mt-4 block');
            l.append(h('span', 'mb-1.5 block text-xs text-neutral-500', text), el);
            return l;
        };
        const title = h('input', fieldCls);
        title.maxLength = 60;
        title.placeholder = 'Contoh: Ringan dan tahan hujan';
        const body = h('textarea', `${fieldCls} resize-none leading-relaxed`);
        body.rows = 4;
        body.maxLength = 500;
        body.placeholder = 'Ceritakan pengalamanmu memakai produk ini (min. 10 karakter)';
        const name = h('input', fieldCls);
        name.value = CUSTOMER.name;
        name.maxLength = 40;
        const variant = h('p', 'mt-4 text-xs text-neutral-500', `Varian: Ukuran ${size} · ${color}`);

        const submit = uiBtn('Kirim Ulasan', 'solid', () => {
            const t = title.value.trim();
            const b = body.value.trim();
            const n = name.value.trim();
            const bad = [
                [!t, title, 'Judul ulasan wajib diisi'],
                [b.length < 10, body, 'Ulasan minimal 10 karakter'],
                [!n, name, 'Nama wajib diisi'],
            ].find(([x]) => x);
            if (bad) {
                bad[1].classList.add('border-red-400', 'ring-2', 'ring-red-100');
                bad[1].addEventListener('input', () => bad[1].classList.remove('border-red-400', 'ring-2', 'ring-red-100'), { once: true });
                bad[1].focus();
                return toast(bad[2]);
            }
            const all = store.get(REVIEWS_KEY, {});
            const review = { rating, title: t, body: b, name: n, variant: size === 'One Size' ? color : `Ukuran ${size} · ${color}`, date: fullDay(nowWIB()), at: Date.now() };
            store.set(REVIEWS_KEY, { ...(all && typeof all === 'object' ? all : {}), [data.slug]: [review, ...stored()] });
            sheet.close();
            renderReviews();
            smooth(reviewsSection);
            const first = list.firstElementChild;
            if (first && !prefersReducedMotion()) first.animate([{ backgroundColor: '#e4ecf4' }, { backgroundColor: '#ffffff' }], { duration: 1600, easing: 'ease-out' });
            toast('Terima kasih! Ulasanmu sudah tayang.');
        });
        submit.classList.add('w-full', 'py-3.5');
        sheet.open({
            eyebrow: data.name,
            title: 'Tulis Ulasan',
            body: [
                h('p', 'text-xs text-neutral-500', 'Beri rating'),
                starsRow,
                label('Judul ulasan', title),
                label('Ulasanmu', body),
                label('Nama yang ditampilkan', name),
                variant,
            ],
            footer: [submit],
            trigger: e.currentTarget,
        });
        setTimeout(() => title.focus({ preventScroll: true }), 200);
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
        if (dir > 0 && track.scrollLeft >= max - 4)
            left = 0; // loop back to the start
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
    track.addEventListener('touchend', () => setTimeout(resume, 1500), {
        passive: true,
    });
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

/* ---------------- Newsletter ---------------- */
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

/* ---------------- Shared sheet (modal shell in layouts/app) ---------------- */
let overlaysRef = null;
const SPINNER =
    '<svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

const sheet = {
    el: () => $('[data-overlay="sheet"]'),
    /** Fill + open the shared sheet. Returns a session token (changes on every open). */
    open({ eyebrow = '', title = '', body = [], footer = [], trigger } = {}) {
        const m = this.el();
        if (!m || !overlaysRef) return null;
        $('[data-sheet-eyebrow]', m).textContent = eyebrow;
        $('[data-sheet-title]', m).textContent = title;
        $('[data-sheet-body]', m).replaceChildren(...body);
        this.setFooter(footer);
        m.dataset.session = String(Number(m.dataset.session || 0) + 1);
        if (m.dataset.open !== 'true') overlaysRef.open('sheet', trigger);
        $('[data-sheet-body]', m).scrollTop = 0;
        return m.dataset.session;
    },
    setFooter(footer) {
        const f = $('[data-sheet-footer]', this.el());
        if (!f) return;
        f.replaceChildren(...footer);
        f.hidden = footer.length === 0;
    },
    body: () => $('[data-sheet-body]', sheet.el()),
    /** True while the sheet opened with `session` is still showing (guards async steps). */
    alive(session) {
        const m = this.el();
        return Boolean(m && m.dataset.open === 'true' && m.dataset.session === session);
    },
    close() {
        overlaysRef?.close();
    },
};

/** Pill button used inside sheets (same styles as the /pesanan-saya modals). */
function uiBtn(label, kind, onClick) {
    const cls = {
        outline: 'rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition hover:border-neutral-900',
        solid: 'inline-flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60',
        link: 'px-2 py-2.5 text-xs text-neutral-600 underline underline-offset-4 transition hover:text-neutral-900',
    }[kind];
    const b = h('button', cls, label);
    b.type = 'button';
    if (onClick) b.addEventListener('click', onClick);
    return b;
}

/** Put a button into a busy state ("Memverifikasi pembayaran..." + spinner). */
function setBusy(button, label) {
    button.disabled = true;
    button.innerHTML = SPINNER;
    button.append(label);
}

/** One-shot message shown as a toast after the next page load (e.g. after a redirect/reload). */
const flash = {
    set(message) {
        try {
            sessionStorage.setItem('safir_flash', message);
        } catch {
            /* private mode */
        }
    },
    show() {
        try {
            const message = sessionStorage.getItem('safir_flash');
            if (!message) return;
            sessionStorage.removeItem('safir_flash');
            setTimeout(() => toast(message), 450);
        } catch {
            /* private mode */
        }
    },
};

/* ---------------- Customer (signed-in member) ---------------- */
const CUSTOMER = { name: 'Raka Pratama', email: 'raka.pratama@email.com', phone: '0812-3456-7890', since: 'Maret 2024' };

/* ---------------- Poin member (safir_member_points) ---------------- */
const POINTS_KEY = 'safir_member_points';
const memberPoints = {
    get() {
        const n = Number(store.get(POINTS_KEY, null));
        if (!store.has(POINTS_KEY) || !Number.isFinite(n)) {
            store.set(POINTS_KEY, 1240);
            return 1240;
        }
        return n;
    },
    /** 1 poin per Rp 10.000 dibayar. Returns the points earned. */
    earn(total) {
        const earned = Math.max(0, Math.floor(total / 10000));
        store.set(POINTS_KEY, this.get() + earned);
        return earned;
    },
    label() {
        return `${this.get().toLocaleString('id-ID')} poin`;
    },
};
const CS_WHATSAPP = '6281200007234';
const CS_WHATSAPP_DISPLAY = '0812-0000-7234';
const firstName = (name) =>
    String(name || CUSTOMER.name)
        .trim()
        .split(/\s+/)[0];
const whatsappUrl = (text) => `https://wa.me/${CS_WHATSAPP}?text=${encodeURIComponent(text)}`;

/* ---------------- Help pages (footer, checkout footers, "Tentang Kami") ---------------- */
const INFO_PAGES = {
    tentang: {
        eyebrow: 'Tentang Safir',
        title: 'Dibuat untuk perjalanan panjang',
        blocks: [
            {
                p: 'SAFIR berawal dari studio kecil di Jakarta pada 2019 — dari kebutuhan sederhana: pakaian travel yang ringan, rapi, dan tetap nyaman dipakai berhari-hari.',
            },
            {
                list: [
                    'Material teknis pilihan: nylon ripstop, merino, dan linen breathable.',
                    'Diproduksi bersama workshop mitra di Bandung dengan kontrol kualitas per jahitan.',
                    'Garansi jahitan 1 tahun dan retur gratis 14 hari.',
                ],
            },
            {
                p: 'Hari ini SAFIR menemani lebih dari 50.000 pelanggan di seluruh Indonesia, dari flagship store di Jakarta dan Safir Store Dago di Bandung.',
            },
        ],
    },
    faq: {
        eyebrow: 'Bantuan',
        title: 'Pertanyaan yang Sering Diajukan',
        blocks: [
            {
                q: 'Berapa lama pesanan diproses?',
                p: 'Pesanan dikemas maks. 1×24 jam hari kerja. Pembayaran yang masuk sebelum 14:00 WIB dikirim di hari yang sama.',
            },
            {
                q: 'Metode pembayaran apa saja yang tersedia?',
                p: 'Virtual Account (BCA, Mandiri, BNI, BRI, Permata, CIMB Niaga), QRIS, GoPay, OVO, DANA, ShopeePay, kartu kredit/debit, dan cicilan 0%.',
            },
            {
                q: 'Bagaimana cara memakai voucher?',
                p: 'Masukkan kode di halaman Keranjang. SAFIR10 memberi diskon 10%, SAFIR50K potongan Rp 50.000 untuk belanja minimal Rp 500.000.',
            },
            {
                q: 'Bisakah saya mengubah alamat setelah membayar?',
                p: 'Bisa, selama status pesanan masih Dikemas. Hubungi CS Safir dengan nomor pesananmu.',
            },
        ],
    },
    pengiriman: {
        eyebrow: 'Bantuan',
        title: 'Informasi Pengiriman',
        blocks: [
            {
                table: [
                    ['Layanan', 'Estimasi', 'Ongkir'],
                    ['Safir Express', '2–4 hari', 'Gratis min. Rp 500rb, selain itu Rp 25.000'],
                    ['Same Day Bandung', 'Hari ini (pesan < 14:00)', 'Rp 35.000'],
                    ['Instant Courier', '1–3 jam', 'Rp 45.000'],
                    ['Ambil di Safir Store Dago', 'Besok mulai 10:00', 'Gratis'],
                ],
            },
            {
                p: 'Same Day, Instant Courier, dan Ambil di Toko hanya tersedia untuk alamat di Kota Bandung dan Kab. Bandung. Nomor resi muncul di halaman Lacak Pesanan setelah paket diserahkan ke kurir.',
            },
        ],
    },
    pengembalian: {
        eyebrow: 'Bantuan',
        title: 'Retur & Tukar Ukuran',
        blocks: [
            {
                p: 'Retur dan tukar ukuran gratis dalam 14 hari setelah paket tiba, selama produk belum dipakai dan label masih terpasang.',
            },
            {
                list: [
                    'Chat CS Safir dengan nomor pesanan dan alasan retur.',
                    'Kami kirimkan label retur gratis ke email kamu dalam 1×24 jam.',
                    'Serahkan paket ke kurir Safir Express atau antar ke Safir Store.',
                    'Dana kembali 3–7 hari kerja ke metode pembayaran awal, atau ukuran baru langsung dikirim.',
                ],
            },
        ],
        cta: { label: 'Ajukan Retur via Chat', chat: 'retur' },
    },
    ukuran: {
        eyebrow: 'Bantuan',
        title: 'Panduan Ukuran',
        blocks: [
            {
                table: [
                    ['Ukuran', 'Lingkar dada', 'Panjang badan', 'Lingkar pinggang'],
                    ['S', '96 cm', '68 cm', '72 cm'],
                    ['M', '102 cm', '70 cm', '78 cm'],
                    ['L', '108 cm', '72 cm', '84 cm'],
                    ['XL', '114 cm', '74 cm', '90 cm'],
                ],
            },
            {
                p: 'Di antara dua ukuran? Untuk outer dan jaket pilih ukuran lebih besar agar nyaman dilapis. Masih ragu, tanya CS Safir — kami bantu cek berdasarkan tinggi dan berat badanmu.',
            },
        ],
        cta: { label: 'Tanya Ukuran ke CS', chat: 'ukuran' },
    },
    toko: {
        eyebrow: 'Kunjungi Kami',
        title: 'Safir Store',
        blocks: [
            {
                q: 'Flagship Store Jakarta',
                p: 'Jl. Senopati No. 21, Kebayoran Baru, Jakarta Selatan 12190 · Setiap hari 10:00–21:00',
            },
            {
                q: 'Safir Store Dago, Bandung',
                p: 'Jl. Ir. H. Juanda No. 88, Coblong, Bandung 40135 · Setiap hari 10:00–21:00 · titik Ambil di Toko',
            },
        ],
        cta: {
            label: 'Buka di Google Maps',
            href: 'https://www.google.com/maps/search/?api=1&query=Jl.+Senopati+No.+21+Jakarta+Selatan',
        },
    },
    syarat: {
        eyebrow: 'Legal',
        title: 'Syarat & Ketentuan',
        blocks: [
            {
                list: [
                    'Harga sudah termasuk PPN 11%. Ongkir dihitung saat checkout sesuai alamat dan layanan kurir.',
                    'Pesanan dianggap sah setelah pembayaran terverifikasi; pesanan yang tidak dibayar sebelum batas waktu dibatalkan otomatis.',
                    'Satu voucher per transaksi dan tidak dapat diuangkan.',
                    'Retur gratis 14 hari setelah paket tiba untuk produk yang belum dipakai dengan label terpasang.',
                    'Garansi jahitan berlaku 1 tahun sejak tanggal pembelian.',
                ],
            },
            {
                p: 'Berlaku sejak 1 Januari 2026. PT Safir Lintas Nusantara, Jakarta.',
            },
        ],
    },
    privasi: {
        eyebrow: 'Legal',
        title: 'Kebijakan Privasi',
        blocks: [
            {
                list: [
                    'Kami hanya menyimpan data yang dibutuhkan untuk memproses pesanan: nama, kontak, dan alamat pengiriman.',
                    'Data kartu diproses langsung oleh payment gateway bersertifikasi PCI DSS dan tidak disimpan oleh Safir.',
                    'Data tidak dijual ke pihak ketiga. Kurir hanya menerima nama, nomor HP, dan alamat tujuan.',
                    'Kamu bisa meminta salinan atau penghapusan data kapan saja melalui halo@safir.id.',
                ],
            },
        ],
    },
};

function openInfo(key, trigger) {
    const page = INFO_PAGES[key];
    if (!page) return;
    const body = page.blocks.map((b) => {
        if (b.table) {
            const wrap = h('div', 'overflow-x-auto rounded-2xl border border-neutral-200/80');
            const table = h('table', 'w-full text-left text-xs');
            b.table.forEach((row, r) => {
                const tr = h('tr', r === 0 ? 'bg-[#f4f3ef]' : 'border-t border-neutral-100');
                row.forEach((cell) => tr.appendChild(h(r === 0 ? 'th' : 'td', r === 0 ? 'px-3 py-2.5 font-medium text-neutral-900' : 'px-3 py-2.5 text-neutral-600', cell)));
                table.appendChild(tr);
            });
            wrap.appendChild(table);
            return wrap;
        }
        if (b.list) {
            const ol = h('ol', 'list-decimal space-y-2 pl-5 text-sm leading-relaxed text-neutral-600');
            b.list.forEach((t) => ol.appendChild(h('li', '', t)));
            return ol;
        }
        const box = h('div', 'mb-4 last:mb-0');
        if (b.q) box.appendChild(h('p', 'text-sm font-medium text-neutral-900', b.q));
        box.appendChild(h('p', `${b.q ? 'mt-1 ' : ''}text-sm leading-relaxed text-neutral-600`, b.p));
        return box;
    });
    body.forEach((el, i) => i && el.classList.add('mt-4'));

    const footer = [];
    const close = uiBtn('Tutup', 'outline', () => sheet.close());
    close.classList.add('flex-1');
    const row = h('div', 'flex gap-2');
    row.appendChild(close);
    if (page.cta) {
        let cta;
        if (page.cta.href) {
            cta = h(
                'a',
                'inline-flex flex-1 items-center justify-center rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800',
                page.cta.label,
            );
            cta.href = page.cta.href;
            cta.target = '_blank';
            cta.rel = 'noopener';
        } else {
            cta = uiBtn(page.cta.label, 'solid', () => openCsChat(page.cta.chat));
            cta.classList.add('flex-1');
        }
        row.appendChild(cta);
    }
    footer.push(row);
    sheet.open({
        eyebrow: page.eyebrow,
        title: page.title,
        body,
        footer,
        trigger,
    });
}

/* ---------------- Live Chat CS Safir ---------------- */
const CHAT_KEY = 'safir_cs_chat';
const CS_AGENT = 'Nadia';

/** The order the shopper is most likely asking about: active order → newest order. */
function chatOrder() {
    return orderStore.get(orderStore.activeId()) ?? orderStore.all()[0] ?? null;
}

function csReply(text, order) {
    const t = text.toLowerCase();
    const id = order ? `#${order.id}` : null;
    const eta = order?.arriveRange ?? null;
    if (/retur|tukar|refund|return|kembalikan|kekecilan|kebesaran/.test(t)) {
        if (order && (order.status === 'selesai' || order.status === 'dikirim')) {
            return `Bisa banget. Pesanan ${id} bisa diretur atau tukar ukuran gratis hingga 14 hari setelah tiba. Kirim produk yang ingin diretur beserta alasannya di sini, nanti label retur gratis kami kirim ke ${CUSTOMER.email}.`;
        }
        if (order && order.status === 'dikemas')
            return `Pesanan ${id} masih dikemas. Kalau ingin ganti ukuran, kabari sekarang ya — selama belum diserahkan ke kurir, ukurannya masih bisa kami tukar tanpa retur.`;
        return 'Retur & tukar ukuran gratis dalam 14 hari setelah paket tiba (produk belum dipakai, label terpasang). Sebutkan nomor pesananmu, nanti kami bantu prosesnya.';
    }
    if (/ukuran|size|cocok|tinggi|berat/.test(t))
        return 'Boleh info tinggi & berat badanmu serta produk yang diincar? Sebagai patokan: M untuk lingkar dada ±102 cm, L ±108 cm. Untuk outer, kami sarankan naik satu ukuran.';
    if (/status|lacak|kapan|sampai|resi|di ?mana|posisi|tiba/.test(t)) {
        if (!order) return 'Kamu belum punya pesanan aktif. Sebutkan nomor pesanan (format SFR-XXXXXX-XXXX) agar kami cek ya.';
        return (
            {
                'belum-bayar': `Pesanan ${id} masih menunggu pembayaran via ${order.payment}. Setelah dibayar, pesanan langsung kami kemas.`,
                dikemas:
                    order.courierKey === 'pickup'
                        ? `Pesanan ${id} sedang disiapkan dan ${(eta ?? 'siap diambil besok').replace(/^Siap/, 'siap')} di Safir Store Dago. Tunjukkan nomor pesanan saat pengambilan.`
                        : `Pesanan ${id} sedang dikemas di gudang kami dan diserahkan ke ${order.courier ?? 'kurir'} maks. 1×24 jam. Estimasi tiba ${eta ?? '2–4 hari'}.`,
                dikirim: `Pesanan ${id} sedang dalam perjalanan bersama ${order.courier ?? 'Safir Express'}${order.resi ? ` (resi ${order.resi})` : ''}. Estimasi tiba ${eta ?? 'dalam 1–2 hari'}.`,
                selesai: `Pesanan ${id} sudah diterima. Semoga suka ya! Kalau ada kendala ukuran, retur gratis berlaku 14 hari.`,
                dibatalkan: `Pesanan ${id} sudah dibatalkan. Jika sudah sempat membayar, dana kembali otomatis dalam 3–7 hari kerja.`,
            }[order.status] ?? `Pesanan ${id} sedang kami proses.`
        );
    }
    if (/alamat|pindah|salah kirim/.test(t)) {
        if (order?.status === 'dikemas' || order?.status === 'belum-bayar')
            return `Pesanan ${id} belum dikirim, jadi alamat masih bisa diubah. Kirim alamat lengkap baru (jalan, kecamatan, kota, kode pos) di sini ya.`;
        return 'Alamat hanya bisa diubah selama pesanan berstatus Dikemas. Untuk paket yang sudah dikirim, kami bisa bantu koordinasi dengan kurir — sebutkan nomor pesanannya.';
    }
    if (/bayar|pembayaran|virtual|va\b|qris|transfer|gopay|ovo|dana|shopeepay|kartu|cicilan/.test(t)) {
        const unpaid = orderStore.all().find((o) => o.status === 'belum-bayar');
        if (unpaid)
            return `Pesanan #${unpaid.id} masih menunggu pembayaran via ${unpaid.payment}. Pembayaran VA terverifikasi otomatis 1–5 menit setelah transfer — kamu bisa cek statusnya di Pesanan Saya.`;
        return 'Pembayaran via Virtual Account, QRIS, dan e-wallet terverifikasi otomatis dalam 1–5 menit. Kalau sudah bayar tapi status belum berubah, kirim bukti transfernya di sini ya.';
    }
    if (/ongkir|kurir|same ?day|instant|ekspedisi|pengiriman/.test(t))
        return 'Safir Express gratis ongkir untuk belanja min. Rp 500.000 (selain itu Rp 25.000, 2–4 hari). Khusus area Bandung tersedia Same Day (Rp 35.000), Instant 1–3 jam (Rp 45.000), dan ambil gratis di Safir Store Dago.';
    if (/voucher|promo|diskon|kode/.test(t))
        return 'Voucher aktif saat ini: SAFIR10 (diskon 10%, tanpa minimum) dan SAFIR50K (potongan Rp 50.000, min. belanja Rp 500.000). Masukkan kodenya di halaman Keranjang ya.';
    if (/terima ?kasih|makasih|thanks|thank/.test(t)) return `Sama-sama, ${firstName(order?.recipient)}! Senang bisa membantu. Selamat menjelajah bersama SAFIR.`;
    if (/^(halo|hai|hi|hello|pagi|siang|sore|malam|permisi)\b/.test(t))
        return `Halo ${firstName(order?.recipient)}! Ada yang bisa ${CS_AGENT} bantu${id ? ` terkait pesanan ${id}` : ''}?`;
    return `Terima kasih, pesanmu sudah kami terima${id ? ` dan dicatat untuk pesanan ${id}` : ''}. Tim CS membalas dalam ±5 menit (08:00–22:00 WIB). Butuh respons lebih cepat? Lanjutkan via WhatsApp ${CS_WHATSAPP_DISPLAY}.`;
}

const CHAT_TOPICS = {
    retur: 'Saya mau ajukan retur / tukar ukuran',
    ukuran: 'Saya mau tanya ukuran yang cocok',
    status: 'Kapan pesanan saya sampai?',
};

function openCsChat(topic, trigger) {
    const order = chatOrder();
    const now = () => {
        const d = nowWIB();
        return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    };
    let history = [];
    try {
        history = JSON.parse(sessionStorage.getItem(CHAT_KEY) ?? '[]');
    } catch {
        history = [];
    }
    if (!Array.isArray(history) || !history.length) {
        history = [
            {
                from: 'cs',
                at: now(),
                text: order
                    ? `Halo ${firstName(order.recipient)}, saya ${CS_AGENT} dari CS Safir. Ada yang bisa dibantu terkait pesanan #${order.id}?`
                    : `Halo, saya ${CS_AGENT} dari CS Safir. Ada yang bisa dibantu hari ini?`,
            },
        ];
    }
    const persist = () => {
        try {
            sessionStorage.setItem(CHAT_KEY, JSON.stringify(history.slice(-40)));
        } catch {
            /* private mode */
        }
    };

    const status = h('div', 'mb-4 flex items-center gap-3 rounded-2xl bg-[#f4f3ef] px-4 py-3');
    const avatar = h('span', 'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1e3454] text-xs font-medium text-white', CS_AGENT[0]);
    avatar.appendChild(h('span', 'absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-[#f4f3ef]'));
    const who = h('div', 'min-w-0');
    who.append(
        h('p', 'text-sm font-medium text-neutral-900', `${CS_AGENT} · CS Safir`),
        h('p', 'text-[11px] text-neutral-500', order ? `Online · membahas #${order.id}` : 'Online · respon rata-rata 5 menit'),
    );
    status.append(avatar, who);

    const log = h('div', 'space-y-3');
    log.setAttribute('aria-live', 'polite');
    const bubble = (m) => {
        const wrap = h('div', m.from === 'me' ? 'flex flex-col items-end' : 'flex flex-col items-start');
        wrap.append(
            h(
                'p',
                m.from === 'me'
                    ? 'max-w-[85%] rounded-2xl rounded-tr-md bg-neutral-900 px-4 py-2.5 text-sm leading-relaxed text-white'
                    : 'max-w-[85%] rounded-2xl rounded-tl-md bg-[#f4f3ef] px-4 py-2.5 text-sm leading-relaxed text-neutral-800',
                m.text,
            ),
            h('span', 'mt-1 px-1 text-[10px] text-neutral-400', m.from === 'me' ? `${m.at} · Terkirim` : `${CS_AGENT} · ${m.at}`),
        );
        return wrap;
    };
    log.replaceChildren(...history.map(bubble));

    const chips = h('div', 'mt-4 flex flex-wrap gap-2');
    [
        ['Status pesanan', CHAT_TOPICS.status],
        ['Ajukan retur', CHAT_TOPICS.retur],
        ['Ubah alamat', 'Saya mau ubah alamat pengiriman'],
        ['Pembayaran', 'Pembayaran saya sudah masuk belum?'],
    ].forEach(([label, text]) => {
        const c = h(
            'button',
            'rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900',
            label,
        );
        c.type = 'button';
        c.addEventListener('click', () => send(text));
        chips.appendChild(c);
    });

    const scrollDown = () => {
        const b = sheet.body();
        if (b) b.scrollTop = b.scrollHeight;
    };

    let session = null;
    let typing = null;
    const send = (raw) => {
        const text = String(raw ?? '').trim();
        if (!text) return;
        const mine = { from: 'me', at: now(), text };
        history.push(mine);
        persist();
        log.appendChild(bubble(mine));
        typing?.remove();
        typing = h('div', 'flex items-center gap-1 self-start rounded-2xl rounded-tl-md bg-[#f4f3ef] px-4 py-3');
        typing.setAttribute('aria-label', `${CS_AGENT} sedang mengetik`);
        [0, 150, 300].forEach((d) => {
            const dot = h('span', 'h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-400');
            dot.style.animationDelay = `${d}ms`;
            typing.appendChild(dot);
        });
        log.appendChild(typing);
        scrollDown();
        setTimeout(
            () => {
                typing?.remove();
                typing = null;
                const reply = {
                    from: 'cs',
                    at: now(),
                    text: csReply(text, order),
                };
                history.push(reply);
                persist();
                if (!sheet.alive(session)) return;
                log.appendChild(bubble(reply));
                scrollDown();
            },
            900 + Math.min(900, text.length * 12),
        );
    };

    const form = h('form', 'flex items-center gap-2 rounded-full border border-neutral-200 bg-white p-1.5 pl-4 transition focus-within:border-neutral-900');
    form.noValidate = true;
    const input = h('input', 'min-w-0 flex-1 bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none');
    input.type = 'text';
    input.placeholder = 'Tulis pesan untuk CS Safir…';
    input.setAttribute('aria-label', 'Pesan untuk CS Safir');
    input.maxLength = 300;
    const sendBtn = h('button', 'shrink-0 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-800 active:scale-[0.98]', 'Kirim');
    sendBtn.type = 'submit';
    form.append(input, sendBtn);
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        send(input.value);
        input.value = '';
        input.focus();
    });

    const wa = h('a', 'mt-3 flex items-center justify-center gap-2 text-xs font-medium text-neutral-600 underline-offset-4 transition hover:text-neutral-900 hover:underline');
    wa.href = whatsappUrl(order ? `Halo CS Safir, saya ingin bertanya tentang pesanan #${order.id}.` : 'Halo CS Safir, saya ingin bertanya.');
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
    wa.append(`Lanjut via WhatsApp ${CS_WHATSAPP_DISPLAY}`);

    session = sheet.open({
        eyebrow: 'Live Chat',
        title: 'CS Safir',
        body: [status, log, chips],
        footer: [form, wa],
        trigger,
    });
    setTimeout(scrollDown, 60);
    setTimeout(() => input.focus({ preventScroll: true }), 200);
    if (topic && CHAT_TOPICS[topic]) setTimeout(() => send(CHAT_TOPICS[topic]), 350);
}

/* ---------------- Account panels (/pesanan-saya sidebar) + header sign-in ---------------- */
const SETTINGS_KEY = 'safir_settings';

function openAccountPanel(key, trigger) {
    const close = () => {
        const b = uiBtn('Tutup', 'outline', () => sheet.close());
        b.classList.add('w-full');
        return b;
    };
    const row = (label, value) => {
        const d = h('div', 'flex justify-between gap-4 border-b border-neutral-100 py-3 text-sm last:border-0');
        d.append(h('dt', 'text-neutral-500', label), h('dd', 'text-right font-medium text-neutral-900', value));
        return d;
    };

    if (key === 'profil') {
        const dl = h('dl', '');
        dl.append(
            row('Nama', CUSTOMER.name),
            row('Email', CUSTOMER.email),
            row('Nomor HP', CUSTOMER.phone),
            row('Member sejak', CUSTOMER.since),
            row('Poin Safir', memberPoints.label()),
            row('Pesanan aktif', `${activeOrderCount()} pesanan`),
        );
        const note = h(
            'p',
            'mt-4 text-xs leading-relaxed text-neutral-500',
            'Dapatkan 1 poin untuk setiap Rp 10.000 belanja. Untuk mengganti email atau nomor HP, hubungi CS Safir agar kami bisa memverifikasi identitasmu.',
        );
        const cs = uiBtn('Hubungi CS', 'solid', () => openCsChat());
        cs.classList.add('flex-1');
        const c = close();
        c.classList.replace('w-full', 'flex-1');
        const actions = h('div', 'flex gap-2');
        actions.append(c, cs);
        return sheet.open({
            eyebrow: 'Akun',
            title: 'Profil Saya',
            body: [dl, note],
            footer: [actions],
            trigger,
        });
    }

    if (key === 'wishlist') {
        const names = [...wishlist.all()];
        const products = catalogProducts().filter((p) => names.includes(p.dataset.name));
        const body = [];
        if (!products.length) {
            body.push(h('p', 'py-6 text-center text-sm text-neutral-500', 'Wishlist masih kosong. Tekan ikon hati pada produk untuk menyimpannya di sini.'));
        } else {
            const ul = h('ul', 'divide-y divide-neutral-100');
            products.forEach((p) => {
                const li = h('li', 'flex items-center gap-3 py-3');
                const thumb = h('span', 'h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-[#dcd8cf]');
                const img = h('img', 'h-full w-full object-cover');
                img.src = p.dataset.image;
                img.alt = p.dataset.name;
                thumb.appendChild(img);
                const mid = h('div', 'min-w-0 flex-1');
                mid.append(h('p', 'truncate text-sm font-medium text-neutral-900', p.dataset.name), h('p', 'mt-0.5 text-xs text-neutral-500', p.dataset.price));
                const add = uiBtn('+ Keranjang', 'outline', () => addCatalogToCart(p));
                add.classList.replace('px-5', 'px-3.5');
                add.classList.add('text-xs');
                li.append(thumb, mid, add);
                ul.appendChild(li);
            });
            body.push(ul);
        }
        return sheet.open({
            eyebrow: 'Akun',
            title: `Wishlist (${products.length})`,
            body,
            footer: [close()],
            trigger,
        });
    }

    if (key === 'alamat') {
        const list = Object.values(addressBook.all());
        const primary = addressBook.primary();
        const ul = h('ul', 'space-y-3');
        list.forEach((a) => {
            const li = h('li', 'rounded-2xl border border-neutral-200/80 p-4');
            const top = h('p', 'flex items-center gap-2 text-sm font-medium text-neutral-900', a.label);
            if (a.key === primary) top.appendChild(h('span', 'rounded-full bg-neutral-900 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white', 'UTAMA'));
            li.append(
                top,
                h('p', 'mt-2 text-xs font-medium text-neutral-900', `${a.name} · ${a.phoneDisplay}`),
                h('p', 'mt-1 text-xs leading-relaxed text-neutral-500', a.summary),
            );
            ul.appendChild(li);
        });
        const manage = h(
            'a',
            'inline-flex flex-1 items-center justify-center rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800',
            'Tambah Alamat',
        );
        manage.href = `${pageUrl('pengiriman')}?alamat=baru`;
        const c = close();
        c.classList.replace('w-full', 'flex-1');
        const actions = h('div', 'flex gap-2');
        actions.append(c, manage);
        return sheet.open({
            eyebrow: 'Akun',
            title: 'Alamat Tersimpan',
            body: [ul],
            footer: [actions],
            trigger,
        });
    }

    if (key === 'voucher') {
        const ul = h('ul', 'space-y-3');
        Object.entries(VOUCHERS).forEach(([code, v]) => {
            const li = h('li', 'flex items-center justify-between gap-3 rounded-2xl bg-[#dce4ec]/80 px-4 py-3');
            const text = h('div', 'min-w-0');
            text.append(
                h('p', 'text-sm font-semibold text-[#1e3454]', code),
                h('p', 'text-xs text-[#1e3454]/75', v.desc),
                h('p', 'mt-1 text-[11px] text-[#1e3454]/60', 'Berlaku hingga 31 Des 2026'),
            );
            const copy = h('button', 'shrink-0 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#1e3454] transition hover:bg-neutral-50', 'Salin Kode');
            copy.type = 'button';
            copy.addEventListener('click', async () => toast((await copyText(code)) ? `Kode ${code} disalin — tempel di halaman Keranjang` : `Kode voucher: ${code}`));
            li.append(text, copy);
            ul.appendChild(li);
        });
        return sheet.open({
            eyebrow: 'Akun',
            title: 'Voucher Saya',
            body: [ul],
            footer: [close()],
            trigger,
        });
    }

    if (key === 'pengaturan') {
        const saved = store.get(SETTINGS_KEY, {
            email: true,
            whatsapp: true,
            promo: false,
        });
        const wrap = h('div', 'divide-y divide-neutral-100');
        [
            ['email', 'Notifikasi email', 'Invoice dan update status pesanan'],
            ['whatsapp', 'Notifikasi WhatsApp', 'Nomor resi dan info kurir'],
            ['promo', 'Promo & koleksi baru', 'Maks. 2 email per bulan'],
        ].forEach(([k, label, sub]) => {
            const l = h('label', 'flex cursor-pointer items-center justify-between gap-4 py-3.5');
            const text = h('span', 'min-w-0');
            text.append(h('span', 'block text-sm text-neutral-900', label), h('span', 'block text-xs text-neutral-500', sub));
            const box = h('input', 'safir-check');
            box.type = 'checkbox';
            box.checked = Boolean(saved[k]);
            box.addEventListener('change', () => {
                saved[k] = box.checked;
                store.set(SETTINGS_KEY, saved);
                toast(`${label} ${box.checked ? 'diaktifkan' : 'dinonaktifkan'}`);
            });
            l.append(text, box);
            wrap.appendChild(l);
        });
        return sheet.open({
            eyebrow: 'Akun',
            title: 'Pengaturan',
            body: [wrap],
            footer: [close()],
            trigger,
        });
    }

    if (key === 'keluar') {
        const p = h(
            'p',
            'text-sm leading-relaxed text-neutral-600',
            `Kamu akan keluar dari akun ${CUSTOMER.email}. Keranjang dan riwayat pesanan tetap tersimpan di perangkat ini.`,
        );
        const cancel = uiBtn('Batal', 'outline', () => sheet.close());
        cancel.classList.add('flex-1');
        const out = uiBtn('Keluar', 'solid', () => {
            setBusy(out, 'Keluar…');
            flash.set('Kamu telah keluar. Sampai jumpa lagi!');
            setTimeout(() => (window.location.href = pageUrl('')), 500);
        });
        out.classList.add('flex-1', 'bg-red-600', 'hover:bg-red-700');
        out.classList.remove('bg-neutral-900', 'hover:bg-neutral-800');
        const actions = h('div', 'flex gap-2');
        actions.append(cancel, out);
        return sheet.open({
            eyebrow: 'Akun',
            title: 'Keluar dari akun?',
            body: [p],
            footer: [actions],
            trigger,
        });
    }
    return null;
}

/** Header account overlay: real validation, then into "Pesanan Saya". */
function initAccountForm() {
    const form = $('[data-account-form]');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = form.email.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            form.email.focus();
            return toast('Masukkan alamat email yang valid');
        }
        if (form.password.value.length < 6) {
            form.password.focus();
            return toast('Kata sandi minimal 6 karakter');
        }
        const submit = $('button[type="submit"]', form);
        setBusy(submit, 'Masuk…');
        flash.set(`Berhasil masuk sebagai ${email}`);
        setTimeout(() => (window.location.href = pageUrl('pesanan-saya')), 600);
    });
    $('[data-account-register]')?.addEventListener('click', () => {
        const email = form.email.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            form.email.focus();
            return toast('Isi email kamu dulu, lalu tekan Daftar');
        }
        toast(`Tautan verifikasi pendaftaran dikirim ke ${email}`);
    });
}

/** Add a catalog product (search, wishlist) to safir_cart with its default variant. */
function addCatalogToCart(p) {
    const d = p.dataset;
    const sizes = String(d.sizes ?? '')
        .split(',')
        .filter(Boolean);
    const size = sizes.includes('M') ? 'M' : (sizes[0] ?? 'One Size');
    cart.add({
        name: d.name,
        size,
        price: parseRupiah(d.price),
        compare: parseRupiah(d.compare || d.price),
        category: d.category,
        image: d.image,
    });
    toast(`${d.name} (${size}) ditambahkan ke keranjang`, {
        label: 'Lihat Keranjang',
        onClick: () => (window.location.href = pageUrl('keranjang')),
    });
}

/** Wire every global trigger: [data-cs-chat], [data-info], [data-account-panel]. */
function initHelpTriggers(overlays) {
    overlaysRef = overlays;
    document.addEventListener('click', (e) => {
        const chat = e.target.closest('[data-cs-chat]');
        if (chat) {
            e.preventDefault();
            return openCsChat(chat.dataset.csChat || '', chat);
        }
        const info = e.target.closest('[data-info]');
        if (info) {
            e.preventDefault();
            return openInfo(info.dataset.info, info);
        }
        const panel = e.target.closest('[data-account-panel]');
        if (panel) {
            e.preventDefault();
            openAccountPanel(panel.dataset.accountPanel, panel);
        }
    });
    initAccountForm();
    flash.show();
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
    initHelpTriggers(overlays);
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
    initProductLinks();
    initWishlistCounter();
    initProductPage(overlays);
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
