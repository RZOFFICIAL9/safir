@php
    // ----- Resolve the product (config/safir.php) -----
    $catalog = collect(config('safir.products'))->map(fn ($p) => $p + ['slug' => \Illuminate\Support\Str::slug($p['name'])]);
    $base = $catalog->firstWhere('slug', $slug);
    abort_unless($base, 404);

    $money = fn (string $s) => (int) preg_replace('/\D/', '', $s);
    $rp = fn (int $n) => 'Rp '.number_format($n, 0, ',', '.');
    $img = fn (string $path) => asset('images/'.$path);

    $defaults = config('safir.detail_defaults')[$base['category']] ?? config('safir.detail_defaults')['Aksesoris'];
    $override = config('safir.details')[$slug] ?? [];
    $p = array_merge($defaults, $override);
    $p['specs'] = array_merge($defaults['specs'], $override['specs_override'] ?? []);

    $price = $money($base['price']);
    $compare = $override['compare'] ?? $money($base['compare']);
    $save = max(0, $compare - $price);
    $isApparel = count($base['sizes']) > 1;
    $sizes = $isApparel ? $p['sizes'] : ['One Size'];
    $defaultSize = $isApparel ? 'M' : 'One Size';
    $hex = config('safir.color_hex');
    $colors = collect($p['colors'] ?? ['Navy'])->map(fn ($c) => ['name' => $c, 'hex' => $hex[$c] ?? '#a3a3a3'])->all();

    // Deterministic rating stats for products without hand-written data.
    $seed = crc32($slug);
    $reviewsCount = $p['reviews'] ?? 40 + $seed % 160;
    $distribution = $p['distribution'] ?? (function () use ($reviewsCount, $seed) {
        $four = (int) round($reviewsCount * (0.08 + ($seed % 7) / 100));
        $three = (int) round($reviewsCount * 0.03);
        $two = $seed % 3 === 0 ? 1 : 0;
        return [5 => $reviewsCount - $four - $three - $two, 4 => $four, 3 => $three, 2 => $two, 1 => 0];
    })();
    $sold = $p['sold'] ?? (100 + $seed % 400).'+';

    $gallery = collect($p['gallery'] ?? [
        $base['image'],
        'features/packing-flatlay.jpg', 'features/komunitas-airport.jpg', 'hero-safir.jpg',
        'features/signature-voyager-jacket.jpg', 'categories/outer.jpg', 'testimonials/raka-pratama.jpg',
    ])->map($img)->values()->all();

    $description = $p['description'] ?? $base['description'].' Dirancang di Jakarta dengan material teknis yang ringan, nyaman dipakai seharian, dan mudah dirawat di perjalanan.';
    $reviewsSeed = $p['reviews_list'] ?? [
        ['rating' => 5, 'date' => '1 minggu lalu', 'title' => 'Kualitasnya di atas ekspektasi', 'body' => 'Bahannya enak dipakai seharian dan jahitannya rapi. Pengiriman juga cepat.', 'name' => 'Anindya Kirana', 'variant' => $isApparel ? 'Ukuran M · '.$colors[0]['name'] : $colors[0]['name']],
        ['rating' => 5, 'date' => '3 minggu lalu', 'title' => 'Pas buat traveling', 'body' => 'Ringan dan gampang dipacking. Sudah dibawa ke Bali dan Labuan Bajo, masih seperti baru.', 'name' => 'Bima Saputra', 'variant' => $isApparel ? 'Ukuran L · '.$colors[0]['name'] : $colors[0]['name']],
        ['rating' => 4, 'date' => '1 bulan lalu', 'title' => 'Worth it', 'body' => 'Sesuai foto dan deskripsi. Ukuran sesuai panduan, tinggal pilih warna favorit.', 'name' => 'Sekar Ayu', 'variant' => $isApparel ? 'Ukuran S · '.($colors[1]['name'] ?? $colors[0]['name']) : $colors[0]['name']],
    ];

    $relatedSlugs = $p['related'] ?? $catalog->where('category', '!=', $base['category'])->where('slug', '!=', $slug)
        ->sortBy(fn ($r) => crc32($slug.$r['slug']))->pluck('slug')->take(4)->all();
    $related = collect($relatedSlugs)->map(fn ($s) => $catalog->firstWhere('slug', $s))->filter()->values();
    $badgeClasses = config('safir.badge_classes');

    $filterKey = \Illuminate\Support\Str::slug($base['category']);
    $data = [
        'slug' => $slug, 'name' => $base['name'], 'category' => $base['category'], 'price' => $price, 'compare' => $compare,
        'image' => $img($base['image']), 'sizes' => $sizes, 'defaultSize' => $defaultSize, 'colors' => $colors,
        'gallery' => $gallery, 'reviews' => $reviewsSeed, 'reviewsCount' => $reviewsCount, 'distribution' => $distribution,
    ];

    $icon = fn (string $paths, string $class = 'h-4 w-4') => '<svg xmlns="http://www.w3.org/2000/svg" class="'.$class.'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'.$paths.'</svg>';
    $paths = [
        'heart' => '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
        'expand' => '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
        'truck' => '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
        'return' => '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>',
        'shield' => '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
        'plus' => '<path d="M12 5v14M5 12h14"/>',
        'minus' => '<path d="M5 12h14"/>',
        'ruler' => '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
        'arrow' => '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
        'check' => '<path d="M20 6 9 17l-5-5"/>',
        'drop' => '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
        'feather' => '<path d="M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z"/><path d="M16 8 2 22"/><path d="M17.5 15H9"/>',
        'grid' => '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
        'box' => '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>',
        'wind' => '<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
    ];
    $star = '<svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.48 3.5a.56.56 0 0 1 1.04 0l2.13 5.11a.56.56 0 0 0 .48.35l5.52.44c.5.04.7.66.32.99l-4.2 3.6a.56.56 0 0 0-.18.56l1.28 5.39a.56.56 0 0 1-.84.61l-4.73-2.89a.56.56 0 0 0-.58 0l-4.73 2.89a.56.56 0 0 1-.84-.61l1.28-5.39a.56.56 0 0 0-.18-.56l-4.2-3.6a.56.56 0 0 1 .32-.99l5.52-.44a.56.56 0 0 0 .48-.35z"/></svg>';
    $stars = fn (int $n = 5, string $cls = 'text-neutral-900') => '<span class="flex items-center gap-0.5 '.$cls.'" aria-hidden="true">'.str_repeat($star, $n).'</span>';
    $average = array_sum(array_map(fn ($k, $v) => $k * $v, array_keys($distribution), $distribution)) / max(1, array_sum($distribution));

    $accordions = [
        ['title' => 'Deskripsi', 'open' => true, 'body' => '<p>'.e($description).'</p>'],
        ['title' => 'Material & Perawatan', 'open' => false, 'body' => '<ul class="list-disc space-y-1.5 pl-4">'.collect($p['material'])->map(fn ($m) => '<li>'.e($m).'</li>')->implode('').'</ul>'],
        ['title' => 'Pengiriman & Retur', 'open' => false, 'body' => '<ul class="list-disc space-y-1.5 pl-4"><li>Gratis ongkir Safir Express untuk belanja min. Rp 500.000 (2–4 hari).</li><li>Area Bandung: Same Day, Instant Courier, atau ambil di Safir Store Dago.</li><li>Retur & tukar ukuran gratis dalam 14 hari setelah paket tiba.</li></ul>'],
    ];
    $tabCls = 'border-b-2 pb-3 transition';
