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
                 aria-labelledby="hero-title" data-spy="beranda">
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
                        <span data-count-up data-count-to="50" data-count-suffix="K+" class="text-4xl font-light tracking-tight lg:text-5xl">50K+</span>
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

    <section id="produk-terbaru" data-spy="koleksi" class="scroll-mt-6 bg-white py-16 md:py-24" aria-labelledby="produk-terbaru-title">
        <div class="mx-auto max-w-[1440px] px-5 md:px-10">
            <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div data-reveal>
                    <h2 id="produk-terbaru-title" class="text-4xl font-normal tracking-tight text-neutral-900 md:text-5xl">Produk Terbaru</h2>
                    <p class="mt-3 max-w-md text-sm leading-relaxed text-neutral-500 md:text-base">
                        Rilisan terbaru Safir — dirancang untuk perjalanan jauh tanpa mengorbankan gaya.
                    </p>
                </div>
                <div data-reveal style="--reveal-delay: 100ms">
                    <button type="button" data-activate-filter="semua"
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

    {{-- ============ Lengkapi Gaya Perjalananmu (Kategori) ============ --}}
    @php
        $categories = [
            ['name' => 'Baju', 'count' => 42, 'image' => 'categories/baju.jpg'],
            ['name' => 'Outer', 'count' => 18, 'image' => 'categories/outer.jpg'],
            ['name' => 'Jaket Travel', 'count' => 24, 'image' => 'products/voyager-parka-navy.jpg'],
            ['name' => 'Celana', 'count' => 31, 'image' => 'categories/celana.jpg'],
            ['name' => 'Aksesoris', 'count' => 56, 'image' => 'products/weekender-duffel-40l.jpg'],
        ];
        $swatches = ['#c7baa8', '#8fa3b5', '#a68c7c', '#58697c'];
    @endphp

    <section id="kategori-koleksi" data-spy="koleksi" class="scroll-mt-6 bg-white px-3 pb-12 md:px-5 md:pb-20" aria-labelledby="kategori-koleksi-title">
        <div class="rounded-[28px] bg-[#f4f3ef] px-5 py-16 md:px-10 md:py-24 lg:px-14">
            <div class="text-center">
                <div data-reveal class="mb-6 flex items-center justify-center -space-x-1.5" aria-hidden="true">
                    @foreach ($swatches as $color)
                        <span class="h-7 w-7 rounded-full border-2 border-[#f4f3ef]" style="background-color: {{ $color }}"></span>
                    @endforeach
                </div>
                <h2 id="kategori-koleksi-title" data-reveal style="--reveal-delay: 60ms" class="text-center text-3xl font-normal tracking-tight text-neutral-900 md:text-5xl">
                    Lengkapi Gaya Perjalananmu
                </h2>
                <p data-reveal style="--reveal-delay: 120ms" class="mx-auto mt-4 max-w-xl text-center text-sm leading-relaxed text-neutral-500 md:text-base">
                    Dari baju harian sampai jaket untuk cuaca ekstrem — semua dirancang minimalis agar mudah dipadukan di mana pun kamu berada.
                </p>
                <div data-reveal style="--reveal-delay: 180ms">
                    <button type="button" data-activate-filter="semua"
                            class="group mt-7 inline-flex items-center gap-4 rounded-full bg-neutral-900 py-2 pr-2 pl-6 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-black/15 active:scale-[0.98]">
                        Lihat Koleksi
                        <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:rotate-45">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                        </span>
                    </button>
                </div>
            </div>

            {{-- Below lg: horizontal snap scroller. lg+: 5-column grid. --}}
            <ul data-category-track
                class="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-1 md:-mx-10 md:mt-14 md:scroll-px-10 md:gap-5 md:px-10 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 lg:pb-0">
                @foreach ($categories as $i => $category)
                    <li data-reveal style="--reveal-delay: {{ 220 + $i * 90 }}ms" class="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-[30%] lg:w-auto">
                        <button type="button"
                                data-activate-filter="{{ \Illuminate\Support\Str::slug($category['name']) }}"
                                aria-label="{{ $category['name'] }}, {{ $category['count'] }} produk"
                                class="group relative block aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#dcd8cf] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900">
                            <img src="{{ asset('images/'.$category['image']) }}" alt="" loading="lazy"
                                 class="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105">
                            <span class="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" aria-hidden="true"></span>
                            <span class="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                                <span>
                                    <span class="block text-lg leading-tight font-medium text-white">{{ $category['name'] }}</span>
                                    <span class="mt-0.5 block text-xs text-white/80">{{ $category['count'] }} Produk</span>
                                </span>
                                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:scale-110" aria-hidden="true">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                                </span>
                            </span>
                        </button>
                    </li>
                @endforeach
            </ul>

            <div data-category-dots class="mt-8 flex items-center justify-center gap-2" role="tablist" aria-label="Navigasi kategori">
                @foreach (range(0, 3) as $d)
                    <button type="button" data-dot="{{ $d }}" role="tab" aria-label="Halaman {{ $d + 1 }}"
                            aria-selected="{{ $d === 1 ? 'true' : 'false' }}"
                            class="relative h-1.5 rounded-full transition-all duration-300 ease-out before:absolute before:-inset-2 before:content-[''] {{ $d === 1 ? 'w-6 bg-neutral-900' : 'w-1.5 bg-neutral-300 hover:bg-neutral-400' }}"></button>
                @endforeach
            </div>
        </div>
    </section>

    {{-- ============ Kenapa Memilih Safir ============ --}}
    <section id="tentang-kami" data-spy="tentang-kami" class="scroll-mt-6 bg-white py-16 md:py-24" aria-labelledby="tentang-kami-title">
        <div class="mx-auto max-w-[1440px] px-5 md:px-10">
            <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div data-reveal>
                    <h2 id="tentang-kami-title" class="text-4xl font-normal tracking-tight text-neutral-900 md:text-5xl">Kenapa Memilih Safir</h2>
                    <p class="mt-3 max-w-md text-sm leading-relaxed text-neutral-500 md:text-base">
                        Material teknis, siluet minimalis, dan detail fungsional — dibuat untuk perjalanan yang panjang.
                    </p>
                </div>
                <div data-reveal style="--reveal-delay: 100ms">
                    <button type="button" data-toast="Halaman cerita brand SAFIR segera hadir"
                            class="group inline-flex items-center gap-4 rounded-full bg-neutral-900 py-2 pr-2 pl-6 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-black/15 active:scale-[0.98]">
                        Tentang Kami
                        <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:rotate-45">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                        </span>
                    </button>
                </div>
            </div>

            <div class="mt-10 grid grid-cols-1 gap-6 md:mt-12 lg:grid-cols-3">
                {{-- Card 1 — editorial photo --}}
                <div data-reveal style="--reveal-delay: 150ms">
                    <button type="button" data-toast="Signature Voyager Jacket — tersedia di koleksi Produk Terbaru"
                            class="group relative block h-full min-h-[400px] w-full cursor-pointer overflow-hidden rounded-[24px] bg-[#dcd8cf] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 lg:min-h-[450px]">
                        <img src="{{ asset('images/features/signature-voyager-jacket.jpg') }}"
                             alt="Pendaki mengenakan Signature Voyager Jacket di puncak gunung berkabut" loading="lazy"
                             class="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105">
                        <span class="absolute bottom-5 left-5 rounded-full bg-white/90 px-4 py-2 text-xs font-medium text-neutral-900 shadow-sm backdrop-blur-md md:text-sm">
                            Signature Voyager Jacket
                        </span>
                    </button>
                </div>

                {{-- Card 2 — material & design --}}
                <div data-reveal style="--reveal-delay: 260ms">
                    <article class="flex h-full min-h-[400px] flex-col justify-between rounded-[24px] bg-[#f4f3ef] p-7 md:p-9 lg:min-h-[450px]">
                        <div>
                            <div class="flex items-center gap-1.5 text-[#1e3454]" role="img" aria-label="Rating 5 dari 5">
                                @for ($s = 0; $s < 5; $s++)
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.48 3.5a.56.56 0 0 1 1.04 0l2.13 5.11a.56.56 0 0 0 .47.34l5.52.44c.5.04.7.66.32.99l-4.2 3.6a.56.56 0 0 0-.18.56l1.28 5.38a.56.56 0 0 1-.84.61l-4.72-2.88a.56.56 0 0 0-.59 0l-4.72 2.88a.56.56 0 0 1-.84-.61l1.28-5.38a.56.56 0 0 0-.18-.56l-4.2-3.6a.56.56 0 0 1 .32-.99l5.52-.44a.56.56 0 0 0 .47-.34l2.13-5.11Z"/></svg>
                                @endfor
                            </div>
                            <p class="mt-5 text-base leading-relaxed font-normal text-neutral-800 md:text-[17px]">
                                Bahan teknis tahan air, anti-kusut, dan cepat kering — tetap nyaman dipakai 12 jam di perjalanan.
                            </p>
                        </div>
                        <div class="mt-10 border-l-2 border-neutral-800 pl-4">
                            <h3 class="text-base font-medium text-neutral-900">Desain Minimalis</h3>
                            <p class="mt-1.5 text-xs leading-relaxed text-neutral-500 md:text-sm">
                                Siluet bersih yang mudah dipadukan, terinspirasi dari gaya urban Asia.
                            </p>
                        </div>
                    </article>
                </div>

                {{-- Card 3 — customer satisfaction --}}
                <div data-reveal style="--reveal-delay: 370ms">
                    <button type="button" data-toast="Rating 4.9/5.0 dari 12.400+ ulasan pelanggan terverifikasi"
                            class="group flex h-full min-h-[400px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[24px] bg-[#1e3454] p-7 text-left text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 md:p-9 lg:min-h-[450px]">
                        <span class="block">
                            <span class="block text-2xl font-normal tracking-tight text-white md:text-[26px]">Kepuasan Pelanggan</span>
                            <span class="mt-2.5 block max-w-xs text-xs leading-relaxed text-white/75 md:text-sm">
                                Dipercaya lebih dari 50.000 pelanggan di 34 provinsi setiap harinya.
                            </span>
                        </span>
                        <span class="mt-8 flex w-full items-end justify-between gap-4">
                            <span class="block h-36 w-32 shrink-0 overflow-hidden rounded-2xl bg-[#dcd8cf] md:h-40 md:w-36">
                                <img src="{{ asset('images/products/linen-overshirt-sand.jpg') }}" alt="Pelanggan SAFIR mengenakan Linen Overshirt" loading="lazy"
                                     class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105">
                            </span>
                            <span class="block text-right">
                                <span data-count-up data-count-to="4.9" data-count-decimals="1" class="block text-5xl leading-none font-light tracking-tight text-white md:text-6xl">4.9</span>
                                <span class="mt-2 block text-xs text-white/70">dari 12.400 ulasan</span>
                            </span>
                        </span>
                    </button>
                </div>
            </div>
        </div>
    </section>

    {{-- ============ Koleksi Pilihan ============ --}}
    @php
        $curatedFilters = [
            'semua' => 'Semua',
            'baju' => 'Baju',
            'outer' => 'Outer',
            'jaket-travel' => 'Jaket Travel',
            'celana' => 'Celana',
            'aksesoris' => 'Aksesoris',
        ];
        $curatedBadgeClass = [
            'Baru' => 'bg-white text-neutral-900',
            'Terlaris' => 'bg-[#1e3454] text-white',
            'Diskon 20%' => 'bg-neutral-900 text-white',
            'Diskon 15%' => 'bg-neutral-900 text-white',
        ];
        $apparelSizes = ['S', 'M', 'L', 'XL'];
        $curated = [
            ['filter' => 'baju', 'badge' => 'Terlaris', 'category' => 'Baju', 'name' => 'Oxford Shirt — White',
             'description' => 'Kemeja oxford katun potongan relaxed, rapi untuk meeting maupun city tour.',
             'price' => 'Rp 429.000', 'compare' => 'Rp 499.000', 'image' => 'categories/baju.jpg', 'sizes' => $apparelSizes],
            ['filter' => 'baju', 'badge' => 'Baru', 'category' => 'Baju', 'name' => 'Merino Travel Tee',
             'description' => 'Kaos merino anti bau, tetap segar dipakai berhari-hari.',
             'price' => 'Rp 359.000', 'compare' => 'Rp 429.000', 'image' => 'products/merino-travel-tee.jpg', 'sizes' => $apparelSizes],
            ['filter' => 'outer', 'badge' => 'Diskon 20%', 'category' => 'Outer', 'name' => 'Utility Field Jacket',
             'description' => 'Jaket field kanvas dengan 4 saku depan dan kerah berdiri.',
             'price' => 'Rp 899.000', 'compare' => 'Rp 1.090.000', 'image' => 'categories/outer.jpg', 'sizes' => $apparelSizes],
            ['filter' => 'jaket-travel', 'badge' => 'Baru', 'category' => 'Jaket Travel', 'name' => 'Packable Down Jacket',
             'description' => 'Jaket bulu angsa ringan yang bisa dilipat ke dalam sakunya sendiri.',
             'price' => 'Rp 1.490.000', 'compare' => 'Rp 1.790.000', 'image' => 'products/packable-down-jacket.jpg', 'sizes' => $apparelSizes],
            ['filter' => 'celana', 'badge' => 'Baru', 'category' => 'Celana', 'name' => 'Tapered Chino — Stone',
             'description' => 'Chino stretch potongan tapered, nyaman duduk lama di pesawat.',
             'price' => 'Rp 459.000', 'compare' => 'Rp 529.000', 'image' => 'categories/celana.jpg', 'sizes' => $apparelSizes],
            ['filter' => 'celana', 'badge' => 'Terlaris', 'category' => 'Celana', 'name' => 'Convertible Hiking Pants',
             'description' => 'Celana hiking 2-in-1 yang bisa dilepas menjadi celana pendek.',
             'price' => 'Rp 559.000', 'compare' => 'Rp 659.000', 'image' => 'products/convertible-hiking-pants.jpg', 'sizes' => $apparelSizes],
            ['filter' => 'aksesoris', 'badge' => 'Baru', 'category' => 'Aksesoris', 'name' => 'Bucket Hat — Sand',
             'description' => 'Topi bucket dengan perlindungan UV 50+ dan tali dagu.',
             'price' => 'Rp 189.000', 'compare' => 'Rp 229.000', 'image' => 'products/bucket-hat-sand.jpg', 'sizes' => ['One Size']],
            ['filter' => 'aksesoris', 'badge' => 'Diskon 15%', 'category' => 'Aksesoris', 'name' => 'Anti-Theft Sling Bag',
             'description' => 'Tas selempang dengan ritsleting tersembunyi dan bahan anti sobek.',
             'price' => 'Rp 399.000', 'compare' => 'Rp 479.000', 'image' => 'products/anti-theft-sling-bag.jpg', 'sizes' => ['One Size']],
        ];
        $tabActive = 'bg-neutral-900 text-white border-neutral-900';
        $tabIdle = 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400 hover:text-neutral-900';
    @endphp

    <section id="koleksi-pilihan" class="scroll-mt-6 bg-white py-16 md:py-24" aria-labelledby="koleksi-pilihan-title">
        <div class="mx-auto max-w-[1440px] px-5 md:px-10">
            <div class="text-center">
                <h2 id="koleksi-pilihan-title" data-reveal class="text-center text-4xl font-normal tracking-tight text-neutral-900 md:text-5xl">Koleksi Pilihan</h2>
                <p data-reveal style="--reveal-delay: 80ms" class="mx-auto mt-3 max-w-xl text-center text-sm text-neutral-500 md:text-base">
                    Kurasi item favorit pelanggan — pilih kategori untuk menemukan perlengkapan yang pas.
                </p>
                <div data-reveal style="--reveal-delay: 160ms" data-filter-tabs data-active-class="{{ $tabActive }}" data-idle-class="{{ $tabIdle }}"
                     class="mt-8 flex flex-wrap items-center justify-center gap-2.5" role="group" aria-label="Filter kategori">
                    @foreach ($curatedFilters as $key => $label)
                        <button type="button" data-filter="{{ $key }}" aria-pressed="{{ $key === 'semua' ? 'true' : 'false' }}" aria-controls="koleksi-pilihan-grid"
                                class="{{ $key === 'semua' ? $tabActive : $tabIdle }} rounded-full border px-5 py-2 text-xs font-medium transition md:text-sm">
                            {{ $label }}
                        </button>
                    @endforeach
                </div>
            </div>

            <ul id="koleksi-pilihan-grid" data-filter-grid class="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                @foreach ($curated as $i => $item)
                    <li data-reveal data-filter-item="{{ $item['filter'] }}" style="--reveal-delay: {{ 120 + ($i % 4) * 100 }}ms">
                        <x-product-card :badge-class="$curatedBadgeClass[$item['badge']]"
                                        :product="array_merge($item, ['image' => asset('images/'.$item['image'])])" />
                    </li>
                @endforeach
            </ul>

            <p data-filter-empty hidden class="mt-12 text-center text-sm text-neutral-500">Belum ada produk di kategori ini.</p>

            <div data-reveal class="mt-12 flex justify-center md:mt-16">
                <button type="button" data-toast="Halaman katalog lengkap SAFIR segera hadir"
                        class="group inline-flex items-center gap-4 rounded-full bg-neutral-900 py-2 pr-2 pl-6 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-black/15 active:scale-[0.98]">
                    Lihat Semua Produk
                    <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:rotate-45">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                    </span>
                </button>
            </div>
        </div>
    </section>

    {{-- ============ Dirancang untuk Perjalanan (bento promo) ============ --}}
    @php
        // Photo cards open the existing Quick View — reuse the product data from "Koleksi Pilihan".
        $bentoProducts = collect($curated)->keyBy('name');
        $bentoQuickView = function (string $name) use ($bentoProducts, $curatedBadgeClass) {
            $p = $bentoProducts[$name];

            return [
                'name' => $p['name'],
                'category' => $p['category'],
                'description' => $p['description'],
                'price' => $p['price'],
                'compare' => $p['compare'],
                'image' => asset('images/'.$p['image']),
                'badge' => $p['badge'],
                'badge-class' => $curatedBadgeClass[$p['badge']],
                'sizes' => implode(',', $p['sizes']),
            ];
        };
        $ctaPill = 'group/cta inline-flex items-center gap-4 whitespace-nowrap rounded-full bg-neutral-900 py-2 pr-2 pl-5 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-black/15 active:scale-[0.98]';
        $ctaArrow = '<span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover/cta:rotate-45"><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg></span>';
        $photoCard = 'group relative block h-[360px] w-full cursor-pointer overflow-hidden rounded-[24px] bg-[#dcd8cf] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:h-[420px] lg:h-full';
        $zoomImg = 'h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105';
    @endphp

    <section id="dirancang-untuk-perjalanan" class="scroll-mt-6 bg-white py-16 md:py-24" aria-labelledby="dirancang-title">
        <div class="mx-auto max-w-[1440px] px-5 md:px-10">
            <div data-reveal>
                <h2 id="dirancang-title" class="text-4xl font-normal tracking-tight text-neutral-900 md:text-5xl">Dirancang untuk Perjalanan</h2>
                <p class="mt-3 max-w-md text-sm leading-relaxed text-neutral-500 md:text-base">
                    Perlengkapan yang siap menemanimu dari terminal keberangkatan hingga jalur pendakian.
                </p>
            </div>

            <div class="mt-10 space-y-5 md:mt-12 md:space-y-6">
                {{-- Row 1 --}}
                <div class="grid grid-cols-1 gap-5 md:gap-6 lg:h-[420px] lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)]">
                    {{-- Row 1 left — Convertible Hiking Pants (quick view) --}}
                    <div data-reveal style="--reveal-delay: 100ms" class="lg:col-span-4">
                        @php $qv = $bentoQuickView('Convertible Hiking Pants'); @endphp
                        <article data-product class="h-full"
                                 @foreach ($qv as $attr => $value) data-{{ $attr }}="{{ $value }}" @endforeach>
                            <button type="button" data-quickview class="{{ $photoCard }}" aria-label="Lihat cepat {{ $qv['name'] }}">
                                <img src="{{ $qv['image'] }}" alt="{{ $qv['name'] }}" loading="lazy" class="{{ $zoomImg }} object-top">
                            </button>
                        </article>
                    </div>

                    {{-- Row 1 right — promo split --}}
                    <div data-reveal style="--reveal-delay: 200ms" class="lg:col-span-8">
                        <div class="group relative grid h-full min-h-[360px] grid-cols-1 items-stretch overflow-hidden rounded-[24px] bg-[#dce4ec] md:grid-cols-12">
                            <div class="relative h-64 overflow-hidden bg-[#c9c3b8] sm:h-80 md:col-span-7 md:h-auto">
                                <img src="{{ asset('images/products/packable-down-jacket.jpg') }}" alt="Packable Down Jacket hitam" loading="lazy" class="{{ $zoomImg }} absolute inset-0 object-center">
                            </div>
                            <div class="relative flex h-full items-center justify-center bg-[#dce4ec] p-6 md:col-span-5">
                                <div class="relative z-10 w-full max-w-xs rounded-2xl bg-white/95 p-6 shadow-sm backdrop-blur-sm md:-ml-16 md:p-8 md:w-[calc(100%+4rem)]">
                                    <p class="text-[10px] font-semibold tracking-[0.12em] text-neutral-500 uppercase md:text-[11px]">Promo Akhir Tahun</p>
                                    <h3 class="mt-2 text-3xl font-normal tracking-tight text-neutral-900 md:text-4xl">Diskon 30%</h3>
                                    <p class="mt-2.5 text-xs leading-relaxed text-neutral-500 md:text-sm">Untuk seluruh koleksi Jaket Travel. Berlaku hingga 31 Desember.</p>
                                    <button type="button" class="{{ $ctaPill }} mt-5"
                                            data-scroll-to="#koleksi-pilihan" data-activate-filter="jaket-travel"
                                            data-toast="Promo Akhir Tahun: Diskon 30% untuk koleksi Jaket Travel">
                                        Lihat Promo {!! $ctaArrow !!}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {{-- Row 2 --}}
                <div class="grid grid-cols-1 gap-5 md:gap-6 lg:h-[420px] lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)]">
                    {{-- Row 2 left — editorial split --}}
                    <div data-reveal style="--reveal-delay: 100ms" class="lg:col-span-8">
                        <div class="group relative grid h-full min-h-[360px] grid-cols-1 items-stretch overflow-hidden rounded-[24px] bg-[#eeedea] md:grid-cols-12">
                            <div class="relative order-2 flex h-full items-center justify-center bg-[#eeedea] p-6 md:order-1 md:col-span-5">
                                <div class="relative z-10 w-full max-w-xs rounded-2xl bg-white/95 p-6 shadow-sm backdrop-blur-sm md:-mr-16 md:p-8 md:w-[calc(100%+4rem)]">
                                    <h3 class="text-2xl leading-tight font-normal tracking-tight text-neutral-900 md:text-3xl">Siap Berangkat<br>Kapan Saja.</h3>
                                    <p class="mt-2.5 text-xs leading-relaxed text-neutral-500 md:text-sm">Packing list lengkap dalam satu tempat — ringan, ringkas, dan tahan cuaca.</p>
                                    <button type="button" class="{{ $ctaPill }} mt-5"
                                            data-scroll-to="#koleksi-pilihan" data-toast="Menampilkan koleksi perjalanan SAFIR">
                                        Belanja Sekarang {!! $ctaArrow !!}
                                    </button>
                                </div>
                            </div>
                            <div class="relative order-1 h-64 overflow-hidden sm:h-80 md:order-2 md:col-span-7 md:h-auto">
                                <img src="{{ asset('images/features/packing-flatlay.jpg') }}" alt="Flat-lay packing list: jaket navy, kaos, chino, sneakers, pouch, paspor, dan kacamata" loading="lazy" class="{{ $zoomImg }} absolute inset-0 object-center">
                            </div>
                        </div>
                    </div>

                    {{-- Row 2 right — Bucket Hat (quick view) --}}
                    <div data-reveal style="--reveal-delay: 200ms" class="lg:col-span-4">
                        @php $qv = $bentoQuickView('Bucket Hat — Sand'); @endphp
                        <article data-product class="h-full"
                                 @foreach ($qv as $attr => $value) data-{{ $attr }}="{{ $value }}" @endforeach>
                            <button type="button" data-quickview class="{{ $photoCard }}" aria-label="Lihat cepat {{ $qv['name'] }}">
                                <img src="{{ $qv['image'] }}" alt="{{ $qv['name'] }}" loading="lazy" class="{{ $zoomImg }} object-center">
                            </button>
                        </article>
                    </div>
                </div>
            </div>
        </div>
    </section>

    {{-- ============ Kata Mereka (testimonial slider) ============ --}}
    @php
        $testimonials = [
            [
                'name' => 'Raka Pratama',
                'role' => 'Travel Photographer, Bandung',
                'quote' => '“Jaket Voyager menemani saya tiga minggu keliling Jepang — hujan, angin, sampai salju tipis. Tetap ringan, tetap rapi. Akhirnya ketemu brand lokal yang benar-benar paham kebutuhan traveler.”',
                'image' => asset('images/testimonials/raka-pratama.jpg'),
                'imageClass' => 'object-center',
            ],
            [
                'name' => 'Nadia Kusuma',
                'role' => 'Digital Nomad, Jakarta',
                'quote' => '“Linen Overshirt dan Tapered Chino jadi andalan setiap flight panjang. Tidak gampang kusut walau dilipat di kabin, dan langsung rapi saat keluar bandara.”',
                'image' => asset('images/products/linen-overshirt-sand.jpg'),
                // Portrait crop: keep head + breathing room, zoom into upper body like slide 1.
                'imageClass' => 'object-[50%_8%] scale-[1.15] origin-top',
            ],
            [
                'name' => 'Dimas Pratama',
                'role' => 'Outdoor Enthusiast, Yogyakarta',
                'quote' => '“Weekender Duffel 40L muat untuk trip 4 hari termasuk sepatu cadangan. Bahan kanvasnya kokoh dan tampilannya tetap elegan untuk perjalanan bisnis.”',
                'image' => asset('images/features/signature-voyager-jacket.jpg'),
                'imageClass' => 'object-[50%_35%]',
            ],
        ];
        $first = $testimonials[0];
    @endphp

    <section id="kata-mereka" class="scroll-mt-6 bg-white py-16 md:py-24" aria-labelledby="kata-mereka-title" aria-roledescription="carousel">
        <div class="mx-auto max-w-[1440px] px-5 md:px-10">
            <h2 id="kata-mereka-title" data-reveal class="text-4xl font-normal tracking-tight text-neutral-900 md:text-5xl">Kata Mereka</h2>

            <div data-testimonials class="mt-10 grid grid-cols-1 items-stretch gap-8 md:mt-12 lg:grid-cols-12 lg:gap-14">
                <script type="application/json" data-testimonial-data>@json($testimonials)</script>

                <div data-reveal style="--reveal-delay: 100ms" class="lg:col-span-4">
                    <div class="aspect-square overflow-hidden rounded-[24px] bg-neutral-200">
                        <img data-testimonial-image data-testimonial-fade src="{{ $first['image'] }}" alt="Foto {{ $first['name'] }}" loading="lazy"
                             data-base-class="h-full w-full object-cover grayscale transition-opacity duration-300"
                             class="h-full w-full object-cover grayscale transition-opacity duration-300 {{ $first['imageClass'] }}">
                    </div>
                </div>

                <div data-reveal style="--reveal-delay: 200ms" class="flex flex-col justify-between lg:col-span-8">
                    <blockquote data-testimonial-fade aria-live="polite" class="transition-opacity duration-300">
                        <p data-testimonial-quote class="font-serif text-2xl leading-[1.35] font-normal text-neutral-900 italic md:text-3xl lg:text-[34px]">{{ $first['quote'] }}</p>
                    </blockquote>

                    <div class="mt-10 flex items-center justify-between gap-4 border-t border-neutral-200 pt-6">
                        <div data-testimonial-fade class="transition-opacity duration-300">
                            <p data-testimonial-name class="text-sm font-semibold text-neutral-900 md:text-base">{{ $first['name'] }}</p>
                            <p data-testimonial-role class="mt-0.5 text-xs text-neutral-500 md:text-sm">{{ $first['role'] }}</p>
                        </div>
                        <div class="flex shrink-0 items-center gap-2.5">
                            <button type="button" data-testimonial-prev aria-label="Testimoni sebelumnya"
                                    class="flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900 active:scale-95">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
                            </button>
                            <button type="button" data-testimonial-next aria-label="Testimoni berikutnya"
                                    class="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-900 text-white transition hover:bg-neutral-800 active:scale-95">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    {{-- ============ Gabung Komunitas Safir (newsletter) ============ --}}
    <section id="komunitas-safir" class="scroll-mt-6 bg-white pb-16 md:pb-24" aria-labelledby="komunitas-title">
        <div class="mx-auto max-w-[1440px] px-5 md:px-10">
            <div data-reveal class="grid min-h-[360px] grid-cols-1 items-stretch overflow-hidden rounded-[28px] bg-[#f4f3ef] lg:min-h-[420px] lg:grid-cols-12">
                <div class="flex flex-col justify-center p-8 md:p-12 lg:col-span-6 lg:p-16">
                    <h2 id="komunitas-title" class="text-3xl leading-tight font-normal tracking-tight text-neutral-900 md:text-4xl lg:text-[42px]">Gabung Komunitas Safir</h2>
                    <p class="mt-3.5 max-w-md text-sm leading-relaxed text-neutral-500 md:text-base">
                        Dapatkan info rilisan terbaru, tips packing, dan voucher 10% untuk pembelian pertamamu.
                    </p>
                    <form data-newsletter novalidate class="mt-8 w-full max-w-md">
                        <label for="newsletter-email" class="sr-only">Alamat email</label>
                        <div class="flex items-center justify-between gap-2 rounded-full border border-neutral-200/70 bg-white p-1.5 pl-6 shadow-sm transition focus-within:border-neutral-400">
                            <input id="newsletter-email" name="email" type="email" autocomplete="email" placeholder="Alamat email kamu"
                                   class="w-full min-w-0 bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none">
                            <button type="submit"
                                    class="group/cta inline-flex shrink-0 items-center gap-3 rounded-full bg-neutral-900 py-1.5 pr-1.5 pl-5 text-sm font-medium text-white transition-all hover:scale-[1.02] active:scale-[0.98]">
                                Daftar
                                <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover/cta:rotate-45">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                                </span>
                            </button>
                        </div>
                    </form>
                </div>
                <div class="relative min-h-[260px] overflow-hidden lg:col-span-6 lg:min-h-full">
                    <img src="{{ asset('images/features/komunitas-airport.jpg') }}" alt="Traveler membawa koper di terminal bandara" loading="lazy"
                         class="absolute inset-0 h-full w-full object-cover object-center">
                </div>
            </div>
        </div>
    </section>

    <x-product-quick-view />

    {{-- Back to top --}}
    <button type="button" data-back-to-top aria-label="Kembali ke atas" tabindex="-1"
            class="pointer-events-none fixed right-6 bottom-6 z-40 flex h-11 w-11 translate-y-3 items-center justify-center rounded-full bg-neutral-900 text-white opacity-0 shadow-lg shadow-black/20 transition duration-300 ease-out hover:bg-neutral-800 active:scale-95 data-[visible=true]:pointer-events-auto data-[visible=true]:translate-y-0 data-[visible=true]:opacity-100">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>
    </button>

    {{-- Toast stack --}}
    <div data-toast-region aria-live="polite" class="pointer-events-none fixed inset-x-0 top-24 z-[60] md:top-28 flex flex-col items-center gap-2 px-4"></div>
@endsection
