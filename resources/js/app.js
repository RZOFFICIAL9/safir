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

/* ---------------- Nav active state ---------------- */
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
                window.scrollTo({ top: 0, behavior: 'smooth' });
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
}

/* ---------------- Generic toast buttons ---------------- */
function initToastButtons() {
    $$('button[data-toast]').forEach((btn) => btn.addEventListener('click', () => toast(btn.dataset.toast)));
}

document.addEventListener('DOMContentLoaded', () => {
    const closeMenu = initMobileMenu();
    initNav(closeMenu);
    initOverlays(closeMenu);
    initToastButtons();
});
