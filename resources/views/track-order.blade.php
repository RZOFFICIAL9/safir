@extends('layouts.app')

@section('title', 'Lacak Pesanan — SAFIR')

@section('content')
    @php
        $img = fn (string $file) => asset('images/products/'.$file);

        // Reference shipment (shown when there is no order placed in this browser, or ?order=SFR-261026-0148).
        $ref = [
            'id' => 'SFR-261026-0148',
            'dateLabel' => '26 Okt 2026',
            'courier' => 'Safir Express',
            'resi' => 'SFX-8821-4470-1912',
            'total' => 2247300,
            'items' => [
                ['name' => 'Voyager Parka — Navy', 'color' => 'Navy', 'size' => 'M', 'qty' => 1, 'image' => $img('voyager-parka-navy.jpg')],
                ['name' => 'Trail Cargo Pants — Olive', 'color' => 'Olive', 'size' => 'L', 'qty' => 1, 'image' => $img('trail-cargo-pants-olive.jpg')],
                ['name' => 'Merino Travel Tee', 'color' => 'Charcoal', 'size' => 'M', 'qty' => 2, 'image' => $img('merino-travel-tee.jpg')],
            ],
        ];
        $qty = collect($ref['items'])->sum('qty');
        $rp = fn (int $n) => 'Rp '.number_format($n, 0, ',', '.');
        $icon = fn (string $paths, string $class = 'h-4 w-4') => '<svg xmlns="http://www.w3.org/2000/svg" class="'.$class.'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'.$paths.'</svg>';

        $check = '<path d="M20 6 9 17l-5-5"/>';
        $copy = '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
        $truck = '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>';
        $home = '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
        $box = '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>';

        $steps = [
            ['label' => 'Pesanan Dibuat', 'time' => '26 Okt, 10:21', 'state' => 'done'],
            ['label' => 'Pembayaran Diterima', 'time' => '26 Okt, 10:24', 'state' => 'done'],
            ['label' => 'Dikemas', 'time' => '26 Okt, 16:40', 'state' => 'done'],
            ['label' => 'Dikirim', 'time' => '27 Okt, 08:15', 'state' => 'current'],
            ['label' => 'Tiba', 'time' => 'Est. 28 Okt', 'state' => 'todo'],
        ];
        $history = [
            ['date' => '27 Okt 2026', 'time' => '14:05 WIB', 'title' => 'Paket transit di Hub Bandung (Gedebage)', 'desc' => 'Paket akan diantar oleh kurir besok pagi.'],
            ['date' => '27 Okt 2026', 'time' => '08:15 WIB', 'title' => 'Paket diberangkatkan dari Gudang Safir Jakarta', 'desc' => 'Menuju hub Bandung via jalur darat.'],
            ['date' => '26 Okt 2026', 'time' => '16:40 WIB', 'title' => 'Pesanan dikemas & siap dikirim', 'desc' => 'Dikemas dengan pouch linen Safir yang bisa dipakai ulang.'],
            ['date' => '26 Okt 2026', 'time' => '10:24 WIB', 'title' => 'Pembayaran diterima', 'desc' => 'BCA Virtual Account · Rp 2.247.300'],
            ['date' => '26 Okt 2026', 'time' => '10:21 WIB', 'title' => 'Pesanan dibuat', 'desc' => 'No. pesanan #SFR-261026-0148'],
        ];
    @endphp

    <div class="relative">
        <x-header variant="light" active="" />

        <main data-track-page data-ref-id="{{ $ref['id'] }}" class="mx-auto max-w-[1180px] px-5 pt-28 pb-20 md:px-8 md:pt-32">
            <nav aria-label="Breadcrumb" class="text-xs text-neutral-400">
                <a href="{{ url('/') }}" class="transition hover:text-neutral-900">Beranda</a>
                <span class="mx-1.5" aria-hidden="true">/</span><span>Akun</span>
                <span class="mx-1.5" aria-hidden="true">/</span><a href="{{ route('orders') }}" class="transition hover:text-neutral-900">Pesanan Saya</a>
                <span class="mx-1.5" aria-hidden="true">/</span><span data-tr-crumb class="text-neutral-500" aria-current="page">#{{ $ref['id'] }}</span>
            </nav>

            {{-- ===== Title row ===== --}}
            <div class="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <div class="flex flex-wrap items-center gap-3">
                        <h1 class="text-3xl font-normal tracking-tight text-neutral-900 md:text-4xl">Lacak Pesanan</h1>
                        <span data-tr-badge class="inline-flex items-center gap-1.5 rounded-full bg-[#e4ecf4] px-3 py-1 text-xs font-medium text-[#1e3454]">
                            <span class="h-1.5 w-1.5 rounded-full bg-[#1e3454]" aria-hidden="true"></span><span data-tr-badge-text>Dalam Perjalanan</span>
                        </span>
                    </div>
                    <p class="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
                        No. Pesanan <span data-tr-id class="font-medium text-neutral-900">#{{ $ref['id'] }}</span>
                        <button type="button" data-tr-copy-id class="inline-flex h-6 w-6 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900" aria-label="Salin nomor pesanan">{!! $icon($copy, 'h-3.5 w-3.5') !!}</button>
                        · Dipesan <span data-tr-date>{{ $ref['dateLabel'] }}</span>
                    </p>
                </div>
                <button type="button" data-tr-share class="inline-flex items-center gap-2 self-start rounded-full border border-neutral-200 bg-white px-4 py-2.5 text-xs font-medium text-neutral-800 transition hover:border-neutral-900 sm:self-auto">
                    {!! $icon('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>', 'h-3.5 w-3.5') !!}
                    Bagikan Tracking
                </button>
            </div>

            {{-- ===== Hero status ===== --}}
            <section class="mt-6 rounded-[24px] bg-[#1e3454] p-6 text-white md:p-8" aria-label="Status pengiriman">
                <div class="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div>
                        <p data-tr-eta-label class="text-[10px] font-medium tracking-widest text-white/60 uppercase">Estimasi tiba</p>
                        <p data-tr-eta class="mt-1 text-2xl font-normal tracking-tight md:text-3xl">Rabu, 28 Oktober 2026</p>
                        <p data-tr-eta-sub class="mt-1.5 text-xs text-white/75">Paketmu sudah di Bandung dan akan diantar besok antara 09:00–17:00.</p>
                    </div>
                    <div class="md:text-right">
                        <p data-tr-courier class="text-sm font-medium">{{ $ref['courier'] }}</p>
                        <p class="mt-1 inline-flex items-center gap-1.5 text-xs text-white/70">
                            Resi: <span data-tr-resi>{{ $ref['resi'] }}</span>
                            <button type="button" data-tr-copy-resi class="inline-flex h-6 w-6 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white" aria-label="Salin nomor resi">{!! $icon($copy, 'h-3.5 w-3.5') !!}</button>
                        </p>
                    </div>
                </div>

                <ol data-tr-steps class="relative mt-8 grid grid-cols-5 gap-2 pt-2">
                    @foreach ($steps as $i => $s)
                        <li data-tr-step="{{ $i }}" data-state="{{ $s['state'] }}" class="relative min-w-0">
                            @if ($i < count($steps) - 1)
                                <span data-tr-line class="absolute top-[18px] right-[-0.5rem] left-9 h-0.5 {{ $s['state'] === 'current' || $s['state'] === 'todo' ? 'bg-white/25' : 'bg-white' }}" aria-hidden="true"></span>
                            @endif
                            <span data-tr-dot class="relative flex h-9 w-9 items-center justify-center rounded-full {{ ['done' => 'bg-white text-[#1e3454]', 'current' => 'bg-white text-[#1e3454] ring-4 ring-white/20', 'todo' => 'border border-white/30 bg-white/15 text-white/70'][$s['state']] }}">
                                {!! $icon($s['state'] === 'done' ? $check : ($i === 4 ? $home : ($i === 2 ? $box : $truck))) !!}
                            </span>
                            <p data-tr-step-label class="mt-3 text-[10px] leading-tight font-medium [overflow-wrap:anywhere] sm:text-[11px] md:text-xs {{ $s['state'] === 'todo' ? 'text-white/60' : '' }}">{{ $s['label'] }}</p>
                            <p data-tr-step-time class="mt-0.5 text-[9px] leading-tight sm:text-[10px] md:text-[11px] {{ $s['state'] === 'todo' ? 'text-white/50' : 'text-white/60' }}">{{ $s['time'] }}</p>
                        </li>
                    @endforeach
                </ol>
            </section>

            <div class="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <div class="space-y-6 lg:col-span-7 xl:col-span-8">
                    {{-- ===== Route map (pure SVG; coordinates map 1:1 to % because of preserveAspectRatio="none") ===== --}}
                    <section data-tr-map class="relative h-[220px] overflow-hidden rounded-[20px] border border-neutral-200/80 bg-[#eceae3] md:h-[260px]" aria-label="Peta rute pengiriman">
                        <svg class="absolute inset-0 h-full w-full" viewBox="0 0 800 260" preserveAspectRatio="none" aria-hidden="true">
                            <path d="M-10 40 C 120 20, 260 60, 420 35 S 680 10, 820 30 L 820 70 C 680 55, 560 80, 420 75 S 140 70, -10 85 Z" fill="#d4dfe9"/>
                            <rect x="40" y="185" width="120" height="70" rx="8" fill="#dde5d3"/>
                            <rect x="355" y="115" width="95" height="45" rx="8" fill="#dde5d3"/>
                            <rect x="640" y="185" width="125" height="70" rx="8" fill="#dde5d3"/>
                            <g stroke="#ffffff" stroke-linecap="round" vector-effect="non-scaling-stroke">
                                <path d="M0 125 H 800" stroke-width="10" vector-effect="non-scaling-stroke"/>
                                <path d="M0 195 H 800" stroke-width="8" vector-effect="non-scaling-stroke"/>
                                <path d="M210 0 L 270 260" stroke-width="12" vector-effect="non-scaling-stroke"/>
                                <path d="M580 0 L 545 260" stroke-width="10" vector-effect="non-scaling-stroke"/>
                            </g>
                            {{-- route: travelled (solid) + remaining (dashed). For an order still at the warehouse the whole route is dashed. --}}
                            <path data-tr-route-done d="M115 190 C 230 175, 280 130, 400 128 S 600 120, 680 90" fill="none" stroke="#1e3454" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
                            <path data-tr-route-todo d="M680 90 L 745 70" fill="none" stroke="#9aa3ad" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
                            <path data-tr-route-all hidden d="M115 190 C 230 175, 280 130, 400 128 S 600 120, 680 90 L 745 70" fill="none" stroke="#9aa3ad" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
                        </svg>

                        {{-- origin --}}
                        <span class="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#1e3454] bg-white" style="left: 14.4%; top: 73%;" aria-hidden="true"></span>
                        <div data-tr-origin-label class="absolute -translate-x-1/2 rounded-xl bg-white px-3 py-1.5 shadow-sm" style="left: 13%; top: 46%;">
                            <p class="text-[11px] font-medium text-neutral-900">Gudang Safir</p>
                            <p class="text-[10px] text-neutral-500">Jakarta Barat</p>
                        </div>
                        {{-- destination --}}
                        <span class="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-neutral-500 bg-white" style="left: 93%; top: 27%;" aria-hidden="true"></span>
                        {{-- package --}}
                        <div data-tr-truck class="absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-700 ease-out" style="left: 85%; top: 34.6%;">
                            <span class="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900 text-white shadow-lg ring-4 ring-white/70">{!! $icon($truck) !!}</span>
                        </div>
                        <div data-tr-tooltip class="absolute z-10 -translate-x-[85%] rounded-xl bg-neutral-900 px-3 py-2 whitespace-nowrap text-white shadow-lg" style="left: 85%; top: 47%;">
                            <p data-tr-tooltip-title class="text-[11px] font-medium">Hub Bandung (Gedebage)</p>
                            <p data-tr-tooltip-sub class="text-[10px] text-neutral-300">Update 27 Okt, 14:05</p>
                        </div>
                    </section>

                    {{-- ===== History ===== --}}
                    <section class="rounded-[20px] border border-neutral-200/80 bg-white p-6" aria-labelledby="history-title">
                        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-5">
                            <h2 id="history-title" class="font-medium text-neutral-900">Riwayat Pengiriman</h2>
                            <p class="flex items-center gap-1.5 text-xs text-neutral-400">{!! $icon('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', 'h-3.5 w-3.5') !!}Terakhir diperbarui <span data-tr-updated>27 Okt, 14:05</span></p>
                        </div>
                        <ol data-tr-history class="mt-5">
                            @foreach ($history as $i => $e)
                                <li class="relative flex gap-0 pb-6 last:pb-0">
                                    <div class="w-24 shrink-0 pr-4 text-right">
                                        <p class="text-[11px] font-medium text-neutral-900">{{ $e['date'] }}</p>
                                        <p class="text-[10px] text-neutral-400">{{ $e['time'] }}</p>
                                    </div>
                                    <div class="relative flex w-5 shrink-0 justify-center">
                                        @if ($i < count($history) - 1)
                                            <span class="absolute top-3 bottom-[-1.5rem] w-px bg-neutral-200" aria-hidden="true"></span>
                                        @endif
                                        <span class="relative mt-1 h-3 w-3 rounded-full {{ $i === 0 ? 'bg-[#1e3454] ring-4 ring-[#e4ecf4]' : 'border-2 border-neutral-300 bg-white' }}"></span>
                                    </div>
                                    <div class="min-w-0 flex-1 pl-3">
                                        <p class="text-sm {{ $i === 0 ? 'font-medium text-neutral-900' : 'text-neutral-800' }}">{{ $e['title'] }}</p>
                                        <p class="mt-0.5 text-xs text-neutral-500">{{ $e['desc'] }}</p>
                                    </div>
                                </li>
                            @endforeach
                        </ol>
                    </section>
                </div>

                <div class="space-y-5 lg:col-span-5 xl:col-span-4">
                    {{-- ===== Package ===== --}}
                    <section class="rounded-[20px] bg-[#f4f3ef] p-5" aria-labelledby="package-title">
                        <div class="flex items-center justify-between pb-4">
                            <h2 id="package-title" class="font-medium text-neutral-900">Isi Paket</h2>
                            <span data-tr-weight class="text-xs text-neutral-400">{{ $qty }} item · 1,2 kg</span>
                        </div>
                        <ul data-tr-items class="space-y-3">
                            @foreach ($ref['items'] as $item)
                                <li class="flex items-center gap-3">
                                    <span class="h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-[#dcd8cf]"><img src="{{ $item['image'] }}" alt="{{ $item['name'] }}" class="h-full w-full object-cover"></span>
                                    <div class="min-w-0">
                                        <p class="truncate text-sm font-medium text-neutral-900">{{ $item['name'] }}</p>
                                        <p class="mt-0.5 text-xs text-neutral-500">{{ $item['color'] }} · {{ $item['size'] }} · {{ $item['qty'] }}×</p>
                                    </div>
                                </li>
                            @endforeach
                        </ul>
                        <div class="mt-4 flex items-center justify-between border-t border-neutral-200/80 pt-4">
                            <span class="text-xs text-neutral-500">Total dibayar</span>
                            <span data-tr-total class="text-sm font-semibold text-neutral-900">{{ $rp($ref['total']) }}</span>
                        </div>
                    </section>

                    {{-- ===== Address ===== --}}
                    <section class="rounded-[20px] bg-[#f4f3ef] p-5" aria-labelledby="dest-title">
                        <div class="flex items-center gap-2 pb-3">
                            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#1e3454]">{!! $icon($home) !!}</span>
                            <h2 id="dest-title" class="text-sm font-medium text-neutral-900">Alamat Tujuan</h2>
                        </div>
                        <p data-tr-recipient class="text-xs font-medium text-neutral-900">Raka Pratama · 0812-3456-7890</p>
                        <p data-tr-address class="mt-1.5 text-xs leading-relaxed text-neutral-500">Jl. Dago Asri No. 12, RT 03/RW 05, Coblong, Bandung, Jawa Barat 40135</p>
                    </section>

                    {{-- ===== Help ===== --}}
                    <section class="rounded-[20px] border border-neutral-200/80 bg-white p-5" aria-labelledby="help-title">
                        <h2 id="help-title" class="pb-3 text-sm font-medium text-neutral-900">Butuh bantuan?</h2>
                        <div class="divide-y divide-neutral-100">
                            @foreach ([
                                ['title' => 'Chat dengan CS Safir', 'sub' => 'Respon rata-rata 5 menit', 'toast' => 'Menghubungkan ke CS Safir...', 'icon' => '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'],
                                ['title' => 'Ajukan Retur / Tukar Ukuran', 'sub' => 'Gratis dalam 14 hari setelah tiba', 'toast' => 'Pengajuan retur tersedia setelah paket tiba', 'icon' => '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>'],
                            ] as $help)
                                <button type="button" data-toast="{{ $help['toast'] }}" class="group flex w-full items-center gap-3 py-3 text-left first:pt-1 last:pb-1">
                                    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 transition group-hover:bg-[#e4ecf4] group-hover:text-[#1e3454]">{!! $icon($help['icon']) !!}</span>
                                    <span class="min-w-0 flex-1">
                                        <span class="block text-xs font-medium text-neutral-900">{{ $help['title'] }}</span>
                                        <span class="block text-[11px] text-neutral-400">{{ $help['sub'] }}</span>
                                    </span>
                                    <span class="text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-neutral-900">{!! $icon('<path d="m9 18 6-6-6-6"/>') !!}</span>
                                </button>
                            @endforeach
                        </div>
                    </section>

                    <div>
                        <button type="button" disabled data-tr-confirm class="w-full cursor-not-allowed rounded-full bg-[#e6e4de] py-3.5 text-xs font-medium text-neutral-500 md:text-sm">Konfirmasi Pesanan Diterima</button>
                        <p data-tr-confirm-hint class="mt-2 text-center text-[11px] text-neutral-400">Tombol aktif setelah paket berstatus "Tiba"</p>
                    </div>
                </div>
            </div>
        </main>
    </div>
@endsection
