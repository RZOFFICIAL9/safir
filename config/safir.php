<?php

/*
|--------------------------------------------------------------------------
| SAFIR dummy catalog
|--------------------------------------------------------------------------
|
| Front-end only product data. It is printed as JSON in the layout so the
| header's Live Search (and the Quick View it opens) works on every page,
| not just on the homepage where the product cards live.
|
| 'image' is relative to public/images.
|
*/

$apparel = ['S', 'M', 'L', 'XL'];
$oneSize = ['One Size'];

return [

    'badge_classes' => [
        'Baru' => 'bg-white text-neutral-900',
        'Terlaris' => 'bg-[#1e3454] text-white',
        'Diskon 20%' => 'bg-neutral-900 text-white',
        'Diskon 15%' => 'bg-neutral-900 text-white',
    ],

    'products' => [
        ['name' => 'Voyager Parka — Navy', 'category' => 'Jaket Travel', 'badge' => 'Baru',
         'description' => 'Parka ringan tahan air dengan 6 saku tersembunyi untuk perjalanan jauh.',
         'price' => 'Rp 1.290.000', 'compare' => 'Rp 1.590.000', 'image' => 'products/voyager-parka-navy.jpg', 'sizes' => $apparel],
        ['name' => 'Linen Overshirt — Sand', 'category' => 'Outer', 'badge' => 'Terlaris',
         'description' => 'Overshirt linen breathable, nyaman dilapis untuk cuaca tropis.',
         'price' => 'Rp 549.000', 'compare' => 'Rp 649.000', 'image' => 'products/linen-overshirt-sand.jpg', 'sizes' => $apparel],
        ['name' => 'Trail Cargo Pants — Olive', 'category' => 'Celana', 'badge' => 'Baru',
         'description' => 'Celana cargo quick-dry dengan pinggang elastis dan saku ritsleting.',
         'price' => 'Rp 489.000', 'compare' => 'Rp 589.000', 'image' => 'products/trail-cargo-pants-olive.jpg', 'sizes' => $apparel],
        ['name' => 'Weekender Duffel 40L', 'category' => 'Aksesoris', 'badge' => 'Baru',
         'description' => 'Tas kanvas dengan kompartemen sepatu, pas untuk kabin pesawat.',
         'price' => 'Rp 729.000', 'compare' => 'Rp 899.000', 'image' => 'products/weekender-duffel-40l.jpg', 'sizes' => $oneSize],
        ['name' => 'Oxford Shirt — White', 'category' => 'Baju', 'badge' => 'Terlaris',
         'description' => 'Kemeja oxford katun potongan relaxed, rapi untuk meeting maupun city tour.',
         'price' => 'Rp 429.000', 'compare' => 'Rp 499.000', 'image' => 'categories/baju.jpg', 'sizes' => $apparel],
        ['name' => 'Merino Travel Tee', 'category' => 'Baju', 'badge' => 'Baru',
         'description' => 'Kaos merino anti bau, tetap segar dipakai berhari-hari.',
         'price' => 'Rp 359.000', 'compare' => 'Rp 429.000', 'image' => 'products/merino-travel-tee.jpg', 'sizes' => $apparel],
        ['name' => 'Utility Field Jacket', 'category' => 'Outer', 'badge' => 'Diskon 20%',
         'description' => 'Jaket field kanvas dengan 4 saku depan dan kerah berdiri.',
         'price' => 'Rp 899.000', 'compare' => 'Rp 1.090.000', 'image' => 'categories/outer.jpg', 'sizes' => $apparel],
        ['name' => 'Packable Down Jacket', 'category' => 'Jaket Travel', 'badge' => 'Baru',
         'description' => 'Jaket bulu angsa ringan yang bisa dilipat ke dalam sakunya sendiri.',
         'price' => 'Rp 1.490.000', 'compare' => 'Rp 1.790.000', 'image' => 'products/packable-down-jacket.jpg', 'sizes' => $apparel],
        ['name' => 'Tapered Chino — Stone', 'category' => 'Celana', 'badge' => 'Baru',
         'description' => 'Chino stretch potongan tapered, nyaman duduk lama di pesawat.',
         'price' => 'Rp 459.000', 'compare' => 'Rp 529.000', 'image' => 'categories/celana.jpg', 'sizes' => $apparel],
        ['name' => 'Convertible Hiking Pants', 'category' => 'Celana', 'badge' => 'Terlaris',
         'description' => 'Celana hiking 2-in-1 yang bisa dilepas menjadi celana pendek.',
         'price' => 'Rp 559.000', 'compare' => 'Rp 659.000', 'image' => 'products/convertible-hiking-pants.jpg', 'sizes' => $apparel],
        ['name' => 'Bucket Hat — Sand', 'category' => 'Aksesoris', 'badge' => 'Baru',
         'description' => 'Topi bucket dengan perlindungan UV 50+ dan tali dagu.',
         'price' => 'Rp 189.000', 'compare' => 'Rp 229.000', 'image' => 'products/bucket-hat-sand.jpg', 'sizes' => $oneSize],
        ['name' => 'Anti-Theft Sling Bag', 'category' => 'Aksesoris', 'badge' => 'Diskon 15%',
         'description' => 'Tas selempang dengan ritsleting tersembunyi dan bahan anti sobek.',
         'price' => 'Rp 399.000', 'compare' => 'Rp 479.000', 'image' => 'products/anti-theft-sling-bag.jpg', 'sizes' => $oneSize],
    ],

    /*
    | Seed order history for /pesanan-saya. Copied once into localStorage (safir_orders);
    | new orders from checkout are prepended there. 'image' is relative to public/images.
    */
    'orders' => [
        [
            'id' => 'SFR-261026-0148', 'date' => '2026-10-26', 'dateLabel' => '26 Okt 2026', 'status' => 'dikirim',
            'payment' => 'BCA Virtual Account', 'discount' => 249700, 'discountLabel' => 'Voucher SAFIR10', 'shipping' => 0,
            'note' => 'Dalam perjalanan · estimasi tiba Rabu, 28 Okt via Safir Express',
            'courier' => 'Safir Express', 'resi' => 'SFX-8821-4470-1912', 'paidAt' => '26 Okt 2026, 10:24 WIB', 'paidShort' => '26 Okt, 10:24',
            'items' => [
                ['name' => 'Voyager Parka — Navy', 'color' => 'Navy', 'size' => 'M', 'qty' => 1, 'price' => 1290000, 'image' => 'products/voyager-parka-navy.jpg'],
                ['name' => 'Trail Cargo Pants — Olive', 'color' => 'Olive', 'size' => 'L', 'qty' => 1, 'price' => 489000, 'image' => 'products/trail-cargo-pants-olive.jpg'],
                ['name' => 'Merino Travel Tee', 'color' => 'Charcoal', 'size' => 'M', 'qty' => 2, 'price' => 359000, 'image' => 'products/merino-travel-tee.jpg'],
            ],
        ],
        [
            'id' => 'SFR-261024-0091', 'date' => '2026-10-24', 'dateLabel' => '24 Okt 2026', 'status' => 'belum-bayar',
            'payment' => 'BNI Virtual Account', 'discount' => 0, 'shipping' => 0,
            'note' => 'Bayar sebelum 26 Okt, 23:59 WIB · BNI Virtual Account', 'va' => '8808 0812 6102 4009',
            'items' => [
                ['name' => 'Bucket Hat — Sand', 'color' => 'Sand', 'size' => 'One Size', 'qty' => 1, 'price' => 189000, 'image' => 'products/bucket-hat-sand.jpg'],
            ],
        ],
        [
            'id' => 'SFR-261012-0074', 'date' => '2026-10-12', 'dateLabel' => '12 Okt 2026', 'status' => 'selesai',
            'payment' => 'QRIS', 'discount' => 0, 'shipping' => 0, 'note' => 'Pesanan diterima pada 15 Okt 2026',
            'items' => [
                ['name' => 'Linen Overshirt — Sand', 'color' => 'Sand', 'size' => 'L', 'qty' => 1, 'price' => 549000, 'image' => 'products/linen-overshirt-sand.jpg'],
            ],
        ],
        [
            'id' => 'SFR-260928-0052', 'date' => '2026-09-28', 'dateLabel' => '28 Sep 2026', 'status' => 'selesai',
            'payment' => 'Kartu Kredit', 'discount' => 0, 'shipping' => 0, 'note' => 'Pesanan diterima pada 1 Okt 2026',
            'items' => [
                ['name' => 'Packable Down Jacket', 'color' => 'Black', 'size' => 'M', 'qty' => 1, 'price' => 1490000, 'image' => 'products/packable-down-jacket.jpg'],
            ],
        ],
        [
            'id' => 'SFR-260915-0031', 'date' => '2026-09-15', 'dateLabel' => '15 Sep 2026', 'status' => 'dibatalkan',
            'payment' => 'E-Wallet', 'discount' => 0, 'shipping' => 0, 'note' => 'Dibatalkan oleh pembeli',
            'items' => [
                ['name' => 'Anti-Theft Sling Bag', 'color' => 'Navy', 'size' => 'One Size', 'qty' => 1, 'price' => 399000, 'image' => 'products/anti-theft-sling-bag.jpg'],
            ],
        ],
    ],

];
