@extends('layouts.app')

@section('title', 'Pengiriman — SAFIR')

@section('content')
    @php
        $img = fn (string $file) => asset('images/products/'.$file);

        // Fallback when the page is opened without a checkout draft from /keranjang (matches the reference).
        $defaultDraft = [
            'voucher' => 'SAFIR10',
            'payment' => 'Virtual Account',
            'gift' => 0,
            'items' => [
                ['name' => 'Voyager Parka — Navy', 'color' => 'Navy', 'size' => 'M', 'qty' => 1, 'price' => 1290000, 'image' => $img('voyager-parka-navy.jpg')],
                ['name' => 'Trail Cargo Pants — Olive', 'color' => 'Olive', 'size' => 'L', 'qty' => 1, 'price' => 489000, 'image' => $img('trail-cargo-pants-olive.jpg')],
                ['name' => 'Merino Travel Tee', 'color' => 'Charcoal', 'size' => 'M', 'qty' => 2, 'price' => 359000, 'image' => $img('merino-travel-tee.jpg')],
            ],
        ];

        $addresses = [
            'rumah' => [
                'label' => 'Rumah', 'name' => 'Raka Pratama', 'phone' => '812 3456 7890', 'phoneDisplay' => '0812-3456-7890',
                'province' => 'Jawa Barat', 'city' => 'Kota Bandung', 'district' => 'Coblong', 'postcode' => '40135',
                'street' => 'Jl. Dago Asri No. 12', 'summary' => 'Jl. Dago Asri No. 12, Coblong, Bandung, Jawa Barat 40135',
                'full' => 'Jl. Dago Asri No. 12, RT 03/RW 05, rumah pagar hitam dekat Masjid Al-Ikhlas',
                'pin' => [56, 63], 'icon' => '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
            ],
            'kantor' => [
                'label' => 'Kantor', 'name' => 'Raka Pratama', 'phone' => '812 3456 7890', 'phoneDisplay' => '0812-3456-7890',
                'province' => 'Jawa Barat', 'city' => 'Kota Bandung', 'district' => 'Sumur Bandung', 'postcode' => '40111',
                'street' => 'Jl. Asia Afrika No. 8', 'summary' => 'Jl. Asia Afrika No. 8, Sumur Bandung, Bandung, Jawa Barat 40111',
                'full' => 'Jl. Asia Afrika No. 8, Gedung Merdeka Office Lt. 5, sebelah Alun-Alun Bandung',
                'pin' => [32, 76], 'icon' => '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
            ],
        ];

        $couriers = [
            'express' => ['name' => 'Safir Express', 'badge' => 'Rekomendasi', 'sub' => 'Estimasi tiba 2–4 hari', 'fee' => 0, 'strike' => 25000,
                'eta' => 'Estimasi tiba 2–4 hari', 'deliver' => true,
                'icon' => '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>'],
            'sameday' => ['name' => 'Same Day Bandung', 'sub' => 'Tiba hari ini jika pesan sebelum 14:00', 'fee' => 35000,
                'eta' => 'Tiba hari ini sebelum 21:00', 'deliver' => true,
                'icon' => '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'],
            'instant' => ['name' => 'Instant Courier', 'sub' => 'Tiba dalam 1–3 jam · khusus area Bandung', 'fee' => 45000,
                'eta' => 'Tiba dalam 1–3 jam setelah pembayaran', 'deliver' => true,
                'icon' => '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'],
            'pickup' => ['name' => 'Ambil di Safir Store Dago', 'sub' => 'Siap diambil besok mulai 10:00', 'fee' => 0,
                'eta' => 'Siap diambil besok mulai 10:00 · Jl. Ir. H. Juanda No. 88', 'deliver' => false,
                'icon' => '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>'],
        ];

        $rp = fn (int $n) => 'Rp '.number_format($n, 0, ',', '.');
        $icon = fn (string $paths, string $class = 'h-4 w-4') => '<svg xmlns="http://www.w3.org/2000/svg" class="'.$class.'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'.$paths.'</svg>';
        $check = '<path d="M20 6 9 17l-5-5"/>';
        $steps = ['Keranjang', 'Pengiriman', 'Pembayaran', 'Selesai'];

        $field = 'w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 transition placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none';
        $labelCls = 'mb-1.5 block text-xs text-neutral-500';
        $chev = $icon('<path d="m6 9 6 6 6-6"/>', 'pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-neutral-600');
        $selectWrap = fn (string $name, array $options, string $selected, string $label) => '<label class="block"><span class="'.$labelCls.'">'.e($label).'</span><span class="relative block"><select data-sp-field="'.$name.'" class="'.$field.' cursor-pointer appearance-none pr-10">'
            .collect($options)->map(fn ($o) => '<option'.($o === $selected ? ' selected' : '').'>'.e($o).'</option>')->implode('')
            .'</select>'.$chev.'</span></label>';

        $subtotal = collect($defaultDraft['items'])->sum(fn ($i) => $i['price'] * $i['qty']);
        $discount = (int) round($subtotal * 0.1);
        $qty = collect($defaultDraft['items'])->sum('qty');
        $home = $addresses['rumah'];
    @endphp

    {{-- ===== Minimal checkout header ===== --}}
    <header class="border-b border-neutral-100 bg-white">
        <div class="mx-auto flex h-20 max-w-[1180px] items-center justify-between gap-4 px-5 md:px-8">
            <a href="{{ url('/') }}" class="font-serif text-2xl tracking-[0.2em] text-neutral-900 uppercase" aria-label="SAFIR — Beranda">Safir</a>

            <ol class="hidden items-center gap-3 text-xs md:flex" aria-label="Langkah checkout">
                @foreach ($steps as $i => $step)
                    <li class="flex items-center gap-3" @if ($i === 1) aria-current="step" @endif>
                        @if ($i === 0)
                            <a href="{{ route('cart') }}" class="flex items-center gap-2 transition hover:opacity-80">
                                <span class="flex h-6 w-6 items-center justify-center rounded-full bg-[#1e3454] text-white">{!! $icon($check, 'h-3 w-3') !!}</span>
                                <span class="text-neutral-700">{{ $step }}</span>
                            </a>
                        @else
                            <span class="flex items-center gap-2">
                                <span class="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-medium {{ $i === 1 ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-400' }}">{{ $i + 1 }}</span>
                                <span class="{{ $i === 1 ? 'font-semibold text-neutral-900' : 'text-neutral-400' }}">{{ $step }}</span>
                            </span>
                        @endif
                        @if ($i < count($steps) - 1)
                            <span class="h-px w-8 lg:w-12 {{ $i === 0 ? 'bg-[#1e3454]' : 'bg-neutral-200' }}" aria-hidden="true"></span>
                        @endif
                    </li>
                @endforeach
            </ol>

            <span class="flex items-center gap-1.5 rounded-full bg-[#f4f3ef] px-3.5 py-2 text-xs text-neutral-700">
                {!! $icon('<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', 'h-3.5 w-3.5') !!}
                Checkout Aman
            </span>
        </div>
    </header>

    <main data-shipping-page class="mx-auto max-w-[1180px] px-5 md:px-8">
        <script type="application/json" data-sp-default-draft>@json($defaultDraft)</script>
        <script type="application/json" data-sp-addresses>@json($addresses)</script>
        <script type="application/json" data-sp-couriers>@json($couriers)</script>

        <div class="mt-8">
            <a href="{{ route('cart') }}" class="inline-flex items-center gap-1.5 text-xs text-neutral-500 transition hover:text-neutral-900">
                {!! $icon('<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>', 'h-3.5 w-3.5') !!}
                Kembali ke Keranjang
            </a>
            <h1 class="mt-2 text-3xl font-normal tracking-tight text-neutral-900 md:text-4xl">Lokasi Pengiriman</h1>
        </div>

        <div class="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div class="space-y-8 lg:col-span-7 xl:col-span-8">
                {{-- ===== Saved addresses ===== --}}
                <section aria-labelledby="saved-title">
                    <div class="flex items-center justify-between gap-4">
                        <h2 id="saved-title" class="text-base font-medium text-neutral-900">Alamat Tersimpan</h2>
                        <button type="button" data-sp-new class="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs text-neutral-900 transition hover:border-neutral-900">
                            {!! $icon('<path d="M12 5v14M5 12h14"/>', 'h-3.5 w-3.5') !!}Tambah Alamat
                        </button>
                    </div>
                    <div data-sp-address-list class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Alamat tersimpan">
                        @foreach ($addresses as $key => $a)
                            @php $on = $key === 'rumah'; @endphp
                            <div data-sp-address="{{ $key }}" role="radio" tabindex="0" aria-checked="{{ $on ? 'true' : 'false' }}"
                                 class="cursor-pointer rounded-2xl bg-white p-4 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 {{ $on ? 'border-[1.5px] border-neutral-900' : 'border border-neutral-200 hover:border-neutral-400' }}">
                                <div data-sp-card-head class="flex items-center gap-3">
                                    <span data-sp-radio class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] {{ $on ? 'border-neutral-900' : 'border-neutral-300' }}">
                                        <span class="h-2.5 w-2.5 rounded-full bg-neutral-900 {{ $on ? '' : 'hidden' }}"></span>
                                    </span>
                                    <span data-sp-card-icon class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e4ecf4] text-[#1e3454]">{!! $icon($a['icon']) !!}</span>
                                    <span data-sp-card-label class="text-sm font-medium text-neutral-900">{{ $a['label'] }}</span>
                                    @if ($key === 'rumah')
                                        <span data-sp-primary-badge class="ml-auto rounded-full bg-neutral-900 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white">UTAMA</span>
                                    @endif
                                </div>
                                <p data-sp-card-name class="mt-3 text-xs font-medium text-neutral-900">{{ $a['name'] }} · {{ $a['phoneDisplay'] }}</p>
                                <p data-sp-card-summary class="mt-1 text-xs leading-relaxed text-neutral-500">{{ $a['summary'] }}</p>
                                <button type="button" data-sp-edit class="mt-3 inline-flex items-center gap-1 text-xs text-neutral-600 transition hover:text-neutral-900">
                                    {!! $icon('<path d="M21.17 6.81a1 1 0 0 0-3.98-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>', 'h-3.5 w-3.5') !!}Ubah alamat
                                </button>
                            </div>
                        @endforeach
                    </div>
                </section>

                {{-- ===== Map (pure SVG, no external API) ===== --}}
                <section aria-labelledby="map-title">
                    <h2 id="map-title" class="text-base font-medium text-neutral-900">Tandai Lokasi di Peta</h2>
                    <div data-sp-map class="relative mt-4 h-[280px] cursor-crosshair overflow-hidden rounded-[20px] border border-neutral-200/80 bg-[#eceae3] md:h-[310px]">
                        <div data-sp-map-layer class="absolute inset-0 transition-transform duration-500 ease-out will-change-transform">
                            <svg class="h-full w-full" viewBox="0 0 800 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                                <rect width="800" height="340" fill="#eceae3"/>
                                {{-- parks --}}
                                <rect x="200" y="50" width="70" height="55" rx="6" fill="#dde5d3"/>
                                <rect x="470" y="30" width="95" height="70" rx="6" fill="#dde5d3"/>
                                {{-- river --}}
                                <path d="M-10 255 C 80 225, 160 250, 240 238 S 380 205, 470 232 S 620 270, 700 245 S 800 230, 820 240" fill="none" stroke="#cfdbe8" stroke-width="18" stroke-linecap="round"/>
                                {{-- blocks --}}
                                <rect x="175" y="180" width="40" height="45" rx="4" fill="#e2ddd2"/>
                                <rect x="300" y="180" width="85" height="45" rx="4" fill="#e2ddd2"/>
                                <rect x="530" y="180" width="80" height="40" rx="4" fill="#e2ddd2"/>
                                <rect x="420" y="190" width="50" height="35" rx="4" fill="#e2ddd2"/>
                                <rect x="640" y="95" width="70" height="40" rx="4" fill="#e2ddd2"/>
                                <rect x="90" y="110" width="60" height="45" rx="4" fill="#e2ddd2"/>
                                {{-- roads --}}
                                <g stroke="#ffffff" stroke-linecap="round">
                                    <path d="M150 160 H 650" stroke-width="16"/>
                                    <path d="M150 312 H 680" stroke-width="10"/>
                                    <path d="M290 0 L 300 340" stroke-width="10"/>
                                    <path d="M395 0 V 340" stroke-width="10"/>
                                    <path d="M490 0 L 470 340" stroke-width="12"/>
                                    <path d="M160 160 V 340" stroke-width="8"/>
                                    <path d="M520 110 L 610 120" stroke-width="8"/>
                                    <path d="M245 0 L 260 160" stroke-width="7"/>
                                    <path d="M650 160 V 340" stroke-width="7"/>
                                </g>
                            </svg>
                        </div>

                        {{-- Pin + tooltip (positioned in % of the map box) --}}
                        <div data-sp-pin class="pointer-events-none absolute z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center transition-[left,top] duration-500 ease-out"
                             style="left: {{ $home['pin'][0] }}%; top: {{ $home['pin'][1] }}%;">
                            <div class="mb-2 rounded-xl bg-neutral-900 px-3.5 py-2 text-left whitespace-nowrap text-white shadow-lg">
                                <p data-sp-pin-title class="text-xs font-medium">{{ $home['street'] }}</p>
                                <p class="text-[10px] text-neutral-300">Geser peta untuk menyesuaikan titik</p>
                            </div>
                            <span class="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#1e3454]/10">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-9 w-9 -translate-y-3 text-[#1e3454] drop-shadow" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a8 8 0 0 0-8 8c0 5.4 7.05 11.5 7.35 11.76a1 1 0 0 0 1.3 0C12.95 21.5 20 15.4 20 10a8 8 0 0 0-8-8Zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg>
                            </span>
                        </div>

                        <form data-sp-map-search class="absolute top-4 left-4 z-20 flex w-60 max-w-[calc(100%-5rem)] items-center gap-2 rounded-full bg-white px-4 py-2 text-xs shadow-sm" role="search">
                            {!! $icon('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', 'h-3.5 w-3.5 shrink-0 text-neutral-500') !!}
                            <label for="map-search" class="sr-only">Cari lokasi</label>
                            <input id="map-search" type="search" placeholder="Cari jalan, gedung, atau area" autocomplete="off" class="min-w-0 flex-1 bg-transparent text-neutral-900 placeholder:text-neutral-400 focus:outline-none">
                        </form>

                        <div class="absolute top-4 right-4 z-20 flex flex-col divide-y divide-neutral-100 overflow-hidden rounded-xl bg-white shadow-sm">
                            <button type="button" data-sp-zoom="in" class="flex h-9 w-9 items-center justify-center text-neutral-700 transition hover:bg-neutral-50" aria-label="Perbesar peta">{!! $icon('<path d="M12 5v14M5 12h14"/>') !!}</button>
                            <button type="button" data-sp-zoom="out" class="flex h-9 w-9 items-center justify-center text-neutral-700 transition hover:bg-neutral-50" aria-label="Perkecil peta">{!! $icon('<path d="M5 12h14"/>') !!}</button>
                        </div>

                        <button type="button" data-sp-locate class="absolute right-4 bottom-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 shadow-sm transition hover:bg-neutral-50">
                            {!! $icon('<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/>', 'h-3.5 w-3.5 text-[#1e3454]') !!}
                            Gunakan lokasi saat ini
                        </button>
                    </div>
                </section>

                {{-- ===== Address form ===== --}}
                <section aria-labelledby="detail-title">
                    <h2 id="detail-title" class="text-base font-medium text-neutral-900">Detail Alamat</h2>
                    <form data-sp-form novalidate class="mt-4 space-y-4 rounded-[20px] border border-neutral-200/80 bg-white p-5 md:p-6">
                        <div>
                            <span class="{{ $labelCls }}">Label alamat</span>
                            <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Label alamat">
                                @foreach (['Rumah', 'Kantor', 'Apartemen', 'Lainnya'] as $label)
                                    <button type="button" data-sp-label="{{ $label }}" role="radio" aria-checked="{{ $label === 'Rumah' ? 'true' : 'false' }}"
                                            class="rounded-full border px-4 py-1.5 text-xs font-medium transition {{ $label === 'Rumah' ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400' }}">{{ $label }}</button>
                                @endforeach
                            </div>
                        </div>

                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label class="block">
                                <span class="{{ $labelCls }}">Nama penerima</span>
                                <input data-sp-field="name" type="text" autocomplete="name" value="{{ $home['name'] }}" class="{{ $field }}">
                            </label>
                            <label class="block">
                                <span class="{{ $labelCls }}">Nomor HP</span>
                                <span class="flex items-center rounded-xl border border-neutral-200 bg-white transition focus-within:border-neutral-900">
                                    <span class="border-r border-neutral-200 py-3 pr-3 pl-4 text-sm font-medium text-neutral-900">+62</span>
                                    <input data-sp-field="phone" type="tel" inputmode="tel" autocomplete="tel-national" value="{{ $home['phone'] }}" class="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-neutral-900 focus:outline-none">
                                </span>
                            </label>
                        </div>

                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {!! $selectWrap('province', ['Jawa Barat', 'DKI Jakarta', 'Banten', 'DI Yogyakarta'], $home['province'], 'Provinsi') !!}
                            {!! $selectWrap('city', ['Kota Bandung', 'Kab. Bandung', 'Kota Cimahi', 'Kota Bekasi', 'Kota Bogor', 'Kota Depok'], $home['city'], 'Kota / Kabupaten') !!}
                        </div>

                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {!! $selectWrap('district', ['Andir', 'Antapani', 'Arcamanik', 'Bandung Wetan', 'Buahbatu', 'Cicendo', 'Cidadap', 'Coblong', 'Lengkong', 'Sukajadi', 'Sumur Bandung'], $home['district'], 'Kecamatan') !!}
                            <label class="block">
                                <span class="{{ $labelCls }}">Kode pos</span>
                                <input data-sp-field="postcode" type="text" inputmode="numeric" maxlength="5" autocomplete="postal-code" value="{{ $home['postcode'] }}" class="{{ $field }}">
                            </label>
                        </div>

                        <label class="block">
                            <span class="{{ $labelCls }}">Alamat lengkap</span>
                            <textarea data-sp-field="full" rows="3" maxlength="200" class="{{ $field }} resize-none leading-relaxed">{{ $home['full'] }}</textarea>
                            <span data-sp-counter class="mt-1 block text-right text-[11px] text-neutral-400">{{ mb_strlen($home['full']) }}/200</span>
                        </label>

                        <label class="block">
                            <span class="{{ $labelCls }}">Catatan untuk kurir <span class="text-neutral-400">(opsional)</span></span>
                            <input data-sp-field="note" type="text" maxlength="120" placeholder="Contoh: titip ke satpam jika tidak ada orang" class="{{ $field }}">
                        </label>

                        <label class="inline-flex cursor-pointer items-center gap-3 text-sm text-neutral-700">
                            <input data-sp-field="primary" type="checkbox" checked class="safir-check">
                            Jadikan alamat utama
                        </label>
                    </form>
                </section>

                {{-- ===== Courier ===== --}}
                <section aria-labelledby="courier-title">
                    <h2 id="courier-title" class="text-base font-medium text-neutral-900">Pilih Metode Pengiriman</h2>
                    <div class="mt-4 space-y-3" role="radiogroup" aria-label="Metode pengiriman">
                        @foreach ($couriers as $key => $c)
                            @php $on = $key === 'express'; @endphp
                            <div data-sp-courier="{{ $key }}" role="radio" tabindex="0" aria-checked="{{ $on ? 'true' : 'false' }}"
                                 class="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white p-4 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 {{ $on ? 'border-[1.5px] border-neutral-900' : 'border border-neutral-200 hover:border-neutral-400' }}">
                                <div class="flex min-w-0 items-center gap-3">
                                    <span data-sp-radio class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] {{ $on ? 'border-neutral-900' : 'border-neutral-300' }}">
                                        <span class="h-2.5 w-2.5 rounded-full bg-neutral-900 {{ $on ? '' : 'hidden' }}"></span>
                                    </span>
                                    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl {{ $key === 'express' ? 'bg-[#e4ecf4] text-[#1e3454]' : 'bg-neutral-100 text-neutral-700' }}">{!! $icon($c['icon']) !!}</span>
                                    <div class="min-w-0">
                                        <p class="flex flex-wrap items-center gap-2 text-sm font-medium text-neutral-900">
                                            {{ $c['name'] }}
                                            @isset($c['badge'])
                                                <span class="rounded-full bg-[#e4ecf4] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#1e3454] uppercase">{{ $c['badge'] }}</span>
                                            @endisset
                                        </p>
                                        <p data-sp-courier-sub class="mt-0.5 text-xs text-neutral-500">{{ $c['sub'] }}</p>
                                    </div>
                                </div>
                                <div class="shrink-0 text-right">
                                    @isset($c['strike'])
                                        <p data-sp-courier-strike class="text-[11px] text-neutral-400 line-through">{{ $rp($c['strike']) }}</p>
                                    @endisset
                                    <p data-sp-courier-fee class="text-sm font-semibold {{ $c['fee'] ? 'text-neutral-900' : 'text-[#1e3454]' }}">{{ $c['fee'] ? $rp($c['fee']) : 'Gratis' }}</p>
                                </div>
                            </div>
                        @endforeach
                    </div>
                </section>
            </div>

            {{-- ===== Summary ===== --}}
            <aside class="lg:sticky lg:top-8 lg:col-span-5 xl:col-span-4" aria-labelledby="sp-summary-title">
                <div class="rounded-[24px] bg-[#f4f3ef] p-6">
                    <div class="flex items-center justify-between pb-4">
                        <h2 id="sp-summary-title" class="font-medium text-neutral-900">Ringkasan Pesanan</h2>
                        <span data-sp-qty class="text-xs text-neutral-400">{{ $qty }} item</span>
                    </div>

                    <ul data-sp-items class="space-y-4">
                        @foreach ($defaultDraft['items'] as $item)
                            <li class="flex items-center gap-3">
                                <span class="relative shrink-0">
                                    <span class="block h-16 w-14 overflow-hidden rounded-xl bg-[#dcd8cf]"><img src="{{ $item['image'] }}" alt="{{ $item['name'] }}" class="h-full w-full object-cover"></span>
                                    <span class="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1 text-[10px] font-semibold text-white ring-2 ring-[#f4f3ef]">{{ $item['qty'] }}</span>
                                </span>
                                <div class="min-w-0 flex-1">
                                    <p class="truncate text-sm font-medium text-neutral-900">{{ $item['name'] }}</p>
                                    <p class="mt-0.5 text-xs text-neutral-500">{{ $item['color'] }} · {{ $item['size'] }}</p>
                                </div>
                                <p class="shrink-0 text-sm font-medium text-neutral-900">{{ $rp($item['price'] * $item['qty']) }}</p>
                            </li>
                        @endforeach
                    </ul>

                    <div data-sp-voucher-pill class="mt-5 flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs">
                        <span class="flex items-center gap-2 font-medium text-[#1e3454]">
                            {!! $icon('<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>', 'h-3.5 w-3.5') !!}
                            <span data-sp-voucher-name>SAFIR10 terpasang</span>
                        </span>
                        <span data-sp-voucher-pct class="font-semibold text-[#1e3454]">-10%</span>
                    </div>

                    <dl class="mt-5 space-y-2.5 text-xs md:text-sm">
                        <div class="flex justify-between gap-4"><dt class="text-neutral-500">Subtotal</dt><dd data-sp-subtotal class="text-neutral-900">{{ $rp($subtotal) }}</dd></div>
                        <div data-sp-discount-row class="flex justify-between gap-4"><dt data-sp-discount-label class="text-neutral-500">Voucher SAFIR10</dt><dd data-sp-discount class="text-[#1e3454]">-{{ $rp($discount) }}</dd></div>
                        <div data-sp-gift-row hidden class="flex justify-between gap-4"><dt class="text-neutral-500">Bungkus hadiah</dt><dd class="text-neutral-900">Rp 15.000</dd></div>
                        <div class="flex justify-between gap-4"><dt class="text-neutral-500">Ongkos kirim</dt><dd data-sp-shipping class="font-medium text-[#1e3454]">Gratis</dd></div>
                    </dl>

                    <div class="my-4 border-t border-neutral-200/80"></div>

                    <div class="flex items-end justify-between gap-4">
                        <div>
                            <p class="font-medium text-neutral-900">Total</p>
                            <p class="text-[11px] text-neutral-400">Termasuk PPN</p>
                        </div>
                        <p data-sp-total class="origin-right text-xl font-semibold text-neutral-900" aria-live="polite">{{ $rp($subtotal - $discount) }}</p>
                    </div>

                    <div class="mt-5 flex items-center gap-3 rounded-xl bg-white p-3.5">
                        <span data-sp-courier-icon class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e4ecf4] text-[#1e3454]">{!! $icon($couriers['express']['icon']) !!}</span>
                        <div class="min-w-0">
                            <p data-sp-courier-title class="text-xs font-medium text-neutral-900">Safir Express ke Rumah</p>
                            <p data-sp-courier-eta class="text-[11px] text-neutral-500">{{ $couriers['express']['eta'] }}</p>
                        </div>
                    </div>

                    <button type="button" data-sp-continue class="group mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 py-3.5 text-xs font-medium text-white transition hover:bg-neutral-800 active:scale-[0.99] md:text-sm">
                        Lanjut ke Pembayaran
                        <span class="transition-transform duration-300 group-hover:translate-x-0.5">{!! $icon('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>') !!}</span>
                    </button>

                    <p class="mt-4 text-center text-[11px] text-neutral-500">
                        Butuh bantuan?
                        <button type="button" data-cs-chat class="font-semibold text-neutral-900 hover:underline">Hubungi CS Safir</button>
                    </p>
                </div>
            </aside>
        </div>
    </main>
@endsection

@section('footer')
    <footer class="mt-16 border-t border-neutral-200/80 py-6">
        <div class="mx-auto flex max-w-[1180px] flex-col items-center justify-between gap-3 px-5 text-xs text-neutral-400 sm:flex-row md:px-8">
            <p>&copy; 2026 Safir. Hak cipta dilindungi.</p>
            <div class="flex items-center gap-6">
                @foreach (['Bantuan', 'Syarat & Ketentuan', 'Kebijakan Privasi'] as $link)
                    <button type="button" @if ($link === 'Bantuan') data-cs-chat @else data-info="{{ $link === 'Syarat & Ketentuan' ? 'syarat' : 'privasi' }}" @endif class="transition hover:text-neutral-900">{{ $link }}</button>
                @endforeach
            </div>
        </div>
    </footer>
@endsection
