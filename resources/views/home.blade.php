@extends('layouts.app')

@section('title', 'SAFIR — Sejauh Langkahmu')

@push('head')
    <link rel="preload" as="image" href="{{ asset('images/hero-safir.jpg') }}">
@endpush

@section('content')
    @php
        $badges = [
            'Gratis Ongkir' => 'Gratis ongkir ke seluruh Indonesia min. belanja Rp 300rb',
            'Retur 14 Hari' => 'Tidak cocok? Retur mudah dalam 14 hari setelah barang diterima',
            'Bahan Premium' => 'Bahan ringan, tahan cuaca, dan cepat kering untuk segala medan',
            'Pembayaran Aman' => 'Transaksi terenkripsi via transfer bank, e-wallet & kartu kredit',
        ];
    @endphp

    <div class="bg-white p-3 md:p-4">
        <section class="relative isolate hero-backdrop flex min-h-[max(680px,calc(100svh-1.5rem))] flex-col overflow-hidden rounded-[28px] md:h-[calc(100svh-2rem)] md:min-h-[680px] md:max-h-[920px]"
                 aria-labelledby="hero-title">
            {{-- Background --}}
            <img src="{{ asset('images/hero-safir.jpg') }}"
                 alt="Model mengenakan jaket navy, kaos krem, celana cargo, dan ransel SAFIR"
                 class="absolute inset-0 -z-20 h-full w-full hero-photo object-cover object-[72%_center]"
                 fetchpriority="high">

            {{-- Overlays --}}
            <div class="absolute inset-0 -z-10 bg-gradient-to-r from-slate-900/80 via-slate-900/55 to-slate-900/25 md:from-slate-900/75 md:via-slate-900/35 md:to-transparent" aria-hidden="true"></div>
            <div class="absolute inset-0 -z-10 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent md:hidden" aria-hidden="true"></div>

            <x-header active="beranda" />

            {{-- Hero content --}}
            <div class="flex flex-1 items-center px-6 pt-28 pb-8 md:px-10 md:pt-32 lg:px-14 lg:pt-28 xl:px-16">
                <div class="max-w-[46rem]">
                    <h1 id="hero-title" class="text-5xl leading-[0.98] min-[400px]:text-6xl font-light tracking-[-0.03em] text-white md:text-8xl lg:text-[116px] xl:text-[132px]">
                        <span class="block animate-fade-up delay-100">Sejauh</span>
                        <span class="block animate-fade-up delay-200">Langkahmu.</span>
                    </h1>

                    <p class="mt-6 max-w-lg animate-fade-up text-base leading-relaxed text-white/90 delay-300 md:mt-8">
                        Pakaian dan perlengkapan travel minimalis untuk kamu yang selalu bergerak — ringan, tahan cuaca, dan tetap rapi dari bandara hingga puncak gunung.
                    </p>

                    <div class="mt-8 animate-fade-up delay-500 md:mt-10">
                        <button type="button" data-scroll-to="#produk-terbaru"
                                class="group inline-flex items-center gap-4 rounded-full bg-white py-2 pr-2 pl-6 font-medium text-neutral-900 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20 active:scale-[0.98]">
                            Belanja Sekarang
                            <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white transition-transform duration-300 group-hover:rotate-45">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {{-- Hero footer --}}
            <div class="flex flex-col gap-4 px-5 pb-5 md:px-8 md:pb-7 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:pb-8">
                <div class="animate-fade-up delay-700">
                    <div class="inline-flex min-w-[270px] items-center gap-5 rounded-2xl border border-white/30 bg-white/15 px-7 py-5 text-white backdrop-blur-md">
                        <span class="text-4xl font-light tracking-tight lg:text-5xl">50K+</span>
                        <span class="text-sm leading-snug text-white/85">
                            Pelanggan setia<br>di seluruh Indonesia
                        </span>
                    </div>
                </div>

                <ul class="flex animate-fade-up flex-wrap gap-2 delay-700 md:gap-3 lg:justify-end" aria-label="Keunggulan SAFIR">
                    @foreach ($badges as $badge => $info)
                        <li>
                            <button type="button" data-toast="{{ $info }}"
                                    class="rounded-full border border-white/15 bg-black/35 px-5 py-2.5 text-xs text-white/95 backdrop-blur-md transition hover:border-white/40 hover:bg-black/55 active:scale-95 md:text-sm">
                                {{ $badge }}
                            </button>
                        </li>
                    @endforeach
                </ul>
            </div>
        </section>
    </div>

    {{-- ============ Produk Terbaru ============ --}}
    @php
        $products = [
            [
                'badge' => 'Baru',
                'category' => 'Jaket Travel',
                'name' => 'Voyager Parka — Navy',
                'description' => 'Parka ringan tahan air dengan 6 saku tersembunyi untuk perjalanan jauh.',
                'price' => 'Rp 1.290.000',
                'compare' => 'Rp 1.590.000',
                'image' => 'voyager-parka-navy.jpg',
                'sizes' => ['S', 'M', 'L', 'XL'],
            ],
            [
                'badge' => 'Terlaris',
                'category' => 'Outer',
                'name' => 'Linen Overshirt — Sand',
                'description' => 'Overshirt linen breathable, nyaman dilapis untuk cuaca tropis.',
                'price' => 'Rp 549.000',
                'compare' => 'Rp 649.000',
                'image' => 'linen-overshirt-sand.jpg',
                'sizes' => ['S', 'M', 'L', 'XL'],
            ],
            [
                'badge' => 'Baru',
                'category' => 'Celana',
                'name' => 'Trail Cargo Pants — Olive',
                'description' => 'Celana cargo quick-dry dengan pinggang elastis dan saku ritsleting.',
                'price' => 'Rp 489.000',
                'compare' => 'Rp 589.000',
                'image' => 'trail-cargo-pants-olive.jpg',
                'sizes' => ['S', 'M', 'L', 'XL'],
            ],
            [
                'badge' => 'Baru',
                'category' => 'Aksesoris',
                'name' => 'Weekender Duffel 40L',
                'description' => 'Tas kanvas dengan kompartemen sepatu, pas untuk kabin pesawat.',
                'price' => 'Rp 729.000',
                'compare' => 'Rp 899.000',
                'image' => 'weekender-duffel-40l.jpg',
                'sizes' => ['One Size'],
            ],
        ];
        $badgeClass = [
            'Baru' => 'bg-white text-neutral-900',
            'Terlaris' => 'bg-[#1e3454] text-white',
        ];
    @endphp

    <section id="produk-terbaru" class="scroll-mt-6 bg-white py-16 md:py-24" aria-labelledby="produk-terbaru-title">
        <div class="mx-auto max-w-[1440px] px-5 md:px-10">
            <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div data-reveal>
                    <h2 id="produk-terbaru-title" class="text-4xl font-normal tracking-tight text-neutral-900 md:text-5xl">Produk Terbaru</h2>
                    <p class="mt-3 max-w-md text-sm leading-relaxed text-neutral-500 md:text-base">
                        Rilisan terbaru Safir — dirancang untuk perjalanan jauh tanpa mengorbankan gaya.
                    </p>
                </div>
                <div data-reveal style="--reveal-delay: 100ms">
                    <button type="button" data-toast="Halaman seluruh koleksi SAFIR segera hadir"
                            class="group inline-flex items-center gap-4 rounded-full bg-neutral-900 py-2 pr-2 pl-6 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-black/15 active:scale-[0.98]">
                        Lihat Semua
                        <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:rotate-45">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                        </span>
                    </button>
                </div>
            </div>

            <ul class="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 md:mt-12 lg:grid-cols-4">
                @foreach ($products as $i => $product)
                    @php $img = asset('images/products/'.$product['image']); @endphp
                    <li data-reveal style="--reveal-delay: {{ 150 + $i * 110 }}ms">
                        <article data-product
                                 data-name="{{ $product['name'] }}"
                                 data-category="{{ $product['category'] }}"
                                 data-description="{{ $product['description'] }}"
                                 data-price="{{ $product['price'] }}"
                                 data-compare="{{ $product['compare'] }}"
                                 data-image="{{ $img }}"
                                 data-badge="{{ $product['badge'] }}"
                                 data-badge-class="{{ $badgeClass[$product['badge']] }}"
                                 data-sizes="{{ implode(',', $product['sizes']) }}">
                            <div class="group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-2xl bg-[#dcd8cf]" data-quickview>
                                <img src="{{ $img }}" alt="{{ $product['name'] }}" loading="lazy"
                                     class="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105">

                                <span class="{{ $badgeClass[$product['badge']] }} absolute top-3 left-3 rounded-full px-3 py-1 text-[10px] font-semibold tracking-wider uppercase shadow-sm">
                                    {{ $product['badge'] }}
                                </span>

                                <button type="button" data-wishlist aria-pressed="false" aria-label="Tambahkan {{ $product['name'] }} ke wishlist"
                                        class="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-neutral-900 shadow-sm transition-transform hover:bg-white active:scale-90 aria-pressed:text-rose-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 fill-transparent transition-colors duration-300 [[aria-pressed=true]_&]:fill-current" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                                </button>
                            </div>

                            <div class="mt-4">
                                <p class="text-[11px] font-medium tracking-[0.08em] text-neutral-400 uppercase">{{ $product['category'] }}</p>
                                <h3 class="mt-1 text-base font-medium text-neutral-900">
                                    <button type="button" data-quickview class="text-left underline-offset-4 hover:underline">{{ $product['name'] }}</button>
                                </h3>
                                <p class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-500 md:text-[13px]">{{ $product['description'] }}</p>
                                <p class="mt-3 flex items-baseline gap-2.5">
                                    <span class="text-sm font-semibold text-neutral-900 md:text-[15px]">{{ $product['price'] }}</span>
                                    <span class="text-xs text-neutral-400 line-through"><span class="sr-only">Harga normal </span>{{ $product['compare'] }}</span>
                                </p>
                            </div>
                        </article>
                    </li>
                @endforeach
            </ul>
        </div>
    </section>

    <x-product-quick-view />

    {{-- Toast stack --}}
    <div data-toast-region aria-live="polite" class="pointer-events-none fixed inset-x-0 top-24 z-[60] md:top-28 flex flex-col items-center gap-2 px-4"></div>
@endsection
