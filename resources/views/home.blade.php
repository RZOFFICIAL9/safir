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
                        <button type="button" data-toast="Katalog produk SAFIR segera tersedia"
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

    {{-- Toast stack --}}
    <div data-toast-region aria-live="polite" class="pointer-events-none fixed inset-x-0 top-24 z-[60] md:top-28 flex flex-col items-center gap-2 px-4"></div>
@endsection
