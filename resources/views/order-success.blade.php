@extends('layouts.app')

@section('title', 'Pesanan Berhasil — SAFIR')

@section('content')
    @php
        $img = fn (string $file) => asset('images/products/'.$file);

        // Shown when the page is opened directly (no "safir_last_order" in localStorage) — matches the reference.
        $default = [
            'id' => 'SFR-261026-0148',
            'paidAt' => '26 Okt 2026, 10:24 WIB',
            'paidShort' => '26 Okt, 10:24',
            'shipEta' => 'Est. 27 Okt',
            'arriveEta' => 'Est. 28–30 Okt',
            'arriveRange' => '28–30 Okt 2026',
            'payment' => 'BCA Virtual Account',
            'voucher' => 'SAFIR10',
            'subtotal' => 2497000,
            'discount' => 249700,
            'gift' => 0,
            'shipping' => 0,
            'total' => 2247300,
            'items' => [
                ['name' => 'Voyager Parka — Navy', 'color' => 'Navy', 'size' => 'M', 'qty' => 1, 'price' => 1290000, 'image' => $img('voyager-parka-navy.jpg')],
                ['name' => 'Trail Cargo Pants — Olive', 'color' => 'Olive', 'size' => 'L', 'qty' => 1, 'price' => 489000, 'image' => $img('trail-cargo-pants-olive.jpg')],
                ['name' => 'Merino Travel Tee', 'color' => 'Charcoal', 'size' => 'M', 'qty' => 2, 'price' => 359000, 'image' => $img('merino-travel-tee.jpg')],
            ],
        ];
        $rp = fn (int $n) => 'Rp '.number_format($n, 0, ',', '.');
        $icon = fn (string $paths, string $class = 'h-4 w-4') => '<svg xmlns="http://www.w3.org/2000/svg" class="'.$class.'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'.$paths.'</svg>';
        $check = '<path d="M20 6 9 17l-5-5"/>';
        $truck = '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>';
        $box = '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>';
        $steps = ['Keranjang', 'Pengiriman', 'Pembayaran', 'Selesai'];
        $qty = collect($default['items'])->sum('qty');
        $row = 'flex items-start justify-between gap-4';
    @endphp

    {{-- ===== Minimal checkout header ===== --}}
    <header class="border-b border-neutral-100 bg-white">
        <div class="mx-auto flex h-20 max-w-[1120px] items-center justify-between gap-4 px-5 md:px-8">
            <a href="{{ url('/') }}" class="font-serif text-2xl tracking-[0.2em] text-neutral-900 uppercase" aria-label="SAFIR — Beranda">Safir</a>

            <ol class="hidden items-center gap-3 text-xs md:flex" aria-label="Langkah checkout">
                @foreach ($steps as $i => $step)
                    @php $last = $i === count($steps) - 1; @endphp
                    <li class="flex items-center gap-3" @if ($last) aria-current="step" @endif>
                        <span class="flex items-center gap-2">
                            <span class="flex h-6 w-6 items-center justify-center rounded-full text-white {{ $last ? 'bg-neutral-900' : 'bg-[#1e3454]' }}">{!! $icon($check, 'h-3 w-3') !!}</span>
                            <span class="{{ $last ? 'font-semibold text-neutral-900' : 'text-neutral-700' }}">{{ $step }}</span>
                        </span>
                        @unless ($last)
                            <span class="h-px w-8 bg-[#1e3454] lg:w-12" aria-hidden="true"></span>
                        @endunless
                    </li>
                @endforeach
            </ol>

            <span class="flex items-center gap-1.5 rounded-full bg-[#f4f3ef] px-3.5 py-2 text-xs text-neutral-700">
                {!! $icon('<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', 'h-3.5 w-3.5') !!}
                Checkout Aman
            </span>
        </div>
    </header>

    <main data-success-page class="mx-auto max-w-[1120px] px-5 md:px-8">
        <script type="application/json" data-success-default>@json($default)</script>

        {{-- ===== Hero ===== --}}
        <section class="mt-8 rounded-[28px] bg-[#f4f3ef] px-6 py-12 text-center md:py-14" aria-labelledby="success-title">
            <div class="mx-auto flex h-16 w-16 animate-pop-in items-center justify-center rounded-full bg-[#e4ecf4]">
                <span class="flex h-11 w-11 items-center justify-center rounded-full bg-[#1e3454] text-white">{!! $icon($check, 'h-5 w-5') !!}</span>
            </div>
            <h1 id="success-title" class="mt-5 animate-fade-up text-3xl font-normal tracking-tight text-neutral-900 delay-200 md:text-5xl">Pembayaran Berhasil!</h1>
            <p class="mx-auto mt-3 max-w-md animate-fade-up text-xs leading-relaxed text-neutral-500 delay-300 md:text-sm">
                Terima kasih, Raka. Pesananmu sudah kami terima dan sedang disiapkan untuk dikirim. Kami akan mengabarimu setiap ada pembaruan.
            </p>

            <div class="mt-7 flex animate-fade-up flex-wrap items-center justify-center gap-3 delay-500">
                <div class="min-w-[160px] rounded-2xl bg-white px-5 py-3 text-center">
                    <p class="text-[11px] text-neutral-400">No. Pesanan</p>
                    <p class="mt-0.5 flex items-center justify-center gap-1.5 text-sm font-semibold text-neutral-900">
                        <span data-os-id>#{{ $default['id'] }}</span>
                        <button type="button" data-os-copy class="inline-flex h-6 w-6 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900" aria-label="Salin nomor pesanan">
                            {!! $icon('<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>', 'h-3.5 w-3.5') !!}
                        </button>
                    </p>
                </div>
                <div class="min-w-[160px] rounded-2xl bg-white px-5 py-3 text-center">
                    <p class="text-[11px] text-neutral-400">Tanggal bayar</p>
                    <p data-os-paid class="mt-0.5 text-sm font-semibold text-neutral-900">{{ $default['paidAt'] }}</p>
                </div>
                <div class="min-w-[160px] rounded-2xl bg-white px-5 py-3 text-center">
                    <p class="text-[11px] text-neutral-400">Total dibayar</p>
                    <p data-os-total class="mt-0.5 text-sm font-semibold text-neutral-900">{{ $rp($default['total']) }}</p>
                </div>
            </div>

            <div class="mt-7 flex animate-fade-up flex-wrap items-center justify-center gap-3 delay-700">
                <a href="{{ route('track-order') }}" data-os-track-link class="group inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-xs font-medium text-white transition hover:bg-neutral-800 md:text-sm">
                    Lacak Pesanan
                    <span class="transition-transform duration-300 group-hover:translate-x-0.5">{!! $icon('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>') !!}</span>
                </a>
                <a href="{{ url('/') }}" class="rounded-full border border-neutral-900 bg-white px-6 py-3 text-xs font-medium text-neutral-900 transition hover:bg-neutral-50 md:text-sm">Lanjut Belanja</a>
            </div>
        </section>

        {{-- ===== Details ===== --}}
        <div class="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div class="space-y-6 lg:col-span-7">
                {{-- Status --}}
                <section data-reveal class="rounded-[20px] border border-neutral-200/80 bg-white p-6" aria-labelledby="status-title">
                    <div class="flex items-center justify-between gap-4">
                        <h2 id="status-title" class="font-medium text-neutral-900">Status Pesanan</h2>
                        <button type="button" data-os-track class="text-xs text-neutral-500 underline-offset-4 transition hover:text-neutral-900 hover:underline">Lihat detail tracking</button>
                    </div>
                    @php
                        $timeline = [
                            ['label' => 'Pembayaran diterima', 'sub' => $default['paidShort'], 'key' => 'paidShort', 'state' => 'done'],
                            ['label' => 'Dikemas', 'sub' => 'Sedang diproses', 'state' => 'current'],
                            ['label' => 'Dikirim', 'sub' => $default['shipEta'], 'key' => 'shipEta', 'state' => 'todo'],
                            ['label' => 'Tiba', 'sub' => $default['arriveEta'], 'key' => 'arriveEta', 'state' => 'todo'],
                        ];
                    @endphp
                    <ol class="relative mt-6 grid grid-cols-4 gap-2">
                        @foreach ($timeline as $i => $step)
                            <li class="relative min-w-0">
                                @if ($i < count($timeline) - 1)
                                    <span class="absolute top-4 right-[-0.5rem] left-8 h-px {{ $i === 0 ? 'bg-[#1e3454]' : 'bg-neutral-200' }}" aria-hidden="true"></span>
                                @endif
                                <span class="relative flex h-8 w-8 items-center justify-center rounded-full {{ ['done' => 'bg-[#1e3454] text-white', 'current' => 'bg-neutral-900 text-white', 'todo' => 'border border-neutral-200 bg-[#f4f3ef]'][$step['state']] }}">
                                    @if ($step['state'] === 'done') {!! $icon($check, 'h-3.5 w-3.5') !!} @elseif ($step['state'] === 'current') {!! $icon($box, 'h-3.5 w-3.5') !!} @endif
                                </span>
                                <p class="mt-3 text-xs md:text-sm {{ $step['state'] === 'todo' ? 'text-neutral-400' : 'font-medium text-neutral-900' }}">{{ $step['label'] }}</p>
                                <p @isset($step['key']) data-os-{{ $step['key'] }} @endisset class="mt-0.5 text-[11px] text-neutral-500 md:text-xs">{{ $step['sub'] }}</p>
                            </li>
                        @endforeach
                    </ol>
                </section>

                {{-- Items --}}
                <section data-reveal style="--reveal-delay: 100ms" class="rounded-[20px] border border-neutral-200/80 bg-white p-6" aria-labelledby="items-title">
                    <div class="flex items-center justify-between border-b border-neutral-100 pb-4">
                        <h2 id="items-title" class="font-medium text-neutral-900">Item Pesanan</h2>
                        <span data-os-qty class="text-xs text-neutral-400">{{ $qty }} item</span>
                    </div>
                    <ul data-os-items class="divide-y divide-neutral-100">
                        @foreach ($default['items'] as $item)
                            <li class="flex items-center gap-4 py-4 last:pb-0">
                                <span class="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#dcd8cf]"><img src="{{ $item['image'] }}" alt="{{ $item['name'] }}" class="h-full w-full object-cover"></span>
                                <div class="min-w-0 flex-1">
                                    <p class="truncate text-sm font-medium text-neutral-900">{{ $item['name'] }}</p>
                                    <p class="mt-0.5 text-xs text-neutral-500">{{ $item['color'] }} · {{ $item['size'] }} · {{ $item['qty'] }}×</p>
                                </div>
                                <p class="shrink-0 text-sm font-medium text-neutral-900">{{ $rp($item['price'] * $item['qty']) }}</p>
                            </li>
                        @endforeach
                    </ul>
                </section>
            </div>

            <div class="space-y-6 lg:col-span-5">
                {{-- Payment --}}
                <section data-reveal style="--reveal-delay: 150ms" class="rounded-[20px] bg-[#f4f3ef] p-6" aria-labelledby="payment-title">
                    <div class="flex items-center justify-between gap-3 pb-4">
                        <div class="flex items-center gap-3">
                            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1e3454]">{!! $icon('<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="m12 2 8 5H4z"/>') !!}</span>
                            <h2 id="payment-title" class="font-medium text-neutral-900">Pembayaran</h2>
                        </div>
                        <span class="inline-flex items-center gap-1 rounded-full bg-[#1e3454] px-3 py-1 text-[10px] font-semibold tracking-wider text-white">{!! $icon($check, 'h-3 w-3') !!}LUNAS</span>
                    </div>
                    <dl class="space-y-2.5 text-xs md:text-sm">
                        <div class="{{ $row }}"><dt class="text-neutral-500">Metode</dt><dd data-os-method class="text-right font-medium text-neutral-900">{{ $default['payment'] }}</dd></div>
                        <div class="{{ $row }}"><dt class="text-neutral-500">Subtotal</dt><dd data-os-subtotal class="text-right text-neutral-900">{{ $rp($default['subtotal']) }}</dd></div>
                        <div data-os-discount-row class="{{ $row }}"><dt data-os-discount-label class="text-neutral-500">Voucher {{ $default['voucher'] }}</dt><dd data-os-discount class="text-right text-neutral-900">-{{ $rp($default['discount']) }}</dd></div>
                        <div data-os-gift-row hidden class="{{ $row }}"><dt class="text-neutral-500">Bungkus hadiah</dt><dd class="text-right text-neutral-900">Rp 15.000</dd></div>
                        <div class="{{ $row }}"><dt class="text-neutral-500">Ongkos kirim</dt><dd data-os-shipping class="text-right font-medium text-neutral-900">Gratis</dd></div>
                        <div class="mt-3 flex items-center justify-between border-t border-neutral-200/80 pt-3 font-semibold text-neutral-900">
                            <dt class="font-normal text-neutral-500">Total dibayar</dt>
                            <dd data-os-total class="text-base md:text-lg">{{ $rp($default['total']) }}</dd>
                        </div>
                    </dl>
                </section>

                {{-- Shipping --}}
                <section data-reveal style="--reveal-delay: 250ms" class="rounded-[20px] bg-[#f4f3ef] p-6" aria-labelledby="shipping-title">
                    <div class="flex items-center gap-3 pb-4">
                        <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1e3454]">{!! $icon($truck) !!}</span>
                        <h2 id="shipping-title" class="font-medium text-neutral-900">Pengiriman</h2>
                    </div>
                    <dl class="space-y-2.5 text-xs md:text-sm">
                        <div class="{{ $row }}"><dt class="text-neutral-500">Kurir</dt><dd data-os-courier class="text-right text-neutral-900">Safir Express</dd></div>
                        <div class="{{ $row }}"><dt class="text-neutral-500">Estimasi tiba</dt><dd data-os-arriveRange class="text-right text-neutral-900">{{ $default['arriveRange'] }}</dd></div>
                        <div class="{{ $row }}"><dt class="text-neutral-500">Penerima</dt><dd data-os-recipient class="text-right text-neutral-900">Raka Pratama</dd></div>
                        <div class="{{ $row }}"><dt class="shrink-0 text-neutral-500">Alamat</dt><dd data-os-address class="max-w-[220px] text-right leading-relaxed text-neutral-900">Jl. Dago Asri No. 12, Coblong, Bandung 40135</dd></div>
                    </dl>
                </section>
            </div>
        </div>

        {{-- ===== Invoice banner ===== --}}
        <div data-reveal class="mt-6 flex flex-col justify-between gap-4 rounded-[20px] bg-[#e4ecf4] px-5 py-4 sm:flex-row sm:items-center">
            <div class="flex items-center gap-4">
                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1e3454]">{!! $icon('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>') !!}</span>
                <div>
                    <p class="text-xs font-medium text-[#1e3454] md:text-sm">Invoice sudah dikirim ke raka.pratama@email.com</p>
                    <p class="text-[11px] text-[#1e3454]/70">Simpan nomor pesanan untuk retur atau klaim garansi.</p>
                </div>
            </div>
            <button type="button" data-os-invoice class="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-medium text-neutral-900 transition hover:bg-neutral-50 active:scale-[0.98]">
                {!! $icon('<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>') !!}
                Unduh Invoice (PDF)
            </button>
        </div>
    </main>

    {{-- Tracking modal (same visual language as /pesanan-saya) --}}
    @push('overlays')
        <div data-overlay="success-track" role="dialog" aria-modal="true" aria-labelledby="success-track-title"
             class="group/ov pointer-events-none invisible fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6 data-[open=true]:pointer-events-auto data-[open=true]:visible">
            <div data-overlay-backdrop class="absolute inset-0 bg-neutral-950/55 opacity-0 backdrop-blur-sm transition duration-300 group-data-[open=true]/ov:opacity-100"></div>
            <div class="relative flex max-h-[92svh] w-full max-w-lg translate-y-6 flex-col overflow-hidden rounded-t-[28px] bg-white opacity-0 shadow-2xl transition duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[open=true]/ov:translate-y-0 group-data-[open=true]/ov:opacity-100 sm:rounded-[28px]">
                <div class="flex items-start justify-between gap-4 border-b border-neutral-100 px-6 pt-6 pb-5 md:px-8">
                    <div>
                        <p data-m-eyebrow class="text-[11px] font-medium tracking-[0.08em] text-neutral-400 uppercase"></p>
                        <h2 id="success-track-title" class="mt-1 text-2xl font-normal tracking-tight text-neutral-900">Lacak Pesanan</h2>
                    </div>
                    <button type="button" data-close-overlay class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition hover:bg-neutral-900 hover:text-white" aria-label="Tutup">
                        {!! $icon('<path d="M18 6 6 18M6 6l12 12"/>', 'h-[18px] w-[18px]') !!}
                    </button>
                </div>
                <div data-m-body class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 md:px-8"></div>
                <div class="border-t border-neutral-100 px-6 py-5 md:px-8">
                    <button type="button" data-close-overlay class="w-full rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition hover:border-neutral-900">Tutup</button>
                </div>
            </div>
        </div>
    @endpush
@endsection

{{-- ===== Minimal checkout footer (replaces the site footer) ===== --}}
@section('footer')
    <footer class="mt-14 border-t border-neutral-200/80 py-6">
        <div class="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-3 px-5 text-xs text-neutral-400 sm:flex-row md:px-8">
            <p>&copy; 2026 Safir. Hak cipta dilindungi.</p>
            <div class="flex items-center gap-6">
                @foreach (['Bantuan', 'Syarat & Ketentuan', 'Kebijakan Privasi'] as $link)
                    <button type="button" data-toast="Halaman {{ $link }} segera hadir" class="transition hover:text-neutral-900">{{ $link }}</button>
                @endforeach
            </div>
        </div>
    </footer>
@endsection
