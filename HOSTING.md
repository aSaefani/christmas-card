# Publikasi Sepucuk Natal

Situs publik memakai Cloudflare Pages Direct Upload pada proyek **sepucuk-natal**. Push ke GitHub menyimpan perubahan kode. Publikasi Cloudflare dilakukan terpisah.

1. Jalankan `node build.js --site=https://sepucuk-natal.pages.dev/`.
2. Jika tampilan kartu berubah, jalankan `python preview.py` dengan Playwright dan Chrome untuk memperbarui gambar pratinjau. Jalankan ulang perintah build agar gambar baru masuk ke paket.
3. Uji formulir dan kartu sesuai README.
4. Unggah isi folder `dist` ke proyek Cloudflare tersebut. Untuk membuat ZIP dengan PowerShell, gunakan `Compress-Archive -Path 'dist\*' -DestinationPath 'sepucuk-natal-upload.zip' -Force`. Pastikan `index.html` ada langsung di akar ZIP.
5. Setelah publikasi, jalankan `python test_creator.py --live`. Tes memeriksa kecocokan HTML dengan build lokal, membuat tautan, lalu membukanya di sesi pembaca terpisah.

Untuk domain lain, sesuaikan URL pada perintah build dan alamat pengujian di `test_creator.py`. Hindari mengunggah folder kerja beserta tes atau berkas pribadi.
