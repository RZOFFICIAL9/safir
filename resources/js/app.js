/**
 * SAFIR — dummy interactions for the homepage (nav state, toasts,
 * search modal, cart drawer, account panel, mobile menu).
 */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------------- Toast ---------------- */
const TOAST_MS = 2500;

function toast(message) {
    const region = $('[data-toast-region]');
    if (!region || !message) return;

    // Avoid stacking duplicates of the same message.
    $$('[data-toast-item]', region).forEach((el) => el.textContent === message && el.remove());

    const el = document.createElement('div');
    el.dataset.toastItem = '';
    el.setAttribute('role', 'status');
    el.className =
        'pointer-events-auto max-w-md rounded-2xl border border-white/15 bg-neutral-900/85 px-5 py-3 text-center text-sm text-white shadow-2xl shadow-black/25 backdrop-blur-md ' +
        '-translate-y-3 opacity-0 transition duration-300 ease-out';
    el.textContent = message;
    region.appendChild(el);

    // Keep at most 3 toasts on screen.
    while (region.children.length > 3) region.firstElementChild.remove();

    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('-translate-y-3', 'opacity-0')));
    setTimeout(() => {
        el.classList.add('-translate-y-3', 'opacity-0');
        setTimeout(() => el.remove(), 350);
    }, TOAST_MS);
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

/* ---------------- Smooth scroll ---------------- */
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function scrollToTarget(selector) {
    const target = $(selector);
    if (!target) return false;
    target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    return true;
}

function initScrollLinks() {
    $$('[data-scroll-to]').forEach((btn) =>
        btn.addEventListener('click', (e) => {
            // Only hijack the click when the target is on this page; links (e.g. in the footer)
            // otherwise fall back to their href.
            if (scrollToTarget(btn.dataset.scrollTo)) e.preventDefault();
        }),
    );
}

/* ---------------- Nav active state ---------------- */
const NAV_SCROLL_TARGETS = {
    koleksi: '#produk-terbaru',
    'tentang-kami': '#tentang-kami',
};

function initNav(closeMenu) {
    const links = $$('[data-nav]');

    const setActive = (key) => {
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
            setActive(key);
            closeMenu();
            if (key === 'beranda') {
                window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
            } else if (NAV_SCROLL_TARGETS[key] && scrollToTarget(NAV_SCROLL_TARGETS[key])) {
                // Menu items with a section on the page scroll to it.
            } else {
                toast(`Section ${link.dataset.navLabel} segera hadir`);
            }
        }),
    );
}

/* ---------------- Overlays (search / cart / account) ---------------- */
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

    // Search: dummy submit + popular terms.
    const form = $('[data-search-form]');
    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = form.q.value.trim();
        toast(q ? `Pencarian "${q}" segera tersedia` : 'Ketik kata kunci untuk mencari');
    });
    $$('[data-search-term]').forEach((btn) =>
        btn.addEventListener('click', () => {
            form.q.value = btn.dataset.searchTerm;
            form.q.focus();
        }),
    );

    // Account: dummy login form.
    $$('[data-dummy-form]').forEach((f) =>
        f.addEventListener('submit', (e) => {
            e.preventDefault();
            toast(f.dataset.toast);
        }),
    );

    return { open, close };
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
    if (!modal) return;

    const sizeBase =
        'min-w-12 rounded-full border px-4 py-2 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900';
    const sizeIdle = 'border-neutral-200 text-neutral-700 hover:border-neutral-900';
    const sizeActive = 'border-neutral-900 bg-neutral-900 text-white';

    const selectSize = (btn) => {
        $$('[data-size]', modal).forEach((b) => {
            const on = b === btn;
            b.setAttribute('aria-checked', String(on));
            b.className = `${sizeBase} ${on ? sizeActive : sizeIdle}`;
        });
    };

    const fill = (product) => {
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

    $$('[data-product]').forEach((product) =>
        $$('[data-quickview]', product).forEach((trigger) =>
            trigger.addEventListener('click', () => {
                fill(product);
                // Return focus to the (focusable) title button when the modal closes.
                overlays.open('quickview', $('h3 button', product));
            }),
        ),
    );

    $('[data-qv-add]', modal)?.addEventListener('click', () => {
        overlays.close();
        toast('Produk ditambahkan ke keranjang (preview)');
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

/* ---------------- Koleksi Pilihan category filter ---------------- */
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

    const apply = (key) => {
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

    tabs.forEach((tab) => tab.addEventListener('click', () => apply(tab.dataset.filter)));

    // Buttons elsewhere (e.g. the "Lihat Promo" bento CTA) can pre-select a filter tab.
    $$('[data-activate-filter]').forEach((btn) =>
        btn.addEventListener('click', () => apply(btn.dataset.activateFilter)),
    );
}

/* ---------------- Testimonial slider ---------------- */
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

    $('[data-testimonial-prev]', root)?.addEventListener('click', () => go(-1));
    $('[data-testimonial-next]', root)?.addEventListener('click', () => go(1));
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
    initScrollLinks();
    initWishlist();
    initQuickView(overlays);
    initCategoryDots();
    initCategoryFilter();
    initTestimonials();
    initNewsletter();
    initReveal();
});
