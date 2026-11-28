<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'home')->name('home');
Route::view('/keranjang', 'cart')->name('cart');
Route::view('/pesanan-saya', 'orders')->name('orders');
Route::view('/pesanan-berhasil', 'order-success')->name('order-success');
Route::view('/pengiriman', 'shipping')->name('shipping');
Route::view('/pembayaran', 'payment')->name('payment');
Route::view('/lacak-pesanan', 'track-order')->name('track-order');
