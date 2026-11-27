@props(['active' => 'beranda'])

@php
    $menu = [
        'beranda' => 'Beranda',
        'koleksi' => 'Koleksi',
        'pria' => 'Pria',
        'wanita' => 'Wanita',
        'travel-gear' => 'Travel Gear',
        'tentang-kami' => 'Tentang Kami',
    ];
    $activeClass = 'bg-white text-neutral-900 font-medium';
    $idleClass = 'text-white hover:bg-white/15';
    $iconBtn = 'h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white backdrop-blur-md transition hover:bg-white hover:text-neutral-900 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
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
        <a href="{{ url('/') }}" data-nav="beranda" data-nav-label="Beranda" class="font-serif text-2xl tracking-[0.2em] text-white uppercase lg:text-[28px]" aria-label="SAFIR — Beranda">
            Safir
        </a>

        {{-- Desktop pill nav --}}
        <nav aria-label="Navigasi utama" class="absolute left-1/2 hidden -translate-x-1/2 lg:block">
            <ul class="flex items-center gap-1 rounded-full border border-white/15 bg-black/25 p-1.5 backdrop-blur-md">
                @foreach ($menu as $key => $label)
                    <li>
                        <a href="#{{ $key }}" data-nav="{{ $key }}" data-nav-label="{{ $label }}"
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
            <button type="button" data-open-overlay="cart" class="{{ $iconBtn }} relative inline-flex" aria-label="Keranjang belanja" aria-haspopup="dialog">
                {!! $svg('bag') !!}
            </button>
            <button type="button" data-open-overlay="account" class="{{ $iconBtn }} hidden sm:inline-flex" aria-label="Akun saya" aria-haspopup="dialog">
                {!! $svg('user') !!}
            </button>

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
                        <a href="#{{ $key }}" data-nav="{{ $key }}" data-nav-label="{{ $label }}"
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
                <button type="button" data-open-overlay="account" class="{{ $iconBtn }} inline-flex" aria-label="Akun saya">{!! $svg('user') !!}</button>
            </div>
        </nav>
    </div>
</header>

{{-- ============ Overlays (dummy UI) ============ --}}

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
        <div class="mt-4 flex flex-wrap items-center gap-2 px-2 text-sm text-white/80">
            <span class="mr-1">Populer:</span>
            @foreach (['Windbreaker', 'Ransel 25L', 'Cargo Pants', 'Packable Jacket'] as $term)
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
            <h2 id="cart-title" class="text-lg font-medium text-neutral-900">Keranjang <span class="text-neutral-400">(0)</span></h2>
            <button type="button" data-close-overlay class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition hover:bg-neutral-900 hover:text-white" aria-label="Tutup keranjang">
                {!! $svg('close') !!}
            </button>
        </div>
        <div class="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div class="flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                {!! $svg('bag', 'h-8 w-8') !!}
            </div>
            <p class="mt-6 text-lg font-medium text-neutral-900">Keranjangmu masih kosong</p>
            <p class="mt-2 max-w-xs text-sm leading-relaxed text-neutral-500">Temukan jaket, ransel, dan perlengkapan travel yang siap menemani setiap langkahmu.</p>
            <button type="button" data-close-overlay data-toast="Katalog produk SAFIR segera tersedia"
                    class="group mt-8 inline-flex items-center gap-4 rounded-full bg-neutral-900 py-2 pr-2 pl-6 font-medium text-white transition hover:scale-[1.02]">
                Mulai Belanja
                <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:rotate-45">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                </span>
            </button>
        </div>
        <div class="border-t border-neutral-100 px-6 py-5 text-xs text-neutral-500">
            Gratis ongkir ke seluruh Indonesia untuk belanja min. Rp 300rb.
        </div>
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
        <form data-dummy-form data-toast="Fitur akun SAFIR segera hadir" class="mt-5 space-y-3">
            <input data-autofocus type="email" placeholder="Email" class="w-full rounded-full border border-neutral-200 px-5 py-3 text-sm focus:border-neutral-900 focus:outline-none">
            <input type="password" placeholder="Kata sandi" class="w-full rounded-full border border-neutral-200 px-5 py-3 text-sm focus:border-neutral-900 focus:outline-none">
            <button type="submit" class="w-full rounded-full bg-neutral-900 py-3 text-sm font-medium text-white transition hover:bg-neutral-700">Masuk</button>
        </form>
        <p class="mt-4 text-center text-sm text-neutral-500">
            Belum punya akun?
            <button type="button" data-toast="Pendaftaran akun SAFIR segera dibuka" class="font-medium text-neutral-900 underline-offset-4 hover:underline">Daftar</button>
        </p>
    </div>
</div>
