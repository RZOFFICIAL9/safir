@props(['product', 'badgeClass', 'link' => false])

@php
    // link=true → image + title open the product page (/produk/{slug}); otherwise they open the Quick View.
    $href = $link ? route('product', \Illuminate\Support\Str::slug($product['name'])) : null;
@endphp

{{--
    Product card — same markup/styling as the "Produk Terbaru" cards, so it is wired
    automatically to the existing wishlist ([data-wishlist]) and quick view ([data-product]) JS.
    $product: name, category, description, price, compare, image (full URL), badge, sizes[]
--}}
<article data-product
         data-name="{{ $product['name'] }}"
         data-category="{{ $product['category'] }}"
         data-description="{{ $product['description'] }}"
         data-price="{{ $product['price'] }}"
         data-compare="{{ $product['compare'] }}"
         data-image="{{ $product['image'] }}"
         data-badge="{{ $product['badge'] }}"
         data-badge-class="{{ $badgeClass }}"
         data-sizes="{{ implode(',', $product['sizes']) }}">
    <div class="group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-2xl bg-[#dcd8cf]" @if ($href) data-product-link="{{ $href }}" @else data-quickview @endif>
        <img src="{{ $product['image'] }}" alt="{{ $product['name'] }}" loading="lazy"
             class="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105">

        <span class="{{ $badgeClass }} absolute top-3 left-3 rounded-full px-3 py-1 text-[10px] font-semibold tracking-wider uppercase shadow-sm">
            {{ $product['badge'] }}
        </span>

        <button type="button" data-wishlist aria-pressed="false" aria-label="Tambahkan {{ $product['name'] }} ke wishlist"
                class="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-neutral-900 shadow-sm transition-transform hover:bg-white active:scale-90 aria-pressed:text-rose-500">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 fill-transparent transition-colors duration-300 [[aria-pressed=true]_&]:fill-current" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
        </button>
    </div>

    <div class="mt-4">
        <p class="text-[11px] font-medium tracking-[0.08em] text-neutral-400 uppercase">{{ $product['category'] }}</p>
        <h3 class="mt-1 text-base font-medium text-neutral-900">
            @if ($href)
                <a href="{{ $href }}" class="text-left underline-offset-4 hover:underline">{{ $product['name'] }}</a>
            @else
                <button type="button" data-quickview class="text-left underline-offset-4 hover:underline">{{ $product['name'] }}</button>
            @endif
        </h3>
        <p class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-500 md:text-[13px]">{{ $product['description'] }}</p>
        <p class="mt-3 flex items-baseline gap-2.5">
            <span class="text-sm font-semibold text-neutral-900 md:text-[15px]">{{ $product['price'] }}</span>
            <span class="text-xs text-neutral-400 line-through"><span class="sr-only">Harga normal </span>{{ $product['compare'] }}</span>
        </p>
    </div>
</article>
