@props(['active' => 'beranda', 'variant' => 'dark'])

@php
    $menu = [
        'beranda' => 'Beranda',
        'koleksi' => 'Koleksi',
        'pria' => 'Pria',
        'wanita' => 'Wanita',
        'travel-gear' => 'Travel Gear',
        'tentang-kami' => 'Tentang Kami',
    ];
    // Real URLs so the menu also works from other pages; on the homepage app.js intercepts and smooth-scrolls.
    $home = url('/');
    $hrefs = [
        'beranda' => $home.'/',
        'koleksi' => $home.'/#produk-terbaru',
        'pria' => $home.'/?filter=baju',
        'wanita' => $home.'/?filter=outer',
        'travel-gear' => $home.'/?filter=jaket-travel',
        'tentang-kami' => $home.'/#tentang-kami',
    ];

    // 'dark' = floating over the hero photo (homepage); 'light' = on a white page (e.g. /keranjang).
    $light = $variant === 'light';
    $onCartPage = request()->routeIs('cart');
    $onOrdersPage = request()->routeIs('orders');

    $wordmarkClass = $light ? 'text-neutral-900' : 'text-white';
    $navBarClass = $light ? 'border-neutral-200/70 bg-[#efeeea]' : 'border-white/15 bg-black/25 backdrop-blur-md';
    $activeClass = $light ? 'bg-white text-neutral-900 font-medium shadow-sm' : 'bg-white text-neutral-900 font-medium';
    $idleClass = $light ? 'text-neutral-700 hover:bg-white/70 hover:text-neutral-900' : 'text-white hover:bg-white/15';
    $iconBtn = $light
        ? 'h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-900 transition hover:border-neutral-900 hover:bg-neutral-900 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900'
        : 'h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white backdrop-blur-md transition hover:bg-white hover:text-neutral-900 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
    $bagActiveClass = 'h-11 w-11 items-center justify-center rounded-full border border-neutral-900 bg-neutral-900 text-white transition hover:bg-neutral-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900';
    $badgeClass = $light ? 'bg-[#1e3454] text-white ring-2 ring-white' : 'bg-white text-neutral-900 shadow-md ring-1 ring-black/10';
    $icons = [
        'search' => '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
        'bag' => '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
        'user' => '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
        'close' => '<path d="M18 6 6 18M6 6l12 12"/>',
    ];
    $svg = fn (string $name, string $class = 'h-[18px] w-[18px]') => '<svg xmlns="http://www.w3.org/2000/svg" class="'.$class.'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'.$icons[$name].'</svg>';
@endphp