@endphp

@extends('layouts.app')

@section('title', $base['name'].' — SAFIR')
@section('description', $base['description'])

@section('content')
    <div class="relative">
        <x-header variant="light" active="koleksi" />

        <main data-product-page class="mx-auto max-w-[1280px] px-5 pt-28 pb-20 md:px-10 md:pt-32">
            <script type="application/json" data-pd-data>@json($data)</script>

            {{-- ===== Breadcrumb ===== --}}
            <nav aria-label="Breadcrumb" class="text-xs text-neutral-400">
                <a href="{{ url('/') }}" class="transition hover:text-neutral-900">Beranda</a>
                <span class="mx-1.5" aria-hidden="true">/</span>
                <a href="{{ url('/') }}/#koleksi-pilihan" class="transition hover:text-neutral-900">Koleksi</a>
                <span class="mx-1.5" aria-hidden="true">/</span>
                <a href="{{ url('/') }}/?filter={{ $filterKey }}" data-pd-crumb-cat class="transition hover:text-neutral-900">{{ $base['category'] }}</a>
                <span class="mx-1.5" aria-hidden="true">/</span>
                <span data-pd-crumb-name class="text-neutral-600" aria-current="page">{{ $base['name'] }}</span>
            </nav>

            {{-- ===== Section 1 — Hero ===== --}}
            <section class="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12" aria-label="Detail produk">
                {{-- Gallery --}}
                <div class="flex flex-col-reverse gap-4 sm:flex-row lg:sticky lg:top-28 lg:col-span-7">
                    <div data-pd-thumbs class="flex shrink-0 gap-3 sm:w-20 sm:flex-col" role="tablist" aria-label="Foto produk">
                        @foreach (array_slice($gallery, 0, 4) as $i => $src)
                            <button type="button" data-pd-thumb="{{ $i }}" role="tab" aria-selected="{{ $i === 0 ? 'true' : 'false' }}" aria-label="Foto {{ $i + 1 }}"
                                    class="aspect-square w-[calc((100%-3rem)/5)] overflow-hidden rounded-2xl border-[1.5px] bg-[#e9e6e0] transition sm:w-full {{ $i === 0 ? 'border-neutral-900' : 'border-transparent opacity-75 hover:opacity-100' }}">
                                <img src="{{ $src }}" alt="" class="h-full w-full object-cover" loading="lazy">
                            </button>
                        @endforeach
                        @if (count($gallery) > 4)
                            <button type="button" data-pd-more class="flex aspect-square w-[calc((100%-3rem)/5)] items-center justify-center rounded-2xl bg-[#f4f3ef] text-xs font-medium text-neutral-600 transition hover:bg-[#ebe9e3] sm:w-full" aria-label="Lihat {{ count($gallery) - 4 }} foto lainnya">+{{ count($gallery) - 4 }}</button>
                        @endif
                    </div>

                    <div class="relative aspect-[4/4.6] flex-1 overflow-hidden rounded-[28px] bg-[#e9e6e0]">
                        <img data-pd-main src="{{ $gallery[0] }}" alt="{{ $base['name'] }}" class="h-full w-full object-cover transition-opacity duration-300">
                        <div class="absolute top-4 left-4 flex gap-2">
                            <span class="rounded-full bg-white px-3 py-1 text-[10px] font-semibold tracking-wider text-neutral-900 uppercase">{{ $base['badge'] === 'Terlaris' ? 'Terlaris' : 'Baru' }}</span>
                            <span class="rounded-full bg-[#1e3454] px-3 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">{{ $p['tag'] }}</span>
                        </div>
                        <button type="button" data-pd-wishlist aria-pressed="false" aria-label="Simpan ke wishlist"
                                class="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-900 shadow-sm transition hover:scale-105 active:scale-95 aria-pressed:text-rose-500">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px] fill-transparent transition-colors [[aria-pressed=true]_&]:fill-current" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{!! $paths['heart'] !!}</svg>
                        </button>
                        <div data-pd-dots class="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1.5 backdrop-blur" role="tablist" aria-label="Pilih foto">
                            @foreach ($gallery as $i => $src)
                                <button type="button" data-pd-dot="{{ $i }}" aria-label="Foto {{ $i + 1 }}" class="h-1.5 rounded-full transition-all duration-300 {{ $i === 0 ? 'w-5 bg-neutral-900' : 'w-1.5 bg-neutral-400 hover:bg-neutral-600' }}"></button>
                            @endforeach
                        </div>
                        <button type="button" data-pd-zoom class="absolute right-4 bottom-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-900 shadow-sm transition hover:scale-105 active:scale-95" aria-label="Perbesar foto">
                            {!! $icon($paths['expand']) !!}
                        </button>
                    </div>
                </div>

                {{-- Info + buy --}}
                <div class="lg:col-span-5">
                    <p data-pd-category class="text-[11px] font-medium tracking-widest text-neutral-400 uppercase">{{ $base['category'] }}</p>
                    <h1 data-pd-name class="mt-1.5 text-3xl font-normal tracking-tight text-neutral-900 md:text-4xl">{{ $base['name'] }}</h1>
                    <div class="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                        {!! $stars() !!}
                        <span data-pd-avg class="font-semibold text-neutral-900">{{ number_format($average, 1) }}</span>
                        <span aria-hidden="true">·</span>
                        <a href="#ulasan" data-pd-to-reviews class="underline-offset-4 hover:text-neutral-900 hover:underline"><span data-pd-review-count>{{ $reviewsCount }}</span> ulasan</a>
                        <span aria-hidden="true">·</span>
                        <span>{{ $sold }} terjual</span>
                    </div>

                    <div class="mt-4 flex flex-wrap items-center gap-2.5">
                        <span data-pd-price class="text-2xl font-semibold text-neutral-900">{{ $rp($price) }}</span>
                        <span data-pd-compare @unless ($save) hidden @endunless class="text-sm text-neutral-400 line-through">{{ $rp($compare) }}</span>
                        <span data-pd-save @unless ($save) hidden @endunless class="rounded-full bg-[#e4ecf4] px-2.5 py-1 text-[11px] font-semibold text-[#1e3454]">Hemat {{ $rp($save) }}</span>
                    </div>
                    <p data-pd-installment class="mt-1.5 text-[11px] text-neutral-400">atau cicilan 0% mulai {{ $rp((int) ceil($price / 12)) }}/bulan dengan Kartu Kredit tertentu</p>

                    {{-- Colour --}}
                    <div class="mt-6">
                        <p class="text-xs text-neutral-500">Warna: <span data-pd-color-name class="font-medium text-neutral-900">{{ $colors[0]['name'] }}</span></p>
                        <div data-pd-colors class="mt-2.5 flex items-center gap-3" role="radiogroup" aria-label="Pilih warna">
                            @foreach ($colors as $i => $c)
                                <button type="button" data-pd-color="{{ $c['name'] }}" role="radio" aria-checked="{{ $i === 0 ? 'true' : 'false' }}" aria-label="{{ $c['name'] }}"
                                        class="h-8 w-8 rounded-full ring-offset-2 transition {{ $i === 0 ? 'ring-[1.5px] ring-neutral-900' : 'ring-1 ring-neutral-200 hover:ring-neutral-400' }}"
                                        style="background-color: {{ $c['hex'] }}"></button>
                            @endforeach
                        </div>
                    </div>

                    {{-- Size --}}
                    <div class="mt-5">
                        <div class="flex items-center justify-between">
                            <p class="text-xs text-neutral-500">Ukuran: <span data-pd-size-name class="font-medium text-neutral-900">{{ $defaultSize }}</span></p>
                            <button type="button" data-pd-to-guide class="inline-flex items-center gap-1.5 text-xs font-medium text-[#1e3454] underline-offset-4 hover:underline">{!! $icon($paths['ruler'], 'h-3.5 w-3.5') !!}Panduan Ukuran</button>
                        </div>
                        <div data-pd-sizes class="mt-2.5 grid {{ $isApparel ? 'grid-cols-5' : 'grid-cols-2' }} gap-2" role="radiogroup" aria-label="Pilih ukuran">
                            @foreach ($sizes as $size)
                                <button type="button" data-pd-size="{{ $size }}" role="radio" aria-checked="{{ $size === $defaultSize ? 'true' : 'false' }}"
                                        class="h-11 rounded-xl border text-xs font-medium transition md:text-sm {{ $size === $defaultSize ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-900' }}">{{ $size }}</button>
                            @endforeach
                        </div>
                        <p data-pd-stock class="mt-2.5 flex items-center gap-1.5 text-[11px] text-neutral-500" aria-live="polite"></p>
                        <p data-pd-size-note class="mt-1 text-[11px] text-neutral-400">{{ $isApparel ? 'Model tinggi 180 cm, berat 72 kg menggunakan ukuran M' : 'Satu ukuran — dimensi lengkap ada di Panduan Ukuran' }}</p>
                    </div>

                    {{-- CTA --}}
                    <div class="mt-6 flex items-center gap-3">
                        <div class="flex h-12 items-center gap-4 rounded-full border border-neutral-200 px-3">
                            <button type="button" data-pd-qty="-1" class="flex h-7 w-7 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-30" aria-label="Kurangi jumlah">{!! $icon($paths['minus'], 'h-3.5 w-3.5') !!}</button>
                            <span data-pd-qty-value class="w-4 text-center text-sm text-neutral-900 tabular-nums" aria-live="polite">1</span>
                            <button type="button" data-pd-qty="1" class="flex h-7 w-7 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-30" aria-label="Tambah jumlah">{!! $icon($paths['plus'], 'h-3.5 w-3.5') !!}</button>
                        </div>
                        <button type="button" data-pd-add class="h-12 flex-1 rounded-full bg-neutral-900 text-xs font-medium text-white transition hover:bg-neutral-800 active:scale-[0.99] md:text-sm">Tambah ke Keranjang</button>
                        <button type="button" data-pd-wishlist aria-pressed="false" aria-label="Simpan ke wishlist"
                                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-900 transition hover:border-neutral-900 aria-pressed:border-rose-200 aria-pressed:text-rose-500">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px] fill-transparent transition-colors [[aria-pressed=true]_&]:fill-current" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{!! $paths['heart'] !!}</svg>
                        </button>
                    </div>
                    <button type="button" data-pd-buy class="mt-3 h-12 w-full rounded-full border border-neutral-900 bg-white text-xs font-medium text-neutral-900 transition hover:bg-neutral-50 active:scale-[0.99] md:text-sm">Beli Sekarang</button>

                    {{-- Benefits --}}
                    <div class="mt-6 space-y-3 rounded-2xl bg-[#f4f3ef] p-4">
                        @foreach ([['truck', 'Gratis ongkir', 'Untuk pembelian di atas Rp 500.000 ke seluruh Indonesia'], ['return', 'Retur 14 hari', 'Tukar ukuran atau kembalikan tanpa biaya tambahan'], ['shield', 'Garansi jahitan 1 tahun', 'Perbaikan gratis untuk kerusakan produksi']] as [$ic, $title, $sub])
                            <div class="flex items-start gap-3">
                                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-neutral-700">{!! $icon($paths[$ic]) !!}</span>
                                <div>
                                    <p class="text-xs font-medium text-neutral-900">{{ $title }}</p>
                                    <p class="text-[11px] text-neutral-500">{{ $sub }}</p>
                                </div>
                            </div>
                        @endforeach
                    </div>

                    {{-- Accordions --}}
                    <div class="mt-6 divide-y divide-neutral-200/80 border-t border-b border-neutral-200/80">
                        @foreach ($accordions as $i => $acc)
                            <div data-pd-acc>
                                <button type="button" data-pd-acc-head aria-expanded="{{ $acc['open'] ? 'true' : 'false' }}" aria-controls="pd-acc-{{ $i }}"
                                        class="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-neutral-900">
                                    {{ $acc['title'] }}
                                    <span data-pd-acc-icon class="text-neutral-600">{!! $icon($acc['open'] ? $paths['minus'] : $paths['plus']) !!}</span>
                                </button>
                                <div id="pd-acc-{{ $i }}" data-pd-acc-panel class="grid transition-[grid-template-rows] duration-300 ease-out {{ $acc['open'] ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]' }}">
                                    <div class="overflow-hidden">
                                        <div @if ($i === 0) data-pd-desc @endif class="pb-4 text-xs leading-relaxed text-neutral-500 md:text-[13px]">{!! $acc['body'] !!}</div>
                                    </div>
                                </div>
                            </div>
                        @endforeach
                    </div>
                </div>
            </section>

            {{-- ===== Section 2 — Feature highlights ===== --}}
            <section data-reveal class="mt-16 rounded-[28px] bg-[#f4f3ef] p-6 md:p-10" aria-labelledby="pd-features-title">
                <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <h2 id="pd-features-title" class="text-2xl font-normal tracking-tight text-neutral-900 md:text-3xl">Dibuat untuk<br class="hidden md:block"> Setiap Cuaca</h2>
                    <p class="max-w-sm text-xs text-neutral-500 md:text-right md:text-sm">Dirancang di Jakarta untuk cuaca tropis yang tidak menentu — ringan, tangguh, dan tetap rapi.</p>
                </div>
                <div class="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    @foreach ($p['features'] as $f)
                        <div class="rounded-2xl bg-white p-5">
                            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e4ecf4] text-[#1e3454]">{!! $icon($paths[$f['icon']]) !!}</span>
                            <p class="mt-6 text-xl font-normal tracking-tight text-neutral-900">{{ $f['value'] }}</p>
                            <p class="mt-1 text-xs font-medium text-neutral-900">{{ $f['title'] }}</p>
                            <p class="mt-1.5 text-[11px] leading-relaxed text-neutral-500">{{ $f['desc'] }}</p>
                        </div>
                    @endforeach
                </div>
            </section>

            {{-- ===== Section 3 — Tabs ===== --}}
            <section class="mt-16" aria-label="Informasi produk">
                <div class="flex items-center gap-8 border-b border-neutral-200 text-sm" role="tablist">
                    @foreach (['spec' => 'Spesifikasi & Ukuran', 'material' => 'Material', 'reviews' => 'Ulasan'] as $key => $label)
                        <button type="button" data-pd-tab="{{ $key }}" role="tab" aria-selected="{{ $key === 'spec' ? 'true' : 'false' }}"
                                class="{{ $tabCls }} -mb-px {{ $key === 'spec' ? 'border-neutral-900 font-medium text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-900' }}">
                            {{ $label }}@if ($key === 'reviews') (<span data-pd-review-count>{{ $reviewsCount }}</span>)@endif
                        </button>
                    @endforeach
                </div>

                <div data-pd-panel="spec" class="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
                    <div class="lg:col-span-6">
                        <h3 class="text-base font-medium text-neutral-900">Spesifikasi</h3>
                        <dl data-pd-specs class="mt-4 divide-y divide-neutral-100 text-xs md:text-[13px]">
                            @foreach ($p['specs'] as $k => $v)
                                <div class="flex justify-between gap-6 py-3"><dt class="text-neutral-500">{{ $k }}</dt><dd class="text-right font-medium text-neutral-900">{{ $v }}</dd></div>
                            @endforeach
                        </dl>
                    </div>
                    <div id="panduan-ukuran" class="scroll-mt-28 lg:col-span-6">
                        <div class="flex items-center justify-between">
                            <h3 class="text-base font-medium text-neutral-900">Panduan Ukuran</h3>
                            <span class="text-[11px] text-neutral-400">dalam cm</span>
                        </div>
                        <div class="mt-4 overflow-hidden rounded-2xl border border-neutral-200/80">
                            <table class="w-full text-left text-xs md:text-[13px]">
                                <thead class="bg-[#f4f3ef] text-neutral-500">
                                    <tr>@foreach ($p['guide']['cols'] as $col)<th class="px-4 py-3 font-medium">{{ $col }}</th>@endforeach</tr>
                                </thead>
                                <tbody>
                                    @foreach ($p['guide']['rows'] as $size => $vals)
                                        <tr data-pd-guide-row="{{ $size }}" class="border-t border-neutral-100 transition-colors {{ $size === $defaultSize ? 'bg-[#e4ecf4]/60 font-medium text-neutral-900' : 'text-neutral-600' }}">
                                            <td class="px-4 py-3">{{ $size }}</td>
                                            @foreach ($vals as $v)<td class="px-4 py-3">{{ $v }}</td>@endforeach
                                        </tr>
                                    @endforeach
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div data-pd-panel="material" hidden class="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
                    <div class="lg:col-span-6">
                        <h3 class="text-base font-medium text-neutral-900">Material</h3>
                        <dl class="mt-4 divide-y divide-neutral-100 text-xs md:text-[13px]">
                            @foreach (array_intersect_key($p['specs'], array_flip(['Bahan luar', 'Lapisan dalam', 'Berat'])) as $k => $v)
                                <div class="flex justify-between gap-6 py-3"><dt class="text-neutral-500">{{ $k }}</dt><dd class="text-right font-medium text-neutral-900">{{ $v }}</dd></div>
                            @endforeach
                        </dl>
                    </div>
                    <div class="lg:col-span-6">
                        <h3 class="text-base font-medium text-neutral-900">Perawatan</h3>
                        <ul class="mt-4 space-y-3 text-xs leading-relaxed text-neutral-600 md:text-[13px]">
                            @foreach ($p['material'] as $m)
                                <li class="flex gap-3"><span class="mt-0.5 text-[#1e3454]">{!! $icon($paths['check'], 'h-3.5 w-3.5') !!}</span>{{ $m }}</li>
                            @endforeach
                        </ul>
                    </div>
                </div>
            </section>

            {{-- ===== Section 4 — Reviews ===== --}}
            <section id="ulasan" class="mt-16 scroll-mt-28" aria-labelledby="pd-reviews-title">
                <div class="flex items-center justify-between gap-4">
                    <h2 id="pd-reviews-title" class="text-2xl font-normal tracking-tight text-neutral-900 md:text-3xl">Ulasan Pelanggan</h2>
                    <button type="button" data-pd-write class="group inline-flex items-center gap-3 rounded-full bg-neutral-900 py-1.5 pr-1.5 pl-5 text-xs font-medium text-white transition hover:bg-neutral-800 md:text-sm">
                        Tulis Ulasan
                        <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:rotate-90">{!! $icon($paths['plus'], 'h-3.5 w-3.5') !!}</span>
                    </button>
                </div>
                <div class="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    <div class="rounded-[24px] bg-[#1e3454] p-6 text-white md:p-7 lg:col-span-4">
                        <p data-pd-avg class="text-5xl font-normal">{{ number_format($average, 1) }}</p>
                        <div class="mt-3">{!! $stars(5, 'text-white') !!}</div>
                        <p class="mt-1 text-xs text-white/70">Berdasarkan <span data-pd-review-count>{{ $reviewsCount }}</span> ulasan</p>
                        <ul class="mt-6 space-y-2.5">
                            @foreach ($distribution as $starN => $n)
                                <li class="flex items-center gap-3 text-[11px] text-white/80">
                                    <span class="w-6">{{ $starN }} ★</span>
                                    <span class="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20"><span data-pd-bar="{{ $starN }}" class="block h-full rounded-full bg-white transition-all duration-500" style="width: {{ $reviewsCount ? round($n / $reviewsCount * 100, 1) : 0 }}%"></span></span>
                                    <span data-pd-bar-count="{{ $starN }}" class="w-7 text-right tabular-nums">{{ $n }}</span>
                                </li>
                            @endforeach
                        </ul>
                    </div>
                    <ul data-pd-reviews class="space-y-4 lg:col-span-8"></ul>
                </div>
                <template data-pd-review-template>
                    <li class="rounded-2xl border border-neutral-200/80 bg-white p-5">
                        <div class="flex items-center justify-between gap-4">
                            <span data-r-stars class="flex items-center gap-0.5 text-neutral-900" aria-hidden="true"></span>
                            <span data-r-date class="text-[11px] text-neutral-400"></span>
                        </div>
                        <p data-r-title class="mt-3 text-sm font-medium text-neutral-900"></p>
                        <p data-r-body class="mt-1.5 text-xs leading-relaxed text-neutral-500 md:text-[13px]"></p>
                        <p class="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-neutral-500">
                            <span data-r-name class="font-medium text-neutral-900"></span>
                            <span class="inline-flex items-center gap-1 text-[#1e3454]">{!! $icon($paths['shield'], 'h-3 w-3') !!}Pembeli terverifikasi</span>
                            <span aria-hidden="true">·</span>
                            <span data-r-variant></span>
                        </p>
                    </li>
                </template>
                <template data-pd-star-template>{!! $star !!}</template>
            </section>

            {{-- ===== Section 5 — Related ===== --}}
            <section class="mt-16" aria-labelledby="pd-related-title">
                <div class="flex items-end justify-between gap-4">
                    <div>
                        <h2 id="pd-related-title" class="text-2xl font-normal tracking-tight text-neutral-900 md:text-3xl">Lengkapi Gayamu</h2>
                        <p class="mt-1.5 text-xs text-neutral-500 md:text-sm">Sering dibeli bersamaan dengan {{ \Illuminate\Support\Str::before($base['name'], ' —') }}.</p>
                    </div>
                    <a href="{{ url('/') }}/#koleksi-pilihan" class="group inline-flex shrink-0 items-center gap-3 rounded-full bg-neutral-900 py-1.5 pr-1.5 pl-5 text-xs font-medium text-white transition hover:bg-neutral-800 md:text-sm">
                        Lihat Semua
                        <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-300 group-hover:rotate-45">{!! $icon($paths['arrow'], 'h-3.5 w-3.5') !!}</span>
                    </a>
                </div>
                <ul class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    @foreach ($related as $r)
                        <li>
                            <x-product-card link :badge-class="$badgeClasses[$r['badge']] ?? 'bg-white text-neutral-900'"
                                            :product="array_merge($r, ['image' => $img($r['image'])])" />
                        </li>
                    @endforeach
                </ul>
            </section>
        </main>
    </div>

    {{-- Lightbox --}}
    @push('overlays')
        <div data-overlay="pd-zoom" role="dialog" aria-modal="true" aria-label="Foto {{ $base['name'] }}"
             class="group/ov pointer-events-none invisible fixed inset-0 z-50 flex items-center justify-center p-4 data-[open=true]:pointer-events-auto data-[open=true]:visible">
            <div data-overlay-backdrop class="absolute inset-0 bg-neutral-950/85 opacity-0 backdrop-blur-sm transition duration-300 group-data-[open=true]/ov:opacity-100"></div>
            <figure data-pd-zoom-stage class="relative flex max-h-full w-full max-w-4xl scale-95 flex-col items-center opacity-0 transition duration-300 group-data-[open=true]/ov:scale-100 group-data-[open=true]/ov:opacity-100">
                <img data-pd-zoom-img src="{{ $gallery[0] }}" alt="{{ $base['name'] }}" class="max-h-[80svh] w-auto rounded-[24px] object-contain">
                <button type="button" data-pd-zoom-nav="-1" class="absolute top-1/2 left-0 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white hover:text-neutral-900 sm:-left-16" aria-label="Foto sebelumnya">{!! $icon('<path d="m15 18-6-6 6-6"/>') !!}</button>
                <button type="button" data-pd-zoom-nav="1" class="absolute top-1/2 right-0 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white hover:text-neutral-900 sm:-right-16" aria-label="Foto berikutnya">{!! $icon('<path d="m9 18 6-6-6-6"/>') !!}</button>
                <figcaption class="mt-4 text-xs text-white/80"><span data-pd-zoom-count class="tabular-nums">1 / {{ count($gallery) }}</span> · Tekan ← → untuk berpindah, Esc untuk menutup</figcaption>
                <button type="button" data-close-overlay class="absolute -top-2 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-900 transition hover:scale-105 sm:-right-12" aria-label="Tutup">{!! $icon('<path d="M18 6 6 18M6 6l12 12"/>') !!}</button>
            </figure>
        </div>
    @endpush
@endsection
