<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="description" content="@yield('description', 'SAFIR — pakaian dan perlengkapan travel minimalis untuk kamu yang selalu bergerak.')">

        <title>@yield('title', 'SAFIR — Sejauh Langkahmu')</title>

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
