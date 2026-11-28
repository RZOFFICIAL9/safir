@extends('layouts.app')

@section('title', 'Pembayaran — SAFIR')

@section('content')
    @php
        $img = fn (string $file) => asset('images/products/'.$file);

        // Fallback when opened without a checkout draft (matches the reference).
        $defaultDraft = [
            'fromCart' => false,
            'voucher' => 'SAFIR10',
            'voucherPct' => 0.1,
            'gift' => 0,
            'items' => [
                ['name' => 'Voyager Parka — Navy', 'color' => 'Navy', 'size' => 'M', 'qty' => 1, 'price' => 1290000, 'image' => $img('voyager-parka-navy.jpg')],
                ['name' => 'Trail Cargo Pants — Olive', 'color' => 'Olive', 'size' => 'L', 'qty' => 1, 'price' => 489000, 'image' => $img('trail-cargo-pants-olive.jpg')],
                ['name' => 'Merino Travel Tee', 'color' => 'Charcoal', 'size' => 'M', 'qty' => 2, 'price' => 359000, 'image' => $img('merino-travel-tee.jpg')],
            ],
            'delivery' => [
                'recipient' => 'Raka Pratama', 'phone' => '+62 812 3456 7890', 'phoneDisplay' => '0812-3456-7890', 'addressLabel' => 'Rumah',
                'addressLine' => 'Jl. Dago Asri No. 12, Coblong, Bandung, Jawa Barat 40135',
                'successAddress' => 'Jl. Dago Asri No. 12, Coblong, Bandung 40135',
                'courier' => 'Safir Express', 'courierKey' => 'express', 'fee' => 0, 'etaLabel' => 'Estimasi tiba 2–4 hari', 'note' => '',
            ],
        ];
        $d = $defaultDraft['delivery'];
        $subtotal = collect($defaultDraft['items'])->sum(fn ($i) => $i['price'] * $i['qty']);
        $discount = (int) round($subtotal * 0.1);
        $total = $subtotal - $discount;
        $qty = collect($defaultDraft['items'])->sum('qty');

        $rp = fn (int $n) => 'Rp '.number_format($n, 0, ',', '.');
        $icon = fn (string $paths, string $class = 'h-4 w-4') => '<svg xmlns="http://www.w3.org/2000/svg" class="'.$class.'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'.$paths.'</svg>';
        $check = '<path d="M20 6 9 17l-5-5"/>';
        $lock = '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>';
        $chevron = '<path d="m6 9 6 6 6-6"/>';
        $steps = ['Keranjang' => route('cart'), 'Pengiriman' => route('shipping'), 'Pembayaran' => null, 'Selesai' => null];

        $methods = [
            'va' => ['title' => 'Virtual Account', 'badge' => 'Populer', 'sub' => 'Dicek otomatis, tanpa perlu upload bukti transfer.',
                'icon' => '<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="m12 2 8 5H4z"/>'],
            'ewallet' => ['title' => 'E-Wallet', 'sub' => 'GoPay, OVO, DANA, ShopeePay',
                'icon' => '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>'],
            'qris' => ['title' => 'QRIS', 'sub' => 'Scan dari aplikasi bank atau e-wallet apa pun',
                'icon' => '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>'],
            'card' => ['title' => 'Kartu Kredit / Debit', 'sub' => 'Visa, Mastercard, JCB — aman dengan 3D Secure',
                'icon' => '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>'],
            'installment' => ['title' => 'Cicilan 0%', 'badge' => '0%', 'sub' => 'Mulai '.$rp((int) ceil($total / 12)).'/bulan, tenor 3–12 bulan',
                'icon' => '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>'],
        ];
        $banks = ['BCA' => 'BCA', 'Mandiri' => 'MAND', 'BNI' => 'BNI', 'BRI' => 'BRI', 'Permata' => 'PERM', 'CIMB Niaga' => 'CIMB'];
        $wallets = ['GoPay', 'OVO', 'DANA', 'ShopeePay'];
        $tenors = [3, 6, 12];

        $optOn = 'border-[1.5px] border-[#1e3454] bg-[#e4ecf4]/60';
        $optOff = 'border border-neutral-200 bg-white hover:border-neutral-400';
        $field = 'w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 transition placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none';
    @endphp

    {{-- ===== Minimal checkout header ===== --}}
    <header class="border-b border-neutral-100 bg-white">
        <div class="mx-auto flex h-20 max-w-[1180px] items-center justify-between gap-4 px-5 md:px-8">
            <a href="{{ url('/') }}" class="font-serif text-2xl tracking-[0.2em] text-neutral-900 uppercase" aria-label="SAFIR — Beranda">Safir</a>

            <ol class="hidden items-center gap-3 text-xs md:flex" aria-label="Langkah checkout">
                @foreach (array_keys($steps) as $i => $step)
                    <li class="flex items-center gap-3" @if ($i === 2) aria-current="step" @endif>
                        @if ($i < 2)
                            <a href="{{ $steps[$step] }}" class="flex items-center gap-2 transition hover:opacity-80">
                                <span class="flex h-6 w-6 items-center justify-center rounded-full bg-[#1e3454] text-white">{!! $icon($check, 'h-3 w-3') !!}</span>
                                <span class="text-neutral-700">{{ $step }}</span>
                            </a>
                        @else
                            <span class="flex items-center gap-2">
                                <span class="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-medium {{ $i === 2 ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-400' }}">{{ $i + 1 }}</span>
                                <span class="{{ $i === 2 ? 'font-semibold text-neutral-900' : 'text-neutral-400' }}">{{ $step }}</span>
                            </span>
                        @endif
                        @if ($i < 3)
                            <span class="h-px w-8 lg:w-12 {{ $i < 2 ? 'bg-[#1e3454]' : 'bg-neutral-200' }}" aria-hidden="true"></span>
                        @endif
                    </li>
                @endforeach
            </ol>

            <span class="flex items-center gap-1.5 rounded-full bg-[#f4f3ef] px-3.5 py-2 text-xs text-neutral-700">{!! $icon($lock, 'h-3.5 w-3.5') !!}Checkout Aman</span>
        </div>
    </header>

    <main data-payment-page class="mx-auto max-w-[1180px] px-5 md:px-8">
        <script type="application/json" data-pp-default-draft>@json($defaultDraft)</script>

        <div class="mt-8">
            <a href="{{ route('shipping') }}" class="inline-flex items-center gap-1.5 text-xs text-neutral-500 transition hover:text-neutral-900">
                {!! $icon('<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>', 'h-3.5 w-3.5') !!}
                Kembali ke Pengiriman
            </a>
            <h1 class="mt-2 text-3xl font-normal tracking-tight text-neutral-900 md:text-4xl">Pembayaran</h1>
        </div>

        <div class="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div class="space-y-7 lg:col-span-7 xl:col-span-8">
                {{-- ===== Address + courier recap ===== --}}
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div class="flex items-start justify-between gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4">
                        <div class="flex min-w-0 items-start gap-3">
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">{!! $icon('<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>') !!}</span>
                            <div class="min-w-0">
                                <p class="text-[10px] font-medium tracking-wider text-neutral-400 uppercase">Dikirim ke</p>
                                <p data-pp-recipient class="mt-1 text-xs font-medium text-neutral-900">{{ $d['recipient'] }} · {{ $d['phoneDisplay'] }}</p>
                                <p data-pp-address class="mt-1 text-xs leading-relaxed text-neutral-500">{{ $d['addressLine'] }}</p>
                            </div>
                        </div>
                        <a href="{{ route('shipping') }}" class="shrink-0 text-xs font-medium text-neutral-600 underline-offset-4 transition hover:text-neutral-900 hover:underline">Ubah</a>
                    </div>
                    <div class="flex items-start justify-between gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4">
                        <div class="flex min-w-0 items-start gap-3">
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">{!! $icon('<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>') !!}</span>
                            <div class="min-w-0">
                                <p class="text-[10px] font-medium tracking-wider text-neutral-400 uppercase">Pengiriman</p>
                                <p data-pp-courier class="mt-1 text-xs font-medium text-neutral-900">{{ $d['courier'] }} · Gratis</p>
                                <p data-pp-eta class="mt-1 text-xs text-neutral-500">{{ $d['etaLabel'] }}</p>
                            </div>
                        </div>
                        <a href="{{ route('shipping') }}" class="shrink-0 text-xs font-medium text-neutral-600 underline-offset-4 transition hover:text-neutral-900 hover:underline">Ubah</a>
                    </div>
                </div>

                {{-- ===== Payment methods (accordion) ===== --}}
                <section aria-labelledby="pm-title">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <h2 id="pm-title" class="text-base font-medium text-neutral-900">Pilih Metode Pembayaran</h2>
                        <p class="flex items-center gap-1.5 text-xs text-neutral-500">
                            {!! $icon('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', 'h-3.5 w-3.5') !!}
                            Selesaikan dalam <span data-pp-timer class="font-semibold text-neutral-900 tabular-nums" role="timer" aria-live="off">15:00</span>
                        </p>
                    </div>

                    <div class="mt-4 space-y-3" role="radiogroup" aria-label="Metode pembayaran">
                        @foreach ($methods as $key => $m)
                            @php $on = $key === 'va'; @endphp
                            <div data-pm="{{ $key }}" class="rounded-2xl bg-white transition {{ $on ? 'border-[1.5px] border-neutral-900' : 'border border-neutral-200/80 hover:border-neutral-400' }}">
                                <button type="button" data-pm-head role="radio" aria-checked="{{ $on ? 'true' : 'false' }}" aria-expanded="{{ $on ? 'true' : 'false' }}" aria-controls="pm-panel-{{ $key }}"
                                        class="flex w-full items-center gap-3 p-4 text-left md:px-5">
                                    <span data-pm-radio class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] {{ $on ? 'border-neutral-900' : 'border-neutral-300' }}">
                                        <span class="h-2.5 w-2.5 rounded-full bg-neutral-900 {{ $on ? '' : 'hidden' }}"></span>
                                    </span>
                                    <span data-pm-icon class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl {{ $on ? 'bg-[#e4ecf4] text-[#1e3454]' : 'bg-neutral-100 text-neutral-700' }}">{!! $icon($m['icon']) !!}</span>
                                    <span class="min-w-0 flex-1">
                                        <span class="flex flex-wrap items-center gap-2 text-sm font-medium text-neutral-900">
                                            {{ $m['title'] }}
                                            @isset($m['badge'])
                                                <span class="rounded-full bg-[#e4ecf4] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#1e3454] uppercase">{{ $m['badge'] }}</span>
                                            @endisset
                                        </span>
                                        <span @if ($key === 'installment') data-pp-installment-sub @endif class="mt-0.5 block text-xs text-neutral-500">{{ $m['sub'] }}</span>
                                    </span>
                                    <span data-pm-chevron class="shrink-0 text-neutral-500 transition-transform duration-300 {{ $on ? 'rotate-180' : '' }}">{!! $icon($chevron) !!}</span>
                                </button>

                                <div id="pm-panel-{{ $key }}" data-pm-panel class="grid transition-[grid-template-rows] duration-300 ease-out {{ $on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]' }}">
                                    <div class="overflow-hidden">
                                        <div class="px-4 pb-5 md:px-5 md:pl-[4.25rem]">
                                            @if ($key === 'va')
                                                <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Pilih bank">
                                                    @foreach ($banks as $bank => $code)
                                                        <button type="button" data-pm-option="{{ $bank }}" role="radio" aria-checked="{{ $bank === 'BCA' ? 'true' : 'false' }}"
                                                                class="flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm transition {{ $bank === 'BCA' ? $optOn : $optOff }}">
                                                            <span class="flex min-w-0 items-center gap-2.5">
                                                                <span class="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#1e3454] ring-1 ring-neutral-200/80">{{ $code }}</span>
                                                                <span class="truncate text-neutral-900">{{ $bank }}</span>
                                                            </span>
                                                            <span data-pm-check class="shrink-0 text-[#1e3454] {{ $bank === 'BCA' ? '' : 'hidden' }}">{!! $icon($check) !!}</span>
                                                        </button>
                                                    @endforeach
                                                </div>
                                                <div class="mt-4 space-y-1.5 rounded-xl bg-[#f4f3ef] p-4 text-xs leading-relaxed text-neutral-600">
                                                    <p data-pp-guide-title class="font-medium text-neutral-900">Cara bayar dengan BCA Virtual Account</p>
                                                    <p>1. Nomor Virtual Account akan muncul setelah kamu menekan "Bayar Sekarang".</p>
                                                    <p data-pp-guide-step>2. Bayar melalui BCA mobile, KlikBCA, atau ATM BCA sebelum batas waktu.</p>
                                                    <p>3. Pembayaran terverifikasi otomatis dalam 1–5 menit.</p>
                                                </div>
                                            @elseif ($key === 'ewallet')
                                                <div class="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Pilih e-wallet">
                                                    @foreach ($wallets as $w)
                                                        <button type="button" data-pm-option="{{ $w }}" role="radio" aria-checked="{{ $w === 'GoPay' ? 'true' : 'false' }}"
                                                                class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-neutral-900 transition {{ $w === 'GoPay' ? $optOn : $optOff }}">
                                                            {{ $w }}
                                                            <span data-pm-check class="text-[#1e3454] {{ $w === 'GoPay' ? '' : 'hidden' }}">{!! $icon($check, 'h-3.5 w-3.5') !!}</span>
                                                        </button>
                                                    @endforeach
                                                </div>
                                                <p class="mt-3 text-xs text-neutral-500">Kamu akan diarahkan ke aplikasi e-wallet untuk menyelesaikan pembayaran.</p>
                                            @elseif ($key === 'qris')
                                                <div class="flex items-center gap-3 rounded-xl bg-[#f4f3ef] p-4 text-xs text-neutral-600">
                                                    <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-neutral-900">{!! $icon($m['icon'], 'h-5 w-5') !!}</span>
                                                    Kode QRIS akan muncul otomatis setelah menekan Bayar Sekarang.
                                                </div>
                                            @elseif ($key === 'card')
                                                <div class="grid grid-cols-2 gap-3">
                                                    <label class="col-span-2 block">
                                                        <span class="mb-1.5 block text-xs text-neutral-500">Nomor kartu</span>
                                                        <input data-pp-card="number" type="text" inputmode="numeric" autocomplete="cc-number" maxlength="19" placeholder="1234 5678 9012 3456" class="{{ $field }} tabular-nums">
                                                    </label>
                                                    <label class="block">
                                                        <span class="mb-1.5 block text-xs text-neutral-500">Masa berlaku</span>
                                                        <input data-pp-card="expiry" type="text" inputmode="numeric" autocomplete="cc-exp" maxlength="5" placeholder="MM/YY" class="{{ $field }} tabular-nums">
                                                    </label>
                                                    <label class="block">
                                                        <span class="mb-1.5 block text-xs text-neutral-500">CVV</span>
                                                        <input data-pp-card="cvv" type="password" inputmode="numeric" autocomplete="cc-csc" maxlength="3" placeholder="•••" class="{{ $field }} tabular-nums">
                                                    </label>
                                                </div>
                                            @else
                                                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Pilih tenor">
                                                    @foreach ($tenors as $t)
                                                        <button type="button" data-pm-option="{{ $t }}" role="radio" aria-checked="{{ $t === 6 ? 'true' : 'false' }}"
                                                                class="flex items-center justify-between gap-2 rounded-xl px-4 py-3 text-left transition {{ $t === 6 ? $optOn : $optOff }}">
                                                            <span>
                                                                <span class="block text-sm font-medium text-neutral-900">{{ $t }} bulan</span>
                                                                <span data-pp-tenor-amount="{{ $t }}" class="mt-0.5 block text-xs text-neutral-500">{{ $rp((int) ceil($total / $t)) }}/bln</span>
                                                            </span>
                                                            <span data-pm-check class="shrink-0 text-[#1e3454] {{ $t === 6 ? '' : 'hidden' }}">{!! $icon($check) !!}</span>
                                                        </button>
                                                    @endforeach
                                                </div>
                                                <p class="mt-3 text-xs text-neutral-500">Tanpa bunga & biaya admin untuk kartu kredit bank partner.</p>
                                            @endif
                                        </div>
                                    </div>
                                </div>
                            </div>
                        @endforeach
                    </div>
                </section>

                <div class="flex items-center gap-2.5 rounded-2xl bg-[#e4ecf4] px-4 py-3.5 text-xs text-[#1e3454]">
                    {!! $icon('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>') !!}
                    Data pembayaranmu dienkripsi dan tidak disimpan oleh Safir.
                </div>
            </div>

            {{-- ===== Summary ===== --}}
            <aside class="lg:sticky lg:top-8 lg:col-span-5 xl:col-span-4" aria-labelledby="pp-summary-title">
                <div class="rounded-[24px] bg-[#f4f3ef] p-6">
                    <div class="flex items-center justify-between pb-4">
                        <h2 id="pp-summary-title" class="font-medium text-neutral-900">Ringkasan Pesanan</h2>
                        <span data-pp-qty class="text-xs text-neutral-400">{{ $qty }} item</span>
                    </div>

                    <ul data-pp-items class="space-y-4">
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

                    <div data-pp-voucher-pill class="mt-5 flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs">
                        <span class="flex items-center gap-2 font-medium text-[#1e3454]">
                            {!! $icon('<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>', 'h-3.5 w-3.5') !!}
                            <span data-pp-voucher-name>SAFIR10 terpasang</span>
                        </span>
                        <span data-pp-voucher-pct class="font-semibold text-[#1e3454]">-10%</span>
                    </div>

                    <dl class="mt-5 space-y-2.5 text-xs md:text-sm">
                        <div class="flex justify-between gap-4"><dt class="text-neutral-500">Subtotal</dt><dd data-pp-subtotal class="text-neutral-900">{{ $rp($subtotal) }}</dd></div>
                        <div data-pp-discount-row class="flex justify-between gap-4"><dt data-pp-discount-label class="text-neutral-500">Voucher SAFIR10</dt><dd data-pp-discount class="text-[#1e3454]">-{{ $rp($discount) }}</dd></div>
                        <div data-pp-gift-row hidden class="flex justify-between gap-4"><dt class="text-neutral-500">Bungkus hadiah</dt><dd class="text-neutral-900">Rp 15.000</dd></div>
                        <div class="flex justify-between gap-4"><dt class="text-neutral-500">Ongkos kirim</dt><dd data-pp-shipping class="font-medium text-[#1e3454]">Gratis</dd></div>
                        <div class="flex justify-between gap-4"><dt class="text-neutral-500">Biaya layanan</dt><dd class="text-neutral-900">Rp 0</dd></div>
                    </dl>

                    <div class="my-4 border-t border-neutral-200/80"></div>

                    <div class="flex items-end justify-between gap-4">
                        <div>
                            <p class="font-medium text-neutral-900">Total Bayar</p>
                            <p class="text-[11px] text-neutral-400">Termasuk PPN</p>
                        </div>
                        <p data-pp-total class="text-xl font-semibold text-neutral-900">{{ $rp($total) }}</p>
                    </div>

                    <div class="mt-5 flex items-center gap-3 rounded-xl bg-white p-3.5">
                        <span data-pp-method-icon class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e4ecf4] text-[#1e3454]">{!! $icon($methods['va']['icon']) !!}</span>
                        <div class="min-w-0">
                            <p class="text-[11px] text-neutral-400">Dibayar dengan</p>
                            <p data-pp-method class="text-xs font-medium text-neutral-900">BCA Virtual Account</p>
                        </div>
                    </div>

                    <label class="mt-4 flex cursor-pointer items-start gap-2.5 text-[11px] leading-relaxed text-neutral-600">
                        <input data-pp-agree type="checkbox" checked class="safir-check mt-0.5">
                        <span>Saya setuju dengan Syarat &amp; Ketentuan serta Kebijakan Privasi Safir.</span>
                    </label>

                    <button type="button" data-pp-pay class="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 py-3.5 text-xs font-medium text-white transition hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 md:text-sm">
                        <span data-pp-pay-icon>{!! $icon($lock) !!}</span>
                        <span data-pp-pay-label>Bayar Sekarang · {{ $rp($total) }}</span>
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
