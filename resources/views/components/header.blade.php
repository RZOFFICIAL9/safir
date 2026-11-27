@props(['active' => 'beranda'])

@php
    $menu = [
        'beranda' => ['label' => 'Beranda', 'href' => url('/')],
        'koleksi' => ['label' => 'Koleksi', 'href' => '#'],
        'pria' => ['label' => 'Pria', 'href' => '#'],
        'wanita' => ['label' => 'Wanita', 'href' => '#'],
        'travel-gear' => ['label' => 'Travel Gear', 'href' => '#'],
        'tentang-kami' => ['label' => 'Tentang Kami', 'href' => '#'],
    ];
    $iconBtn = 'h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white backdrop-blur-md transition hover:bg-white hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
@endphp

<header data-header class="absolute inset-x-0 top-0 z-30 px-5 pt-5 md:px-8 md:pt-7 lg:px-10">
    <div class="flex items-center justify-between gap-4">
        {{-- Wordmark --}}
        <a href="{{ url('/') }}" class="font-serif text-2xl tracking-[0.3em] text-white uppercase md:text-[28px]" aria-label="SAFIR — Beranda">
            Safir
        </a>

        {{-- Desktop pill nav --}}
        <nav aria-label="Navigasi utama" class="hidden lg:block">
            <ul class="flex items-center gap-1 rounded-full border border-white/15 bg-black/25 p-1.5 backdrop-blur-md">
                @foreach ($menu as $key => $item)
                    <li>
                        <a href="{{ $item['href'] }}"
                           @if ($key === $active) aria-current="page" @endif
                           class="{{ $key === $active
                               ? 'bg-white text-neutral-900 font-medium'
                               : 'text-white hover:bg-white/15' }} block rounded-full px-5 py-2 text-sm transition">
                            {{ $item['label'] }}
                        </a>
                    </li>
                @endforeach
            </ul>
        </nav>

        {{-- Actions --}}
        <div class="flex items-center gap-2">
            <button type="button" class="{{ $iconBtn }} hidden sm:inline-flex" aria-label="Cari">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </button>
            <a href="#" class="{{ $iconBtn }} inline-flex" aria-label="Keranjang belanja">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            </a>
            <a href="#" class="{{ $iconBtn }} hidden sm:inline-flex" aria-label="Akun saya">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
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
                @foreach ($menu as $key => $item)
                    <li>
                        <a href="{{ $item['href'] }}"
                           @if ($key === $active) aria-current="page" @endif
                           class="{{ $key === $active
                               ? 'bg-white text-neutral-900 font-medium'
                               : 'text-white hover:bg-white/15' }} block rounded-full px-5 py-3 text-sm transition">
                            {{ $item['label'] }}
                        </a>
                    </li>
                @endforeach
            </ul>
            <div class="mt-2 flex gap-2 border-t border-white/10 px-2 pt-3 pb-1 sm:hidden">
                <button type="button" class="{{ $iconBtn }} inline-flex" aria-label="Cari">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                </button>
                <a href="#" class="{{ $iconBtn }} inline-flex" aria-label="Akun saya">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </a>
            </div>
        </nav>
    </div>
</header>
