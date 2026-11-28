@extends('layouts.app')

@section('title', 'Pesanan Saya — SAFIR')

@section('content')
    @php
        $img = fn (string $file) => asset('images/products/'.$file);

        // Dummy order history. Prices/totals are fixed per order; status can change in the browser (pay / cancel).
        $orders = [
            [
                'id' => 'SFR-261026-0148', 'date' => '2026-10-26', 'dateLabel' => '26 Okt 2026', 'status' => 'dikirim',
                'payment' => 'BCA Virtual Account', 'discount' => 249700, 'discountLabel' => 'Voucher SAFIR10', 'shipping' => 0,
                'note' => 'Dalam perjalanan · estimasi tiba Rabu, 28 Okt via Safir Express',
                'items' => [
                    ['name' => 'Voyager Parka — Navy', 'color' => 'Navy', 'size' => 'M', 'qty' => 1, 'price' => 1290000, 'image' => $img('voyager-parka-navy.jpg')],
                    ['name' => 'Trail Cargo Pants — Olive', 'color' => 'Olive', 'size' => 'L', 'qty' => 1, 'price' => 489000, 'image' => $img('trail-cargo-pants-olive.jpg')],
                    ['name' => 'Merino Travel Tee', 'color' => 'Charcoal', 'size' => 'M', 'qty' => 2, 'price' => 359000, 'image' => $img('merino-travel-tee.jpg')],
                ],
            ],
            [
                'id' => 'SFR-261024-0091', 'date' => '2026-10-24', 'dateLabel' => '24 Okt 2026', 'status' => 'belum-bayar',
                'payment' => 'BNI Virtual Account', 'discount' => 0, 'shipping' => 0,
                'note' => 'Bayar sebelum 26 Okt, 23:59 WIB · BNI Virtual Account', 'va' => '8808 0812 6102 4009',
                'items' => [
                    ['name' => 'Bucket Hat — Sand', 'color' => 'Sand', 'size' => 'One Size', 'qty' => 1, 'price' => 189000, 'image' => $img('bucket-hat-sand.jpg')],
                ],
            ],
            [
                'id' => 'SFR-261012-0074', 'date' => '2026-10-12', 'dateLabel' => '12 Okt 2026', 'status' => 'selesai',
                'payment' => 'QRIS', 'discount' => 0, 'shipping' => 0, 'note' => 'Pesanan diterima pada 15 Okt 2026',
                'items' => [
                    ['name' => 'Linen Overshirt — Sand', 'color' => 'Sand', 'size' => 'L', 'qty' => 1, 'price' => 549000, 'image' => $img('linen-overshirt-sand.jpg')],
                ],
            ],
            [
                'id' => 'SFR-260928-0052', 'date' => '2026-09-28', 'dateLabel' => '28 Sep 2026', 'status' => 'selesai',
                'payment' => 'Kartu Kredit', 'discount' => 0, 'shipping' => 0, 'note' => 'Pesanan diterima pada 1 Okt 2026',
                'items' => [
                    ['name' => 'Packable Down Jacket', 'color' => 'Black', 'size' => 'M', 'qty' => 1, 'price' => 1490000, 'image' => $img('packable-down-jacket.jpg')],
                ],
            ],
            [
                'id' => 'SFR-260915-0031', 'date' => '2026-09-15', 'dateLabel' => '15 Sep 2026', 'status' => 'dibatalkan',
                'payment' => 'E-Wallet', 'discount' => 0, 'shipping' => 0, 'note' => 'Dibatalkan oleh pembeli',
                'items' => [
                    ['name' => 'Anti-Theft Sling Bag', 'color' => 'Navy', 'size' => 'One Size', 'qty' => 1, 'price' => 399000, 'image' => $img('anti-theft-sling-bag.jpg')],
                ],
            ],
        ];

        $tabs = [
            'semua' => 'Semua', 'belum-bayar' => 'Belum Bayar', 'dikemas' => 'Dikemas',
            'dikirim' => 'Dikirim', 'selesai' => 'Selesai', 'dibatalkan' => 'Dibatalkan',
        ];

        $icon = fn (string $paths, string $class = 'h-[18px] w-[18px]') => '<svg xmlns="http://www.w3.org/2000/svg" class="'.$class.'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'.$paths.'</svg>';
        $menu = [
            ['label' => 'Profil Saya', 'icon' => '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'],
            ['label' => 'Pesanan Saya', 'active' => true, 'icon' => '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/>'],
            ['label' => 'Wishlist', 'badge' => '12', 'icon' => '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'],
            ['label' => 'Alamat Tersimpan', 'icon' => '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'],
            ['label' => 'Voucher Saya', 'badge' => '2', 'icon' => '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>'],
            ['label' => 'Pengaturan', 'icon' => '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'],
        ];
        $menuItem = 'flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm transition';
    @endphp

    <div class="relative">
        <x-header variant="light" active="" />

        {{-- data-today anchors the "N hari terakhir" filter to the dummy data's timeline --}}
        <main data-orders-page data-today="2026-10-27" class="mx-auto max-w-[1440px] px-5 pt-28 pb-20 md:px-10 md:pt-32">
            <script type="application/json" data-orders-data>@json($orders)</script>

            <nav aria-label="Breadcrumb" class="text-xs text-neutral-400">
                <a href="{{ url('/') }}" class="transition hover:text-neutral-900">Beranda</a>
                <span class="mx-1.5" aria-hidden="true">/</span>
                <span>Akun</span>
                <span class="mx-1.5" aria-hidden="true">/</span>
                <span class="text-neutral-500" aria-current="page">Pesanan Saya</span>
            </nav>

            <div class="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
                {{-- ===== Sidebar ===== --}}
                <aside class="lg:sticky lg:top-28 lg:col-span-3" aria-label="Menu akun">
                    <div class="rounded-[24px] bg-[#f4f3ef] p-5">
                        <span class="flex h-12 w-12 items-center justify-center rounded-full bg-[#1e3454] text-sm font-medium text-white" aria-hidden="true">RP</span>
                        <p class="mt-3 text-base font-medium text-neutral-900">Raka Pratama</p>
                        <p class="text-xs text-neutral-500">raka.pratama@email.com</p>
                        <div class="mt-4 flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs">
                            <span class="font-medium text-neutral-700">Member Safir</span>
                            <span class="font-semibold text-[#1e3454]">1.240 poin</span>
                        </div>
                    </div>

                    <nav class="mt-5 space-y-1.5" aria-label="Navigasi akun">
                        @foreach ($menu as $item)
                            @if ($item['active'] ?? false)
                                <a href="{{ route('orders') }}" aria-current="page" class="{{ $menuItem }} bg-neutral-900 text-white">
                                    <span class="flex items-center gap-3">{!! $icon($item['icon']) !!}{{ $item['label'] }}</span>
                                    <span data-orders-pending class="flex h-5 w-5 items-center justify-center rounded-full bg-[#1e3454] text-[11px]">1</span>
                                </a>
                            @else
                                <button type="button" data-toast="Halaman {{ $item['label'] }} segera hadir" class="{{ $menuItem }} text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900">
                                    <span class="flex items-center gap-3">{!! $icon($item['icon']) !!}{{ $item['label'] }}</span>
                                    @isset($item['badge'])
                                        <span class="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-600">{{ $item['badge'] }}</span>
                                    @endisset
                                </button>
                            @endif
                        @endforeach
                        <div class="my-3 border-t border-neutral-200"></div>
                        <button type="button" data-toast="Halaman Keluar segera hadir" class="{{ $menuItem }} text-red-600 hover:bg-red-50">
                            <span class="flex items-center gap-3">{!! $icon('<path d="m10 17-5-5 5-5"/><path d="M5 12h12"/><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>') !!}Keluar</span>
                        </button>
                    </nav>
                </aside>

                {{-- ===== Orders ===== --}}
                <section class="lg:col-span-9" aria-labelledby="orders-title">
                    <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                        <div>
                            <h1 id="orders-title" class="text-3xl font-normal tracking-tight text-neutral-900 md:text-4xl">Pesanan Saya</h1>
                            <p class="mt-1 text-sm text-neutral-500">Riwayat semua transaksimu di Safir.</p>
                        </div>
                        <div class="flex flex-wrap items-center gap-2.5">
                            <label class="flex w-full items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs transition focus-within:border-neutral-400 sm:w-72 md:text-sm">
                                {!! $icon('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', 'h-4 w-4 shrink-0 text-neutral-500') !!}
                                <span class="sr-only">Cari pesanan</span>
                                <input data-orders-search type="search" placeholder="Cari no. pesanan atau produk" autocomplete="off"
                                       class="min-w-0 flex-1 bg-transparent text-neutral-900 placeholder:text-neutral-400 focus:outline-none">
                            </label>
                            <label class="relative inline-flex items-center rounded-full border border-neutral-200 bg-white py-2 pr-9 pl-4 text-xs font-medium text-neutral-900 transition focus-within:border-neutral-400 md:text-sm">
                                <span class="sr-only">Rentang waktu</span>
                                <select data-orders-range class="cursor-pointer appearance-none bg-transparent focus:outline-none">
                                    <option value="90" selected>90 hari terakhir</option>
                                    <option value="30">30 hari terakhir</option>
                                    <option value="all">Semua waktu</option>
                                </select>
                                {!! $icon('<path d="m6 9 6 6 6-6"/>', 'pointer-events-none absolute right-3.5 h-4 w-4 text-neutral-600') !!}
                            </label>
                        </div>
                    </div>

                    <div data-orders-tabs class="no-scrollbar mt-6 flex items-center gap-6 overflow-x-auto border-b border-neutral-200" role="tablist" aria-label="Status pesanan">
                        @foreach ($tabs as $key => $label)
                            <button type="button" role="tab" data-orders-tab="{{ $key }}" aria-selected="{{ $key === 'semua' ? 'true' : 'false' }}"
                                    class="-mb-px flex shrink-0 items-center gap-2 border-b-2 pb-3 text-sm whitespace-nowrap transition {{ $key === 'semua' ? 'border-neutral-900 font-medium text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-900' }}">
                                {{ $label }}
                                <span data-orders-count class="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] {{ $key === 'semua' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600' }}">0</span>
                            </button>
                        @endforeach
                    </div>

                    <ul data-orders-list aria-live="polite"></ul>

                    <div data-orders-empty hidden class="mt-5 flex flex-col items-center rounded-[20px] border border-dashed border-neutral-200 px-6 py-16 text-center">
                        <span class="flex h-14 w-14 items-center justify-center rounded-full bg-[#f4f3ef] text-neutral-500">
                            {!! $icon('<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/>', 'h-6 w-6') !!}
                        </span>
                        <p data-orders-empty-title class="mt-4 font-medium text-neutral-900">Belum ada pesanan di sini</p>
                        <p class="mt-1 max-w-sm text-sm text-neutral-500">Pesanan yang sesuai filter akan muncul di halaman ini.</p>
                        <a href="{{ url('/') }}" class="mt-6 rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800">Mulai Belanja</a>
                    </div>
                </section>
            </div>

            {{-- ===== Order card template (cloned by app.js) ===== --}}
            <template data-order-template>
                <li data-order class="mt-5 overflow-hidden rounded-[20px] border border-neutral-200/80 bg-white">
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/60 bg-[#f6f5f1] px-5 py-3.5">
                        <div class="flex items-center gap-2 text-sm">
                            <span data-o-id class="font-semibold text-neutral-900"></span>
                            <button type="button" data-o-copy class="inline-flex h-7 w-7 items-center justify-center rounded-full text-neutral-500 transition hover:bg-white hover:text-neutral-900">
                                {!! $icon('<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>', 'h-3.5 w-3.5') !!}
                            </button>
                            <span class="text-xs text-neutral-500">· <span data-o-date></span></span>
                        </div>
                        <span data-o-status class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"></span>
                    </div>
                    <div class="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center">
                        <div data-o-thumbs class="flex shrink-0"></div>
                        <div class="min-w-0 flex-1">
                            <p data-o-title class="font-medium text-neutral-900"></p>
                            <p data-o-sub class="mt-1 text-xs text-neutral-500"></p>
                        </div>
                        <div class="sm:text-right">
                            <p class="text-xs text-neutral-500">Total belanja</p>
                            <p data-o-total class="mt-0.5 text-lg font-semibold text-neutral-900"></p>
                        </div>
                    </div>
                    <div class="flex flex-col gap-3 border-t border-neutral-200/60 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <p data-o-note class="flex items-center gap-2 text-xs"></p>
                        <div data-o-actions class="flex flex-wrap items-center gap-2 sm:justify-end"></div>
                    </div>
                </li>
            </template>
        </main>
    </div>

    {{-- ===== Modals (same visual language as the Quick View) ===== --}}
    @push('overlays')
        @foreach (['track' => 'Lacak Pesanan', 'detail' => 'Detail Pesanan', 'pay' => 'Pembayaran'] as $key => $title)
            <div data-overlay="order-{{ $key }}" role="dialog" aria-modal="true" aria-labelledby="order-{{ $key }}-title"
                 class="group/ov pointer-events-none invisible fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6 data-[open=true]:pointer-events-auto data-[open=true]:visible">
                <div data-overlay-backdrop class="absolute inset-0 bg-neutral-950/55 opacity-0 backdrop-blur-sm transition duration-300 group-data-[open=true]/ov:opacity-100"></div>
                <div class="relative flex max-h-[92svh] w-full max-w-lg translate-y-6 flex-col overflow-hidden rounded-t-[28px] bg-white opacity-0 shadow-2xl transition duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[open=true]/ov:translate-y-0 group-data-[open=true]/ov:opacity-100 sm:rounded-[28px]">
                    <div class="flex items-start justify-between gap-4 border-b border-neutral-100 px-6 pt-6 pb-5 md:px-8">
                        <div>
                            <p data-m-eyebrow class="text-[11px] font-medium tracking-[0.08em] text-neutral-400 uppercase"></p>
                            <h2 id="order-{{ $key }}-title" class="mt-1 text-2xl font-normal tracking-tight text-neutral-900">{{ $title }}</h2>
                        </div>
                        <button type="button" data-close-overlay class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition hover:bg-neutral-900 hover:text-white" aria-label="Tutup">
                            {!! $icon('<path d="M18 6 6 18M6 6l12 12"/>') !!}
                        </button>
                    </div>
                    <div data-m-body class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 md:px-8"></div>
                    <div data-m-footer class="border-t border-neutral-100 px-6 py-5 md:px-8"></div>
                </div>
            </div>
        @endforeach
    @endpush
@endsection