<header data-header class="absolute inset-x-0 top-0 z-30 px-5 pt-5 md:px-8 md:pt-7 lg:px-10 lg:pt-8">
    <div class="relative flex items-center justify-between gap-4">
        {{-- Wordmark --}}
        <a href="{{ url('/') }}" data-nav="beranda" data-nav-label="Beranda" class="font-serif text-2xl tracking-[0.2em] {{ $wordmarkClass }} uppercase lg:text-[28px]" aria-label="SAFIR — Beranda">
            Safir
        </a>

        {{-- Desktop pill nav --}}
        <nav aria-label="Navigasi utama" class="absolute left-1/2 hidden -translate-x-1/2 lg:block">
            <ul class="flex items-center gap-1 rounded-full border {{ $navBarClass }} p-1.5">
                @foreach ($menu as $key => $label)
                    <li>
                        <a href="{{ $hrefs[$key] }}" data-nav="{{ $key }}" data-nav-label="{{ $label }}"
                           @if ($key === $active) aria-current="page" @endif
                           data-active-class="{{ $activeClass }}" data-idle-class="{{ $idleClass }}"
                           class="{{ $key === $active ? $activeClass : $idleClass }} block rounded-full px-5 py-2.5 text-sm whitespace-nowrap transition duration-300 xl:px-6">
                            {{ $label }}
                        </a>
                    </li>
                @endforeach
            </ul>
        </nav>

        {{-- Actions --}}
        <div class="flex items-center gap-2 md:gap-2.5">
            <button type="button" data-open-overlay="search" class="{{ $iconBtn }} hidden sm:inline-flex" aria-label="Cari" aria-haspopup="dialog">
                {!! $svg('search') !!}
            </button>
            @php
                $badge = '<span data-cart-badge hidden aria-hidden="true" class="pointer-events-none absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] leading-none font-semibold '.$badgeClass.'">0</span>';
            @endphp
            @if ($onCartPage)
                {{-- Already on the cart page: the bag is highlighted (solid black) and is a plain link. --}}
                <a href="{{ route('cart') }}" data-cart-button aria-current="page" class="{{ $bagActiveClass }} relative inline-flex" aria-label="Keranjang belanja">
                    {!! $svg('bag') !!}{!! $badge !!}
                </a>
            @else
                <a href="{{ route('cart') }}" data-cart-button class="{{ $iconBtn }} relative inline-flex" aria-label="Keranjang belanja">
                    {!! $svg('bag') !!}{!! $badge !!}
                </a>
            @endif
            {{-- Account → "Pesanan Saya"; solid black while on that page --}}
            <a href="{{ route('orders') }}" class="{{ $onOrdersPage ? $bagActiveClass : $iconBtn }} hidden sm:inline-flex" aria-label="Akun saya — Pesanan Saya"
               @if ($onOrdersPage) aria-current="page" @endif>
                {!! $svg('user') !!}
            </a>

            {{-- Mobile toggle --}}
            <button type="button" data-menu-toggle class="{{ $iconBtn }} inline-flex lg:hidden" aria-label="Buka menu" aria-expanded="false" aria-controls="mobile-menu">
                <svg data-icon-open xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
                <svg data-icon-close xmlns="http://www.w3.org/2000/svg" class="hidden h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
        </div>
    </div>

    {{-- Mobile dropdown --}}
    <div id="mobile-menu" data-menu
         class="pointer-events-none invisible mt-3 origin-top -translate-y-2 scale-[0.98] opacity-0 transition duration-300 ease-out lg:hidden
                data-[open=true]:pointer-events-auto data-[open=true]:visible data-[open=true]:translate-y-0 data-[open=true]:scale-100 data-[open=true]:opacity-100">
        <nav aria-label="Navigasi mobile" class="rounded-3xl border border-white/15 bg-black/45 p-2 backdrop-blur-xl">
            <ul class="flex flex-col gap-1">
                @foreach ($menu as $key => $label)
                    <li>
                        <a href="{{ $hrefs[$key] }}" data-nav="{{ $key }}" data-nav-label="{{ $label }}"
                           @if ($key === $active) aria-current="page" @endif
                           data-active-class="{{ $activeClass }}" data-idle-class="{{ $idleClass }}"
                           class="{{ $key === $active ? $activeClass : $idleClass }} block rounded-full px-5 py-3 text-sm transition duration-300">
                            {{ $label }}
                        </a>
                    </li>
                @endforeach
            </ul>
            <div class="mt-2 flex gap-2 border-t border-white/10 px-2 pt-3 pb-1 sm:hidden">
                <button type="button" data-open-overlay="search" class="{{ $iconBtn }} inline-flex" aria-label="Cari">{!! $svg('search') !!}</button>
                <a href="{{ route('orders') }}" class="{{ $onOrdersPage ? $bagActiveClass : $iconBtn }} inline-flex" aria-label="Akun saya — Pesanan Saya">{!! $svg('user') !!}</a>
            </div>
        </nav>
    </div>
</header>

{{--
    Overlays are pushed to the end of <body> (layouts/app: @stack('overlays')) so they are not trapped
    inside the hero's stacking context (`isolate`) and always sit above every section.
--}}
@push('overlays')
{{-- ============ Overlays ============ --}}

