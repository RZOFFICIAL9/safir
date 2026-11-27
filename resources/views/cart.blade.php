@extends('layouts.app')

@section('title', 'Keranjang Belanja — SAFIR')

@section('content')
    @php
        $payments = ['Transfer Bank', 'Virtual Account', 'E-Wallet', 'QRIS', 'Kartu Kredit', 'Cicilan 0%'];
        $chevron = '<svg xmlns="http://www.w3.org/2000/svg" class="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
        $selectPill = 'relative inline-flex items-center rounded-full border border-neutral-200 bg-white py-1.5 pr-7 pl-3 text-xs transition focus-within:border-neutral-900 hover:border-neutral-400';
    @endphp

    <div class="relative">
        <x-header variant="light" active="" />

        <main data-cart-page data-product-images="{{ asset('images/products') }}" class="mx-auto max-w-[1440px] px-5 pt-28 pb-20 md:px-10 md:pt-32">
            {{-- Breadcrumb --}}
            <nav aria-label="Breadcrumb" class="text-xs text-neutral-400">
                <a href="{{ url('/') }}" class="transition hover:text-neutral-900">Beranda</a>
                <span class="mx-1.5" aria-hidden="true">/</span>
                <span class="text-neutral-500" aria-current="page">Keranjang</span>
            </nav>

            <div class="mt-3 flex items-baseline gap-3">
                <h1 class="text-3xl font-normal tracking-tight text-neutral-900 md:text-5xl">Keranjang Belanja</h1>
                <span data-cp-count class="text-sm text-neutral-500">0 item</span>
            </div>

            {{-- ===== Filled state ===== --}}
            <div data-cp-content hidden>
                {{-- Free shipping progress --}}
                <div class="mt-6 flex flex-col justify-between gap-4 rounded-2xl bg-[#e4ecf4] px-5 py-4 sm:flex-row sm:items-center">
                    <div class="flex flex-1 items-center gap-4">
                        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1e3454]">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>
                        </span>
                        <div class="min-w-0 flex-1">
                            <p data-cp-ship-text class="text-sm text-[#1e3454]" aria-live="polite"></p>
                            <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/80" role="progressbar" aria-label="Progres gratis ongkir" aria-valuemin="0" aria-valuemax="100" data-cp-ship-progress>
                                <div data-cp-ship-bar class="safir-ship-bar relative h-full w-full origin-left overflow-hidden rounded-full bg-[#1e3454] transition-transform duration-500 ease-out" style="transform: scaleX(0)"></div>
                            </div>
                        </div>
                    </div>
                    <span class="shrink-0 text-xs font-medium text-[#1e3454] sm:pl-4">Min. Rp 500.000</span>
                </div>

                <div class="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
                    {{-- ===== Items ===== --}}
                    <section class="lg:col-span-8" aria-label="Daftar produk di keranjang">
                        <div class="flex items-center justify-between border-b border-neutral-200 pb-4 text-xs text-neutral-400">
                            <label class="inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-neutral-900">
                                <input type="checkbox" data-cp-select-all class="safir-check">
                                <span>Pilih Semua (<span data-cp-lines>0</span>)</span>
                            </label>
                            <div class="hidden items-center gap-6 sm:flex">
                                <span class="w-[120px] text-center">Jumlah</span>
                                <span class="min-w-[110px] text-right">Subtotal</span>
                            </div>
                        </div>

                        <ul data-cp-items></ul>

                        <div class="flex flex-wrap items-center justify-between gap-4 pt-6">
                            <a href="{{ url('/') }}" class="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-5 py-2.5 text-sm font-medium text-neutral-900 transition hover:border-neutral-900">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
                                Lanjut Belanja
                            </a>
                            <label class="inline-flex cursor-pointer items-center gap-3 text-sm text-neutral-700">
                                <input type="checkbox" data-cp-gift class="safir-check">
                                Bungkus sebagai hadiah (+Rp 15.000)
                            </label>
                        </div>
                    </section>

                    {{-- ===== Summary ===== --}}
                    <aside class="lg:sticky lg:top-28 lg:col-span-4" aria-labelledby="summary-title">
                        <div class="rounded-[24px] bg-[#f4f3ef] p-6 md:p-8">
                            <h2 id="summary-title" class="text-xl font-medium text-neutral-900">Ringkasan Pesanan</h2>

                            <form data-cp-voucher-form class="mt-5 flex items-center gap-2 rounded-full border border-neutral-200/70 bg-white p-1.5 pl-4" novalidate>
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 shrink-0 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></svg>
                                <label for="voucher-code" class="sr-only">Kode voucher</label>
                                <input id="voucher-code" name="code" type="text" autocomplete="off" placeholder="Masukkan kode voucher"
                                       class="min-w-0 flex-1 bg-transparent text-sm text-neutral-900 uppercase placeholder:text-neutral-400 placeholder:normal-case focus:outline-none">
                                <button type="submit" class="shrink-0 rounded-full bg-neutral-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 active:scale-[0.98]">Pakai</button>
                            </form>

                            <div data-cp-voucher-active hidden class="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[#dce4ec]/80 px-4 py-3">
                                <div class="flex items-start gap-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="mt-0.5 h-4 w-4 shrink-0 text-[#1e3454]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></svg>
                                    <div>
                                        <p data-cp-voucher-code class="text-sm font-semibold text-[#1e3454]"></p>
                                        <p data-cp-voucher-desc class="text-xs text-[#1e3454]/75"></p>
                                    </div>
                                </div>
                                <button type="button" data-cp-voucher-remove class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#1e3454] transition hover:bg-white/70" aria-label="Lepas voucher">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
                                </button>
                            </div>

                            <dl class="mt-6 space-y-3 border-t border-neutral-200/80 pt-5 text-sm">
                                <div class="flex justify-between gap-4">
                                    <dt class="text-neutral-500">Subtotal (<span data-cp-sum-count>0</span> item)</dt>
                                    <dd data-cp-subtotal class="font-medium text-neutral-900">Rp 0</dd>
                                </div>
                                <div class="flex justify-between gap-4">
                                    <dt class="text-neutral-500">Hemat dari harga normal</dt>
                                    <dd data-cp-savings class="font-medium text-[#1e3454]">-Rp 0</dd>
                                </div>
                                <div data-cp-voucher-row hidden class="flex justify-between gap-4">
                                    <dt class="text-neutral-500">Voucher <span data-cp-voucher-label></span></dt>
                                    <dd data-cp-discount class="font-medium text-[#1e3454]">-Rp 0</dd>
                                </div>
                                <div data-cp-gift-row hidden class="flex justify-between gap-4">
                                    <dt class="text-neutral-500">Bungkus hadiah</dt>
                                    <dd class="font-medium text-neutral-900">Rp 15.000</dd>
                                </div>
                                <div class="flex justify-between gap-4">
                                    <dt class="text-neutral-500">Ongkos kirim</dt>
                                    <dd class="flex items-baseline gap-2">
                                        <span data-cp-ship-strike class="text-xs text-neutral-400 line-through">Rp 25.000</span>
                                        <span data-cp-ship-value class="font-medium text-[#1e3454]">Gratis</span>
                                    </dd>
                                </div>
                            </dl>

                            <div class="mt-5 flex items-baseline justify-between gap-4 border-t border-neutral-200/80 pt-5">
                                <div>
                                    <p class="text-base font-medium text-neutral-900">Total</p>
                                    <p class="text-xs text-neutral-500">Termasuk PPN</p>
                                </div>
                                <p data-cp-total class="origin-right text-2xl font-semibold text-neutral-900" aria-live="polite">Rp 0</p>
                            </div>

                            <button type="button" data-cp-checkout class="mt-6 w-full rounded-full bg-neutral-900 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 active:scale-[0.99]">
                                Lanjut ke Checkout
                            </button>

                            <p class="mt-4 flex items-center justify-center gap-1.5 text-xs text-neutral-500">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
                                Pembayaran aman &amp; terenkripsi
                            </p>

                            <div class="mt-6 border-t border-neutral-200/80 pt-5">
                                <p class="text-xs text-neutral-500">Metode pembayaran</p>
                                <div data-cp-payments class="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Metode pembayaran">
                                    @foreach ($payments as $method)
                                        <button type="button" data-payment="{{ $method }}" role="radio" aria-checked="{{ $method === 'Virtual Account' ? 'true' : 'false' }}"
                                                class="rounded-full border px-3 py-1.5 text-[11px] font-medium transition {{ $method === 'Virtual Account' ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-200/80 bg-white text-neutral-700 hover:border-neutral-400' }}">
                                            {{ $method }}
                                        </button>
                                    @endforeach
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>

            {{-- ===== Empty state ===== --}}
            <div data-cp-empty hidden class="mt-10 flex flex-col items-center justify-center rounded-[28px] bg-[#f4f3ef] px-6 py-20 text-center">
                <span class="flex h-20 w-20 items-center justify-center rounded-full bg-white text-neutral-500">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                </span>
                <h2 class="mt-6 text-2xl font-normal tracking-tight text-neutral-900 md:text-3xl">Keranjangmu masih kosong</h2>
                <p class="mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">Temukan jaket, celana, dan perlengkapan travel yang siap menemani setiap langkahmu.</p>
                <a href="{{ url('/') }}" class="group mt-8 inline-flex items-center gap-4 rounded-full bg-neutral-900 py-2 pr-2 pl-6 text-sm font-medium text-white transition-all hover:scale-[1.02]">
                    Mulai Belanja
                    <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:rotate-45">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                    </span>
                </a>
            </div>

            {{-- ===== Trust badges ===== --}}
            @php
                $trust = [
                    ['title' => 'Gratis ongkir', 'desc' => 'Min. belanja Rp 500.000',
                     'icon' => '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>'],
                    ['title' => 'Retur 14 hari', 'desc' => 'Tukar ukuran tanpa biaya',
                     'icon' => '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>'],
                    ['title' => 'Garansi 1 tahun', 'desc' => 'Untuk cacat jahitan',
                     'icon' => '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'],
                ];
            @endphp
            <ul class="mt-12 grid grid-cols-1 gap-4 md:mt-16 md:grid-cols-3 md:gap-5" aria-label="Keunggulan belanja di SAFIR">
                @foreach ($trust as $i => $t)
                    <li data-reveal style="--reveal-delay: {{ $i * 90 }}ms" class="flex items-center gap-4 rounded-2xl border border-neutral-200/80 bg-white p-4 md:p-5">
                        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e4ecf4] text-[#1e3454]">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{!! $t['icon'] !!}</svg>
                        </span>
                        <div>
                            <p class="text-sm font-medium text-neutral-900">{{ $t['title'] }}</p>
                            <p class="mt-0.5 text-xs text-neutral-500">{{ $t['desc'] }}</p>
                        </div>
                    </li>
                @endforeach
            </ul>

            {{-- ===== Mungkin Kamu Suka (auto-slider; wired to Quick View, Wishlist and the cart state) ===== --}}
            @php
                $apparel = ['S', 'M', 'L', 'XL'];
                $badgeClasses = config('safir.badge_classes');
                $recommended = [
                    ['badge' => 'Terlaris', 'category' => 'Outer', 'name' => 'Linen Overshirt — Sand',
                     'description' => 'Overshirt linen breathable untuk cuaca tropis.', 'price' => 'Rp 549.000', 'compare' => 'Rp 649.000',
                     'image' => 'products/linen-overshirt-sand.jpg', 'sizes' => $apparel],
                    ['badge' => 'Baru', 'category' => 'Aksesoris', 'name' => 'Bucket Hat — Sand',
                     'description' => 'Topi bucket dengan perlindungan UV 50+ dan tali dagu.', 'price' => 'Rp 189.000', 'compare' => 'Rp 229.000',
                     'image' => 'products/bucket-hat-sand.jpg', 'sizes' => ['One Size']],
                    ['badge' => 'Diskon 15%', 'category' => 'Aksesoris', 'name' => 'Anti-Theft Sling Bag',
                     'description' => 'Tas selempang dengan ritsleting tersembunyi.', 'price' => 'Rp 399.000', 'compare' => 'Rp 479.000',
                     'image' => 'products/anti-theft-sling-bag.jpg', 'sizes' => ['One Size']],
                    ['badge' => 'Baru', 'category' => 'Jaket Travel', 'name' => 'Packable Down Jacket',
                     'description' => 'Jaket bulu angsa ringan yang bisa dilipat ke sakunya sendiri.', 'price' => 'Rp 1.490.000', 'compare' => 'Rp 1.790.000',
                     'image' => 'products/packable-down-jacket.jpg', 'sizes' => $apparel],
                    ['badge' => 'Baru', 'category' => 'Aksesoris', 'name' => 'Weekender Duffel 40L',
                     'description' => 'Tas kanvas dengan kompartemen sepatu, pas untuk kabin pesawat.', 'price' => 'Rp 729.000', 'compare' => 'Rp 899.000',
                     'image' => 'products/weekender-duffel-40l.jpg', 'sizes' => ['One Size']],
                    ['badge' => 'Terlaris', 'category' => 'Celana', 'name' => 'Convertible Hiking Pants',
                     'description' => 'Celana hiking 2-in-1 yang bisa dilepas menjadi celana pendek.', 'price' => 'Rp 559.000', 'compare' => 'Rp 659.000',
                     'image' => 'products/convertible-hiking-pants.jpg', 'sizes' => $apparel],
                    ['badge' => 'Terlaris', 'category' => 'Baju', 'name' => 'Oxford Shirt — White',
                     'description' => 'Kemeja oxford katun potongan relaxed, rapi untuk meeting maupun city tour.', 'price' => 'Rp 429.000', 'compare' => 'Rp 499.000',
                     'image' => 'categories/baju.jpg', 'sizes' => $apparel],
                    ['badge' => 'Diskon 20%', 'category' => 'Outer', 'name' => 'Utility Field Jacket',
                     'description' => 'Jaket field kanvas dengan 4 saku depan dan kerah berdiri.', 'price' => 'Rp 899.000', 'compare' => 'Rp 1.090.000',
                     'image' => 'categories/outer.jpg', 'sizes' => $apparel],
                ];
                $arrowBtn = 'inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900 active:scale-95';
            @endphp
            <section class="mt-16 md:mt-20" aria-labelledby="rekomendasi-title" aria-roledescription="carousel">
                <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <div data-reveal>
                        <h2 id="rekomendasi-title" class="text-3xl font-normal tracking-tight text-neutral-900 md:text-5xl">Mungkin Kamu Suka</h2>
                        <p class="mt-2.5 text-sm text-neutral-500 md:text-base">Pilihan pelengkap untuk isi keranjangmu.</p>
                    </div>
                    <div data-reveal style="--reveal-delay: 100ms" class="flex items-center gap-3">
                        <button type="button" data-rec-prev class="{{ $arrowBtn }}" aria-label="Rekomendasi sebelumnya" aria-controls="rekomendasi-track">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
                        </button>
                        <button type="button" data-rec-next class="{{ $arrowBtn }}" aria-label="Rekomendasi berikutnya" aria-controls="rekomendasi-track">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </button>
                        <a href="{{ url('/') }}/#koleksi-pilihan"
                           class="group ml-1 inline-flex items-center gap-4 rounded-full bg-neutral-900 py-2 pr-2 pl-6 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-black/15 active:scale-[0.98]">
                            Lihat Semua
                            <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:rotate-45">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                            </span>
                        </a>
                    </div>
                </div>

                {{-- 1 / 2 / 4 cards visible (mobile / sm / lg); auto-advances one card every 4.5s --}}
                <ul id="rekomendasi-track" data-rec-track data-reveal-group
                    class="no-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-1">
                    @foreach ($recommended as $i => $product)
                        <li data-reveal data-rec-slide style="--reveal-delay: {{ 120 + min($i, 3) * 100 }}ms"
                            class="w-full shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-4.5rem)/4)]"
                            aria-roledescription="slide" aria-label="{{ $i + 1 }} dari {{ count($recommended) }}">
                            <x-product-card :badge-class="$badgeClasses[$product['badge']]"
                                            :product="array_merge($product, ['image' => asset('images/'.$product['image'])])" />
                        </li>
                    @endforeach
                </ul>
            </section>

            {{-- Row template (cloned by app.js) --}}
            <template data-cp-item-template>
                <li data-cp-item class="flex items-start gap-3 border-b border-neutral-200 py-6 sm:items-center sm:gap-4 md:gap-6">
                    <input type="checkbox" data-cp-select class="safir-check mt-9 sm:mt-0">
                    <div class="h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#dcd8cf] sm:h-28 sm:w-24 md:h-32 md:w-28">
                        <img data-cp-image src="" alt="" class="h-full w-full object-cover">
                    </div>
                    <div class="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                        <div class="min-w-0 flex-1">
                            <p data-cp-category class="text-[11px] font-medium tracking-[0.08em] text-neutral-400 uppercase"></p>
                            <p data-cp-name class="mt-1 font-medium text-neutral-900"></p>
                            <p class="mt-1 flex items-baseline gap-2">
                                <span data-cp-price class="text-sm font-semibold text-neutral-900"></span>
                                <span data-cp-compare class="text-xs text-neutral-400 line-through"></span>
                            </p>
                            <p data-cp-stock hidden class="mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
                                <span class="h-1.5 w-1.5 rounded-full bg-orange-500" aria-hidden="true"></span>
                                <span data-cp-stock-text></span>
                            </p>
                            <div class="mt-3 flex flex-wrap gap-2">
                                <label class="{{ $selectPill }}">
                                    <span class="mr-1 text-neutral-400">Warna:</span>
                                    <select data-cp-color class="cursor-pointer appearance-none bg-transparent font-medium text-neutral-900 focus:outline-none"></select>
                                    {!! $chevron !!}
                                </label>
                                <label class="{{ $selectPill }}">
                                    <span class="mr-1 text-neutral-400">Ukuran:</span>
                                    <select data-cp-size class="cursor-pointer appearance-none bg-transparent font-medium text-neutral-900 focus:outline-none"></select>
                                    {!! $chevron !!}
                                </label>
                            </div>
                            <div class="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-500">
                                <button type="button" data-cp-wishlist class="inline-flex items-center gap-1.5 transition hover:text-neutral-900">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                                    Pindah ke Wishlist
                                </button>
                                <button type="button" data-cp-remove class="inline-flex items-center gap-1.5 transition hover:text-neutral-900">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                                    Hapus
                                </button>
                            </div>
                        </div>
                        <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:flex-nowrap sm:justify-end sm:gap-6">
                            <div class="flex justify-start sm:w-[120px] sm:justify-center">
                                <div class="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-1 py-1 sm:gap-3 sm:px-2">
                                    <button type="button" data-cp-dec class="inline-flex h-7 w-7 items-center justify-center rounded-full text-neutral-700 transition hover:bg-neutral-100">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>
                                    </button>
                                    <span data-cp-qty class="w-4 text-center text-sm text-neutral-900 tabular-nums"></span>
                                    <button type="button" data-cp-inc class="inline-flex h-7 w-7 items-center justify-center rounded-full text-neutral-700 transition hover:bg-neutral-100">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
                                    </button>
                                </div>
                            </div>
                            <p data-cp-line-total class="text-right text-sm font-semibold whitespace-nowrap text-neutral-900 sm:min-w-[110px] sm:text-base"></p>
                        </div>
                    </div>
                </li>
            </template>
        </main>
    </div>

    <x-product-quick-view />

    {{-- Checkout Preview Modal (same visual language as the Quick View) --}}
    @push('overlays')
        <div data-overlay="checkout" role="dialog" aria-modal="true" aria-labelledby="checkout-title"
             class="group/ov pointer-events-none invisible fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6 data-[open=true]:pointer-events-auto data-[open=true]:visible">
            <div data-overlay-backdrop class="absolute inset-0 bg-neutral-950/55 opacity-0 backdrop-blur-sm transition duration-300 group-data-[open=true]/ov:opacity-100"></div>
            <div class="relative flex max-h-[92svh] w-full max-w-lg translate-y-6 flex-col overflow-hidden rounded-t-[28px] bg-white opacity-0 shadow-2xl transition duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[open=true]/ov:translate-y-0 group-data-[open=true]/ov:opacity-100 sm:rounded-[28px]">
                <div class="flex items-start justify-between gap-4 border-b border-neutral-100 px-6 pt-6 pb-5 md:px-8">
                    <div>
                        <p class="text-[11px] font-medium tracking-[0.08em] text-neutral-400 uppercase">Checkout preview</p>
                        <h2 id="checkout-title" class="mt-1 text-2xl font-normal tracking-tight text-neutral-900">Konfirmasi Pesanan</h2>
                    </div>
                    <button type="button" data-close-overlay class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition hover:bg-neutral-900 hover:text-white" aria-label="Tutup">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                </div>

                <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 md:px-8">
                    <p class="text-xs font-medium tracking-[0.08em] text-neutral-900 uppercase">Produk (<span data-co-count>0</span>)</p>
                    <ul data-co-items class="mt-3 divide-y divide-neutral-100"></ul>

                    <dl class="mt-5 space-y-4 rounded-2xl bg-[#f4f3ef] p-4 text-sm">
                        <div class="flex items-start gap-3">
                            <svg xmlns="http://www.w3.org/2000/svg" class="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
                            <div>
                                <dt class="text-xs text-neutral-500">Alamat pengiriman</dt>
                                <dd class="mt-0.5 text-neutral-900">Jl. Senopati No. 21, Jakarta Selatan</dd>
                            </div>
                        </div>
                        <div class="flex items-start gap-3">
                            <svg xmlns="http://www.w3.org/2000/svg" class="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/></svg>
                            <div>
                                <dt class="text-xs text-neutral-500">Metode pembayaran</dt>
                                <dd data-co-payment class="mt-0.5 text-neutral-900"></dd>
                            </div>
                        </div>
                    </dl>
                </div>

                <div class="border-t border-neutral-100 px-6 py-5 md:px-8">
                    <div class="flex items-baseline justify-between gap-4">
                        <span class="text-sm text-neutral-500">Total bayar</span>
                        <span data-co-total class="text-2xl font-semibold text-neutral-900">Rp 0</span>
                    </div>
                    <button type="button" data-co-confirm class="mt-4 w-full rounded-full bg-neutral-900 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 active:scale-[0.99]">
                        Konfirmasi Pesanan (Preview)
                    </button>
                </div>
            </div>
        </div>

        <template data-co-item-template>
            <li class="flex items-center gap-3 py-3">
                <span class="h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-[#dcd8cf]"><img data-co-image src="" alt="" class="h-full w-full object-cover"></span>
                <div class="min-w-0 flex-1">
                    <p data-co-name class="truncate text-sm font-medium text-neutral-900"></p>
                    <p data-co-meta class="mt-0.5 text-xs text-neutral-500"></p>
                </div>
                <p data-co-line class="shrink-0 text-sm font-semibold text-neutral-900"></p>
            </li>
        </template>
    @endpush
@endsection
