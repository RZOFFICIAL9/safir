{{--
    Site footer (reusable). Interactions live in resources/js/app.js:
    - "Belanja" links: [data-scroll-to] + [data-activate-filter] → scroll to Koleksi Pilihan and select the tab.
      On pages without that section the plain href (/#koleksi-pilihan) navigates home instead.
    - Everything else that is not built yet: button[data-toast].
--}}
@php
    $shopLinks = [
        'baju' => 'Baju',
        'outer' => 'Outer',
        'jaket-travel' => 'Jaket Travel',
        'celana' => 'Celana',
        'aksesoris' => 'Aksesoris',
    ];
    $helpLinks = ['FAQ', 'Pengiriman', 'Pengembalian', 'Panduan Ukuran', 'Lacak Pesanan'];
    $socials = [
        'Instagram' => '<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.4" r="0.6" fill="currentColor" stroke="none"/></svg>',
        'TikTok' => '<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"/></svg>',
        'X' => '<svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12Z"/></svg>',
        'YouTube' => '<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>',
    ];
    $handles = ['Instagram' => '@safir.id', 'TikTok' => '@safir.id', 'X' => '@safir_id', 'YouTube' => 'Safir Indonesia'];
    $helpKeys = ['FAQ' => 'faq', 'Pengiriman' => 'pengiriman', 'Pengembalian' => 'pengembalian', 'Panduan Ukuran' => 'ukuran'];
    $linkClass = 'transition hover:text-white';
    $iconClass = 'mt-0.5 h-4 w-4 shrink-0 text-white';
@endphp

<footer class="bg-white px-3 pb-4 md:px-5 md:pb-6" aria-labelledby="footer-title">
    <h2 id="footer-title" class="sr-only">Footer SAFIR</h2>
    <div class="rounded-[28px] bg-[#111111] px-6 pt-14 pb-8 text-white md:px-12 md:pt-16 md:pb-10 lg:px-16">
        <div class="grid grid-cols-1 items-start gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {{-- Brand & social --}}
            <div data-reveal class="lg:col-span-3">
                <a href="{{ url('/') }}" class="font-serif text-2xl font-normal tracking-[0.2em] text-white uppercase md:text-3xl">Safir</a>
                <p class="mt-4 max-w-[240px] text-xs leading-relaxed text-neutral-400 md:text-sm">
                    Fashion &amp; perlengkapan travel minimalis dari Jakarta untuk penjelajah di mana pun.
                </p>
                <div class="mt-6 flex items-center gap-2.5">
                    @foreach ($socials as $network => $icon)
                        <button type="button" data-toast="Ikuti {{ $handles[$network] }} di {{ $network }} untuk drop koleksi terbaru" aria-label="SAFIR di {{ $network }}"
                                class="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-white hover:bg-white hover:text-neutral-900 active:scale-95">
                            {!! $icon !!}
                        </button>
                    @endforeach
                </div>
            </div>

            {{-- Belanja --}}
            <nav data-reveal style="--reveal-delay: 80ms" class="lg:col-span-2" aria-labelledby="footer-shop">
                <h3 id="footer-shop" class="mb-4 text-sm font-medium text-white">Belanja</h3>
                <ul class="space-y-3 text-xs text-neutral-400 md:text-sm">
                    @foreach ($shopLinks as $key => $label)
                        <li>
                            <a href="{{ url('/') }}/?filter={{ $key }}" data-scroll-to="#koleksi-pilihan" data-activate-filter="{{ $key }}" class="{{ $linkClass }}">{{ $label }}</a>
                        </li>
                    @endforeach
                </ul>
            </nav>

            {{-- Bantuan --}}
            <nav data-reveal style="--reveal-delay: 160ms" class="lg:col-span-2" aria-labelledby="footer-help">
                <h3 id="footer-help" class="mb-4 text-sm font-medium text-white">Bantuan</h3>
                <ul class="space-y-3 text-xs text-neutral-400 md:text-sm">
                    @foreach ($helpLinks as $label)
                        <li>
                            @if ($label === 'Lacak Pesanan')
                                <a href="{{ route('track-order') }}" class="{{ $linkClass }}">{{ $label }}</a>
                            @else
                                <button type="button" data-info="{{ $helpKeys[$label] }}" class="{{ $linkClass }} text-left">{{ $label }}</button>
                            @endif
                        </li>
                    @endforeach
                </ul>
            </nav>

            {{-- Kontak --}}
            <div data-reveal style="--reveal-delay: 240ms" class="lg:col-span-2">
                <h3 class="mb-4 text-sm font-medium text-white">Kontak</h3>
                <ul class="space-y-3.5 text-xs text-neutral-400 md:text-sm">
                    <li>
                        <a href="tel:+622150881234" class="{{ $linkClass }} flex items-start gap-3">
                            <svg xmlns="http://www.w3.org/2000/svg" class="{{ $iconClass }}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>
                            <span>+62 21 5088 1234</span>
                        </a>
                    </li>
                    <li>
                        <a href="mailto:halo@safir.id" class="{{ $linkClass }} flex items-start gap-3">
                            <svg xmlns="http://www.w3.org/2000/svg" class="{{ $iconClass }}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                            <span>halo@safir.id</span>
                        </a>
                    </li>
                    <li>
                        <button type="button" data-info="toko" class="{{ $linkClass }} flex items-start gap-3 text-left">
                            <svg xmlns="http://www.w3.org/2000/svg" class="{{ $iconClass }}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
                            <span>Jl. Senopati No. 21,<br>Jakarta Selatan</span>
                        </button>
                    </li>
                </ul>
            </div>

            {{-- Lookbook 2026 --}}
            <div data-reveal style="--reveal-delay: 320ms" class="lg:col-span-3">
                <button type="button" data-open-overlay="search" data-search-all aria-haspopup="dialog" aria-label="Lihat Lookbook 2026"
                        class="group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#c8d0d6] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                    <img src="{{ asset('images/hero-safir.jpg') }}" alt="" loading="lazy"
                         class="h-full w-full object-cover object-[85%_15%] transition-transform duration-500 ease-out group-hover:scale-105">
                    <span class="absolute bottom-3.5 left-3.5 inline-flex items-center gap-3 rounded-full bg-white/95 py-1.5 pr-1.5 pl-4 text-xs font-medium text-neutral-900 shadow-sm backdrop-blur-sm transition group-hover:scale-[1.02]">
                        Lookbook 2026
                        <span class="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900 text-white">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </span>
                    </span>
                </button>
            </div>
        </div>

        <div class="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-xs text-neutral-500 sm:flex-row">
            <p>&copy; 2026 Safir. Hak cipta dilindungi.</p>
            <div class="flex items-center gap-6">
                <button type="button" data-info="syarat" class="{{ $linkClass }}">Syarat &amp; Ketentuan</button>
                <button type="button" data-info="privasi" class="{{ $linkClass }}">Kebijakan Privasi</button>
            </div>
        </div>
    </div>
</footer>