{{-- Search --}}
<div data-overlay="search" role="dialog" aria-modal="true" aria-label="Pencarian"
     class="group/ov pointer-events-none invisible fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh] data-[open=true]:pointer-events-auto data-[open=true]:visible">
    <div data-overlay-backdrop class="absolute inset-0 bg-neutral-950/55 opacity-0 backdrop-blur-sm transition duration-300 group-data-[open=true]/ov:opacity-100"></div>
    <div class="relative w-full max-w-2xl -translate-y-3 scale-[0.98] opacity-0 transition duration-300 ease-out group-data-[open=true]/ov:translate-y-0 group-data-[open=true]/ov:scale-100 group-data-[open=true]/ov:opacity-100">
        <form data-search-form class="flex items-center gap-3 rounded-full border border-white/25 bg-white/15 py-2 pr-2 pl-6 text-white shadow-2xl shadow-black/30 backdrop-blur-xl" role="search">
            {!! $svg('search', 'h-5 w-5 shrink-0 text-white/80') !!}
            <input data-autofocus type="search" name="q" placeholder="Cari jaket, ransel, celana cargo…" autocomplete="off"
                   class="min-w-0 flex-1 bg-transparent py-2.5 text-base text-white placeholder:text-white/60 focus:outline-none">
            <button type="button" data-close-overlay class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 transition hover:bg-white hover:text-neutral-900" aria-label="Tutup pencarian">
                {!! $svg('close') !!}
            </button>
        </form>
        {{-- Live search results (filled by app.js) --}}
        <div data-search-results hidden class="mt-3 max-h-[60svh] overflow-y-auto overscroll-contain rounded-3xl border border-white/20 bg-white/95 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <p data-search-count hidden class="px-5 pt-4 text-[11px] font-medium tracking-[0.08em] text-neutral-400 uppercase"></p>
            <ul data-search-list class="p-2" aria-label="Hasil pencarian"></ul>
            <p data-search-empty hidden class="px-6 py-5 text-sm text-neutral-500">Produk tidak ditemukan</p>
        </div>
        <template data-search-item-template>
            <li class="flex items-center gap-2 rounded-2xl pr-2 transition hover:bg-neutral-100">
                <button type="button" data-sr-button class="flex min-w-0 flex-1 items-center gap-4 rounded-2xl px-3 py-2.5 text-left focus-visible:bg-neutral-100 focus-visible:outline-none">
                    <span class="h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-[#dcd8cf]"><img data-sr-image src="" alt="" class="h-full w-full object-cover"></span>
                    <span class="min-w-0 flex-1">
                        <span data-sr-name class="block truncate text-sm font-medium text-neutral-900"></span>
                        <span data-sr-category class="mt-0.5 block truncate text-[11px] tracking-[0.08em] text-neutral-400 uppercase"></span>
                        <span data-sr-price class="mt-0.5 block text-xs font-semibold text-neutral-900 sm:hidden"></span>
                    </span>
                    <span data-sr-price class="hidden shrink-0 text-sm font-semibold text-neutral-900 sm:inline"></span>
                </button>
                <button type="button" data-sr-add class="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-neutral-900 text-xs font-medium text-white transition hover:bg-neutral-700 active:scale-95 sm:h-auto sm:w-auto sm:px-3.5 sm:py-2">
                    {!! $svg('bag', 'h-3.5 w-3.5') !!}<span class="hidden sm:inline">Tambah ke Keranjang</span>
                </button>
            </li>
        </template>

        <div data-search-popular class="mt-4 flex flex-wrap items-center gap-2 px-2 text-sm text-white/80">
            <span class="mr-1">Populer:</span>
            @foreach (['Parka', 'Cargo Pants', 'Packable Jacket', 'Duffel'] as $term)
                <button type="button" data-search-term="{{ $term }}" class="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 transition hover:bg-white hover:text-neutral-900">{{ $term }}</button>
            @endforeach
        </div>
        <p class="mt-6 px-2 text-xs text-white/55">Tekan <kbd class="rounded border border-white/25 px-1.5 py-0.5 font-sans">Esc</kbd> untuk menutup</p>
    </div>
</div>

