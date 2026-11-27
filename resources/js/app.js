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
};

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
const CART_KEY = 'safir:cart';

const cart = {
    items: [],
    listeners: [],
    loaded: false,
    load() {
        if (this.loaded) return;
        this.loaded = true;
        const raw = store.get(CART_KEY, []);
        this.items = Array.isArray(raw) ? raw.filter((i) => i && i.id && i.qty > 0) : [];
    },
    save() {
        store.set(CART_KEY, this.items);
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
            // Pop whenever the number changes (bigger bounce when it goes up).
            if (lastCount !== null && count !== lastCount && count > 0) {
                pop(badge, count > lastCount ? [0.6, 1.25, 1] : [1.2, 1], count > lastCount ? 420 : 200);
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
        // On /keranjang the list itself is the cart: "Lihat" scrolls to it instead of opening the drawer.
        const cartPage = $('[data-cart-page]');
        toast('Ditambahkan ke keranjang', {
            label: 'Lihat',
            onClick: () =>
                cartPage
                    ? $('[data-cp-items]', cartPage)?.closest('section')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
                    : overlays.open('cart', $('[data-cart-button]')),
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
const VOUCHER_KEY = 'safir:voucher';
const VOUCHERS = {
    SAFIR10: { pct: 0.1, desc: 'Diskon 10% pembelian pertama' },
    TRAVEL20: { pct: 0.2, desc: 'Diskon 20% koleksi travel' },
};

const PAYMENT_KEY = 'safir:payment';

function initCartPage(overlays) {
    const page = $('[data-cart-page]');
    if (!page) return;

    const el = (name) => $(`[data-cp-${name}]`, page);
    const list = el('items');
    const template = el('item-template');
    const selectAll = el('select-all');
    const giftBox = el('gift');
    const voucherForm = el('voucher-form');

    // Seed the reference items so the page isn't empty on a first visit.
    if (cart.items.length === 0) {
        const img = (file) => `${page.dataset.productImages}/${file}`;
        cart.items = [
            { name: 'Voyager Parka — Navy', category: 'Jaket Travel', price: 1290000, compare: 1590000, color: 'Navy', size: 'M', qty: 1, stock: 4, image: img('voyager-parka-navy.jpg') },
            { name: 'Trail Cargo Pants — Olive', category: 'Celana', price: 489000, compare: 589000, color: 'Olive', size: 'L', qty: 1, image: img('trail-cargo-pants-olive.jpg') },
            { name: 'Merino Travel Tee', category: 'Baju', price: 359000, compare: 429000, color: 'Charcoal', size: 'M', qty: 2, image: img('merino-travel-tee.jpg') },
        ].map((i) => ({ ...i, id: cart.makeId(i.name, i.color, i.size), selected: true }));
        cart.save();
    }

    // Voucher: SAFIR10 is active by default until the shopper removes it.
    let voucher = store.get(VOUCHER_KEY, 'SAFIR10');
    if (voucher && !VOUCHERS[voucher]) voucher = '';
    let giftWrap = false;
    // Latest computed totals — shared by the summary and the Checkout Preview Modal.
    let lastTotal = { total: 0, count: 0, chosen: [] };

    const isSelected = (i) => i.selected !== false;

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
        lastTotal = { total, count, chosen };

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
        store.set(VOUCHER_KEY, voucher);
        voucherForm.code.value = '';
        render();
        toast(`Voucher ${code} berhasil dipakai`);
    });

    el('voucher-remove').addEventListener('click', () => {
        const old = voucher;
        voucher = '';
        store.set(VOUCHER_KEY, '');
        render();
        toast(`Voucher ${old} dilepas`);
    });

    // ----- Payment method (selectable pills, remembered) -----
    const paymentWrap = el('payments');
    const paymentOn = ['border-neutral-900', 'bg-neutral-900', 'text-white'];
    const paymentOff = ['border-neutral-200/80', 'bg-white', 'text-neutral-700', 'hover:border-neutral-400'];
    let payment = store.get(PAYMENT_KEY, 'Virtual Account');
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
            store.set(PAYMENT_KEY, payment);
            paintPayment();
            pop(btn, [0.94, 1], 200);
        }),
    );

    // ----- Checkout Preview Modal -----
    const modal = $('[data-overlay="checkout"]');
    const coTemplate = $('[data-co-item-template]');

    el('checkout').addEventListener('click', () => {
        const { total, count, chosen } = lastTotal;
        if (!count) return toast('Pilih minimal 1 produk untuk checkout');
        if (!modal || !coTemplate) return toast('Menuju halaman Checkout (preview)');

        $('[data-co-count]', modal).textContent = count;
        $('[data-co-items]', modal).replaceChildren(
            ...chosen.map((item) => {
                const li = coTemplate.content.firstElementChild.cloneNode(true);
                const img = $('[data-co-image]', li);
                img.src = item.image;
                img.alt = item.name;
                $('[data-co-name]', li).textContent = item.name;
                $('[data-co-meta]', li).textContent = `${item.color ?? defaultColor(item.name)} · ${item.size} · ${item.qty}×`;
                $('[data-co-line]', li).textContent = formatRupiah(item.price * item.qty);
                return li;
            }),
        );
        $('[data-co-payment]', modal).textContent = payment;
        $('[data-co-total]', modal).textContent = formatRupiah(total);
        overlays.open('checkout', el('checkout'));
    });

    $('[data-co-confirm]', modal ?? document)?.addEventListener('click', () => {
        // Only the checked-out (selected) items leave the cart.
        cart.items = cart.items.filter((i) => !isSelected(i));
        cart.save();
        overlays.close();
        toast('Pesanan berhasil dibuat! Terima kasih telah berbelanja di SAFIR.');
        scrollToTop();
    });

    cart.onChange(render);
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
            const raw = store.get(CART_KEY, []);
            cart.items = Array.isArray(raw) ? raw.filter((i) => i && i.id && i.qty > 0) : [];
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
