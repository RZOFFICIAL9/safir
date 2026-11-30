<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="description" content="@yield('description', 'SAFIR — pakaian dan perlengkapan travel minimalis untuk kamu yang selalu bergerak.')">

        <title>@yield('title', 'SAFIR — Minimalist Travel Apparel')</title>

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">

        @stack('head')

        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body class="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 antialiased">
        @yield('content')

        {{-- Pages may replace the site footer (e.g. the minimal checkout footer on /pesanan-berhasil) --}}
        @section('footer')
            <x-footer />
        @show

        @stack('overlays')

        {{-- Shared sheet (payment verification, CS live chat, help pages, account panels) — filled by app.js --}}
        <div data-overlay="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"
             class="group/ov pointer-events-none invisible fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6 data-[open=true]:pointer-events-auto data-[open=true]:visible">
            <div data-overlay-backdrop class="absolute inset-0 bg-neutral-950/55 opacity-0 backdrop-blur-sm transition duration-300 group-data-[open=true]/ov:opacity-100"></div>
            <div class="relative flex max-h-[92svh] w-full max-w-lg translate-y-6 flex-col overflow-hidden rounded-t-[28px] bg-white opacity-0 shadow-2xl transition duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[open=true]/ov:translate-y-0 group-data-[open=true]/ov:opacity-100 sm:rounded-[28px]">
                <div class="flex items-start justify-between gap-4 border-b border-neutral-100 px-6 pt-6 pb-5 md:px-8">
                    <div class="min-w-0">
                        <p data-sheet-eyebrow class="text-[11px] font-medium tracking-[0.08em] text-neutral-400 uppercase"></p>
                        <h2 id="sheet-title" data-sheet-title class="mt-1 text-2xl font-normal tracking-tight text-neutral-900"></h2>
                    </div>
                    <button type="button" data-close-overlay class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition hover:bg-neutral-900 hover:text-white" aria-label="Tutup">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                </div>
                <div data-sheet-body class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 md:px-8"></div>
                <div data-sheet-footer class="border-t border-neutral-100 px-6 py-5 md:px-8"></div>
            </div>
        </div>

        {{-- Shared catalog for the header's Live Search / Quick View on every page (config/safir.php) --}}
        @php
            $catalogJson = collect(config('safir.products'))->map(fn ($p) => [
                'name' => $p['name'],
                'category' => $p['category'],
                'description' => $p['description'],
                'price' => $p['price'],
                'compare' => $p['compare'],
                'image' => asset('images/'.$p['image']),
                'badge' => $p['badge'],
                'badgeClass' => config('safir.badge_classes')[$p['badge']] ?? 'bg-white text-neutral-900',
                'sizes' => implode(',', $p['sizes']),
                'slug' => \Illuminate\Support\Str::slug($p['name']),
            ])->values();
        @endphp
        <script type="application/json" data-catalog>@json($catalogJson)</script>

        {{-- Seed order history for the shared state engine (safir_orders) — config/safir.php --}}
        @php
            $ordersSeed = collect(config('safir.orders'))->map(fn ($o) => array_merge($o, [
                'items' => collect($o['items'])->map(fn ($i) => array_merge($i, ['image' => asset('images/'.$i['image'])]))->all(),
            ]))->values();
        @endphp
        <script type="application/json" data-orders-seed>@json($ordersSeed)</script>

        {{-- Toast stack (shared by every page) --}}
        <div data-toast-region aria-live="polite" class="pointer-events-none fixed inset-x-0 top-24 z-[60] flex flex-col items-center gap-2 px-4 md:top-28"></div>
    </body>
</html>
