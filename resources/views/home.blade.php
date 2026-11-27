@extends('layouts.app')

@section('title', 'SAFIR — Sejauh Langkahmu')

@push('head')
    <link rel="preload" as="image" href="{{ asset('images/hero-safir.jpg') }}">
@endpush

@section('content')
    <div class="bg-white p-3 md:p-5">
        <section class="relative isolate flex min-h-[88vh] flex-col overflow-hidden rounded-[28px] bg-slate-700 lg:min-h-[92vh]" aria-labelledby="hero-title">
            {{-- Background --}}
            <img src="{{ asset('images/hero-safir.jpg') }}"
                 alt="Model mengenakan jaket navy, kaos krem, celana cargo, dan ransel SAFIR"
                 class="absolute inset-0 -z-20 h-full w-full object-cover object-[72%_center] md:object-center"
                 fetchpriority="high">

            {{-- Overlays: left-to-right for legibility, plus a soft bottom fade on mobile --}}
            <div class="absolute inset-0 -z-10 bg-gradient-to-r from-slate-900/80 via-slate-900/55 to-slate-900/25 md:from-slate-900/75 md:via-slate-900/35 md:to-transparent" aria-hidden="true"></div>
            <div class="absolute inset-0 -z-10 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent md:hidden" aria-hidden="true"></div>

            <x-header active="beranda" />

            {{-- Hero content --}}
            <div class="flex flex-1 items-center px-6 pt-28 pb-10 md:px-10 md:pt-32 lg:px-16">
                <div class="max-w-xl">
                    <h1 id="hero-title" class="text-5xl leading-[1.05] font-normal tracking-tight text-white md:text-7xl lg:text-[84px]">
                        <span class="block animate-fade-up delay-100">Sejauh</span>
                        <span class="block animate-fade-up delay-200">Langkahmu.</span>
                    </h1>

                    <p class="mt-6 max-w-md animate-fade-up text-sm leading-relaxed text-white/90 delay-300 md:text-base">
                        Pakaian dan perlengkapan travel minimalis untuk kamu yang selalu bergerak — ringan, tahan cuaca, dan tetap rapi dari bandara hingga puncak gunung.
                    </p>

                    <div class="mt-8 animate-fade-up delay-500">
                        <a href="#" class="group inline-flex items-center gap-4 rounded-full bg-white py-2 pr-2 pl-6 font-medium text-neutral-900 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20">
                            Belanja Sekarang
                            <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white transition-transform duration-300 group-hover:rotate-45">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                            </span>
                        </a>
                    </div>
                </div>
            </div>

            {{-- Hero footer --}}
            <div class="flex flex-col gap-4 px-5 pb-5 md:px-8 md:pb-7 lg:flex-row lg:items-end lg:justify-between lg:px-10">
                <div class="animate-fade-up delay-700">
                    <div class="inline-flex items-center gap-4 rounded-2xl border border-white/25 bg-white/15 px-6 py-4 text-white backdrop-blur-md">
                        <span class="text-3xl font-semibold tracking-tight md:text-4xl">50K+</span>
                        <span class="text-xs leading-snug text-white/85 md:text-sm">
                            Pelanggan setia<br>di seluruh Indonesia
                        </span>
                    </div>
                </div>

                <ul class="flex animate-fade-up flex-wrap gap-2 delay-700 lg:justify-end" aria-label="Keunggulan SAFIR">
                    @foreach (['Gratis Ongkir', 'Retur 14 Hari', 'Bahan Premium', 'Pembayaran Aman'] as $badge)
                        <li class="rounded-full border border-white/15 bg-black/35 px-4 py-2 text-xs text-white/95 backdrop-blur-md">
                            {{ $badge }}
                        </li>
                    @endforeach
                </ul>
            </div>
        </section>
    </div>
@endsection
