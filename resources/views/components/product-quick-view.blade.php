{{-- Quick View modal (dummy). Filled by resources/js/app.js from the clicked product card. --}}
<div data-overlay="quickview" role="dialog" aria-modal="true" aria-labelledby="qv-name"
     class="group/ov pointer-events-none invisible fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6 data-[open=true]:pointer-events-auto data-[open=true]:visible">
    <div data-overlay-backdrop class="absolute inset-0 bg-neutral-950/55 opacity-0 backdrop-blur-sm transition duration-300 group-data-[open=true]/ov:opacity-100"></div>

    <div class="relative grid max-h-[92svh] w-full max-w-4xl translate-y-6 overflow-y-auto rounded-t-[28px] bg-white opacity-0 shadow-2xl transition duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[open=true]/ov:translate-y-0 group-data-[open=true]/ov:opacity-100 sm:rounded-[28px] md:grid-cols-2 md:overflow-hidden">
        <button type="button" data-close-overlay class="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-neutral-700 shadow-sm transition hover:bg-neutral-900 hover:text-white" aria-label="Tutup detail produk">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>

        <div class="relative aspect-[4/5] bg-[#dcd8cf] max-md:max-h-[46svh] max-md:w-full">
            <img data-qv-image src="" alt="" class="h-full w-full object-cover">
            <span data-qv-badge class="absolute top-4 left-4 rounded-full px-3 py-1 text-[10px] font-semibold tracking-wider uppercase shadow-sm"></span>
        </div>

        <div class="flex flex-col p-6 md:p-8 lg:p-10">
            <p data-qv-category class="text-[11px] font-medium tracking-[0.08em] text-neutral-400 uppercase"></p>
            <h3 id="qv-name" data-qv-name class="mt-2 pr-10 text-2xl font-normal tracking-tight text-neutral-900 md:text-3xl"></h3>
            <div class="mt-3 flex items-baseline gap-2.5">
                <span data-qv-price class="text-lg font-semibold text-neutral-900"></span>
                <span data-qv-compare class="text-sm text-neutral-400 line-through"></span>
            </div>
            <p data-qv-description class="mt-4 text-sm leading-relaxed text-neutral-500"></p>

            <div class="mt-6">
                <p class="text-xs font-medium tracking-[0.08em] text-neutral-900 uppercase">Ukuran</p>
                <div data-qv-sizes role="radiogroup" aria-label="Pilih ukuran" class="mt-3 flex flex-wrap gap-2"></div>
            </div>

            <div class="mt-8 flex flex-col gap-3 md:mt-auto md:pt-8">
                <button type="button" data-qv-add class="inline-flex w-full items-center justify-center gap-3 rounded-full bg-neutral-900 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-700 active:scale-[0.99]">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                    Tambah ke Keranjang
                </button>
                <p class="text-center text-xs text-neutral-400">Gratis ongkir min. Rp 300rb · Retur 14 hari</p>
            </div>
        </div>
    </div>
</div>
