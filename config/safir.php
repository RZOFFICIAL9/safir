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

    /*
    |--------------------------------------------------------------------------
    | Product detail page (/produk/{slug})
    |--------------------------------------------------------------------------
    | 'color_hex'      swatch colours.
    | 'detail_defaults' per category (features, specs, material, size guide, reviews).
    | 'details'         per-slug overrides (merged over the category defaults).
    | Image paths are relative to public/images.
    */
    'color_hex' => [
        'Navy' => '#1e3454', 'Hitam' => '#171717', 'Olive' => '#556147', 'Sand' => '#c9bea9',
        'Charcoal' => '#3f3f46', 'Stone' => '#a8a29e', 'Khaki' => '#b5a27f', 'Putih' => '#f5f5f4',
    ],

    'detail_defaults' => [
        'Jaket Travel' => [
            'tag' => 'TAHAN AIR',
            'sizes' => ['S', 'M', 'L', 'XL', 'XXL'],
            'features' => [
                ['icon' => 'drop', 'value' => '10.000 mm', 'title' => 'Rating tahan air', 'desc' => 'Lapisan DWR dengan seam-sealed di bagian kritis.'],
                ['icon' => 'feather', 'value' => '480 gram', 'title' => 'Super ringan', 'desc' => 'Lebih ringan dari sebotol air mineral 500 ml.'],
                ['icon' => 'grid', 'value' => '6 saku', 'title' => 'Tersembunyi', 'desc' => 'Termasuk saku paspor & saku dalam ber-resleting.'],
                ['icon' => 'box', 'value' => 'Packable', 'title' => 'Lipat ke saku', 'desc' => 'Dapat dilipat menjadi pouch ukuran telapak tangan.'],
            ],
            'specs' => ['Bahan luar' => 'Nylon ripstop 40D + DWR', 'Lapisan dalam' => 'Mesh polyester breathable', 'Fitur utama' => 'Hood adjustable, 6 saku, ventilasi ketiak', 'Berat' => '480 gram (ukuran M)', 'Fit' => 'Regular fit, panjang sedang', 'Asal' => 'Dirancang di Jakarta, Indonesia'],
            'material' => ['Nylon ripstop 40D dengan lapisan DWR (Durable Water Repellent) bebas PFC.', 'Seam-sealed pada bahu dan hood, ritsleting YKK water-resistant.', 'Cuci dengan tangan atau mesin mode lembut di suhu 30°C, tanpa pemutih.', 'Jangan disetrika langsung; keringkan diangin-anginkan agar lapisan DWR awet.'],
            'guide' => ['cols' => ['Ukuran', 'Dada', 'Panjang', 'Lengan'], 'rows' => ['S' => [104, 70, 61], 'M' => [110, 72, 63], 'L' => [116, 74, 65], 'XL' => [122, 76, 67], 'XXL' => [128, 78, 69]]],
        ],
        'Outer' => [
            'tag' => 'BREATHABLE',
            'sizes' => ['S', 'M', 'L', 'XL', 'XXL'],
            'features' => [
                ['icon' => 'wind', 'value' => 'Breathable', 'title' => 'Sirkulasi udara', 'desc' => 'Tetap sejuk dipakai seharian di cuaca tropis.'],
                ['icon' => 'feather', 'value' => '390 gram', 'title' => 'Ringan', 'desc' => 'Mudah dilapis di atas kaos maupun kemeja.'],
                ['icon' => 'grid', 'value' => '4 saku', 'title' => 'Fungsional', 'desc' => 'Saku dada dan saku samping untuk barang kecil.'],
                ['icon' => 'box', 'value' => 'Anti kusut', 'title' => 'Siap dipakai', 'desc' => 'Tetap rapi setelah dikeluarkan dari koper.'],
            ],
            'specs' => ['Bahan luar' => 'Linen-cotton blend 55/45', 'Lapisan dalam' => 'Tanpa lapisan', 'Fitur utama' => 'Kancing tanduk, 4 saku', 'Berat' => '390 gram (ukuran M)', 'Fit' => 'Relaxed fit', 'Asal' => 'Dirancang di Jakarta, Indonesia'],
            'material' => ['Linen-cotton blend yang semakin lembut setiap dicuci.', 'Cuci mesin 30°C dengan warna senada.', 'Setrika suhu sedang saat masih sedikit lembap.'],
            'guide' => ['cols' => ['Ukuran', 'Dada', 'Panjang', 'Lengan'], 'rows' => ['S' => [102, 69, 60], 'M' => [108, 71, 62], 'L' => [114, 73, 64], 'XL' => [120, 75, 66], 'XXL' => [126, 77, 68]]],
        ],
        'Baju' => [
            'tag' => 'ANTI BAU',
            'sizes' => ['S', 'M', 'L', 'XL', 'XXL'],
            'features' => [
                ['icon' => 'drop', 'value' => 'Quick-dry', 'title' => 'Cepat kering', 'desc' => 'Kering dalam 2–3 jam setelah dicuci di wastafel hotel.'],
                ['icon' => 'feather', 'value' => '160 gram', 'title' => 'Ringan', 'desc' => 'Hemat ruang dan berat di koper kabin.'],
                ['icon' => 'wind', 'value' => 'Anti bau', 'title' => 'Segar berhari-hari', 'desc' => 'Serat alami menahan bau walau dipakai berulang.'],
                ['icon' => 'box', 'value' => 'Anti kusut', 'title' => 'Siap dipakai', 'desc' => 'Tetap rapi tanpa perlu disetrika.'],
            ],
            'specs' => ['Bahan luar' => 'Merino wool 150 gsm', 'Lapisan dalam' => 'Tanpa lapisan', 'Fitur utama' => 'Jahitan flatlock, label tanpa gatal', 'Berat' => '160 gram (ukuran M)', 'Fit' => 'Regular fit', 'Asal' => 'Dirancang di Jakarta, Indonesia'],
            'material' => ['Merino wool 17,5 mikron yang lembut di kulit.', 'Cuci mesin mode wol, maksimal 30°C.', 'Keringkan mendatar; hindari mesin pengering.'],
            'guide' => ['cols' => ['Ukuran', 'Dada', 'Panjang', 'Lengan'], 'rows' => ['S' => [96, 68, 20], 'M' => [102, 70, 21], 'L' => [108, 72, 22], 'XL' => [114, 74, 23], 'XXL' => [120, 76, 24]]],
        ],
        'Celana' => [
            'tag' => 'QUICK-DRY',
            'sizes' => ['S', 'M', 'L', 'XL', 'XXL'],
            'features' => [
                ['icon' => 'drop', 'value' => 'Quick-dry', 'title' => 'Cepat kering', 'desc' => 'Bahan nylon-spandex yang cepat kering saat basah.'],
                ['icon' => 'feather', 'value' => '420 gram', 'title' => 'Ringan', 'desc' => 'Nyaman untuk hiking maupun penerbangan panjang.'],
                ['icon' => 'grid', 'value' => '6 saku', 'title' => 'Ber-resleting', 'desc' => 'Saku cargo dan saku belakang beresleting.'],
                ['icon' => 'box', 'value' => '4-way stretch', 'title' => 'Bebas bergerak', 'desc' => 'Melar ke segala arah tanpa kehilangan bentuk.'],
            ],
            'specs' => ['Bahan luar' => 'Nylon-spandex 4-way stretch', 'Lapisan dalam' => 'Kantong mesh', 'Fitur utama' => 'Pinggang elastis, saku resleting', 'Berat' => '420 gram (ukuran M)', 'Fit' => 'Tapered fit', 'Asal' => 'Dirancang di Jakarta, Indonesia'],
            'material' => ['Nylon 88% · spandex 12% dengan lapisan DWR ringan.', 'Cuci mesin 30°C, balik bagian dalam sebelum dicuci.', 'Jangan gunakan pelembut pakaian agar daya serap tetap baik.'],
            'guide' => ['cols' => ['Ukuran', 'Pinggang', 'Panjang', 'Paha'], 'rows' => ['S' => [74, 100, 58], 'M' => [80, 102, 61], 'L' => [86, 104, 64], 'XL' => [92, 106, 67], 'XXL' => [98, 108, 70]]],
        ],
        'Aksesoris' => [
            'tag' => 'TAHAN LAMA',
            'sizes' => ['One Size'],
            'features' => [
                ['icon' => 'drop', 'value' => 'Water-resistant', 'title' => 'Tahan cipratan', 'desc' => 'Kanvas berlapis yang aman dari hujan ringan.'],
                ['icon' => 'feather', 'value' => 'Ringan', 'title' => 'Mudah dibawa', 'desc' => 'Dirancang untuk perjalanan harian maupun liburan.'],
                ['icon' => 'grid', 'value' => 'Multi saku', 'title' => 'Tertata rapi', 'desc' => 'Kompartemen terpisah untuk barang penting.'],
                ['icon' => 'box', 'value' => 'Kabin', 'title' => 'Ramah bagasi', 'desc' => 'Ukuran pas untuk bagasi kabin pesawat.'],
            ],
            'specs' => ['Bahan luar' => 'Kanvas 12oz berlapis wax', 'Lapisan dalam' => 'Nylon 210D', 'Fitur utama' => 'Ritsleting YKK, strap adjustable', 'Berat' => 'Lihat deskripsi', 'Fit' => 'One size', 'Asal' => 'Dirancang di Jakarta, Indonesia'],
            'material' => ['Kanvas 12oz berlapis wax untuk ketahanan cuaca.', 'Bersihkan dengan kain lembap; jangan dicuci mesin.', 'Simpan di tempat kering, jauh dari sinar matahari langsung.'],
            'guide' => ['cols' => ['Ukuran', 'Lebar', 'Tinggi', 'Tebal'], 'rows' => ['One Size' => [52, 30, 25]]],
        ],
    ],

    'details' => [
        'voyager-parka-navy' => [
            'compare' => 1490000,
            'rating' => 4.9, 'reviews' => 128, 'sold' => '410+',
            'distribution' => [5 => 118, 4 => 8, 3 => 2, 2 => 0, 1 => 0],
            'colors' => ['Navy', 'Hitam', 'Olive', 'Sand'],
            'gallery' => ['products/voyager-parka-navy.jpg', 'hero-safir.jpg', 'features/signature-voyager-jacket.jpg', 'features/komunitas-airport.jpg', 'features/packing-flatlay.jpg', 'testimonials/raka-pratama.jpg', 'categories/outer.jpg'],
            'description' => 'Voyager Parka dirancang untuk perjalanan panjang lintas cuaca. Lapisan luar nylon ripstop dengan rating tahan air 10.000 mm, jahitan di-seal, dan hood yang bisa disimpan di kerah. Enam saku tersembunyi menjaga paspor, ponsel, dan dompet tetap aman.',
            'related' => ['trail-cargo-pants-olive', 'merino-travel-tee', 'anti-theft-sling-bag', 'bucket-hat-sand'],
            'reviews_list' => [
                ['rating' => 5, 'date' => '2 minggu lalu', 'title' => 'Ringan tapi beneran tahan hujan', 'body' => 'Dipakai 3 minggu keliling Jepang. Hujan, angin, sampai salju tipis — badan tetap kering. Saku dalam pas banget buat paspor.', 'name' => 'Reka Pratama', 'variant' => 'Ukuran M · Navy'],
                ['rating' => 5, 'date' => '1 bulan lalu', 'title' => 'Kepake buat ke kantor juga', 'body' => 'Potongannya bersih, nggak kelihatan seperti jaket gunung. Bisa dilipat masuk tas kerja, praktis buat commuting KRL.', 'name' => 'Nadia Putri', 'variant' => 'Ukuran S · Navy'],
                ['rating' => 5, 'date' => '1 bulan lalu', 'title' => 'Worth it sama harganya', 'body' => 'Bahan terasa premium dan jahitan rapi. Ukuran sesuai chart, saya tinggi 178 cm pakai L pas.', 'name' => 'Dimas Ardiansyah', 'variant' => 'Ukuran L · Hitam'],
            ],
        ],
        'linen-overshirt-sand' => ['colors' => ['Sand', 'Putih', 'Olive'], 'gallery' => ['products/linen-overshirt-sand.jpg', 'categories/outer.jpg', 'features/packing-flatlay.jpg', 'features/komunitas-airport.jpg', 'hero-safir.jpg', 'categories/baju.jpg', 'testimonials/raka-pratama.jpg']],
        'trail-cargo-pants-olive' => ['colors' => ['Olive', 'Hitam', 'Khaki'], 'gallery' => ['products/trail-cargo-pants-olive.jpg', 'categories/celana.jpg', 'features/packing-flatlay.jpg', 'features/komunitas-airport.jpg', 'hero-safir.jpg', 'products/convertible-hiking-pants.jpg', 'testimonials/raka-pratama.jpg']],
        'weekender-duffel-40l' => ['colors' => ['Sand', 'Hitam'], 'specs_override' => ['Berat' => '950 gram', 'Fitur utama' => 'Kompartemen sepatu, strap bahu, ukuran kabin 52×30×25 cm']],
        'oxford-shirt-white' => ['colors' => ['Putih', 'Navy', 'Sand']],
        'merino-travel-tee' => ['colors' => ['Charcoal', 'Navy', 'Putih', 'Olive'], 'gallery' => ['products/merino-travel-tee.jpg', 'categories/baju.jpg', 'features/packing-flatlay.jpg', 'features/komunitas-airport.jpg', 'hero-safir.jpg', 'testimonials/raka-pratama.jpg', 'features/signature-voyager-jacket.jpg']],
        'utility-field-jacket' => ['colors' => ['Khaki', 'Olive', 'Hitam']],
        'packable-down-jacket' => ['colors' => ['Hitam', 'Navy', 'Olive'], 'gallery' => ['products/packable-down-jacket.jpg', 'features/komunitas-airport.jpg', 'hero-safir.jpg', 'features/signature-voyager-jacket.jpg', 'features/packing-flatlay.jpg', 'categories/outer.jpg']],
        'tapered-chino-stone' => ['colors' => ['Stone', 'Khaki', 'Navy']],
        'convertible-hiking-pants' => ['colors' => ['Charcoal', 'Olive', 'Khaki']],
        'bucket-hat-sand' => ['colors' => ['Sand', 'Olive', 'Hitam'], 'gallery' => ['products/bucket-hat-sand.jpg', 'features/packing-flatlay.jpg', 'hero-safir.jpg', 'features/komunitas-airport.jpg', 'testimonials/raka-pratama.jpg'], 'guide' => ['cols' => ['Ukuran', 'Lingkar kepala', 'Lebar brim', 'Tinggi'], 'rows' => ['One Size' => [58, 7, 9]]], 'specs_override' => ['Berat' => '90 gram', 'Bahan luar' => 'Nylon ripstop UPF 50+']],
        'anti-theft-sling-bag' => ['colors' => ['Navy', 'Hitam'], 'gallery' => ['products/anti-theft-sling-bag.jpg', 'features/komunitas-airport.jpg', 'features/packing-flatlay.jpg', 'hero-safir.jpg', 'products/weekender-duffel-40l.jpg', 'testimonials/raka-pratama.jpg'], 'guide' => ['cols' => ['Ukuran', 'Lebar', 'Tinggi', 'Tebal'], 'rows' => ['One Size' => [30, 18, 8]]], 'specs_override' => ['Berat' => '350 gram', 'Bahan luar' => 'Polyester 600D anti sobek']],
    ],

];