{{-- Cart drawer --}}
<div data-overlay="cart" role="dialog" aria-modal="true" aria-labelledby="cart-title"
     class="group/ov pointer-events-none invisible fixed inset-0 z-50 data-[open=true]:pointer-events-auto data-[open=true]:visible">
    <div data-overlay-backdrop class="absolute inset-0 bg-neutral-950/45 opacity-0 backdrop-blur-[2px] transition duration-300 group-data-[open=true]/ov:opacity-100"></div>
    <aside class="absolute inset-y-0 right-0 flex w-full max-w-md translate-x-full flex-col bg-white shadow-2xl transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[open=true]/ov:translate-x-0 sm:inset-y-3 sm:right-3 sm:rounded-[24px]">
        <div class="flex items-center justify-between border-b border-neutral-100 px-6 py-5">
            <h2 id="cart-title" class="text-lg font-medium text-neutral-900">Keranjang <span data-cart-title-count class="text-neutral-400">(0)</span></h2>
            <button type="button" data-close-overlay class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition hover:bg-neutral-900 hover:text-white" aria-label="Tutup keranjang">
                {!! $svg('close') !!}
            </button>
        </div>
        {{-- Empty state --}}
        <div data-cart-empty class="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div class="flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                {!! $svg('bag', 'h-8 w-8') !!}
            </div>
            <p class="mt-6 text-lg font-medium text-neutral-900">Keranjangmu masih kosong</p>
            <p class="mt-2 max-w-xs text-sm leading-relaxed text-neutral-500">Temukan jaket, ransel, dan perlengkapan travel yang siap menemani setiap langkahmu.</p>
            <button type="button" data-close-overlay data-scroll-to="#produk-terbaru"
                    class="group mt-8 inline-flex items-center gap-4 rounded-full bg-neutral-900 py-2 pr-2 pl-6 font-medium text-white transition hover:scale-[1.02]">
                Mulai Belanja
                <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:rotate-45">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                </span>
            </button>
        </div>
        <div data-cart-empty class="border-t border-neutral-100 px-6 py-5 text-xs text-neutral-500">
            Gratis ongkir ke seluruh Indonesia untuk belanja min. Rp 300rb.
        </div>

        {{-- Filled state (rendered by app.js) --}}
        <div data-cart-filled hidden class="flex min-h-0 flex-1 flex-col">
            <ul data-cart-items class="min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto overscroll-contain px-6"></ul>
            <div class="border-t border-neutral-100 px-6 py-5">
                <div class="flex items-baseline justify-between gap-4">
                    <span class="text-sm text-neutral-500">Subtotal</span>
                    <span data-cart-subtotal class="text-lg font-semibold text-neutral-900">Rp 0</span>
                </div>
                <p class="mt-1 text-xs text-neutral-400">Ongkir dihitung saat checkout. Gratis ongkir min. Rp 300rb.</p>
                <button type="button" data-cart-checkout
                        class="mt-4 w-full rounded-full bg-neutral-900 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-700 active:scale-[0.99]">
                    Checkout
                </button>
                <a href="{{ route('cart') }}"
                   class="mt-2.5 block w-full rounded-full border border-neutral-200 py-3 text-center text-sm font-medium text-neutral-900 transition hover:border-neutral-900">
                    Lihat Keranjang
                </a>
            </div>
        </div>

        <template data-cart-item-template>
            <li class="flex gap-4 py-4">
                <div class="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#dcd8cf]"><img data-ci-image src="" alt="" class="h-full w-full object-cover"></div>
                <div class="flex min-w-0 flex-1 flex-col">
                    <div class="flex items-start justify-between gap-3">
                        <div class="min-w-0">
                            <p data-ci-name class="truncate text-sm font-medium text-neutral-900"></p>
                            <p data-ci-size class="mt-0.5 text-xs text-neutral-500"></p>
                        </div>
                        <button type="button" data-ci-remove class="-mt-1 -mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                    </div>
                    <div class="mt-auto flex items-center justify-between gap-3 pt-3">
                        <div class="inline-flex items-center rounded-full border border-neutral-200">
                            <button type="button" data-ci-dec class="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>
                            </button>
                            <span data-ci-qty class="w-7 text-center text-sm text-neutral-900 tabular-nums" aria-live="polite"></span>
                            <button type="button" data-ci-inc class="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
                            </button>
                        </div>
                        <p data-ci-price class="text-sm font-semibold text-neutral-900"></p>
                    </div>
                </div>
            </li>
        </template>
    </aside>
</div>

{{-- Account --}}
<div data-overlay="account" role="dialog" aria-modal="true" aria-labelledby="account-title"
     class="group/ov pointer-events-none invisible fixed inset-0 z-50 data-[open=true]:pointer-events-auto data-[open=true]:visible">
    <div data-overlay-backdrop class="absolute inset-0 bg-neutral-950/30 opacity-0 transition duration-300 group-data-[open=true]/ov:opacity-100"></div>
    <div class="absolute inset-x-4 top-20 origin-top-right -translate-y-2 scale-95 rounded-[24px] bg-white p-6 opacity-0 shadow-2xl transition duration-300 ease-out group-data-[open=true]/ov:translate-y-0 group-data-[open=true]/ov:scale-100 group-data-[open=true]/ov:opacity-100 sm:inset-x-auto sm:right-8 sm:w-[360px] lg:top-24 lg:right-12">
        <div class="flex items-start justify-between gap-4">
            <div>
                <h2 id="account-title" class="text-lg font-medium text-neutral-900">Selamat datang</h2>
                <p class="mt-1 text-sm text-neutral-500">Masuk untuk melacak pesanan & menyimpan wishlist.</p>
            </div>
            <button type="button" data-close-overlay class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition hover:bg-neutral-900 hover:text-white" aria-label="Tutup">
                {!! $svg('close', 'h-4 w-4') !!}
            </button>
        </div>
        <form data-account-form novalidate class="mt-5 space-y-3">
            <input data-autofocus name="email" type="email" autocomplete="email" placeholder="Email" class="w-full rounded-full border border-neutral-200 px-5 py-3 text-sm focus:border-neutral-900 focus:outline-none">
            <input name="password" type="password" autocomplete="current-password" placeholder="Kata sandi" class="w-full rounded-full border border-neutral-200 px-5 py-3 text-sm focus:border-neutral-900 focus:outline-none">
            <button type="submit" class="w-full rounded-full bg-neutral-900 py-3 text-sm font-medium text-white transition hover:bg-neutral-700">Masuk</button>
        </form>
        <p class="mt-4 text-center text-sm text-neutral-500">
            Belum punya akun?
            <button type="button" data-account-register class="font-medium text-neutral-900 underline-offset-4 hover:underline">Daftar</button>
        </p>
    </div>
</div>
@endpush
